import { Subject, Note, Certificate, Course, Assignment, Activity } from './types';

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'Physics & Signals', code: 'PHYS 301', color: 'primary' },
  { id: 'sub-2', name: 'AI & Machine Learning', code: 'CS 420', color: 'secondary' },
  { id: 'sub-3', name: 'Operating Systems', code: 'CS 310', color: 'tertiary' },
  { id: 'sub-4', name: 'Microeconomics', code: 'ECON 101', color: 'primary' },
  { id: 'sub-5', name: 'Computer Architecture', code: 'CS 220', color: 'secondary' },
  { id: 'sub-6', name: 'Software Engineering', code: 'CS 490', color: 'tertiary' },
  { id: 'sub-7', name: 'Data Structures', code: 'CS 201', color: 'primary' },
  { id: 'sub-8', name: 'Discrete Mathematics', code: 'MATH 150', color: 'secondary' },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Digital Signal Processing Note',
    content: `# Digital Signal Processing Notes - Week 8

## Fast Fourier Transform (FFT)
The Fast Fourier Transform (FFT) is an algorithm that computes the Discrete Fourier Transform (DFT) of a sequence, or its inverse (IDFT). Fourier analysis converts a signal from its original domain (often time or space) to a representation in the frequency domain and vice versa.

### Key Equations
The Discrete Fourier Transform is defined by the formula:
$$X_k = \\sum_{n=0}^{N-1} x_n e^{-i 2 \\pi k n / N}$$

### Applications
* Audio signal processing & compression (MP3)
* Image processing (JPEG filtering)
* Communications (OFDM modulation in 5G and Wi-Fi)
* Radar and sonar signal detection
`,
    subjectId: 'sub-1',
    createdAt: '2026-07-03T04:12:00.000Z',
    updatedAt: '2026-07-03T04:12:00.000Z',
  },
  {
    id: 'note-2',
    title: 'Lecture 12: Neural Networks',
    content: `# Lecture 12: Neural Networks & Backpropagation

## Introduction to Multi-Layer Perceptrons (MLPs)
An MLP consists of at least three layers of nodes: an input layer, a hidden layer, and an output layer. Except for the input nodes, each node is a neuron that uses a nonlinear activation function.

### Activation Functions
* **Sigmoid**: $f(x) = \\frac{1}{1 + e^{-x}}$
* **ReLU (Rectified Linear Unit)**: $f(x) = \\max(0, x)$
* **GELU**: Increasingly popular in transformer networks.

### Backpropagation Algorithm
Backpropagation is the primary method used to train artificial neural networks by calculating the gradient of the loss function with respect to the weights. It utilizes the Chain Rule of calculus recursively:

$$\\frac{\\partial L}{\\partial w_{ij}} = \\frac{\\partial L}{\\partial a_j} \\cdot \\frac{\\partial a_j}{\\partial z_j} \\cdot \\frac{\\partial z_j}{\\partial w_{ij}}$$
`,
    subjectId: 'sub-2',
    createdAt: '2026-07-02T15:30:00.000Z',
    updatedAt: '2026-07-02T15:30:00.000Z',
  },
  {
    id: 'note-3',
    title: 'Microeconomics Review',
    content: `# Microeconomics Midterm Review - Core Concepts

## Supply and Demand Equilibrium
At equilibrium, quantity demanded equals quantity supplied ($Q_d = Q_s$). Any shift in market forces shifts this equilibrium price ($P^*$) and quantity ($Q^*$).

### Price Elasticity of Demand (PED)
Measures the responsiveness of the quantity demanded of a good or service to a change in its price:
$$\\epsilon = \\frac{\\% \\Delta Q_d}{\\% \\Delta P}$$

* **Elastic ($\\epsilon > 1$)**: High responsiveness to price changes (e.g., luxury items).
* **Inelastic ($\\epsilon < 1$)**: Low responsiveness (e.g., insulin, basic electricity).

### Consumer and Producer Surplus
* **Consumer Surplus**: The difference between the maximum price a consumer is willing to pay and the actual price they pay.
* **Producer Surplus**: The difference between the actual price and the minimum price a producer is willing to accept.
`,
    subjectId: 'sub-4',
    createdAt: '2026-07-01T10:00:00.000Z',
    updatedAt: '2026-07-01T10:00:00.000Z',
  },
  {
    id: 'note-4',
    title: 'Operating System Processes & Threads',
    content: `# Operating Systems: Processes vs Threads

## Definitions
* **Process**: A program in execution. It is an independent execution unit with its own virtual address space, file descriptors, and security context.
* **Thread**: The smallest unit of execution that an OS can schedule. Threads of the same process share its code, data, and system resources but have their own call stack, registers, and program counter.

## Process Control Block (PCB)
The OS kernel maintains a data structure for each process called the PCB containing:
1. Process state (Ready, Running, Blocked, etc.)
2. Program counter
3. CPU registers
4. Memory management information
5. Accounting and I/O status
`,
    subjectId: 'sub-3',
    createdAt: '2026-06-28T14:00:00.000Z',
    updatedAt: '2026-06-28T14:00:00.000Z',
  }
];

export const INITIAL_CERTIFICATES: Certificate[] = [
  { id: 'cert-1', title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', issueDate: '2026-07-03', category: 'Cloud Computing', verified: true, fileSize: '1.2 MB' },
  { id: 'cert-2', title: 'Neural Networks and Deep Learning', issuer: 'DeepLearning.AI', issueDate: '2026-06-15', category: 'Artificial Intelligence', verified: true, fileSize: '850 KB' },
  { id: 'cert-3', title: 'Google UX Design Specialization', issuer: 'Coursera & Google', issueDate: '2026-05-10', category: 'User Experience', verified: true, fileSize: '2.4 MB' },
  { id: 'cert-4', title: 'Certified Kubernetes Administrator (CKA)', issuer: 'The Linux Foundation', issueDate: '2026-04-01', category: 'DevOps', verified: true, fileSize: '1.5 MB' },
  { id: 'cert-5', title: 'Professional Scrum Master I', issuer: 'Scrum.org', issueDate: '2026-02-18', category: 'Management', verified: true, fileSize: '920 KB' },
];

export const INITIAL_COURSES: Course[] = [
  // Fall Semester 2024
  { id: 'course-1', name: 'Digital Signal Processing', code: 'PHYS 301', credits: 4, grade: 'A', semester: 'Fall Semester 2024', status: 'active' },
  { id: 'course-2', name: 'AI & Machine Learning', code: 'CS 420', credits: 4, grade: 'A-', semester: 'Fall Semester 2024', status: 'active' },
  { id: 'course-3', name: 'Operating Systems', code: 'CS 310', credits: 4, grade: 'B+', semester: 'Fall Semester 2024', status: 'active' },
  { id: 'course-4', name: 'Microeconomics', code: 'ECON 101', credits: 3, grade: 'A', semester: 'Fall Semester 2024', status: 'active' },
  // Summer 2024
  { id: 'course-5', name: 'Database Systems', code: 'CS 240', credits: 3, grade: 'A', semester: 'Summer Semester 2024', status: 'completed' },
  { id: 'course-6', name: 'Computer Networks', code: 'CS 330', credits: 4, grade: 'A-', semester: 'Summer Semester 2024', status: 'completed' },
  { id: 'course-7', name: 'Automata Theory', code: 'CS 360', credits: 3, grade: 'B', semester: 'Summer Semester 2024', status: 'completed' },
  // Spring 2024
  { id: 'course-8', name: 'Data Structures & Algorithms', code: 'CS 201', credits: 4, grade: 'A', semester: 'Spring Semester 2024', status: 'completed' },
  { id: 'course-9', name: 'Discrete Mathematics', code: 'MATH 150', credits: 3, grade: 'A', semester: 'Spring Semester 2024', status: 'completed' },
  { id: 'course-10', name: 'Computer Organization', code: 'CS 220', credits: 4, grade: 'B+', semester: 'Spring Semester 2024', status: 'completed' },
  // Upcoming Spring 2025
  { id: 'course-11', name: 'Distributed Systems', code: 'CS 450', credits: 4, semester: 'Spring Semester 2025', status: 'upcoming' },
  { id: 'course-12', name: 'Compiler Construction', code: 'CS 440', credits: 4, semester: 'Spring Semester 2025', status: 'upcoming' },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  { id: 'ass-1', title: 'OS Lab Assignment 4', courseId: 'course-3', dueDate: '2026-07-02', status: 'submitted' },
  { id: 'ass-2', title: 'DSP Matlab Filter Design', courseId: 'course-1', dueDate: '2026-07-06', status: 'pending' },
  { id: 'ass-3', title: 'Backpropagation Calculus Exercise', courseId: 'course-2', dueDate: '2026-07-08', status: 'pending' },
  { id: 'ass-4', title: 'Microeconomics Problem Set 5', courseId: 'course-4', dueDate: '2026-07-12', status: 'pending' },
  { id: 'ass-5', title: 'Thesis Draft v1', courseId: 'course-2', dueDate: '2026-07-03T20:00:00.000Z', status: 'pending' },
];

export const INITIAL_ACTIVITIES: Activity[] = [
  { id: 'act-1', type: 'note', title: 'Digital Signal Processing Note', detail: 'Added in Physics', timeAgo: '2 hours ago', timestamp: Date.now() - 7200000 },
  { id: 'act-2', type: 'certificate', title: 'AWS Certified Cloud Practitioner', detail: 'Verified Certificate', timeAgo: '5 hours ago', timestamp: Date.now() - 18000000 },
  { id: 'act-3', type: 'note', title: 'Lecture 12: Neural Networks', detail: 'Added in AI & ML', timeAgo: 'Yesterday', timestamp: Date.now() - 86400000 },
  { id: 'act-4', type: 'assignment', title: 'OS Lab Assignment 4', detail: 'Submitted', timeAgo: '1 day ago', timestamp: Date.now() - 95000000 },
  { id: 'act-5', type: 'note', title: 'Microeconomics Review', detail: 'Modified', timeAgo: '2 days ago', timestamp: Date.now() - 172800000 },
];
