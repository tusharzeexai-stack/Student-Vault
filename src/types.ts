export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string; // e.g., 'primary', 'secondary', 'tertiary'
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  category: string;
  verified: boolean;
  fileSize?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  credits: number;
  grade?: string;
  semester: string; // e.g., 'Fall 2024'
  status: 'active' | 'completed' | 'upcoming';
}

export interface Assignment {
  id: string;
  title: string;
  courseId: string;
  dueDate: string;
  status: 'pending' | 'submitted';
}

export interface Activity {
  id: string;
  type: 'note' | 'certificate' | 'subject' | 'assignment' | 'course';
  title: string;
  detail: string;
  timeAgo: string;
  timestamp: number; // for sorting
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
