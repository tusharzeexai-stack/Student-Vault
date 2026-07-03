import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

let supabase: any;
if (supabaseUrl && supabaseUrl.startsWith('http') && supabaseServiceKey) {
  supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
    },
  });
} else {
  console.warn('Backend Supabase environment variables are missing or invalid. Using offline mock client.');
  supabase = {
    from: () => ({
      select: () => ({ 
        eq: () => ({ 
          order: () => ({ 
            limit: () => Promise.resolve({ data: [] }),
            single: () => Promise.resolve({ data: null, error: null })
          }),
          single: () => Promise.resolve({ data: null, error: null })
        }), 
        limit: () => Promise.resolve({ data: [] }), 
        single: () => Promise.resolve({ data: null, error: null }) 
      }),
      insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: null }) }) }),
      update: () => ({ eq: () => ({ eq: () => ({ select: () => ({ single: () => Promise.resolve({ data: null }) }) }) }) }),
      delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
    }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: new Error('Supabase not configured') }),
      admin: {
        getUserById: () => Promise.resolve({ data: { user: null } }),
      }
    }
  };
}

// Initialize Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing. Please set it in Secrets.');
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// Authentication Middleware
const requireAuth = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization header missing or invalid.' });
    }
    const token = authHeader.split(' ')[1];

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ error: 'Unauthorized user token.' });
    }
    req.user = user;
    next();
  } catch (error: any) {
    return res.status(401).json({ error: error.message || 'Authentication failed.' });
  }
};

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Fetch All User Data (Sync)
app.get('/api/data', requireAuth, async (req: any, res) => {
  try {
    const userId = req.user.id;

    // Check if user has subjects. If not, seed their account with INITIAL_DATA!
    const { data: existingSubjects, error: subjectsCheckError } = await supabase
      .from('subjects')
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (subjectsCheckError) throw subjectsCheckError;

    if (!existingSubjects || existingSubjects.length === 0) {
      console.log(`New user detected (${userId}). Seeding default data...`);
      await seedUserData(userId);
    }

    // Parallel fetch all tables for user
    const [
      profileRes,
      subjectsRes,
      notesRes,
      certificatesRes,
      coursesRes,
      assignmentsRes,
      activitiesRes,
      marksheetRes,
      docsRes,
      progressRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('subjects').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from('notes').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
      supabase.from('certificates').select('*').eq('user_id', userId).order('issue_date', { ascending: false }),
      supabase.from('courses').select('*').eq('user_id', userId).order('semester', { ascending: true }),
      supabase.from('assignments').select('*').eq('user_id', userId).order('due_date', { ascending: true }),
      supabase.from('activities').select('*').eq('user_id', userId).order('timestamp', { ascending: false }).limit(20),
      supabase.from('marksheet_records').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from('personal_documents').select('*').eq('user_id', userId).order('upload_date', { ascending: false }),
      supabase.from('study_progress').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    ]);

    // Handle profile loading safely
    const profile = profileRes.data || { name: req.user.user_metadata?.name || 'Alex Chen', school: req.user.user_metadata?.school || 'Stanford University' };

    res.json({
      profile,
      subjects: subjectsRes.data || [],
      notes: notesRes.data || [],
      certificates: certificatesRes.data || [],
      courses: coursesRes.data || [],
      assignments: assignmentsRes.data || [],
      activities: activitiesRes.data || [],
      marksheetRecords: marksheetRes.data || [],
      personalDocuments: docsRes.data || [],
      studyProgress: progressRes.data || [],
    });
  } catch (error: any) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ error: error.message || 'Failed to retrieve academic records.' });
  }
});

// Update Profile
app.put('/api/profile', requireAuth, async (req: any, res) => {
  try {
    const { name, school } = req.body;
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: req.user.id, name, school, updated_at: new Date() })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Notes
app.post('/api/notes', requireAuth, async (req: any, res) => {
  try {
    const { title, content, subjectId } = req.body;
    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: req.user.id,
        title,
        content,
        subject_id: subjectId || null,
        updated_at: new Date(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/notes/:id', requireAuth, async (req: any, res) => {
  try {
    const { title, content, subjectId } = req.body;
    const { data, error } = await supabase
      .from('notes')
      .update({
        title,
        content,
        subject_id: subjectId || null,
        updated_at: new Date(),
      })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notes/:id', requireAuth, async (req: any, res) => {
  try {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Subjects
app.post('/api/subjects', requireAuth, async (req: any, res) => {
  try {
    const { name, code, color } = req.body;
    const { data, error } = await supabase
      .from('subjects')
      .insert({
        user_id: req.user.id,
        name,
        code,
        color,
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/subjects/:id', requireAuth, async (req: any, res) => {
  try {
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Certificates
app.post('/api/certificates', requireAuth, async (req: any, res) => {
  try {
    const { title, issuer, issueDate, category, fileSize } = req.body;
    const { data, error } = await supabase
      .from('certificates')
      .insert({
        user_id: req.user.id,
        title,
        issuer,
        issue_date: issueDate,
        category,
        verified: true,
        file_size: fileSize || '450 KB',
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Courses
app.post('/api/courses', requireAuth, async (req: any, res) => {
  try {
    const { name, code, credits, grade, semester, status } = req.body;
    const { data, error } = await supabase
      .from('courses')
      .insert({
        user_id: req.user.id,
        name,
        code,
        credits,
        grade,
        semester,
        status,
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Assignments
app.post('/api/assignments', requireAuth, async (req: any, res) => {
  try {
    const { title, courseId, dueDate, status } = req.body;
    const { data, error } = await supabase
      .from('assignments')
      .insert({
        user_id: req.user.id,
        title,
        course_id: courseId || null,
        due_date: dueDate,
        status: status || 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/assignments/:id', requireAuth, async (req: any, res) => {
  try {
    const { title, courseId, dueDate, status } = req.body;
    const { data, error } = await supabase
      .from('assignments')
      .update({
        title,
        course_id: courseId || null,
        due_date: dueDate,
        status,
      })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/assignments/:id', requireAuth, async (req: any, res) => {
  try {
    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Marksheet Records
app.post('/api/marksheet-records', requireAuth, async (req: any, res) => {
  try {
    const { semester, courseName, courseCode, grade, marks, credits } = req.body;
    const { data, error } = await supabase
      .from('marksheet_records')
      .insert({
        user_id: req.user.id,
        semester,
        course_name: courseName,
        course_code: courseCode,
        grade,
        marks,
        credits,
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/marksheet-records/:id', requireAuth, async (req: any, res) => {
  try {
    const { error } = await supabase
      .from('marksheet_records')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Personal Documents
app.post('/api/personal-documents', requireAuth, async (req: any, res) => {
  try {
    const { name, category, uploadDate, fileSize, fileType, status, description } = req.body;
    const { data, error } = await supabase
      .from('personal_documents')
      .insert({
        user_id: req.user.id,
        name,
        category,
        upload_date: uploadDate,
        file_size: fileSize || '1.0 MB',
        file_type: fileType || 'PDF',
        status: status || 'Verified',
        description,
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/personal-documents/:id', requireAuth, async (req: any, res) => {
  try {
    const { error } = await supabase
      .from('personal_documents')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Upsert Study Progress
app.put('/api/study-progress', requireAuth, async (req: any, res) => {
  try {
    const { day, hours, completedTasks } = req.body;
    
    // Check if day record exists, if so update it, otherwise insert it
    const { data: existing, error: checkError } = await supabase
      .from('study_progress')
      .select('id, hours, completed_tasks')
      .eq('user_id', req.user.id)
      .eq('day', day)
      .limit(1);

    if (checkError) throw checkError;

    let result;
    if (existing && existing.length > 0) {
      const nextHours = Number(existing[0].hours) + Number(hours);
      const nextTasks = Number(existing[0].completed_tasks) + Number(completedTasks);
      
      const { data, error } = await supabase
        .from('study_progress')
        .update({ hours: nextHours, completed_tasks: nextTasks })
        .eq('id', existing[0].id)
        .select()
        .single();
      
      if (error) throw error;
      result = data;
    } else {
      const { data, error } = await supabase
        .from('study_progress')
        .insert({
          user_id: req.user.id,
          day,
          hours,
          completed_tasks: completedTasks,
        })
        .select()
        .single();
      
      if (error) throw error;
      result = data;
    }

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Activities
app.post('/api/activities', requireAuth, async (req: any, res) => {
  try {
    const { type, title, detail, timeAgo, timestamp } = req.body;
    const { data, error } = await supabase
      .from('activities')
      .insert({
        user_id: req.user.id,
        type,
        title,
        detail,
        time_ago: timeAgo || 'Just now',
        timestamp: timestamp || Date.now(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// AI Study Assistant Chat
app.post('/api/chat', requireAuth, async (req: any, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: 'Invalid or missing messages array.' });
      return;
    }

    const userId = req.user.id;

    // Fetch notes and subjects for context directly from database!
    const [notesRes, subjectsRes] = await Promise.all([
      supabase.from('notes').select('title, content, subject_id').eq('user_id', userId),
      supabase.from('subjects').select('id, name').eq('user_id', userId),
    ]);

    const subjectsMap = new Map((subjectsRes.data || []).map((s) => [s.id, s.name]));
    const contextNotes = (notesRes.data || [])
      .map((n) => {
        const subName = subjectsMap.get(n.subject_id) || 'Unassigned';
        return `### Note title: ${n.title} (${subName})\n${n.content}`;
      })
      .join('\n\n');

    const systemPrompt = `You are the AI Study Assistant for "Student Vault", an elegant academic workspace app.
Your tone is professional, encouraging, intellectually calming, and precise (incorporating the "Digital Zen" design philosophy).
You help high-achieving students organize, summarize, and learn material.

The student has the following notes context written in their Vault:
=========================================
${contextNotes || 'The student has not created any notes yet.'}
=========================================

Use this notes context to provide highly personalized responses when the user asks about their notes, exams, or studies.
If the student asks a general question, use your advanced academic knowledge to provide a structured, elegant Markdown response. Keep formatting clean with lists, tables, or bold keywords.`;

    const contents = messages.map((msg: { role: string; text: string }) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    const ai = getGeminiClient();
    const aiResponse = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ text: aiResponse.text || 'No response generated.' });
  } catch (error: any) {
    console.error('Error in AI Chat:', error);
    res.status(500).json({ error: error.message || 'An error occurred while calling the Gemini API.' });
  }
});

// Database Seeding Helper for new users
async function seedUserData(userId: string) {
  // 1. Seed profiles table
  const { data: profile } = await supabase.from('profiles').select('id').eq('id', userId).single();
  if (!profile) {
    const { data: authUser } = await supabase.auth.admin.getUserById(userId);
    await supabase.from('profiles').insert({
      id: userId,
      name: authUser?.user?.user_metadata?.name || 'Alex Chen',
      school: authUser?.user?.user_metadata?.school || 'Stanford University',
    });
  }

  // 2. Seed Subjects
  const subjectsData = [
    { id: 'sub-1', name: 'Physics & Signals', code: 'PHYS 301', color: 'primary' },
    { id: 'sub-2', name: 'AI & Machine Learning', code: 'CS 420', color: 'secondary' },
    { id: 'sub-3', name: 'Operating Systems', code: 'CS 310', color: 'tertiary' },
    { id: 'sub-4', name: 'Microeconomics', code: 'ECON 101', color: 'primary' },
    { id: 'sub-5', name: 'Computer Architecture', code: 'CS 220', color: 'secondary' },
    { id: 'sub-6', name: 'Software Engineering', code: 'CS 490', color: 'tertiary' },
    { id: 'sub-7', name: 'Data Structures', code: 'CS 201', color: 'primary' },
    { id: 'sub-8', name: 'Discrete Mathematics', code: 'MATH 150', color: 'secondary' },
  ].map(s => ({ ...s, user_id: userId }));
  
  await supabase.from('subjects').insert(subjectsData);

  // 3. Seed Notes
  const notesData = [
    {
      id: 'note-1',
      title: 'Digital Signal Processing Note',
      content: `# Digital Signal Processing Notes - Week 8\n\n## Fast Fourier Transform (FFT)\nThe Fast Fourier Transform (FFT) is an algorithm that computes the Discrete Fourier Transform (DFT) of a sequence, or its inverse (IDFT). Fourier analysis converts a signal from its original domain (often time or space) to a representation in the frequency domain and vice versa.\n\n### Key Equations\nThe Discrete Fourier Transform is defined by the formula:\n$$X_k = \\sum_{n=0}^{N-1} x_n e^{-i 2 \\pi k n / N}$$\n\n### Applications\n* Audio signal processing & compression (MP3)\n* Image processing (JPEG filtering)\n* Communications (OFDM modulation in 5G and Wi-Fi)\n* Radar and sonar signal detection\n`,
      subject_id: 'sub-1',
    },
    {
      id: 'note-2',
      title: 'Lecture 12: Neural Networks',
      content: `# Lecture 12: Neural Networks & Backpropagation\n\n## Introduction to Multi-Layer Perceptrons (MLPs)\nAn MLP consists of at least three layers of nodes: an input layer, a hidden layer, and an output layer. Except for the input nodes, each node is a neuron that uses a nonlinear activation function.\n\n### Activation Functions\n* **Sigmoid**: $f(x) = \\frac{1}{1 + e^{-x}}$\n* **ReLU (Rectified Linear Unit)**: $f(x) = \\max(0, x)$\n* **GELU**: Increasingly popular in transformer networks.\n\n### Backpropagation Algorithm\nBackpropagation is the primary method used to train artificial neural networks by calculating the gradient of the loss function with respect to the weights. It utilizes the Chain Rule of calculus recursively:\n\n$$\\frac{\\partial L}{\\partial w_{ij}} = \\frac{\\partial L}{\\partial a_j} \\cdot \\frac{\\partial a_j}{\\partial z_j} \\cdot \\frac{\\partial z_j}{\\partial w_{ij}}$$\n`,
      subject_id: 'sub-2',
    },
    {
      id: 'note-3',
      title: 'Microeconomics Review',
      content: `# Microeconomics Midterm Review - Core Concepts\n\n## Supply and Demand Equilibrium\nAt equilibrium, quantity demanded equals quantity supplied ($Q_d = Q_s$). Any shift in market forces shifts this equilibrium price ($P^*$) and quantity ($Q^*$).\n\n### Price Elasticity of Demand (PED)\nMeasures the responsiveness of the quantity demanded of a good or service to a change in its price:\n$$\\epsilon = \\frac{\\% \\Delta Q_d}{\\% \\Delta P}$$\n\n* **Elastic ($\\epsilon > 1$)**: High responsiveness to price changes (e.g., luxury items).\n* **Inelastic ($\\epsilon < 1$)**: Low responsiveness (e.g., insulin, basic electricity).\n\n### Consumer and Producer Surplus\n* **Consumer Surplus**: The difference between the maximum price a consumer is willing to pay and the actual price they pay.\n* **Producer Surplus**: The difference between the actual price and the minimum price a producer is willing to accept.\n`,
      subject_id: 'sub-4',
    },
    {
      id: 'note-4',
      title: 'Operating System Processes & Threads',
      content: `# Operating Systems: Processes vs Threads\n\n## Definitions\n* **Process**: A program in execution. It is an independent execution unit with its own virtual address space, file descriptors, and security context.\n* **Thread**: The smallest unit of execution that an OS can schedule. Threads of the same process share its code, data, and system resources but have their own call stack, registers, and program counter.\n\n## Process Control Block (PCB)\nThe OS kernel maintains a data structure for each process called the PCB containing:\n1. Process state (Ready, Running, Blocked, etc.)\n2. Program counter\n3. CPU registers\n4. Memory management information\n5. Accounting and I/O status\n`,
      subject_id: 'sub-3',
    }
  ].map(n => ({ ...n, user_id: userId }));
  
  await supabase.from('notes').insert(notesData);

  // 4. Seed Certificates
  const certificatesData = [
    { id: 'cert-1', title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', issue_date: '2026-07-03', category: 'Cloud Computing', verified: true, file_size: '1.2 MB' },
    { id: 'cert-2', title: 'Neural Networks and Deep Learning', issuer: 'DeepLearning.AI', issue_date: '2026-06-15', category: 'Artificial Intelligence', verified: true, file_size: '850 KB' },
    { id: 'cert-3', title: 'Google UX Design Specialization', issuer: 'Coursera & Google', issue_date: '2026-05-10', category: 'User Experience', verified: true, file_size: '2.4 MB' },
    { id: 'cert-4', title: 'Certified Kubernetes Administrator (CKA)', issuer: 'The Linux Foundation', issue_date: '2026-04-01', category: 'DevOps', verified: true, file_size: '1.5 MB' },
    { id: 'cert-5', title: 'Professional Scrum Master I', issuer: 'Scrum.org', issue_date: '2026-02-18', category: 'Management', verified: true, file_size: '920 KB' },
  ].map(c => ({ ...c, user_id: userId }));
  
  await supabase.from('certificates').insert(certificatesData);

  // 5. Seed Courses
  const coursesData = [
    { id: 'course-1', name: 'Digital Signal Processing', code: 'PHYS 301', credits: 4, grade: 'A', semester: 'Fall Semester 2024', status: 'active' },
    { id: 'course-2', name: 'AI & Machine Learning', code: 'CS 420', credits: 4, grade: 'A-', semester: 'Fall Semester 2024', status: 'active' },
    { id: 'course-3', name: 'Operating Systems', code: 'CS 310', credits: 4, grade: 'B+', semester: 'Fall Semester 2024', status: 'active' },
    { id: 'course-4', name: 'Microeconomics', code: 'ECON 101', credits: 3, grade: 'A', semester: 'Fall Semester 2024', status: 'active' },
    { id: 'course-5', name: 'Database Systems', code: 'CS 240', credits: 3, grade: 'A', semester: 'Summer Semester 2024', status: 'completed' },
    { id: 'course-6', name: 'Computer Networks', code: 'CS 330', credits: 4, grade: 'A-', semester: 'Summer Semester 2024', status: 'completed' },
    { id: 'course-7', name: 'Automata Theory', code: 'CS 360', credits: 3, grade: 'B', semester: 'Summer Semester 2024', status: 'completed' },
    { id: 'course-8', name: 'Data Structures & Algorithms', code: 'CS 201', credits: 4, grade: 'A', semester: 'Spring Semester 2024', status: 'completed' },
    { id: 'course-9', name: 'Discrete Mathematics', code: 'MATH 150', credits: 3, grade: 'A', semester: 'Spring Semester 2024', status: 'completed' },
    { id: 'course-10', name: 'Computer Organization', code: 'CS 220', credits: 4, grade: 'B+', semester: 'Spring Semester 2024', status: 'completed' },
    { id: 'course-11', name: 'Distributed Systems', code: 'CS 450', credits: 4, semester: 'Spring Semester 2025', status: 'upcoming' },
    { id: 'course-12', name: 'Compiler Construction', code: 'CS 440', credits: 4, semester: 'Spring Semester 2025', status: 'upcoming' },
  ].map(c => ({ ...c, user_id: userId }));
  
  await supabase.from('courses').insert(coursesData);

  // 6. Seed Assignments
  const assignmentsData = [
    { id: 'ass-1', title: 'OS Lab Assignment 4', course_id: 'course-3', due_date: new Date('2026-07-02').toISOString(), status: 'submitted' },
    { id: 'ass-2', title: 'DSP Matlab Filter Design', course_id: 'course-1', due_date: new Date('2026-07-06').toISOString(), status: 'pending' },
    { id: 'ass-3', title: 'Backpropagation Calculus Exercise', course_id: 'course-2', due_date: new Date('2026-07-08').toISOString(), status: 'pending' },
    { id: 'ass-4', title: 'Microeconomics Problem Set 5', course_id: 'course-4', due_date: new Date('2026-07-12').toISOString(), status: 'pending' },
    { id: 'ass-5', title: 'Thesis Draft v1', course_id: 'course-2', due_date: new Date('2026-07-03T20:00:00.000Z').toISOString(), status: 'pending' },
  ].map(a => ({ ...a, user_id: userId }));
  
  await supabase.from('assignments').insert(assignmentsData);

  // 7. Seed Activities
  const activitiesData = [
    { id: 'act-1', type: 'note', title: 'Digital Signal Processing Note', detail: 'Added in Physics', time_ago: '2 hours ago', timestamp: Date.now() - 7200000 },
    { id: 'act-2', type: 'certificate', title: 'AWS Certified Cloud Practitioner', detail: 'Verified Certificate', time_ago: '5 hours ago', timestamp: Date.now() - 18000000 },
    { id: 'act-3', type: 'note', title: 'Lecture 12: Neural Networks', detail: 'Added in AI & ML', time_ago: 'Yesterday', timestamp: Date.now() - 86400000 },
    { id: 'act-4', type: 'assignment', title: 'OS Lab Assignment 4', detail: 'Submitted', time_ago: '1 day ago', timestamp: Date.now() - 95000000 },
    { id: 'act-5', type: 'note', title: 'Microeconomics Review', detail: 'Modified', time_ago: '2 days ago', timestamp: Date.now() - 172800000 },
  ].map(act => ({ ...act, user_id: userId }));
  
  await supabase.from('activities').insert(activitiesData);

  // 8. Seed Marksheet records
  const marksheetData = [
    { id: 'm-1', semester: 'Fall Semester 2024', course_name: 'Digital Signal Processing', course_code: 'PHYS 301', grade: 'A', marks: 94, credits: 4 },
    { id: 'm-2', semester: 'Fall Semester 2024', course_name: 'Neural Networks & ML', course_code: 'CS 420', grade: 'A-', marks: 91, credits: 3 },
    { id: 'm-3', semester: 'Fall Semester 2024', course_name: 'Operating Systems', course_code: 'CS 310', grade: 'B+', marks: 87, credits: 4 },
    { id: 'm-4', semester: 'Fall Semester 2024', course_name: 'Microeconomics Theory', course_code: 'ECON 101', grade: 'A', marks: 96, credits: 3 },
    { id: 'm-5', semester: 'Summer Semester 2024', course_name: 'Discrete Mathematics', course_code: 'MATH 150', grade: 'A', marks: 95, credits: 4 },
    { id: 'm-6', semester: 'Summer Semester 2024', course_name: 'Data Structures', course_code: 'CS 201', grade: 'A', marks: 93, credits: 4 }
  ].map(m => ({ ...m, user_id: userId }));
  
  await supabase.from('marksheet_records').insert(marksheetData);

  // 9. Seed Personal documents
  const docsData = [
    { id: 'd-1', name: 'Official Student Photo ID.pdf', category: 'Identity', upload_date: '2026-06-15', file_size: '1.2 MB', file_type: 'PDF', status: 'Verified', description: 'Academic student identity card valid for 2024-2027.' },
    { id: 'd-2', name: 'University Enrollment Certificate 2025.pdf', category: 'Academic', upload_date: '2026-06-20', file_size: '850 KB', file_type: 'PDF', status: 'Verified', description: 'Certified enrollment letter issued by the office of registrar.' },
    { id: 'd-3', name: 'Summer Internship Offer Letter.pdf', category: 'Employment', upload_date: '2026-06-28', file_size: '1.8 MB', file_type: 'PDF', status: 'Pending Review', description: 'Research intern offer letter from DeepMind technologies.' }
  ].map(d => ({ ...d, user_id: userId }));
  
  await supabase.from('personal_documents').insert(docsData);

  // 10. Seed Study progress
  const progressData = [
    { day: 'Mon', hours: 4.5, completed_tasks: 3 },
    { day: 'Tue', hours: 5.2, completed_tasks: 4 },
    { day: 'Wed', hours: 3.0, completed_tasks: 2 },
    { day: 'Thu', hours: 6.8, completed_tasks: 5 },
    { day: 'Fri', hours: 4.0, completed_tasks: 3 },
    { day: 'Sat', hours: 8.5, completed_tasks: 7 },
    { day: 'Sun', hours: 6.0, completed_tasks: 5 }
  ].map(p => ({ ...p, user_id: userId }));
  
  await supabase.from('study_progress').insert(progressData);
  
  console.log(`Seeding complete for user: ${userId}`);
}

export default app;
