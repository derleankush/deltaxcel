
import { Course, StudentData, Assignment, Certificate, User, Enrollment, StudentAssignment, LiveClass, ArchivedSession, Question, Notification, SessionResource } from '../types';
import { COURSES } from '../constants';

// TOGGLE THIS TO FALSE WHEN DEPLOYING TO HOSTINGER WITH PHP BACKEND
const USE_MOCK_DB = false;

// Update this to your live domain or localhost path
const API_URL = '/backend'; 

// --- MOCK DATA SEEDING HELPER ---
const seedDataIfNeeded = () => {
    if (typeof window === 'undefined') return;
    
    if (!localStorage.getItem('deltaxcel_courses')) {
        localStorage.setItem('deltaxcel_courses', JSON.stringify(COURSES));
    }
};

seedDataIfNeeded();

export const db = {
  // ... (Authentication methods)
  authenticate: async (email: string, password: string, role: string): Promise<{ success: boolean; user?: any; message?: string }> => {
    if (USE_MOCK_DB) {
        return { success: false, message: "Mock DB not fully implemented for auth" };
    } else {
        try {
            const response = await fetch(`${API_URL}/login.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, role })
            });
            const data = await response.json();
            if (response.ok) {
                if (data.status === 'disabled') return { success: false, message: 'Account is disabled.' };
                return { success: true, user: data };
            }
            return { success: false, message: data.message };
        } catch (e) {
            return { success: false, message: "Connection error" };
        }
    }
  },

  registerUser: async (userData: any): Promise<{ success: boolean; user?: any; message?: string }> => {
      if (USE_MOCK_DB) return { success: false, message: "Use API Mode" };
      try {
        const response = await fetch(`${API_URL}/register.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        const data = await response.json();
        if (data.success) return { success: true, user: data.user };
        return { success: false, message: data.message || "Registration failed" };
      } catch (e) {
          return { success: false, message: "Connection error" };
      }
  },

  requestPasswordReset: async (email: string): Promise<{ success: boolean; message?: string }> => { 
      try {
        const response = await fetch(`${API_URL}/forgot_password.php`, { method: 'POST', body: JSON.stringify({email}) });
        const data = await response.json();
        if (data.success) return { success: true };
        return { success: false, message: data.message };
      } catch (e) { return { success: false, message: "Connection error" }; }
  },
  confirmPasswordReset: async (token: string, pass: string): Promise<{ success: boolean; message?: string }> => {
      try {
        const response = await fetch(`${API_URL}/reset_password_handler.php`, { method: 'POST', body: JSON.stringify({token, password: pass}) });
        const data = await response.json();
        if (data.success) return { success: true };
        return { success: false, message: data.message };
      } catch(e) { return { success: false, message: "Connection error" }; }
  },

  // --- Student Management ---
  // Updated to accept teacherId for filtering
  getAllStudents: async (teacherId?: string): Promise<User[]> => {
    if (USE_MOCK_DB) return [];
    try {
        const url = `${API_URL}/students.php${teacherId ? `?teacherId=${teacherId}` : ''}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (e) { return []; }
  },

  manageStudent: async (action: string, userId: string, data: any): Promise<{success: boolean}> => {
    if (USE_MOCK_DB) return { success: true };
    try {
        await fetch(`${API_URL}/manage_student.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, userId, ...data })
        });
        return { success: true };
    } catch(e) { return { success: false }; }
  },

  // --- Teacher Management ---
  getTeachers: async () => {
      try {
          const res = await fetch(`${API_URL}/teachers.php`);
          const data = await res.json();
          // Parse assignedCourses if they come as JSON string or ensure array
          return data.map((t: any) => ({
              ...t,
              assignedCourses: Array.isArray(t.assignedCourses) ? t.assignedCourses : []
          }));
      } catch (e) { return []; }
  },
  saveTeacher: async (teacherData: any) => {
      try {
          await fetch(`${API_URL}/teachers.php`, { method: 'POST', body: JSON.stringify({ action: 'create', ...teacherData }) });
          return { success: true };
      } catch (e) { return { success: false, message: 'Error' }; }
  },
  updateTeacher: async (teacherData: any) => {
      try {
          await fetch(`${API_URL}/teachers.php`, { method: 'POST', body: JSON.stringify({ action: 'update', ...teacherData }) });
          return { success: true };
      } catch (e) { return { success: false, message: 'Error' }; }
  },
  deleteTeacher: async (id: string) => {
      await fetch(`${API_URL}/teachers.php`, { method: 'POST', body: JSON.stringify({ action: 'delete', id }) });
  },
  enrollStudent: async (userId: string, courseId: string): Promise<{ success: boolean; message?: string }> => {
      try {
          const response = await fetch(`${API_URL}/enroll.php`, { method: 'POST', body: JSON.stringify({ userId, courseId }) });
          const data = await response.json();
          if (data.success) return { success: true };
          return { success: false, message: data.message || "Enrollment failed" };
      } catch (e) { return { success: false, message: "Connection error" }; }
  },

  // --- COURSES (Batches) ---
  getCourses: async (): Promise<Course[]> => {
      if (USE_MOCK_DB) return JSON.parse(localStorage.getItem('deltaxcel_courses') || '[]');
      try {
          const response = await fetch(`${API_URL}/courses.php`);
          const data = await response.json();
          if (!Array.isArray(data)) return [];
          
          // Map PHP snake_case to JS camelCase
          return data.map((c: any) => {
              let parsedSyllabus = [];
              try {
                  if (typeof c.syllabus === 'string') {
                      parsedSyllabus = JSON.parse(c.syllabus);
                  } else if (Array.isArray(c.syllabus)) {
                      parsedSyllabus = c.syllabus;
                  }
              } catch (e) {
                  console.error("Failed to parse syllabus JSON", e);
              }

              return {
                  id: c.id,
                  title: c.title,
                  description: c.description,
                  level: c.level,
                  duration: c.duration,
                  price: c.price,
                  image: c.image_url || c.image, // Handle both
                  features: Array.isArray(c.features) ? c.features : [],
                  startDate: c.start_date || c.startDate,
                  schedule: c.schedule,
                  syllabus: parsedSyllabus,
                  language: c.language,
                  timing: c.timing
              };
          });
      } catch (e) { 
          console.error("Error fetching courses:", e);
          return []; 
      }
  },

  saveCourse: async (course: Course) => {
      if (USE_MOCK_DB) return; // Not implemented for mock
      try {
          // Ensure syllabus is an array before sending
          const syllabusArray = Array.isArray(course.syllabus) ? course.syllabus : [];
          
          const payload = {
              ...course,
              image_url: course.image, // Send both to be safe
              start_date: course.startDate,
              schedule: course.schedule,
              syllabus: syllabusArray,
              language: course.language,
              timing: course.timing
          };
          await fetch(`${API_URL}/courses.php`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });
      } catch (e) {
          console.error("Failed to save course", e);
      }
  },

  deleteCourse: async (id: string) => {
      if (USE_MOCK_DB) return;
      await fetch(`${API_URL}/courses.php?id=${id}`, { method: 'DELETE' });
  },

  // --- ASSIGNMENTS ---
  getAllAssignments: async (): Promise<Assignment[]> => {
    if (USE_MOCK_DB) return [];
    try {
        const response = await fetch(`${API_URL}/assignments.php`);
        const data = await response.json();
        return data.map((a: any) => ({
            id: a.id,
            courseId: a.course_id || a.courseId,
            courseName: a.courseName,
            title: a.title,
            dueDate: a.due_date || a.dueDate,
            description: a.description,
            fileUrl: a.file_url || a.fileUrl
        }));
    } catch (e) { return []; }
  },

  saveAssignment: async (assignment: Assignment, file?: File): Promise<void> => {
    const formData = new FormData();
    formData.append('id', assignment.id);
    formData.append('courseId', assignment.courseId);
    formData.append('title', assignment.title);
    formData.append('dueDate', assignment.dueDate);
    formData.append('description', assignment.description || '');
    if (assignment.fileUrl) formData.append('existingFileUrl', assignment.fileUrl);
    if (file) formData.append('file', file);

    await fetch(`${API_URL}/assignments.php`, { method: 'POST', body: formData });
  },

  deleteAssignment: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/assignments.php?id=${id}&action=delete`, { method: 'POST' });
  },

  getAssignmentSubmissions: async (assignmentId: string) => {
      if (USE_MOCK_DB) return [];
      try {
          const res = await fetch(`${API_URL}/get_submissions.php?assignmentId=${assignmentId}`);
          return await res.json();
      } catch (e) { return []; }
  },

  // --- Student Dashboard ---
  getStudentData: async (userId: string): Promise<StudentData> => {
    if (USE_MOCK_DB) return { userId, enrollments: [], assignments: [], certificates: [] };
    
    try {
        const response = await fetch(`${API_URL}/student_dashboard.php?userId=${userId}`);
        if (!response.ok) throw new Error("Failed");
        const data = await response.json();
        
        return {
            userId: data.userId,
            enrollments: data.enrollments || [],
            assignments: (data.assignments || []).map((a: any) => ({
                ...a,
                // Explicitly map from common PHP backend keys
                courseName: a.courseName || a.course_name,
                dueDate: a.dueDate || a.due_date,
                fileUrl: a.file_url || a.fileUrl, // The instruction PDF from the assignment
                submissionUrl: a.submission_url || a.submissionUrl // The student's submission
            })),
            certificates: data.certificates || []
        };
    } catch (e) {
        console.error(e);
        return { userId, enrollments: [], assignments: [], certificates: [] };
    }
  },

  submitAssignment: async (userId: string, assignmentId: string, file?: File) => {
     const formData = new FormData();
     formData.append('userId', userId);
     formData.append('assignmentId', assignmentId);
     if (file) formData.append('file', file);

     try {
         const response = await fetch(`${API_URL}/submit_assignment.php`, { method: 'POST', body: formData });
         return await response.json();
     } catch (e) { return { success: false, message: "Upload failed" }; }
  },

  // --- Live Class, Archives, Resources, Q&A, Notifications ---
  getLiveClasses: async (role: string, userId?: string): Promise<LiveClass[]> => {
      try {
          const res = await fetch(`${API_URL}/live_classes.php?role=${role}&userId=${userId || ''}`);
          const data = await res.json();
          if (!Array.isArray(data)) return [];
          return data.map((row: any) => ({
              id: row.id,
              sessionCode: row.session_code || row.sessionCode,
              title: row.title,
              courseId: row.course_id || row.courseId,
              courseName: row.courseName,
              instructorId: row.instructor_id || row.instructorId,
              instructorName: row.instructor_name || row.instructorName,
              status: row.status,
              updatedAt: row.updated_at || row.updatedAt,
              meetingLink: row.meeting_link || row.meetingLink,
              passcode: row.passcode
          }));
      } catch (e) { return []; }
  },

  getLiveClassDetails: async (sessionCode: string) => {
      const classes = await db.getLiveClasses('admin');
      return classes.find(c => c.sessionCode === sessionCode) || null;
  },

  createLiveClass: async (data: any) => {
      await fetch(`${API_URL}/live_classes.php`, {
          method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'create', ...data })
      });
  },
  updateLiveClass: async (data: any) => {
      await fetch(`${API_URL}/live_classes.php`, {
          method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'update', ...data })
      });
  },
  deleteLiveClass: async (sessionCode: string) => {
      await fetch(`${API_URL}/live_classes.php`, {
          method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'delete', sessionCode })
      });
  },
  updateLiveClassStatus: async (sessionCode: string, status: string) => {
      await fetch(`${API_URL}/live_classes.php`, {
          method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'update_status', sessionCode, status })
      });
  },
  updateLiveSession: async (code: string, content: string) => {
      await fetch(`${API_URL}/live_session.php`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ code, content }) });
  },
  getLiveSession: async (code: string) => {
      try {
          const res = await fetch(`${API_URL}/live_session.php?code=${code}`);
          const data = await res.json();
          return data.content || '';
      } catch (e) { return ''; }
  },

  getArchivedSessions: async (role: string, userId?: string): Promise<ArchivedSession[]> => {
      try {
          const res = await fetch(`${API_URL}/get_archives.php?role=${role}&userId=${userId || ''}`);
          const data = await res.json();
          if (!Array.isArray(data)) return [];
          return data.map((row: any) => ({
              ...row,
              sessionCode: row.session_code || row.sessionCode,
              updatedAt: row.updated_at || row.updatedAt, 
              resources: (row.resources || []).map((r: any) => ({
                  id: r.id,
                  sessionCode: r.sessionCode || row.session_code,
                  fileName: r.file_name || r.fileName,
                  fileType: r.file_type || r.fileType,
                  fileUrl: r.file_url || r.fileUrl,
                  uploadedAt: r.uploaded_at || r.uploadedAt
              }))
          }));
      } catch (e) { return []; }
  },

  getSessionResources: async (sessionCode: string): Promise<SessionResource[]> => {
      try {
          const res = await fetch(`${API_URL}/get_session_resources.php?sessionCode=${sessionCode}`);
          const data = await res.json();
          if (!Array.isArray(data)) return [];
          return data.map((r: any) => ({
              id: r.id,
              sessionCode: r.session_code,
              fileName: r.file_name,
              fileType: r.file_type,
              fileUrl: r.file_url,
              uploadedAt: r.uploaded_at
          }));
      } catch (e) { return []; }
  },

  deleteResource: async (id: number) => {
      await fetch(`${API_URL}/delete_resource.php`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ id })
      });
  },

  uploadResource: async (sessionCode: string, file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sessionCode', sessionCode);
      try {
          const res = await fetch(`${API_URL}/upload_resource.php`, { method: 'POST', body: formData });
          return await res.json();
      } catch (e) { return { success: false, message: 'Upload failed' }; }
  },

  // ... (Rest of Q&A and Notification methods) ...
  getQuestions: async (role: string, userId: string, sessionCode?: string): Promise<Question[]> => {
      const url = `${API_URL}/questions.php?role=${role}&userId=${userId}&sessionCode=${sessionCode || ''}`;
      try {
          const res = await fetch(url);
          const data = await res.json();
          if(!Array.isArray(data)) return [];
          return data.map((q: any) => ({
              id: q.id,
              sessionCode: q.session_code || q.sessionCode,
              studentId: q.student_id || q.studentId,
              studentName: q.studentName,
              questionText: q.question_text || q.questionText,
              answerText: q.answer_text || q.answerText,
              answeredBy: q.answered_by || q.answeredBy,
              createdAt: q.created_at || q.createdAt,
              answeredAt: q.answered_at || q.answeredAt,
              sessionTitle: q.sessionTitle
          }));
      } catch(e) { return []; }
  },

  askQuestion: async (sessionCode: string, studentId: string, questionText: string) => {
      await fetch(`${API_URL}/questions.php`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ask', sessionCode, studentId, questionText })
      });
  },

  answerQuestion: async (questionId: number, teacherId: string, answerText: string) => {
      await fetch(`${API_URL}/questions.php`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'answer', questionId, teacherId, answerText })
      });
  },

  getAllCertificates: async () => [],
  issueCertificate: async (cert: any) => {},
  revokeCertificate: async (id: string) => {},

  getNotifications: async (userId: string): Promise<Notification[]> => {
      try {
          const res = await fetch(`${API_URL}/notifications.php?userId=${userId}`);
          const data = await res.json();
          return Array.isArray(data) ? data.map((n: any) => ({
              id: n.id,
              userId: n.user_id,
              message: n.message,
              type: n.type,
              isRead: n.is_read == 1,
              createdAt: n.created_at
          })) : [];
      } catch (e) { return []; }
  },

  markNotificationRead: async (id: number) => {
      await fetch(`${API_URL}/notifications.php`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'mark_read', id })
      });
  },

  markAllNotificationsRead: async (userId: string) => {
      await fetch(`${API_URL}/notifications.php`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'mark_all_read', userId })
      });
  },
  createNotification: async (userId: string, message: string, type: string) => {}
};
