
export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  price: string;
  image: string;
  features: string[];
  // New Live Batch Fields
  startDate?: string;
  schedule?: string;
  syllabus?: { week: number; topic: string; content: string }[];
  language?: string;
  timing?: string;
  instructorId?: string; // Link to TeamMember
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  bio: string;
}

export interface User {
  id: string;
  name: string;
  surname?: string;
  email: string;
  role: 'admin' | 'student' | 'teacher';
  dob?: string;
  phone?: string;
  status?: 'active' | 'disabled';
  courseCount?: number;
  assignedCourses?: string[]; // Array of Course IDs assigned to this teacher
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, role: 'admin' | 'student' | 'teacher', userData?: any) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

// Student Specific Types

export interface Enrollment {
  courseId: string;
  progress: number; // 0-100
  lastAccessed: string;
  status: 'Active' | 'Completed';
}

// Global Assignment Definition (Created by Admin)
export interface Assignment {
  id: string;
  courseId: string;
  courseName: string; // Denormalized for display convenience
  title: string;
  dueDate: string;
  description?: string;
  fileUrl?: string; // URL to instructions PDF
}

// Student's progress on an assignment
export interface StudentAssignment extends Assignment {
  status: 'Pending' | 'Submitted' | 'Graded';
  grade?: string;
  submissionDate?: string;
  submissionUrl?: string; // URL to uploaded PDF (submission) - Renamed to avoid conflict
}

export interface Certificate {
  id: string;
  userId: string; // Link to specific student
  userName: string; // Denormalized for admin view
  courseId: string;
  courseName: string;
  issueDate: string;
  downloadUrl: string;
}

export interface StudentData {
  userId: string;
  enrollments: Enrollment[];
  assignments: StudentAssignment[];
  certificates: Certificate[];
}

export interface LiveClass {
    id?: number;
    sessionCode: string;
    title: string;
    courseId: string;
    courseName?: string;
    instructorId: string;
    instructorName?: string;
    status: 'scheduled' | 'live' | 'ended';
    updatedAt?: string;
    meetingLink?: string;
    passcode?: string;
}

export interface SessionResource {
    id: number;
    sessionCode: string;
    fileName: string;
    fileType: string;
    fileUrl: string;
    uploadedAt: string;
}

export interface ArchivedSession extends LiveClass {
    content: string; // The raw notebook JSON
    resources: SessionResource[];
}

export interface Question {
    id: number;
    sessionCode: string;
    studentId: string;
    studentName?: string;
    questionText: string;
    answerText?: string;
    answeredBy?: string;
    sessionTitle?: string;
    createdAt: string;
    answeredAt?: string;
}

export interface Notification {
    id: number;
    userId: string;
    message: string;
    type: 'info' | 'question' | 'answer' | 'alert';
    isRead: boolean; // Frontend uses camelCase
    createdAt: string;
}