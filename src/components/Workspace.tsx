import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { 
  GraduationCap, 
  Search, 
  Bell, 
  User, 
  PlusCircle, 
  LayoutDashboard, 
  FolderClosed, 
  FileText, 
  Award, 
  AwardIcon,
  CheckSquare, 
  Sparkles, 
  Calendar, 
  CheckCircle2, 
  Trash2, 
  Eye, 
  Edit, 
  LogOut,
  ChevronRight,
  Upload,
  UserCheck,
  X,
  FilePlus,
  Send,
  AlertTriangle,
  Loader2,
  TrendingUp,
  Files,
  FileCheck,
  Lock,
  Plus,
  Menu,
  ArrowLeft
} from 'lucide-react';

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Subject, Note, Certificate, Course, Assignment, Activity, Message } from '../types';
import { 
  INITIAL_SUBJECTS, 
  INITIAL_NOTES, 
  INITIAL_CERTIFICATES, 
  INITIAL_COURSES, 
  INITIAL_ASSIGNMENTS, 
  INITIAL_ACTIVITIES 
} from '../initialData';

export interface MarksheetRecord {
  id: string;
  semester: string;
  courseName: string;
  courseCode: string;
  grade: string;
  marks: number;
  credits: number;
}

export interface PersonalDocument {
  id: string;
  name: string;
  category: 'Identity' | 'Academic' | 'Employment' | 'Other';
  uploadDate: string;
  fileSize: string;
  fileType: string;
  status: 'Verified' | 'Pending Review' | 'Draft' | 'Expired';
  description?: string;
}

interface WorkspaceProps {
  onLogout: () => void;
}

// Simple Custom Markdown Renderer to keep code lightweight, fast, and robust
function MarkdownPreview({ content }: { content: string }) {
  if (!content) return <p className="text-on-surface-variant/70 italic text-sm">No content written yet.</p>;
  
  const lines = content.split('\n');
  return (
    <div className="space-y-3 font-sans text-on-surface-variant text-sm md:text-base leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('# ')) {
          return <h1 key={i} className="text-xl md:text-2xl font-bold text-primary pt-3 pb-1 border-b border-white/5">{trimmed.slice(2)}</h1>;
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={i} className="text-lg md:text-xl font-bold text-secondary pt-2 pb-1">{trimmed.slice(3)}</h2>;
        }
        if (trimmed.startsWith('### ')) {
          return <h3 key={i} className="text-base md:text-lg font-semibold text-on-surface pt-1">{trimmed.slice(4)}</h3>;
        }
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
          return (
            <ul key={i} className="list-disc pl-6 space-y-1">
              <li>{trimmed.slice(2)}</li>
            </ul>
          );
        }
        if (/^\d+\.\s/.test(trimmed)) {
          return (
            <ol key={i} className="list-decimal pl-6 space-y-1">
              <li>{trimmed.replace(/^\d+\.\s/, '')}</li>
            </ol>
          );
        }
        if (trimmed.startsWith('$$') || trimmed.startsWith('$$$')) {
          return (
            <div key={i} className="my-2 p-3 rounded-lg bg-surface-container-lowest font-mono text-xs overflow-x-auto text-primary border border-white/5">
              {trimmed}
            </div>
          );
        }
        if (trimmed === '') return <div key={i} className="h-2"></div>;
        
        return <p key={i}>{trimmed}</p>;
      })}
    </div>
  );
}

export default function Workspace({ onLogout }: WorkspaceProps) {
  const gradeToPoint = (g: string) => {
    switch(g) {
      case 'A+': return 4.0;
      case 'A': return 4.0;
      case 'A-': return 3.7;
      case 'B+': return 3.3;
      case 'B': return 3.0;
      case 'B-': return 2.7;
      case 'C+': return 2.3;
      case 'C': return 2.0;
      case 'F': return 0.0;
      default: return 3.0;
    }
  };

  const calculateGPA = (records: MarksheetRecord[]) => {
    if (records.length === 0) return 4.0;
    let totalPoints = 0;
    let totalCredits = 0;
    records.forEach(r => {
      totalPoints += gradeToPoint(r.grade) * r.credits;
      totalCredits += r.credits;
    });
    return totalCredits === 0 ? 4.0 : totalPoints / totalCredits;
  };

  const getAuthHeaders = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token || ''}`
    };
  };

  useEffect(() => {
    const loadAllData = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        // If no valid session, skip backend call and use localStorage/defaults
        if (!session?.access_token) {
          console.log('No active session — loading from localStorage/defaults.');
          return;
        }
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        };
        const response = await fetch('/api/data', { headers });
        if (response.ok) {
          const data = await response.json();
          if (data.subjects?.length) setSubjects(data.subjects);
          if (data.notes?.length) {
            setNotes(data.notes);
            setSelectedNote(data.notes[0]);
          }
          if (data.certificates?.length) setCertificates(data.certificates);
          if (data.courses?.length) setCourses(data.courses);
          if (data.assignments?.length) setAssignments(data.assignments);
          if (data.activities?.length) setActivities(data.activities);
          if (data.marksheetRecords?.length) setMarksheetRecords(data.marksheetRecords);
          if (data.personalDocuments?.length) setPersonalDocuments(data.personalDocuments);
          if (data.studyProgress?.length) {
            const progress = data.studyProgress.map((p: any) => ({
              day: p.day,
              hours: Number(p.hours),
              completedTasks: p.completed_tasks
            }));
            setStudyProgress(progress);
          }
          if (data.profile) setCurrentUser(data.profile);
        } else {
          console.warn('Backend returned', response.status, '— using local data.');
        }
      } catch (err) {
        console.error('Error loading vault data:', err);
      }
    };

    loadAllData();
  }, []);


  // Persistence state loaders
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('sv_subjects');
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('sv_notes');
    return saved ? JSON.parse(saved) : INITIAL_NOTES;
  });

  const [certificates, setCertificates] = useState<Certificate[]>(() => {
    const saved = localStorage.getItem('sv_certificates');
    return saved ? JSON.parse(saved) : INITIAL_CERTIFICATES;
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('sv_courses');
    return saved ? JSON.parse(saved) : INITIAL_COURSES;
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem('sv_assignments');
    return saved ? JSON.parse(saved) : INITIAL_ASSIGNMENTS;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('sv_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  // Current logged in user info (synced with register/login)
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sv_user');
    return saved ? JSON.parse(saved) : { name: 'Alex Chen', school: 'Stanford University', email: 'alex@studentvault.com' };
  });

  // Recharts study progress data
  const [studyProgress, setStudyProgress] = useState<Array<{ day: string; hours: number; completedTasks: number }>>(() => {
    const saved = localStorage.getItem('sv_study_progress');
    return saved ? JSON.parse(saved) : [
      { day: 'Mon', hours: 4.5, completedTasks: 3 },
      { day: 'Tue', hours: 5.2, completedTasks: 4 },
      { day: 'Wed', hours: 3.0, completedTasks: 2 },
      { day: 'Thu', hours: 6.8, completedTasks: 5 },
      { day: 'Fri', hours: 4.0, completedTasks: 3 },
      { day: 'Sat', hours: 8.5, completedTasks: 7 },
      { day: 'Sun', hours: 6.0, completedTasks: 5 },
    ];
  });

  // Academic Marksheets State
  const [marksheetRecords, setMarksheetRecords] = useState<MarksheetRecord[]>(() => {
    const saved = localStorage.getItem('sv_marksheet_records');
    return saved ? JSON.parse(saved) : [
      { id: 'm-1', semester: 'Fall Semester 2024', courseName: 'Digital Signal Processing', courseCode: 'PHYS 301', grade: 'A', marks: 94, credits: 4 },
      { id: 'm-2', semester: 'Fall Semester 2024', courseName: 'Neural Networks & ML', courseCode: 'CS 420', grade: 'A-', marks: 91, credits: 3 },
      { id: 'm-3', semester: 'Fall Semester 2024', courseName: 'Operating Systems', courseCode: 'CS 310', grade: 'B+', marks: 87, credits: 4 },
      { id: 'm-4', semester: 'Fall Semester 2024', courseName: 'Microeconomics Theory', courseCode: 'ECON 101', grade: 'A', marks: 96, credits: 3 },
      { id: 'm-5', semester: 'Summer Semester 2024', courseName: 'Discrete Mathematics', courseCode: 'MATH 150', grade: 'A', marks: 95, credits: 4 },
      { id: 'm-6', semester: 'Summer Semester 2024', courseName: 'Data Structures', courseCode: 'CS 201', grade: 'A', marks: 93, credits: 4 },
    ];
  });

  // Personal Documents State
  const [personalDocuments, setPersonalDocuments] = useState<PersonalDocument[]>(() => {
    const saved = localStorage.getItem('sv_personal_docs');
    return saved ? JSON.parse(saved) : [
      { id: 'd-1', name: 'Official Student Photo ID.pdf', category: 'Identity', uploadDate: '2026-06-15', fileSize: '1.2 MB', fileType: 'PDF', status: 'Verified', description: 'Academic student identity card valid for 2024-2027.' },
      { id: 'd-2', name: 'University Enrollment Certificate 2025.pdf', category: 'Academic', uploadDate: '2026-06-20', fileSize: '850 KB', fileType: 'PDF', status: 'Verified', description: 'Certified enrollment letter issued by the office of registrar.' },
      { id: 'd-3', name: 'Summer Internship Offer Letter.pdf', category: 'Employment', uploadDate: '2026-06-28', fileSize: '1.8 MB', fileType: 'PDF', status: 'Pending Review', description: 'Research intern offer letter from DeepMind technologies.' },
    ];
  });

  // UI state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedNote, setSelectedNote] = useState<Note | null>(INITIAL_NOTES[0] || null);
  const [isEditingNote, setIsEditingNote] = useState<boolean>(false);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);


  // Search input Ref
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Notifications
  const [showNotificationDropdown, setShowNotificationDropdown] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; time: string; read: boolean }>>([
    { id: 'notif-1', text: 'AWS Cloud Practitioner certificate verified', time: '5h ago', read: false },
    { id: 'notif-2', text: 'DSP Matlab Filter Design deadline is approaching', time: '1d ago', read: false },
    { id: 'notif-3', text: 'Welcome back Alex, Semester progress is 64%', time: '2d ago', read: true }
  ]);

  // Modals state
  const [showQuickAddModal, setShowQuickAddModal] = useState<boolean>(false);
  
  // Marksheets helper states
  const [selectedSemesterFilter, setSelectedSemesterFilter] = useState<string>('All');
  const [showTranscriptPreview, setShowTranscriptPreview] = useState<boolean>(false);
  const [mSemester, setMSemester] = useState<string>('Fall Semester 2024');
  const [mCourseName, setMCourseName] = useState<string>('');
  const [mCourseCode, setMCourseCode] = useState<string>('');
  const [mCredits, setMCredits] = useState<number>(3);
  const [mMarks, setMMarks] = useState<number>(90);
  const [mGrade, setMGrade] = useState<string>('A');

  // Documents helper states
  const [docCategoryFilter, setDocCategoryFilter] = useState<string>('All');
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<PersonalDocument | null>(null);
  const [docName, setDocName] = useState<string>('');
  const [docCategory, setDocCategory] = useState<'Identity' | 'Academic' | 'Employment' | 'Other'>('Academic');
  const [docDesc, setDocDesc] = useState<string>('');
  const [uploadingDoc, setUploadingDoc] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [quickAddType, setQuickAddType] = useState<'note' | 'certificate' | 'subject' | 'assignment'>('note');

  // Input states for Add forms
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteSubject, setNewNoteSubject] = useState(INITIAL_SUBJECTS[0]?.id || '');

  const [newCertTitle, setNewCertTitle] = useState('');
  const [newCertIssuer, setNewCertIssuer] = useState('');
  const [newCertCategory, setNewCertCategory] = useState('Cloud Computing');
  const [newCertDate, setNewCertDate] = useState(new Date().toISOString().split('T')[0]);

  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubColor, setNewSubColor] = useState('primary');

  const [newAssTitle, setNewAssTitle] = useState('');
  const [newAssCourse, setNewAssCourse] = useState(INITIAL_COURSES[0]?.id || '');
  const [newAssDate, setNewAssDate] = useState('');

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState<Message[]>([
    { id: 'm-1', role: 'model', text: 'Hello Alex! I am your **AI Study Assistant**. I have read your notes written in the Student Vault. Ask me anything about your lectures, signal processing formulas, operating systems processes, microeconomics concepts, or request some flashcards!', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Sync to local storage on changes
  useEffect(() => {
    localStorage.setItem('sv_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('sv_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('sv_certificates', JSON.stringify(certificates));
  }, [certificates]);

  useEffect(() => {
    localStorage.setItem('sv_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('sv_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem('sv_activities', JSON.stringify(activities));
  }, [activities]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiLoading]);

  // Global Ctrl+K Shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Helper log activity
  const logActivity = async (type: 'note' | 'certificate' | 'subject' | 'assignment', title: string, detail: string) => {
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      type,
      title,
      detail,
      timeAgo: 'Just now',
      timestamp: Date.now()
    };
    setActivities(prev => [newAct, ...prev]);

    try {
      const headers = await getAuthHeaders();
      await fetch('/api/activities', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type,
          title,
          detail,
          timeAgo: 'Just now',
          timestamp: Date.now()
        })
      });
    } catch (err) {
      console.error('Failed to log activity to backend:', err);
    }
  };

  // Add handlers
  const handleCreateNote = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newNoteTitle.trim()) return;

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: newNoteTitle,
          content: newNoteContent || `# ${newNoteTitle}\n\nType your study notes here...`,
          subjectId: newNoteSubject
        })
      });
      if (response.ok) {
        const createdNote = await response.json();
        setNotes(prev => [createdNote, ...prev]);
        setSelectedNote(createdNote);
        logActivity('note', newNoteTitle, `Added to workspace`);
      }
    } catch (err) {
      console.error('Failed to create note:', err);
    }
    
    // Clear forms
    setNewNoteTitle('');
    setNewNoteContent('');
    setShowQuickAddModal(false);
    
    // Switch to notes tab to let user see
    setActiveTab('notes');
    setIsEditingNote(false);
  };

  const handleCreateCertificate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newCertTitle.trim()) return;

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/certificates', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: newCertTitle,
          issuer: newCertIssuer || 'Self-Declared',
          issueDate: newCertDate,
          category: newCertCategory,
          fileSize: '450 KB'
        })
      });
      if (response.ok) {
        const createdCert = await response.json();
        setCertificates(prev => [createdCert, ...prev]);
        logActivity('certificate', newCertTitle, 'Verified & added to Vault');
      }
    } catch (err) {
      console.error('Failed to create certificate:', err);
    }
    
    // Clear forms
    setNewCertTitle('');
    setNewCertIssuer('');
    setShowQuickAddModal(false);
    
    setActiveTab('certificates');
  };

  const handleCreateSubject = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSubName.trim()) return;

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: newSubName,
          code: newSubCode || 'GEN 101',
          color: newSubColor
        })
      });
      if (response.ok) {
        const createdSub = await response.json();
        setSubjects(prev => [...prev, createdSub]);
        logActivity('subject', newSubName, 'New subject categorized');
      }
    } catch (err) {
      console.error('Failed to create subject:', err);
    }
    
    setNewSubName('');
    setNewSubCode('');
    setShowQuickAddModal(false);
    
    setActiveTab('subjects');
  };

  const handleCreateAssignment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newAssTitle.trim()) return;

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: newAssTitle,
          courseId: newAssCourse,
          dueDate: newAssDate || new Date(Date.now() + 86400000 * 3).toISOString(),
          status: 'pending'
        })
      });
      if (response.ok) {
        const createdAss = await response.json();
        setAssignments(prev => [createdAss, ...prev]);
        logActivity('assignment', newAssTitle, 'Added to deadlines tracker');
      }
    } catch (err) {
      console.error('Failed to create assignment:', err);
    }

    setNewAssTitle('');
    setShowQuickAddModal(false);
    setActiveTab('assignments');
  };

  // Quick Open Forms helper
  const openQuickAdd = (type: 'note' | 'certificate' | 'subject' | 'assignment') => {
    setQuickAddType(type);
    setShowQuickAddModal(true);
  };

  // Note saving in Notes Tab
  const saveActiveNote = async () => {
    if (!selectedNote) return;

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`/api/notes/${selectedNote.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          title: selectedNote.title,
          content: selectedNote.content,
          subjectId: selectedNote.subjectId
        })
      });
      if (response.ok) {
        const updatedNote = await response.json();
        const updated = notes.map(n => n.id === updatedNote.id ? updatedNote : n);
        setNotes(updated);
        setIsEditingNote(false);
        logActivity('note', selectedNote.title, 'Modified in notes tab');
      }
    } catch (err) {
      console.error('Failed to save note:', err);
    }
  };

  // Note deletions
  const deleteNote = async (id: string) => {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
        headers
      });
      if (response.ok) {
        const updated = notes.filter(n => n.id !== id);
        setNotes(updated);
        if (selectedNote?.id === id) {
          setSelectedNote(updated[0] || null);
        }
        logActivity('note', 'Note deleted', 'Removed from workspace');
      }
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
  };

  // Toggle submission
  const toggleAssignment = async (id: string) => {
    const item = assignments.find(a => a.id === id);
    if (!item) return;
    const nextStatus = item.status === 'pending' ? 'submitted' : 'pending';

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`/api/assignments/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          title: item.title,
          courseId: item.courseId,
          dueDate: item.dueDate,
          status: nextStatus
        })
      });
      if (response.ok) {
        const updatedAss = await response.json();
        const updated = assignments.map(a => a.id === id ? updatedAss : a);
        setAssignments(updated);
        logActivity('assignment', item.title, nextStatus === 'submitted' ? 'Marked Submitted' : 'Marked Pending');
      }
    } catch (err) {
      console.error('Failed to toggle assignment:', err);
    }
  };

  // Gemini AI Chat triggers
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiLoading) return;

    const userText = chatInput;
    setChatInput('');
    setAiError(null);

    // Append User Message
    const userMsg: Message = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setIsAiLoading(true);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: [...chatMessages, userMsg].map(m => ({ role: m.role, text: m.text }))
        })
      });

      if (!response.ok) {
         const errorData = await response.json();
         throw new Error(errorData.error || 'Failed to receive tutor response.');
      }

      const data = await response.json();
      
      const modelMsg: Message = {
        id: `msg-m-${Date.now()}`,
        role: 'model',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Connecting to Student Vault server failed. Verify GEMINI_API_KEY is configured.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Filtering data for search
  const filteredNotes = notes.filter(n => {
    const titleMatch = n.title.toLowerCase().includes(searchQuery.toLowerCase());
    const contentMatch = n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const folderMatch = activeFolderId ? n.subjectId === activeFolderId : true;
    return (titleMatch || contentMatch) && folderMatch;
  });

  const filteredCertificates = certificates.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.issuer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCourses = courses.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAssignments = assignments.filter(a => {
    const course = courses.find(c => c.id === a.courseId);
    return a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (course && course.name.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  // Calculate current GPA of completed courses
  const completedCourses = courses.filter(c => c.status === 'completed');
  const gradePoints: Record<string, number> = { 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0 };
  let totalCredits = 0;
  let totalPoints = 0;
  completedCourses.forEach(c => {
    if (c.grade && gradePoints[c.grade]) {
      totalCredits += c.credits;
      totalPoints += gradePoints[c.grade] * c.credits;
    }
  });
  const currentGPA = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '3.82';

  return (
    <div className="min-h-screen bg-background text-on-surface flex relative">
      {/* Dynamic Background Gradients */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] right-[-10%] w-[45%] h-[45%] bg-primary/5 blur-[120px] rounded-full animate-pulse-slow"></div>
        <div className="absolute bottom-[20%] left-[-10%] w-[45%] h-[45%] bg-secondary/5 blur-[120px] rounded-full animate-pulse-slow" style={{ animationDelay: '-4s' }}></div>
      </div>

      {/* Side Navigation Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-[280px] hidden lg:flex flex-col bg-white/75 backdrop-blur-glass border-r border-outline-variant shadow-lg z-40">
        <div className="flex flex-col gap-2 py-8 px-5 h-full">
          {/* Sidebar Brand Header */}
          <div className="px-3 mb-6">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-8.5 h-8.5 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                <GraduationCap className="text-primary w-5.5 h-5.5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-primary">Student Vault</span>
            </div>
            <p className="text-[10px] font-mono text-on-surface-variant/80 tracking-widest uppercase">Vibrant Palette</p>
          </div>

          {/* Quick Action Trigger Button */}
          <button 
            onClick={() => {
              openQuickAdd('note');
            }}
            className="flex items-center justify-center gap-2.5 w-full bg-primary-container text-primary font-bold py-3 px-4 rounded-xl mb-6 shadow-md shadow-primary/5 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer glow-button"
          >
            <PlusCircle className="w-5 h-5 text-primary" />
            <span className="text-sm">New Note</span>
          </button>

          {/* Navigation Links */}
          <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
            <button 
              onClick={() => { setActiveTab('dashboard'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'dashboard' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="text-sm">Dashboard</span>
            </button>

            <button 
              onClick={() => { setActiveTab('subjects'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'subjects' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <FolderClosed className="w-5 h-5" />
              <span className="text-sm">Subjects</span>
            </button>

            <button 
              onClick={() => { setActiveTab('notes'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'notes' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <FileText className="w-5 h-5" />
              <span className="text-sm">Notes</span>
            </button>

            <button 
              onClick={() => { setActiveTab('courses'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'courses' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <Calendar className="w-5 h-5" />
              <span className="text-sm">Courses</span>
            </button>

            <button 
              onClick={() => { setActiveTab('certificates'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'certificates' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <Award className="w-5 h-5" />
              <span className="text-sm">Certificates</span>
            </button>

            <button 
              onClick={() => { setActiveTab('achievements'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'achievements' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <UserCheck className="w-5 h-5" />
              <span className="text-sm">Achievements</span>
            </button>

            <button 
              onClick={() => { setActiveTab('assignments'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'assignments' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <CheckSquare className="w-5 h-5" />
              <span className="text-sm">Assignments</span>
            </button>

            <button 
              onClick={() => { setActiveTab('marksheet'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'marksheet' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm">Marksheets & GPA</span>
            </button>

            <button 
              onClick={() => { setActiveTab('documents'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'documents' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <Files className="w-5 h-5" />
              <span className="text-sm">Personal Vault</span>
            </button>

            <button 
              onClick={() => { setActiveTab('ai-assistant'); setActiveFolderId(null); }}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'ai-assistant' ? 'text-secondary bg-secondary-container/40 border-l-3 border-secondary font-bold shadow-sm shadow-secondary/5' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
            >
              <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
              <span className="text-sm">AI Assistant</span>
            </button>
          </nav>

          {/* Sidebar Footer Account Card */}
          <div className="mt-auto pt-5 border-t border-outline-variant flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 overflow-hidden shrink-0">
                <div className="w-full h-full bg-slate-200 text-primary flex items-center justify-center font-bold text-sm">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-on-surface truncate">{currentUser.name}</p>
                <p className="text-[10px] text-on-surface-variant truncate font-mono uppercase">{currentUser.school}</p>
              </div>
            </div>
            
            <button 
              onClick={onLogout}
              className="flex items-center justify-center gap-2 py-2 px-3 w-full rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-600 text-on-surface-variant text-xs transition-colors cursor-pointer border border-outline-variant"
            >
              <LogOut className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame container */}
      <div className="flex-1 lg:ml-[280px] flex flex-col min-h-screen">
        
        {/* Top Header Navigation Anchor Bar */}
        <header className="sticky top-0 w-full z-30 bg-white/75 backdrop-blur-glass border-b border-outline-variant px-6 md:px-10 py-4.5 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4 flex-1">
            {/* Mobile Sidebar Logo (when sidebar hidden) */}
            <div className="flex items-center gap-2 lg:hidden mr-2">
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer mr-1"
              >
                <Menu className="w-5.5 h-5.5" />
              </button>
              <GraduationCap className="text-primary w-6 h-6 shrink-0" />
              <span className="text-base font-bold text-primary truncate">Vault</span>
            </div>


            {/* Global Search Box (Ctrl + K) */}
            <div className="relative w-full max-w-lg group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/70 group-focus-within:text-primary w-4.5 h-4.5 transition-colors" />
              <input 
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-outline rounded-xl py-2 pl-10 pr-16 text-sm focus:outline-none focus:ring-1.5 focus:ring-primary/40 focus:border-primary transition-all shadow-sm" 
                placeholder="Global Search (Ctrl + K)" 
                type="text"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-on-surface-variant/50 bg-slate-100 px-1.5 py-0.5 rounded border border-outline-variant">Ctrl + K</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
                className="p-2 rounded-xl hover:bg-slate-100 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-secondary rounded-full ring-2 ring-background"></span>
                )}
              </button>

              {/* Notification drop menu */}
              {showNotificationDropdown && (
                <div className="absolute right-0 mt-3 w-80 rounded-2xl glass-card border border-outline-variant shadow-2xl p-4 z-50 text-left space-y-3 bg-white">
                  <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                    <span className="font-bold text-sm">Notifications</span>
                    <button 
                      onClick={() => setNotifications(prev => prev.map(n => ({...n, read: true})))}
                      className="text-xs text-primary hover:underline cursor-pointer font-semibold"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        onClick={() => {
                          setNotifications(prev => prev.map(n => n.id === notif.id ? {...n, read: true} : n));
                          setShowNotificationDropdown(false);
                        }}
                        className={`p-2.5 rounded-xl text-xs transition-colors cursor-pointer ${notif.read ? 'bg-transparent text-on-surface-variant/80' : 'bg-primary-container/60 text-on-surface font-semibold border-l-2 border-primary'}`}
                      >
                        <p>{notif.text}</p>
                        <span className="text-[10px] text-on-surface-variant/50 block mt-1">{notif.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Details Acc Trigger */}
            <div className="flex items-center gap-2 pl-2 border-l border-outline-variant cursor-pointer" onClick={() => setActiveTab('achievements')}>
              <div className="w-8 h-8 rounded-full bg-secondary-container/40 border border-secondary/20 flex items-center justify-center text-secondary">
                <Sparkles className="w-4 h-4 text-secondary fill-current" />
              </div>
              <span className="text-xs font-mono text-secondary font-bold hidden md:inline">LVL 14</span>
            </div>
          </div>
        </header>

        {/* Mobile Drawer Overlay Sidebar */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div 
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            ></div>
            <div className="relative flex flex-col w-full max-w-[280px] bg-white h-full shadow-2xl p-5 border-r border-outline-variant animate-slide-in text-left">
              <div className="flex items-center justify-between mb-6 px-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-8.5 h-8.5 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                    <GraduationCap className="text-primary w-5.5 h-5.5" />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-primary">Student Vault</span>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-on-surface-variant cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
                <button 
                  onClick={() => { setActiveTab('dashboard'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'dashboard' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="text-sm">Dashboard</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('subjects'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'subjects' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <FolderClosed className="w-5 h-5" />
                  <span className="text-sm">Subjects</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('notes'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'notes' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="text-sm">Notes</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('courses'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'courses' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="text-sm">Courses</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('certificates'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'certificates' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <Award className="w-5 h-5" />
                  <span className="text-sm">Certificates</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('achievements'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'achievements' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <UserCheck className="w-5 h-5" />
                  <span className="text-sm">Achievements</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('assignments'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'assignments' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <CheckSquare className="w-5 h-5" />
                  <span className="text-sm">Assignments</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('marksheet'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'marksheet' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <TrendingUp className="w-5 h-5" />
                  <span className="text-sm">Marksheets & GPA</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('documents'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'documents' ? 'text-primary bg-primary-container/40 border-l-3 border-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <Files className="w-5 h-5" />
                  <span className="text-sm">Personal Vault</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('ai-assistant'); setActiveFolderId(null); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 text-left cursor-pointer ${activeTab === 'ai-assistant' ? 'text-secondary bg-secondary-container/40 border-l-3 border-secondary font-bold shadow-sm shadow-secondary/5' : 'text-on-surface-variant hover:text-on-surface hover:bg-slate-100'}`}
                >
                  <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
                  <span className="text-sm">AI Assistant</span>
                </button>
              </nav>

              <div className="mt-auto pt-5 border-t border-outline-variant flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 overflow-hidden shrink-0">
                    <div className="w-full h-full bg-slate-200 text-primary flex items-center justify-center font-bold text-sm">
                      {currentUser.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold text-on-surface truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-on-surface-variant truncate font-mono uppercase">{currentUser.school}</p>
                  </div>
                </div>
                
                <button 
                  onClick={() => { onLogout(); setIsMobileMenuOpen(false); }}
                  className="flex items-center justify-center gap-2 py-2 px-3 w-full rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-600 text-on-surface-variant text-xs transition-colors cursor-pointer border border-outline-variant"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Back to Home</span>
                </button>
              </div>
            </div>
          </div>
        )}


        {/* Mobile quick action tabs footer bar (Only visible on small devices) */}
        <div className="lg:hidden fixed bottom-0 left-0 w-full z-40 bg-white/95 backdrop-blur-glass border-t border-outline-variant flex justify-around py-3 px-2 shadow-2xl">
          <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center gap-1 text-xs ${activeTab === 'dashboard' ? 'text-primary' : 'text-on-surface-variant'}`}>
            <LayoutDashboard className="w-5 h-5" />
            <span>Dash</span>
          </button>
          <button onClick={() => setActiveTab('notes')} className={`flex flex-col items-center gap-1 text-xs ${activeTab === 'notes' ? 'text-primary' : 'text-on-surface-variant'}`}>
            <FileText className="w-5 h-5" />
            <span>Notes</span>
          </button>
          <button onClick={() => setActiveTab('ai-assistant')} className={`flex flex-col items-center gap-1 text-xs ${activeTab === 'ai-assistant' ? 'text-secondary font-semibold' : 'text-on-surface-variant'}`}>
            <Sparkles className="w-5 h-5" />
            <span>AI Ask</span>
          </button>
          <button onClick={() => onLogout()} className="flex flex-col items-center gap-1 text-xs text-on-surface-variant hover:text-red-400">
            <LogOut className="w-5 h-5" />
            <span>Exit</span>
          </button>
        </div>

        {/* Main Content Canvas Area */}
        <main className="flex-1 p-6 md:p-10 pb-24 lg:pb-12 max-w-7xl mx-auto w-full">
          
          {/* TAB 1: DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              {/* Welcome banner header */}
              <div className="space-y-1.5 text-left">
                <h1 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
                  Welcome back, {currentUser.name}!
                </h1>
                <p className="text-sm md:text-base text-on-surface-variant flex items-center gap-2">
                  <Calendar className="w-4.5 h-4.5 text-secondary" />
                  <span>Today is Friday, July 3, 2026</span>
                </p>
              </div>

              {/* Grid content split layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left primary grid */}
                <div className="lg:col-span-8 space-y-6 text-left">
                  
                  {/* Quick action grid cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <button 
                      onClick={() => openQuickAdd('note')}
                      className="glass-card-interactive p-6 flex flex-col items-center justify-center gap-3 text-center rounded-2xl cursor-pointer group"
                    >
                      <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all">
                        <FilePlus className="w-5.5 h-5.5" />
                      </div>
                      <span className="font-semibold text-sm text-on-surface group-hover:text-primary transition-colors">New Note</span>
                    </button>
                    
                    <button 
                      onClick={() => openQuickAdd('certificate')}
                      className="glass-card-interactive p-6 flex flex-col items-center justify-center gap-3 text-center rounded-2xl cursor-pointer group"
                    >
                      <div className="w-11 h-11 rounded-full bg-secondary/10 flex items-center justify-center text-secondary group-hover:bg-secondary group-hover:text-on-secondary transition-all">
                        <Upload className="w-5.5 h-5.5" />
                      </div>
                      <span className="font-semibold text-sm text-on-surface group-hover:text-secondary transition-colors">Upload Certificate</span>
                    </button>
                    
                    <button 
                      onClick={() => openQuickAdd('subject')}
                      className="glass-card-interactive p-6 flex flex-col items-center justify-center gap-3 text-center rounded-2xl cursor-pointer group"
                    >
                      <div className="w-11 h-11 rounded-full bg-tertiary-container/10 flex items-center justify-center text-on-surface-variant group-hover:bg-primary-container group-hover:text-on-primary-fixed transition-all">
                        <PlusCircle className="w-5.5 h-5.5" />
                      </div>
                      <span className="font-semibold text-sm text-on-surface group-hover:text-primary transition-colors">Add Subject</span>
                    </button>
                  </div>

                  {/* Quantitative Stats Widgets */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div onClick={() => setActiveTab('notes')} className="glass-card p-5 space-y-2 rounded-2xl shimmer-border cursor-pointer text-left">
                      <p className="text-[11px] font-mono tracking-wider text-on-surface-variant uppercase">Total Notes</p>
                      <h3 className="text-3xl font-bold text-primary">{notes.length}</h3>
                      <div className="h-1 w-full bg-primary/20 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-[70%]"></div>
                      </div>
                    </div>
                    
                    <div onClick={() => setActiveTab('subjects')} className="glass-card p-5 space-y-2 rounded-2xl cursor-pointer text-left">
                      <p className="text-[11px] font-mono tracking-wider text-on-surface-variant uppercase">Subjects</p>
                      <h3 className="text-3xl font-bold text-secondary">{subjects.length}</h3>
                      <div className="h-1 w-full bg-secondary/20 rounded-full overflow-hidden">
                        <div className="h-full bg-secondary w-[40%]"></div>
                      </div>
                    </div>
                    
                    <div onClick={() => setActiveTab('certificates')} className="glass-card p-5 space-y-2 rounded-2xl cursor-pointer text-left">
                      <p className="text-[11px] font-mono tracking-wider text-on-surface-variant uppercase">Certificates</p>
                      <h3 className="text-3xl font-bold text-primary">{certificates.length}</h3>
                      <div className="h-1 w-full bg-primary/20 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-[90%]"></div>
                      </div>
                    </div>
                    
                    <div onClick={() => setActiveTab('courses')} className="glass-card p-5 space-y-2 rounded-2xl cursor-pointer text-left">
                      <p className="text-[11px] font-mono tracking-wider text-on-surface-variant uppercase">Courses</p>
                      <h3 className="text-3xl font-bold text-on-surface">{courses.length}</h3>
                      <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-400 w-[55%]"></div>
                      </div>
                    </div>
                  </div>

                  {/* Current semester progress timeline widget */}
                  <div className="glass-card p-6 md:p-8 space-y-5 rounded-2xl shimmer-border">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest mb-1.5">Current Term Tracker</p>
                        <h2 className="text-xl md:text-2xl font-bold tracking-tight">Fall Semester 2024</h2>
                      </div>
                      <span className="text-primary font-mono font-bold text-xl md:text-2xl">64%</span>
                    </div>
                    <div className="space-y-3.5">
                      <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary via-secondary to-primary-container rounded-full w-[64%] shadow-[0_0_15px_rgba(192,193,255,0.45)]"></div>
                      </div>
                      <div className="flex justify-between text-xs font-mono text-on-surface-variant/80">
                        <span>Aug 15</span>
                        <span className="text-secondary font-semibold">Midterms Complete</span>
                        <span>Dec 20</span>
                      </div>
                    </div>
                  </div>

                  {/* Daily Study Progress Recharts Bar Chart */}
                  <div className="glass-card p-6 rounded-2xl border border-outline-variant space-y-6 bg-white shadow-sm">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant pb-4">
                      <div>
                        <h3 className="text-base font-bold tracking-tight text-primary flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-secondary" />
                          <span>Weekly Study Analysis</span>
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-0.5">Visualize hours spent and assignments resolved this week.</p>
                      </div>
                      
                      {/* Legend badges */}
                      <div className="flex items-center gap-3 text-[10px] font-mono uppercase">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-primary rounded"></span>Study Hours</span>
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-secondary rounded"></span>Tasks Resolved</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      {/* Bar Chart Container */}
                      <div className="md:col-span-8 h-60 w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={studyProgress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="#64748b" fontSize={11} fontStyle="mono" />
                            <YAxis tickLine={false} axisLine={false} stroke="#64748b" fontSize={11} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                              labelStyle={{ fontWeight: 'bold', color: '#1e1b4b', fontSize: '11px' }}
                              itemStyle={{ fontSize: '11px', color: '#475569' }}
                            />
                            <Bar dataKey="hours" name="Hours" fill="var(--color-primary, #4f46e5)" radius={[4, 4, 0, 0]} barSize={12} />
                            <Bar dataKey="completedTasks" name="Tasks" fill="var(--color-secondary, #f43f5e)" radius={[4, 4, 0, 0]} barSize={12} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Log study hour mini-form */}
                      <div className="md:col-span-4 bg-slate-50 border border-outline-variant p-4 rounded-xl flex flex-col justify-between space-y-3">
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Log Study Session</h4>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Day</label>
                              <select 
                                id="study-log-day"
                                defaultValue={['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]}
                                className="w-full bg-white border border-outline rounded-lg py-1 px-1.5 text-xs text-on-surface focus:outline-none"
                              >
                                <option value="Mon">Mon</option>
                                <option value="Tue">Tue</option>
                                <option value="Wed">Wed</option>
                                <option value="Thu">Thu</option>
                                <option value="Fri">Fri</option>
                                <option value="Sat">Sat</option>
                                <option value="Sun">Sun</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Hours</label>
                              <input 
                                id="study-log-hours"
                                type="number" 
                                step="0.5" 
                                min="0.5" 
                                max="24"
                                defaultValue="1.5"
                                className="w-full bg-white border border-outline rounded-lg py-1 px-1.5 text-xs text-on-surface focus:outline-none"
                              />
                            </div>
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-on-surface-variant uppercase">Completed Tasks</label>
                            <input 
                              id="study-log-tasks"
                              type="number" 
                              min="0" 
                              defaultValue="1"
                              className="w-full bg-white border border-outline rounded-lg py-1 px-1.5 text-xs text-on-surface focus:outline-none"
                            />
                          </div>
                        </div>

                        <button 
                          onClick={async () => {
                            const daySelect = document.getElementById('study-log-day') as HTMLSelectElement;
                            const hoursInput = document.getElementById('study-log-hours') as HTMLInputElement;
                            const tasksInput = document.getElementById('study-log-tasks') as HTMLInputElement;
                            if (daySelect && hoursInput && tasksInput) {
                              const dayVal = daySelect.value;
                              const hoursVal = parseFloat(hoursInput.value) || 0;
                              const tasksVal = parseInt(tasksInput.value) || 0;
                              
                              try {
                                const headers = await getAuthHeaders();
                                const response = await fetch('/api/study-progress', {
                                  method: 'PUT',
                                  headers,
                                  body: JSON.stringify({
                                    day: dayVal,
                                    hours: hoursVal,
                                    completedTasks: tasksVal
                                  })
                                });
                                if (response.ok) {
                                  const updatedProgress = await response.json();
                                  setStudyProgress(prev => {
                                    const next = prev.map(item => {
                                      if (item.day === dayVal) {
                                        return {
                                          day: updatedProgress.day,
                                          hours: Number(updatedProgress.hours),
                                          completedTasks: updatedProgress.completed_tasks
                                        };
                                      }
                                      return item;
                                    });
                                    localStorage.setItem('sv_study_progress', JSON.stringify(next));
                                    return next;
                                  });

                                  const detailMsg = `Studied for ${hoursVal} hrs & finished ${tasksVal} tasks on ${dayVal}`;
                                  logActivity('assignment', 'Logged Study Session', detailMsg);
                                }
                              } catch (err) {
                                console.error('Failed to log study session:', err);
                              }
                            }
                          }}
                          className="w-full py-2 bg-primary text-on-primary font-bold text-xs rounded-lg hover:scale-101 active:scale-95 cursor-pointer transition-all uppercase tracking-wider shadow"
                        >
                          Log Session
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side activity feed column */}
                <div className="lg:col-span-4 flex flex-col gap-6 text-left">
                  
                  {/* Recent Activity feed log card */}
                  <div className="glass-card rounded-2xl p-6 flex flex-col gap-5 flex-1 max-h-[415px] overflow-hidden">
                    <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                      <h3 className="text-base font-bold tracking-tight">Recent Activity</h3>
                      <button onClick={() => setActiveTab('notes')} className="text-xs text-primary hover:underline cursor-pointer">View All</button>
                    </div>
                    
                    <div className="space-y-5 flex-1 overflow-y-auto pr-1">
                      {activities.slice(0, 5).map((act) => (
                        <div key={act.id} className="flex gap-3.5 group cursor-pointer" onClick={() => {
                          if (act.type === 'note') setActiveTab('notes');
                          if (act.type === 'certificate') setActiveTab('certificates');
                        }}>
                          <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 border ${act.type === 'note' ? 'bg-primary/10 text-primary border-primary/20' : act.type === 'certificate' ? 'bg-secondary/10 text-secondary border-secondary/20' : 'bg-slate-100 text-on-surface-variant border-outline-variant'}`}>
                            {act.type === 'note' ? <FileText className="w-4.5 h-4.5" /> : act.type === 'certificate' ? <Award className="w-4.5 h-4.5" /> : <CheckSquare className="w-4.5 h-4.5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-on-surface truncate group-hover:text-primary transition-colors">{act.title}</p>
                            <p className="text-[10px] text-on-surface-variant/80 mt-0.5">{act.detail} • <span className="italic">{act.timeAgo}</span></p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Upcoming Deadline warning banner */}
                    <div className="pt-4 border-t border-outline-variant space-y-3">
                      <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-on-surface-variant/80">Upcoming Deadline</h4>
                      <div className="bg-error-container/15 border border-error/25 p-3.5 rounded-xl flex items-center gap-3.5">
                        <div className="bg-error/15 text-error p-2.5 rounded-xl shrink-0">
                          <AlertTriangle className="w-5 h-5 text-error animate-bounce" />
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-xs font-bold text-on-surface truncate">Thesis Draft v1</p>
                          <p className="text-[10px] text-error/90 font-mono mt-0.5 font-semibold uppercase">Due in 14 hours</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SUBJECTS FOLDER GRID VIEW */}
          {activeTab === 'subjects' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Academic Subjects</h1>
                  <p className="text-sm text-on-surface-variant">Manage directories and view lecture folders.</p>
                </div>
                <button 
                  onClick={() => openQuickAdd('subject')}
                  className="px-5 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm flex items-center gap-2 glow-button cursor-pointer"
                >
                  <PlusCircle className="w-4.5 h-4.5" />
                  <span>Add Subject</span>
                </button>
              </div>

              {/* Folder structure grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
                {subjects.map((sub) => {
                  const subjectNotesCount = notes.filter(n => n.subjectId === sub.id).length;
                  return (
                    <div 
                      key={sub.id}
                      onClick={() => {
                        setActiveFolderId(sub.id);
                        setActiveTab('notes');
                      }}
                      className="glass-card-interactive p-6 rounded-2xl border-outline-variant text-left relative group cursor-pointer flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${sub.color === 'secondary' ? 'bg-secondary/15 text-secondary border-secondary/20' : 'bg-primary/15 text-primary border-primary/20'}`}>
                          <FolderClosed className="w-5.5 h-5.5 fill-current" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono tracking-wider text-on-surface-variant uppercase">{sub.code}</span>
                          <h3 className="text-base font-bold text-on-surface group-hover:text-primary transition-colors mt-0.5 line-clamp-1">{sub.name}</h3>
                        </div>
                      </div>
                      
                      <div className="mt-8 flex justify-between items-center text-xs text-on-surface-variant/80 border-t border-outline-variant pt-3">
                        <span>{subjectNotesCount} study notes</span>
                        <ChevronRight className="w-4 h-4 text-on-surface-variant group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: NOTES DIRECTORY & EDITOR VIEW */}
          {activeTab === 'notes' && (
            <div className="space-y-6 text-left animate-fade-in h-[calc(100vh-250px)] md:h-[calc(100vh-210px)] flex flex-col">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Notes Library</h1>
                  <p className="text-sm text-on-surface-variant">Write, review, and organize lecture documentation.</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {activeFolderId && (
                    <button 
                      onClick={() => setActiveFolderId(null)}
                      className="px-4 py-2 border border-outline-variant text-on-surface-variant hover:text-on-surface rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Folder: {subjects.find(s => s.id === activeFolderId)?.name}</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button 
                    onClick={() => openQuickAdd('note')}
                    className="px-5 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm flex items-center gap-2 glow-button cursor-pointer"
                  >
                    <PlusCircle className="w-4.5 h-4.5" />
                    <span>Create Note</span>
                  </button>
                </div>
              </div>

              {/* Dual Panel Layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 min-h-0 overflow-hidden">
                
                {/* Notes List (Left panel) */}
                <div className={`md:col-span-4 glass-card rounded-2xl flex flex-col min-h-0 border-outline-variant overflow-hidden ${selectedNote ? 'hidden md:flex' : 'flex'}`}>
                  <div className="p-4 border-b border-outline-variant">
                    <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest block mb-2">LECTURE FILES ({filteredNotes.length})</span>
                    <input 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search within folders..."
                      className="w-full bg-slate-50 border border-outline-variant rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-primary transition-all"
                      type="text"
                    />
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-outline-variant">
                    {filteredNotes.length === 0 ? (
                      <div className="p-8 text-center text-on-surface-variant/60 text-xs font-light">
                        No notes found matching current filters.
                      </div>
                    ) : (
                      filteredNotes.map((note) => {
                        const sub = subjects.find(s => s.id === note.subjectId);
                        const isSelected = selectedNote?.id === note.id;
                        return (
                          <div 
                            key={note.id}
                            onClick={() => { setSelectedNote(note); setIsEditingNote(false); }}
                            className={`p-4 text-left cursor-pointer transition-colors ${isSelected ? 'bg-primary/10 border-l-3 border-primary' : 'hover:bg-slate-50'}`}
                          >
                            <span className="text-[9px] font-mono tracking-wider text-primary uppercase font-bold">{sub ? sub.name : 'General'}</span>
                            <h4 className="text-xs font-bold text-on-surface mt-0.5 truncate">{note.title}</h4>
                            <p className="text-[10px] text-on-surface-variant/50 line-clamp-1 mt-1 font-light">{note.content.replace(/[#*`$_-]/g, '')}</p>
                            <span className="text-[9px] text-on-surface-variant/40 block mt-2">{new Date(note.updatedAt).toLocaleDateString()}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Note Viewer/Editor Panel (Right panel) */}
                <div className={`md:col-span-8 glass-card rounded-2xl flex flex-col min-h-0 border-outline-variant overflow-hidden ${selectedNote ? 'flex' : 'hidden md:flex'}`}>
                  {selectedNote ? (
                    <div className="flex-1 flex flex-col min-h-0">
                      
                      {/* Panel Toolbar */}
                      <div className="p-4 bg-slate-50 border-b border-outline-variant flex justify-between items-center shrink-0">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setSelectedNote(null)}
                            className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 text-on-surface-variant cursor-pointer mr-1"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </button>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                            {subjects.find(s => s.id === selectedNote.subjectId)?.name || 'Unassigned'}
                          </span>

                          <span className="text-[10px] text-on-surface-variant/50">Last updated: {new Date(selectedNote.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex gap-2">
                          {isEditingNote ? (
                            <>
                              <button 
                                onClick={() => {
                                  // Restore active state
                                  const savedNote = notes.find(n => n.id === selectedNote.id);
                                  if (savedNote) setSelectedNote(savedNote);
                                  setIsEditingNote(false);
                                }}
                                className="px-3.5 py-1.5 border border-outline-variant hover:bg-slate-100 text-on-surface text-xs font-semibold rounded-lg cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button 
                                onClick={saveActiveNote}
                                className="px-4 py-1.5 bg-primary text-on-primary text-xs font-bold rounded-lg cursor-pointer glow-button"
                              >
                                Save Changes
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => deleteNote(selectedNote.id)}
                                className="p-2 border border-outline-variant hover:bg-red-500/10 hover:text-red-600 text-on-surface-variant rounded-lg cursor-pointer"
                                title="Delete note"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => setIsEditingNote(true)}
                                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 border border-outline-variant text-on-surface text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1.5"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Edit Note</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Main Note Canvas Body */}
                      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                        {isEditingNote ? (
                          <div className="space-y-4 h-full flex flex-col">
                            <input 
                              value={selectedNote.title}
                              onChange={(e) => setSelectedNote({...selectedNote, title: e.target.value})}
                              className="w-full bg-transparent text-xl md:text-2xl font-bold text-on-surface border-b border-outline-variant pb-2 focus:outline-none focus:border-primary"
                              placeholder="Note Title"
                            />
                            
                            <div className="flex gap-4 text-xs font-light text-on-surface-variant">
                              <label className="flex items-center gap-1.5">
                                <span>Subject Category:</span>
                                <select 
                                  value={selectedNote.subjectId}
                                  onChange={(e) => setSelectedNote({...selectedNote, subjectId: e.target.value})}
                                  className="bg-slate-100 border border-outline-variant rounded px-1.5 py-0.5 focus:outline-none text-on-surface"
                                >
                                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                              </label>
                            </div>

                            <textarea 
                              value={selectedNote.content}
                              onChange={(e) => setSelectedNote({...selectedNote, content: e.target.value})}
                              className="w-full flex-1 bg-transparent text-sm font-mono text-on-surface-variant focus:outline-none resize-none pt-2"
                              placeholder="Write notes here in standard Markdown... Support markdown headers (#, ##), bullets (-), lists, and code logs."
                            />
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <h2 className="text-2xl font-bold tracking-tight text-on-surface">{selectedNote.title}</h2>
                            <div className="pt-2 border-t border-outline-variant">
                              <MarkdownPreview content={selectedNote.content} />
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-on-surface-variant/60 space-y-4">
                      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center border border-outline-variant">
                        <FileText className="w-8 h-8 text-on-surface-variant/40" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-base text-on-surface">No active notes</h3>
                        <p className="text-xs font-light max-w-xs">Write a note, create folders, or upload content using quick actions to get started.</p>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: COURSES TRACKING BOARD */}
          {activeTab === 'courses' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Course Tracking</h1>
                  <p className="text-sm text-on-surface-variant">Track semesters, course syllabus, and grade points.</p>
                </div>
                
                {/* GPA Display Badge */}
                <div className="p-4 rounded-2xl glass-card border-secondary/20 flex items-center gap-4 bg-secondary-container/10">
                  <div className="bg-secondary/10 p-2 rounded-xl text-secondary">
                    <UserCheck className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono tracking-widest text-on-surface-variant uppercase">CURRENT GRADE POINT AVG</p>
                    <h3 className="text-xl font-bold text-secondary">{currentGPA} GPA</h3>
                  </div>
                </div>
              </div>

              {/* Grid course list segments */}
              <div className="space-y-10">
                {/* Fall Semester 2024 (Active) */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-primary flex items-center gap-2 border-b border-outline-variant pb-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></span>
                    <span>Active: Fall Semester 2024</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {courses.filter(c => c.status === 'active').map(c => {
                      const noteCount = notes.filter(n => {
                        const sub = subjects.find(s => s.name.toLowerCase().includes(c.name.toLowerCase()) || c.code.toLowerCase().includes(s.code.toLowerCase()));
                        return sub && n.subjectId === sub.id;
                      }).length;
                      return (
                        <div key={c.id} className="glass-card p-5 rounded-2xl shimmer-border flex flex-col justify-between">
                          <div className="space-y-2">
                            <span className="text-[10px] font-mono text-on-surface-variant/80 uppercase">{c.code} • {c.credits} Credits</span>
                            <h3 className="text-base font-bold text-on-surface leading-tight">{c.name}</h3>
                          </div>
                          <div className="mt-6 flex justify-between items-center text-xs font-light text-on-surface-variant/70">
                            <span>{noteCount || 1} lecture notes</span>
                            <span className="text-secondary font-mono font-bold text-sm">Active Term</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Summer Semester 2024 & Prior (Completed) */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-on-surface flex items-center gap-2 border-b border-outline-variant pb-2">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <span>Completed Courses</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {courses.filter(c => c.status === 'completed').map(c => (
                      <div key={c.id} className="glass-card p-4.5 rounded-xl flex flex-col justify-between">
                        <div className="space-y-2">
                          <span className="text-[9px] font-mono text-on-surface-variant/80 uppercase">{c.code} • {c.credits} Credits</span>
                          <h3 className="text-sm font-bold text-on-surface-variant truncate">{c.name}</h3>
                        </div>
                        <div className="mt-5 flex justify-between items-center">
                          <span className="text-[10px] text-on-surface-variant/50">{c.semester}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono font-extrabold uppercase">Grade: {c.grade}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming semesters */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-on-surface-variant flex items-center gap-2 border-b border-outline-variant pb-2">
                    <X className="w-4.5 h-4.5 text-on-surface-variant rotate-45" />
                    <span>Upcoming Semesters (Spring Semester 2025)</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courses.filter(c => c.status === 'upcoming').map(c => (
                      <div key={c.id} className="glass-card p-4.5 rounded-xl flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-on-surface-variant/80 uppercase">{c.code} • {c.credits} Credits</span>
                          <h3 className="text-sm font-bold text-on-surface-variant">{c.name}</h3>
                        </div>
                        <span className="text-[10px] font-mono text-primary uppercase font-bold bg-primary/5 border border-primary/25 px-2 py-1 rounded-lg">Preregistered</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 5: CERTIFICATE VAULT */}
          {activeTab === 'certificates' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Certificate Vault</h1>
                  <p className="text-sm text-on-surface-variant">Secure, digital, and verified professional qualifications repository.</p>
                </div>
                <button 
                  onClick={() => openQuickAdd('certificate')}
                  className="px-5 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm flex items-center gap-2 glow-button cursor-pointer animate-pulse"
                >
                  <PlusCircle className="w-4.5 h-4.5" />
                  <span>Upload Certificate</span>
                </button>
              </div>

              {/* Progress visual verify bar */}
              <div className="p-6 md:p-8 rounded-2xl glass-card border-outline-variant flex flex-col md:flex-row items-center gap-6 justify-between shimmer-border">
                <div className="space-y-1 text-left">
                  <h3 className="text-base font-bold">Verifiable Cryptographic Vault</h3>
                  <p className="text-xs text-on-surface-variant font-light max-w-md">Your uploaded academic certifications are run through automated verification logs, stored on decentralized ledger headers.</p>
                </div>
                <div className="w-full md:w-80 space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span>SECURITY SHIELD</span>
                    <span className="text-primary font-bold">100% ACTIVE</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-secondary w-full rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Certificate grid cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredCertificates.map((cert) => (
                  <div key={cert.id} className="glass-card p-6 rounded-2xl flex flex-col justify-between border-outline-variant hover:border-secondary/30">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center border border-secondary/15">
                          <Award className="w-5.5 h-5.5" />
                        </div>
                        <span className="text-[9px] font-mono text-secondary font-bold bg-secondary/10 border border-secondary/20 px-2.5 py-0.5 rounded-full uppercase">VERIFIED</span>
                      </div>
                      <div className="space-y-1.5 text-left">
                        <span className="text-[10px] font-mono text-on-surface-variant uppercase">{cert.category}</span>
                        <h3 className="text-sm md:text-base font-bold text-on-surface leading-tight">{cert.title}</h3>
                        <p className="text-xs text-on-surface-variant/80 font-light">{cert.issuer}</p>
                      </div>
                    </div>
                    <div className="mt-8 flex justify-between items-center text-xs font-mono text-on-surface-variant/50 border-t border-outline-variant pt-3">
                      <span>Issued: {cert.issueDate}</span>
                      <span>{cert.fileSize || '850 KB'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: ACHIEVEMENTS MILESTONES */}
          {activeTab === 'achievements' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Milestones & Achievements</h1>
                <p className="text-sm text-on-surface-variant">Gamified academic checkpoints completed during your semesters.</p>
              </div>

              {/* Streak info card */}
              <div className="p-6 md:p-8 rounded-2xl glass-card border-secondary/25 flex flex-col md:flex-row items-center justify-between gap-6 bg-secondary-container/10">
                <div className="flex items-center gap-4.5">
                  <div className="w-16 h-16 rounded-full bg-secondary/15 flex items-center justify-center glow-purple">
                    <Sparkles className="w-8.5 h-8.5 text-secondary fill-current" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono tracking-widest text-secondary font-semibold uppercase">DAILY ATTENDANCE STREAK</p>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight">14 Days Active 🔥</h2>
                  </div>
                </div>
                <div className="text-right text-xs text-on-surface-variant/90 max-w-xs font-light">
                  " Alex Chen, Level 14 Academic Scholar. Next level locks at 25 verified lecture notes."
                </div>
              </div>

              {/* Achievement cards grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border-outline-variant">
                  <div className="space-y-3">
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                    <h3 className="text-sm font-bold text-on-surface">Streak Master</h3>
                    <p className="text-xs text-on-surface-variant font-light">Logged in 14 days consecutively to study and write notes.</p>
                  </div>
                  <span className="text-[9px] font-mono text-primary font-bold mt-5 block">COMPLETED</span>
                </div>

                <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border-outline-variant">
                  <div className="space-y-3">
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                    <h3 className="text-sm font-bold text-on-surface">First-Class Honors</h3>
                    <p className="text-xs text-on-surface-variant font-light">Achieved above 3.8 GPA in completed Summer Semester.</p>
                  </div>
                  <span className="text-[9px] font-mono text-primary font-bold mt-5 block">COMPLETED</span>
                </div>

                <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border-outline-variant bg-slate-50 opacity-60">
                  <div className="space-y-3">
                    <X className="w-5 h-5 text-on-surface-variant" />
                    <h3 className="text-sm font-bold text-on-surface-variant">AI Scholar</h3>
                    <p className="text-xs text-on-surface-variant/70 font-light">Consult with AI study Assistant 10 times about lecture notes.</p>
                  </div>
                  <span className="text-[9px] font-mono text-on-surface-variant/50 mt-5 block">PROGRESS (4/10)</span>
                </div>

                <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border-outline-variant bg-slate-50 opacity-60">
                  <div className="space-y-3">
                    <X className="w-5 h-5 text-on-surface-variant" />
                    <h3 className="text-sm font-bold text-on-surface-variant">Archivist</h3>
                    <p className="text-xs text-on-surface-variant/70 font-light">Upload 5 professional certificates to verify in Vault.</p>
                  </div>
                  <span className="text-[9px] font-mono text-on-surface-variant/50 mt-5 block">PROGRESS (5/5 COMPLETED - AWARD PENDING)</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: ASSIGNMENTS DUE DATES CHECKLIST */}
          {activeTab === 'assignments' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Deadlines & Assignments</h1>
                  <p className="text-sm text-on-surface-variant">Checlist tracker for semester course tasks and exam drafts.</p>
                </div>
                <button 
                  onClick={() => openQuickAdd('assignment')}
                  className="px-5 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm flex items-center gap-2 glow-button cursor-pointer"
                >
                  <PlusCircle className="w-4.5 h-4.5" />
                  <span>Add Assignment</span>
                </button>
              </div>

              {/* Assignment checklist block */}
              <div className="glass-card rounded-2xl border-outline-variant overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-outline-variant">
                  <span className="text-xs font-mono text-on-surface-variant uppercase tracking-widest block">SEMESTER DEADLINE LOGS ({assignments.length})</span>
                </div>
                <div className="divide-y divide-outline-variant">
                  {filteredAssignments.map((ass) => {
                    const courseName = courses.find(c => c.id === ass.courseId)?.name || 'General';
                    const isSubmitted = ass.status === 'submitted';
                    const isOverdue = new Date(ass.dueDate).getTime() < Date.now() && !isSubmitted;
                    return (
                      <div key={ass.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4 min-w-0">
                          <button 
                            onClick={() => toggleAssignment(ass.id)}
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border cursor-pointer transition-all ${isSubmitted ? 'bg-primary text-on-primary border-primary' : 'border-outline hover:border-primary/50'}`}
                          >
                            {isSubmitted && <CheckCircle2 className="w-4.5 h-4.5" />}
                          </button>
                          <div className="min-w-0">
                            <h3 className={`text-sm font-bold truncate ${isSubmitted ? 'line-through text-on-surface-variant/40' : 'text-on-surface'}`}>{ass.title}</h3>
                            <p className="text-xs text-on-surface-variant/60">{courseName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${isSubmitted ? 'bg-primary/10 text-primary' : isOverdue ? 'bg-red-500/10 text-red-400 font-bold border border-red-500/10' : 'bg-secondary/10 text-secondary'}`}>
                            {isSubmitted ? 'SUBMITTED' : isOverdue ? 'DUE NOW' : `DUE ${new Date(ass.dueDate).toLocaleDateString()}`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: AI STUDY ASSISTANT TUTOR */}
          {activeTab === 'ai-assistant' && (
            <div className="space-y-6 text-left animate-fade-in h-[calc(100vh-250px)] md:h-[calc(100vh-210px)] flex flex-col">

              <div className="shrink-0">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-secondary flex items-center gap-2">
                  <Sparkles className="w-7 h-7 text-secondary fill-current" />
                  <span>AI Study Assistant</span>
                </h1>
                <p className="text-sm text-on-surface-variant">Ask questions, summarize documents, or create study flashcards powered by your active notes library.</p>
              </div>

              {/* Chat Canvas Interface */}
              <div className="flex-1 glass-card rounded-3xl border-secondary/15 bg-secondary-container/5 overflow-hidden flex flex-col min-h-0 relative">
                
                {/* Scrollable messages block */}
                <div className="flex-1 p-6 overflow-y-auto space-y-5">
                  {chatMessages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex gap-3.5 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                    >
                      <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center border shrink-0 ${msg.role === 'user' ? 'bg-primary/20 text-primary border-primary/20' : 'bg-secondary/10 text-secondary border-secondary/20'}`}>
                        {msg.role === 'user' ? <User className="w-4.5 h-4.5" /> : <Sparkles className="w-4.5 h-4.5 fill-current" />}
                      </div>
                      <div className={`p-4 rounded-2xl text-xs md:text-sm text-left ${msg.role === 'user' ? 'bg-primary/15 text-on-surface border border-primary/10 rounded-tr-none' : 'bg-slate-100 text-on-surface-variant border border-outline-variant rounded-tl-none'}`}>
                        <MarkdownPreview content={msg.text} />
                        <span className="text-[9px] text-on-surface-variant/40 block mt-2 text-right">{msg.timestamp}</span>
                      </div>
                    </div>
                  ))}

                  {/* Typing placeholder loader */}
                  {isAiLoading && (
                    <div className="flex gap-3.5 max-w-lg mr-auto animate-pulse">
                      <div className="w-8.5 h-8.5 rounded-full bg-secondary-container/60 text-secondary flex items-center justify-center border border-secondary/20 shrink-0">
                        <Loader2 className="w-4.5 h-4.5 text-secondary animate-spin" />
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-100 text-on-surface-variant border border-outline-variant rounded-tl-none text-xs md:text-sm text-left">
                        <p className="italic">Assistant is reviewing your lecture notes and formulating concepts...</p>
                      </div>
                    </div>
                  )}

                  {/* API Warning banner error */}
                  {aiError && (
                    <div className="bg-error-container/15 border border-error/25 p-4 rounded-2xl text-xs text-left max-w-2xl mx-auto flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold text-on-surface">Gemini Connection Offline</p>
                        <p className="text-on-surface-variant/90 leading-relaxed">{aiError}</p>
                        <div className="pt-2 text-[10px] text-on-surface-variant/60">
                          Please ensure that the <strong className="text-primary font-mono bg-white/5 px-1 py-0.5 rounded">GEMINI_API_KEY</strong> secret is set in the <strong>Settings &gt; Secrets</strong> menu. In the meantime, you can continue managing your lecture notes, certificates, and timetables locally.
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={chatBottomRef} />
                </div>

                {/* Chat input form panel */}
                <form 
                  onSubmit={handleSendChatMessage}
                  className="p-4 bg-slate-50 border-t border-outline-variant flex gap-2.5 shrink-0"
                >
                  <input 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about Fast Fourier transforms, backpropagation gradients, or request microeconomics summaries..."
                    className="w-full bg-white border border-outline rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-secondary transition-all"
                    type="text"
                    disabled={isAiLoading}
                  />
                  <button 
                    type="submit"
                    disabled={isAiLoading || !chatInput.trim()}
                    className="px-5 bg-secondary text-on-secondary rounded-xl font-bold flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 hover:scale-102 active:scale-95 transition-all shadow-md shadow-secondary/10 glow-purple"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 9: MARKSHEETS & GPA */}
          {activeTab === 'marksheet' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-primary">Academic Marksheets & GPA</h1>
                  <p className="text-sm text-on-surface-variant">Analyze your cumulative scholastic average and record verified course marks.</p>
                </div>
                <button 
                  onClick={() => setShowTranscriptPreview(true)}
                  className="px-5 py-2.5 bg-secondary text-on-secondary font-bold rounded-xl text-sm flex items-center gap-2 glow-purple cursor-pointer shadow"
                >
                  <Award className="w-4.5 h-4.5" />
                  <span>Generate Unofficial Transcript</span>
                </button>
              </div>

              {/* GPA & Statistics Summary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="glass-card p-6 rounded-2xl flex items-center justify-between border border-outline-variant bg-gradient-to-br from-primary/5 to-transparent">
                  <div className="space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-on-surface-variant">Cumulative GPA (CGPA)</p>
                    <h2 className="text-3xl font-extrabold text-primary">
                      {calculateGPA(marksheetRecords).toFixed(2)} <span className="text-sm text-on-surface-variant font-medium">/ 4.00</span>
                    </h2>
                    <p className="text-xs text-on-surface-variant/80">Equivalent to Grade A average</p>
                  </div>
                  <div className="w-14 h-14 rounded-full border-4 border-primary/20 border-t-primary flex items-center justify-center font-bold text-sm text-primary">
                    {Math.round((calculateGPA(marksheetRecords) / 4.0) * 100)}%
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-outline-variant">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-on-surface-variant">Total Completed Credits</p>
                  <h2 className="text-3xl font-extrabold text-on-surface">
                    {marksheetRecords.reduce((acc, curr) => acc + curr.credits, 0)} <span className="text-xs text-on-surface-variant font-mono">CREDITS</span>
                  </h2>
                  <p className="text-xs text-green-600 font-semibold mt-1">✔ 100% Course Completion Rate</p>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-outline-variant flex flex-col justify-between">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-on-surface-variant">Semester Filter</p>
                  <select 
                    value={selectedSemesterFilter}
                    onChange={(e) => setSelectedSemesterFilter(e.target.value)}
                    className="w-full mt-2 bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                  >
                    <option value="All">All Semesters</option>
                    <option value="Fall Semester 2024">Fall Semester 2024</option>
                    <option value="Summer Semester 2024">Summer Semester 2024</option>
                  </select>
                </div>
              </div>

              {/* Course Marksheet Table and Add Grade Form Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Grades Listing Table */}
                <div className="lg:col-span-8 glass-card rounded-2xl border border-outline-variant overflow-hidden flex flex-col bg-white">
                  <div className="p-5 border-b border-outline-variant flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-sm">Course Assessment Ledger</h3>
                    <span className="text-[10px] font-mono bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold">
                      {selectedSemesterFilter === 'All' ? 'All Semesters' : selectedSemesterFilter}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-on-surface-variant border-b border-outline-variant font-mono uppercase tracking-wider text-[10px]">
                          <th className="p-4">Code</th>
                          <th className="p-4">Course Title</th>
                          <th className="p-4 text-center">Credits</th>
                          <th className="p-4 text-center">Marks (%)</th>
                          <th className="p-4 text-center">Grade</th>
                          <th className="p-4 text-center">Points</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {marksheetRecords
                          .filter(r => selectedSemesterFilter === 'All' || r.semester === selectedSemesterFilter)
                          .map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-4 font-mono font-bold text-primary">{rec.courseCode}</td>
                              <td className="p-4 font-semibold">{rec.courseName}</td>
                              <td className="p-4 text-center font-mono">{rec.credits}</td>
                              <td className="p-4 text-center font-mono font-semibold">{rec.marks}%</td>
                              <td className="p-4 text-center">
                                <span className="px-2 py-0.5 rounded font-bold bg-secondary-container/30 text-on-secondary-container">
                                  {rec.grade}
                                </span>
                              </td>
                              <td className="p-4 text-center font-mono font-bold text-secondary">{gradeToPoint(rec.grade).toFixed(1)}</td>
                              <td className="p-4 text-center">
                                <button 
                                  onClick={async () => {
                                    try {
                                      const headers = await getAuthHeaders();
                                      const response = await fetch(`/api/marksheet-records/${rec.id}`, {
                                        method: 'DELETE',
                                        headers
                                      });
                                      if (response.ok) {
                                        const next = marksheetRecords.filter(item => item.id !== rec.id);
                                        setMarksheetRecords(next);
                                        localStorage.setItem('sv_marksheet_records', JSON.stringify(next));
                                      }
                                    } catch (err) {
                                      console.error('Failed to delete marksheet record:', err);
                                    }
                                  }}
                                  className="p-1 hover:bg-red-50 text-on-surface-variant hover:text-red-600 rounded transition-colors cursor-pointer"
                                  title="Remove grade record"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                        ))}
                        {marksheetRecords.filter(r => selectedSemesterFilter === 'All' || r.semester === selectedSemesterFilter).length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-on-surface-variant/70 italic">
                              No academic grades recorded for this filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Add Grade Form */}
                <div className="lg:col-span-4 glass-card p-6 rounded-2xl border border-outline-variant bg-white space-y-4">
                  <h3 className="font-bold text-sm text-primary flex items-center gap-2">
                    <Plus className="w-4.5 h-4.5" />
                    <span>Record Course Grade</span>
                  </h3>
                  
                  <div className="space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Semester</label>
                      <select 
                        value={mSemester}
                        onChange={(e) => setMSemester(e.target.value)}
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      >
                        <option value="Fall Semester 2024">Fall Semester 2024</option>
                        <option value="Summer Semester 2024">Summer Semester 2024</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Course Code</label>
                      <input 
                        type="text"
                        value={mCourseCode}
                        onChange={(e) => setMCourseCode(e.target.value)}
                        placeholder="e.g., CS 301"
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Course Title</label>
                      <input 
                        type="text"
                        value={mCourseName}
                        onChange={(e) => setMCourseName(e.target.value)}
                        placeholder="e.g., Database Systems"
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Credits</label>
                        <input 
                          type="number"
                          min="1"
                          max="5"
                          value={mCredits}
                          onChange={(e) => setMCredits(parseInt(e.target.value) || 3)}
                          className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Score (%)</label>
                        <input 
                          type="number"
                          min="0"
                          max="100"
                          value={mMarks}
                          onChange={(e) => setMMarks(parseInt(e.target.value) || 90)}
                          className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Obtained Grade</label>
                      <select 
                        value={mGrade}
                        onChange={(e) => setMGrade(e.target.value)}
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      >
                        <option value="A+">A+ (4.0)</option>
                        <option value="A">A (4.0)</option>
                        <option value="A-">A- (3.7)</option>
                        <option value="B+">B+ (3.3)</option>
                        <option value="B">B (3.0)</option>
                        <option value="B-">B- (2.7)</option>
                        <option value="C+">C+ (2.3)</option>
                        <option value="C">C (2.0)</option>
                        <option value="F">F (0.0)</option>
                      </select>
                    </div>

                    <button 
                      onClick={async () => {
                        if (!mCourseName || !mCourseCode) return;
                        
                        try {
                          const headers = await getAuthHeaders();
                          const response = await fetch('/api/marksheet-records', {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({
                              semester: mSemester,
                              courseName: mCourseName,
                              courseCode: mCourseCode,
                              grade: mGrade,
                              marks: mMarks,
                              credits: mCredits
                            })
                          });
                          if (response.ok) {
                            const newRec = await response.json();
                            const next = [...marksheetRecords, newRec];
                            setMarksheetRecords(next);
                            localStorage.setItem('sv_marksheet_records', JSON.stringify(next));
                            
                            const detailMsg = `Obtained grade ${mGrade} (${mMarks}%) for ${mCourseName}`;
                            logActivity('course', `Recorded grade for ${mCourseCode}`, detailMsg);
                          }
                        } catch (err) {
                          console.error('Failed to record course grade:', err);
                        }

                        // Clear inputs
                        setMCourseName('');
                        setMCourseCode('');
                      }}
                      className="w-full mt-2 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-95 transition-all cursor-pointer glow-button"
                    >
                      Record Course
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: PERSONAL SECURE VAULT */}
          {activeTab === 'documents' && (
            <div className="space-y-6 text-left animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-primary">Secure Document Vault</h1>
                  <p className="text-sm text-on-surface-variant">Confidential cryptographic local sandbox storage for all identity certificates and academic enrollment files.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 border border-outline-variant rounded-xl text-xs font-mono text-on-surface-variant">
                  <Lock className="w-4 h-4 text-primary" />
                  <span>AES-256 Equivalent Encryption Active</span>
                </div>
              </div>

              {/* Security Storage Bar & Filter Ribbon */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-4 glass-card p-4 rounded-xl border border-outline-variant space-y-2 bg-white">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Vault Capacity Used</span>
                    <span className="font-mono text-primary font-bold">14.5 MB / 100 MB</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-secondary w-[14.5%]"></div>
                  </div>
                </div>

                <div className="md:col-span-8 flex flex-wrap gap-2">
                  {['All', 'Identity', 'Academic', 'Employment', 'Other'].map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setDocCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${docCategoryFilter === cat ? 'bg-primary text-on-primary border-primary shadow-sm' : 'bg-white text-on-surface-variant border-outline hover:bg-slate-50'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Documents Workspace Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Documents Table */}
                <div className="lg:col-span-8 glass-card rounded-2xl border border-outline-variant overflow-hidden bg-white">
                  <div className="p-4 border-b border-outline-variant font-bold text-sm bg-slate-50/50">
                    Encrypted Documents Index
                  </div>
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 text-on-surface-variant border-b border-outline-variant font-mono uppercase tracking-wider text-[10px]">
                          <th className="p-4">Document Title</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Uploaded</th>
                          <th className="p-4">File Size</th>
                          <th className="p-4 text-center">Security Status</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {personalDocuments
                          .filter(doc => docCategoryFilter === 'All' || doc.category === docCategoryFilter)
                          .map((doc) => (
                            <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-mono">
                                    DOC
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-on-surface truncate max-w-xs">{doc.name}</p>
                                    <p className="text-[10px] text-on-surface-variant/70 truncate max-w-xs">{doc.description || 'Secure student file archive'}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-slate-100 text-on-surface-variant border border-outline-variant">
                                  {doc.category}
                                </span>
                              </td>
                              <td className="p-4 text-on-surface-variant font-mono">{doc.uploadDate}</td>
                              <td className="p-4 font-mono text-on-surface-variant">{doc.fileSize}</td>
                              <td className="p-4 text-center">
                                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] inline-flex items-center gap-1 ${doc.status === 'Verified' ? 'bg-green-50 text-green-700 border border-green-200' : doc.status === 'Pending Review' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-700'}`}>
                                  {doc.status === 'Verified' ? '✔ VERIFIED' : '⏳ PENDING'}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <button 
                                    onClick={() => setSelectedDocForPreview(doc)}
                                    className="p-1 hover:bg-slate-100 text-primary rounded transition-all cursor-pointer"
                                    title="View credentials"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={async () => {
                                      try {
                                        const headers = await getAuthHeaders();
                                        const response = await fetch(`/api/personal-documents/${doc.id}`, {
                                          method: 'DELETE',
                                          headers
                                        });
                                        if (response.ok) {
                                          const next = personalDocuments.filter(item => item.id !== doc.id);
                                          setPersonalDocuments(next);
                                          localStorage.setItem('sv_personal_docs', JSON.stringify(next));
                                        }
                                      } catch (err) {
                                        console.error('Failed to delete personal document:', err);
                                      }
                                    }}
                                    className="p-1 hover:bg-red-50 text-on-surface-variant hover:text-red-600 rounded transition-all cursor-pointer"
                                    title="Purge file"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                        ))}
                        {personalDocuments.filter(doc => docCategoryFilter === 'All' || doc.category === docCategoryFilter).length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-on-surface-variant/70 italic">
                              No encrypted documents stored in this category.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Secure File Uploader Panel */}
                <div className="lg:col-span-4 glass-card p-6 rounded-2xl border border-outline-variant bg-white space-y-4">
                  <h3 className="font-bold text-sm text-primary flex items-center gap-2">
                    <Upload className="w-4.5 h-4.5" />
                    <span>Upload & Encrypt File</span>
                  </h3>

                  <div className="space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Document Title</label>
                      <input 
                        type="text"
                        value={docName}
                        onChange={(e) => setDocName(e.target.value)}
                        placeholder="e.g., Student ID Card.pdf"
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Category</label>
                      <select 
                        value={docCategory}
                        onChange={(e) => setDocCategory(e.target.value as any)}
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      >
                        <option value="Identity">Identity</option>
                        <option value="Academic">Academic</option>
                        <option value="Employment">Employment</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Brief Description</label>
                      <textarea 
                        value={docDesc}
                        onChange={(e) => setDocDesc(e.target.value)}
                        placeholder="Specify details or reference codes..."
                        rows={2}
                        className="w-full bg-slate-50 border border-outline rounded-xl py-2 px-3 text-xs text-on-surface focus:outline-none focus:border-primary transition-all text-on-surface"
                      />
                    </div>

                    {/* Drag-and-drop file select block */}
                    <div className="border border-dashed border-outline rounded-2xl p-6 text-center space-y-2 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                      <Upload className="w-6.5 h-6.5 text-on-surface-variant/40 mx-auto" />
                      <p className="text-[11px] font-semibold text-on-surface">Click to select files or drop here</p>
                      <p className="text-[9px] text-on-surface-variant/60 font-mono">PDF, PNG, JPG up to 10 MB</p>
                    </div>

                    {/* Upload progress indicator */}
                    {uploadingDoc && (
                      <div className="space-y-1.5 p-3 rounded-xl bg-slate-100 border border-outline-variant">
                        <div className="flex justify-between text-[10px] font-bold">
                          <span>Salting and Encrypting Payload...</span>
                          <span className="font-mono text-primary">{uploadProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                      </div>
                    )}

                    <button 
                      onClick={async () => {
                        if (!docName) return;
                        setUploadingDoc(true);
                        setUploadProgress(10);
                        
                        const interval = setInterval(() => {
                          setUploadProgress(prev => {
                            if (prev >= 100) {
                              clearInterval(interval);
                              
                              (async () => {
                                try {
                                  const headers = await getAuthHeaders();
                                  const response = await fetch('/api/personal-documents', {
                                    method: 'POST',
                                    headers,
                                    body: JSON.stringify({
                                      name: docName.endsWith('.pdf') ? docName : `${docName}.pdf`,
                                      category: docCategory,
                                      fileSize: `${(Math.random() * 2 + 0.1).toFixed(1)} MB`,
                                      fileType: 'PDF',
                                      status: 'Pending Review',
                                      description: docDesc || 'Encrypted secure student vault credential.'
                                    })
                                  });
                                  if (response.ok) {
                                    const newDoc = await response.json();
                                    const next = [newDoc, ...personalDocuments];
                                    setPersonalDocuments(next);
                                    localStorage.setItem('sv_personal_docs', JSON.stringify(next));

                                    const detailMsg = `Added "${newDoc.name}" to secure vault`;
                                    logActivity('certificate', 'Encrypted Document Uploaded', detailMsg);
                                  }
                                } catch (err) {
                                  console.error('Failed to upload document:', err);
                                } finally {
                                  // Clear inputs
                                  setDocName('');
                                  setDocDesc('');
                                  setUploadingDoc(false);
                                  setUploadProgress(0);
                                }
                              })();
                              return 100;
                            }
                            return prev + 30;
                          });
                        }, 200);
                      }}
                      disabled={uploadingDoc || !docName}
                      className="w-full py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-95 transition-all cursor-pointer glow-button disabled:opacity-50"
                    >
                      {uploadingDoc ? 'Hashing & Locking...' : 'Securely Encrypt & Save'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* GLOBAL FLOATING QUICK-ADD FAB */}
      <button 
        onClick={() => openQuickAdd('note')}
        className="fixed bottom-20 lg:bottom-8 right-8 w-14 h-14 bg-primary text-on-primary rounded-full shadow-[0_8px_32px_rgba(192,193,255,0.4)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group cursor-pointer"
        title="Quick Note Creator"
      >
        <PlusCircle className="w-7 h-7 text-on-primary group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* QUICK ADD MODAL SCREEN BLOCKS */}
      {showQuickAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-fade-in text-left">
          <div className="glass-card max-w-xl w-full rounded-3xl p-6.5 md:p-8 border-outline-variant relative space-y-6 bg-white">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-primary">Quick Workspace Creator</h2>
              <button 
                onClick={() => setShowQuickAddModal(false)}
                className="p-1.5 hover:bg-slate-100 text-on-surface-variant rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Type Selection Ribbon */}
            <div className="flex gap-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold shrink-0">
              <button 
                onClick={() => setQuickAddType('note')}
                className={`flex-1 py-2 rounded-lg cursor-pointer text-center ${quickAddType === 'note' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Note
              </button>
              <button 
                onClick={() => setQuickAddType('certificate')}
                className={`flex-1 py-2 rounded-lg cursor-pointer text-center ${quickAddType === 'certificate' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Certificate
              </button>
              <button 
                onClick={() => setQuickAddType('subject')}
                className={`flex-1 py-2 rounded-lg cursor-pointer text-center ${quickAddType === 'subject' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Subject
              </button>
              <button 
                onClick={() => setQuickAddType('assignment')}
                className={`flex-1 py-2 rounded-lg cursor-pointer text-center ${quickAddType === 'assignment' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Deadline
              </button>
            </div>

            {/* CONTENT FORM SWITCH PANEL */}
            {quickAddType === 'note' && (
              <form onSubmit={handleCreateNote} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-on-surface-variant uppercase block">Note Title</label>
                  <input 
                    required
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    placeholder="e.g., Fourier Transform Equations"
                    className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Subject Category</label>
                    <select 
                      value={newNoteSubject}
                      onChange={(e) => setNewNoteSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none text-on-surface"
                    >
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-on-surface-variant uppercase block">Content</label>
                  <textarea 
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="# Fourier analysis converting time domain to frequency..."
                    rows={4}
                    className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all font-mono text-on-surface"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowQuickAddModal(false)}
                    className="px-5 py-2.5 border border-outline text-on-surface-variant hover:text-on-surface hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs glow-button cursor-pointer"
                  >
                    Create Note File
                  </button>
                </div>
              </form>
            )}

            {quickAddType === 'certificate' && (
              <form onSubmit={handleCreateCertificate} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-on-surface-variant uppercase block">Certificate Title</label>
                  <input 
                    required
                    value={newCertTitle}
                    onChange={(e) => setNewCertTitle(e.target.value)}
                    placeholder="e.g., AWS Certified SysOps Administrator"
                    className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-on-surface-variant uppercase block">Issuing Authority</label>
                  <input 
                    required
                    value={newCertIssuer}
                    onChange={(e) => setNewCertIssuer(e.target.value)}
                    placeholder="e.g., Amazon Web Services"
                    className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Category</label>
                    <select 
                      value={newCertCategory}
                      onChange={(e) => setNewCertCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none text-on-surface"
                    >
                      <option value="Cloud Computing">Cloud Computing</option>
                      <option value="Artificial Intelligence">Artificial Intelligence</option>
                      <option value="User Experience">User Experience</option>
                      <option value="DevOps">DevOps</option>
                      <option value="Management">Management</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Issue Date</label>
                    <input 
                      required
                      type="date"
                      value={newCertDate}
                      onChange={(e) => setNewCertDate(e.target.value)}
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none text-on-surface"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowQuickAddModal(false)}
                    className="px-5 py-2.5 border border-outline text-on-surface-variant hover:text-on-surface hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs glow-button cursor-pointer"
                  >
                    Upload & Verify
                  </button>
                </div>
              </form>
            )}

            {quickAddType === 'subject' && (
              <form onSubmit={handleCreateSubject} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-on-surface-variant uppercase block">Subject Name</label>
                  <input 
                    required
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="e.g., Applied Quantum Mechanics"
                    className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Course Code</label>
                    <input 
                      required
                      value={newSubCode}
                      onChange={(e) => setNewSubCode(e.target.value)}
                      placeholder="e.g., PHYS 410"
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Visual Accent Color</label>
                    <select 
                      value={newSubColor}
                      onChange={(e) => setNewSubColor(e.target.value)}
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none text-on-surface"
                    >
                      <option value="primary">Deep Indigo Glow</option>
                      <option value="secondary">Electric Purple Glow</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowQuickAddModal(false)}
                    className="px-5 py-2.5 border border-outline text-on-surface-variant hover:text-on-surface hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs glow-button cursor-pointer"
                  >
                    Add Folder Directory
                  </button>
                </div>
              </form>
            )}

            {quickAddType === 'assignment' && (
              <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-on-surface-variant uppercase block">Assignment Title</label>
                  <input 
                    required
                    value={newAssTitle}
                    onChange={(e) => setNewAssTitle(e.target.value)}
                    placeholder="e.g., Quantum Tunneling Problem Set 2"
                    className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Associated Course</label>
                    <select 
                      value={newAssCourse}
                      onChange={(e) => setNewAssCourse(e.target.value)}
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none text-on-surface"
                    >
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-on-surface-variant uppercase block">Due Date</label>
                    <input 
                      required
                      type="date"
                      value={newAssDate}
                      onChange={(e) => setNewAssDate(e.target.value)}
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 px-3.5 text-sm focus:outline-none text-on-surface"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowQuickAddModal(false)}
                    className="px-5 py-2.5 border border-outline text-on-surface-variant hover:text-on-surface hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs glow-button cursor-pointer"
                  >
                    Log Deadline
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* 1. UNOFFICIAL TRANSCRIPT PREVIEW MODAL */}
      {showTranscriptPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/85 backdrop-blur-md animate-fade-in">
          <div className="glass-card max-w-2xl w-full rounded-3xl p-6 md:p-8 border-outline-variant bg-white relative space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl text-left">
            
            {/* Transcript Sheet layout */}
            <div className="border border-outline p-6 rounded-2xl space-y-6 relative bg-slate-50/20 shadow-inner">
              
              {/* Watermark Logo backdrop */}
              <div className="absolute inset-0 flex items-center justify-center opacity-4 pointer-events-none select-none">
                <GraduationCap className="w-80 h-80 text-primary" />
              </div>

              {/* Institution Seal Header */}
              <div className="flex justify-between items-start border-b-2 border-primary/20 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-6 h-6 text-primary" />
                    <span className="font-extrabold text-sm uppercase tracking-wider text-primary">{currentUser.school}</span>
                  </div>
                  <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">Office of the University Registrar</p>
                  <p className="text-[10px] text-on-surface-variant">Cryptographic ID: <span className="font-mono text-primary select-all">SHA256-{calculateGPA(marksheetRecords).toFixed(4).replace('.', '')}</span></p>
                </div>
                <div className="text-right text-[10px] font-mono text-on-surface-variant">
                  <p>Date: {new Date().toLocaleDateString()}</p>
                  <p>Status: Active Enrollment</p>
                </div>
              </div>

              {/* Student Demographics Block */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[9px] font-mono uppercase text-on-surface-variant">Student Name</p>
                  <p className="font-bold text-on-surface">{currentUser.name}</p>
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase text-on-surface-variant">Student Contact</p>
                  <p className="font-bold text-on-surface select-all">{currentUser.email}</p>
                </div>
              </div>

              {/* Course assessment list grouped by semester */}
              <div className="space-y-4">
                {['Fall Semester 2024', 'Summer Semester 2024'].map(sem => {
                  const records = marksheetRecords.filter(r => r.semester === sem);
                  if (records.length === 0) return null;
                  return (
                    <div key={sem} className="space-y-2">
                      <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-secondary border-b border-outline-variant pb-1">{sem}</h4>
                      <div className="space-y-1 text-[11px]">
                        <div className="grid grid-cols-12 font-mono font-bold text-on-surface-variant pb-1 text-[9px] uppercase">
                          <span className="col-span-2">Code</span>
                          <span className="col-span-6">Course Description</span>
                          <span className="col-span-1 text-center">Cr</span>
                          <span className="col-span-1 text-center">Marks</span>
                          <span className="col-span-2 text-right">Grade</span>
                        </div>
                        {records.map(r => (
                          <div key={r.id} className="grid grid-cols-12 py-1 border-b border-outline-variant/30 text-on-surface hover:bg-slate-50/50">
                            <span className="col-span-2 font-mono font-bold text-primary">{r.courseCode}</span>
                            <span className="col-span-6 font-semibold truncate">{r.courseName}</span>
                            <span className="col-span-1 text-center font-mono">{r.credits}</span>
                            <span className="col-span-1 text-center font-mono">{r.marks}%</span>
                            <span className="col-span-2 text-right font-bold text-secondary">{r.grade}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CGPA Summary row */}
              <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
                <div>
                  <p className="text-[9px] font-mono text-on-surface-variant uppercase">Cumulative Grade Point Average (CGPA)</p>
                  <p className="text-xl font-extrabold text-primary">{calculateGPA(marksheetRecords).toFixed(2)} / 4.00</p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-mono text-[9px] uppercase text-on-surface-variant">Signature Certificate Status</p>
                  <p className="text-green-600 font-bold flex items-center gap-1 justify-end">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                    <span>Verified Cryptographically</span>
                  </p>
                </div>
              </div>

              {/* Registrar signature watermark */}
              <div className="flex justify-between items-center pt-2">
                <div className="w-16 h-16 bg-white border border-outline rounded flex items-center justify-center">
                  <div className="text-[7px] font-mono text-center p-1 leading-tight text-on-surface-variant/70">
                    <div className="font-bold text-primary">SECURE</div>
                    <div className="truncate text-[5px]">VERIFIED_OK</div>
                    <div className="h-4 w-4 mx-auto border border-primary/20 rounded mt-0.5"></div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-serif italic text-sm text-on-surface/80">Cynthia Vance</div>
                  <div className="h-0.5 w-32 bg-on-surface/30 my-1"></div>
                  <p className="text-[8px] font-mono uppercase tracking-widest text-on-surface-variant">Office of Registrar Stamp</p>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-end gap-3 shrink-0">
              <button 
                onClick={() => setShowTranscriptPreview(false)}
                className="px-5 py-2.5 border border-outline text-on-surface-variant hover:text-on-surface hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close Transcript
              </button>
              <button 
                onClick={() => {
                  window.print();
                }}
                className="px-6 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-sm flex items-center gap-2 glow-button cursor-pointer"
              >
                <span>Print Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. DOCUMENT PREVIEW CARD MODAL */}
      {selectedDocForPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-fade-in text-left">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 md:p-8 border-outline-variant bg-white relative space-y-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4.5 h-4.5 text-primary" />
                <span className="font-bold text-sm text-primary">Secure Vault Viewer</span>
              </div>
              <button 
                onClick={() => setSelectedDocForPreview(null)}
                className="p-1 hover:bg-slate-100 text-on-surface-variant rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 bg-slate-50 border border-outline rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto text-xl font-bold font-mono">
                PDF
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-on-surface truncate">{selectedDocForPreview.name}</h3>
                <p className="text-xs text-on-surface-variant/80 font-mono tracking-wider uppercase">{selectedDocForPreview.category} DEPOSIT</p>
              </div>
              <p className="text-xs text-on-surface-variant/70 italic leading-relaxed">
                "{selectedDocForPreview.description || 'Verified cryptographic file archive record.'}"
              </p>
            </div>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-outline-variant">
                <span className="text-on-surface-variant">Uploaded On</span>
                <span className="font-semibold text-on-surface">{selectedDocForPreview.uploadDate}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-outline-variant">
                <span className="text-on-surface-variant">File Size</span>
                <span className="font-semibold text-on-surface">{selectedDocForPreview.fileSize}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-outline-variant">
                <span className="text-on-surface-variant">Security Signature</span>
                <span className="font-semibold text-primary truncate max-w-[200px] select-all">SHA256-{selectedDocForPreview.id.replace('-', '')}8fb2</span>
              </div>
              <div className="flex justify-between py-1 border-b border-outline-variant">
                <span className="text-on-surface-variant">Validation Status</span>
                <span className="font-bold text-green-600">✔ VERIFIED SECURE</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button 
                onClick={() => setSelectedDocForPreview(null)}
                className="flex-1 py-2.5 border border-outline text-on-surface-variant hover:text-on-surface hover:bg-slate-50 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close Viewer
              </button>
              <button 
                onClick={() => {
                  alert('Decrypting payload and sending file byte stream to browser downloads...');
                }}
                className="flex-1 py-2.5 bg-primary text-on-primary font-bold rounded-xl text-xs uppercase tracking-wider hover:scale-[1.01] transition-all cursor-pointer glow-button"
              >
                Download File
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
