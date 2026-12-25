// Demo mode: answers /backend/*.php calls in the browser with sample data kept in localStorage.
import { COURSES } from './constants';

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

const KEY = 'deltaxcel_demo_v1';
const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const stamp = () => new Date().toISOString();
const cells = JSON.stringify([
  { cell_type: 'markdown', source: ['# Linear regression\n', 'Fit a line to sample data.'], outputs: [] },
  { cell_type: 'code', execution_count: 1, source: ['import numpy as np\n', 'x = np.array([1, 2, 3, 4])\n', 'y = 2 * x + 1\n', 'print(np.polyfit(x, y, 1).round(2))'], outputs: [{ output_type: 'stream', name: 'stdout', text: ['[2. 1.]\n'] }] },
]);

const seed = () => ({
  courses: COURSES.map((c) => ({ ...c, startDate: day(14), schedule: 'Mon, Wed, Fri', timing: '18:00', language: 'English', syllabus: [{ week: 1, topic: 'Foundations', content: 'Core ideas and setup' }, { week: 2, topic: 'Practice', content: 'Guided project' }] })) as any[],
  students: [
    { id: 's1', name: 'Demo', surname: 'Student', email: 'student@example.com', role: 'student', status: 'active', courseCount: 2 },
    { id: 's2', name: 'Sample', surname: 'Learner', email: 'learner@example.com', role: 'student', status: 'active', courseCount: 1 },
  ] as any[],
  teachers: [{ id: 't1', name: 'Demo Teacher', email: 'teacher@example.com', role: 'teacher', status: 'active', assignedCourses: COURSES.map((c) => c.id) }] as any[],
  enrollments: [
    { userId: 's1', courseId: COURSES[0].id, progress: 60, lastAccessed: day(-1), status: 'Active' },
    { userId: 's1', courseId: COURSES[1].id, progress: 25, lastAccessed: day(-3), status: 'Active' },
    { userId: 's2', courseId: COURSES[0].id, progress: 10, lastAccessed: day(-2), status: 'Active' },
  ] as any[],
  assignments: [
    { id: 'a1', courseId: COURSES[0].id, courseName: COURSES[0].title, title: 'Neural network basics', dueDate: day(7), description: 'Explain a perceptron with a small example.' },
    { id: 'a2', courseId: COURSES[1].id, courseName: COURSES[1].title, title: 'Regression exercise', dueDate: day(10), description: 'Fit and evaluate a regression model.' },
  ] as any[],
  submissions: [] as any[],
  classes: [{ id: 1, sessionCode: 'DEMO-101', title: 'Linear regression live', courseId: COURSES[1].id, courseName: COURSES[1].title, instructorId: 't1', instructorName: 'Demo Teacher', status: 'live', updatedAt: stamp() }] as any[],
  sessions: { 'DEMO-101': cells } as Record<string, string>,
  questions: [{ id: 1, sessionCode: 'DEMO-101', studentId: 's1', studentName: 'Demo Student', questionText: 'What does polyfit return?', createdAt: stamp(), sessionTitle: 'Linear regression live' }] as any[],
  notifications: [{ id: 1, user_id: 's1', message: 'Your live class is open. Use code DEMO-101.', type: 'info', is_read: 0, created_at: stamp() }] as any[],
});
type State = ReturnType<typeof seed>;
const load = (): State => { try { return JSON.parse(localStorage.getItem(KEY) || '') as State; } catch { return seed(); } };

const upsert = (list: any[], item: any, key = 'id') => {
  const i = list.findIndex((x) => x[key] === item[key]);
  if (i >= 0) list[i] = { ...list[i], ...item }; else list.push(item);
};

const handle = async (url: URL, init?: RequestInit): Promise<Response | null> => {
  const m = url.pathname.match(/\/backend\/(\w+)\.php$/);
  if (!m) return null;
  const s = load();
  const q = (k: string) => url.searchParams.get(k) || '';
  const post = init?.method === 'POST';
  const b: any = init?.body instanceof FormData ? Object.fromEntries(init.body.entries()) : init?.body ? JSON.parse(String(init.body)) : {};
  const done = (data: unknown = { success: true }) => { localStorage.setItem(KEY, JSON.stringify(s)); return json(data); };
  const newId = () => Date.now();

  switch (m[1]) {
    case 'login': {
      const users: Record<string, any> = { student: s.students[0], teacher: s.teachers[0], admin: { id: 'admin1', name: 'Demo Admin', role: 'admin', status: 'active' } };
      const user = users[b.role];
      return user ? json({ ...user, email: b.email, status: 'active' }) : json({ message: 'Demo account was removed. Clear site data to reset.' }, 404);
    }
    case 'register': return json({ success: true, user: { ...s.students[0], name: b.name || 'Demo', email: b.email } });
    case 'forgot_password': case 'reset_password_handler': return json({ success: false, message: 'Password reset is off in the demo.' });
    case 'students': return json(s.students);
    case 'manage_student': {
      const u = s.students.find((x) => x.id === b.userId);
      if (b.action === 'delete') s.students = s.students.filter((x) => x.id !== b.userId);
      else if (u) { const { action, userId, ...rest } = b; Object.assign(u, rest); if (/disable|enable/.test(action)) u.status = action.includes('disable') ? 'disabled' : 'active'; }
      return done();
    }
    case 'teachers': {
      if (!post) return json(s.teachers);
      const { action, password, ...t } = b;
      if (action === 'delete') s.teachers = s.teachers.filter((x) => x.id !== t.id);
      else upsert(s.teachers, { role: 'teacher', status: 'active', ...t, id: t.id || `t${newId()}` });
      return done();
    }
    case 'enroll':
      if (s.enrollments.some((e) => e.userId === b.userId && e.courseId === b.courseId)) return json({ success: false, message: 'Already enrolled.' });
      s.enrollments.push({ userId: b.userId, courseId: b.courseId, progress: 0, lastAccessed: day(0), status: 'Active' });
      return done();
    case 'courses':
      if (init?.method === 'DELETE') { s.courses = s.courses.filter((c) => c.id !== q('id')); return done(); }
      if (post) { upsert(s.courses, b); return done(); }
      return json(s.courses);
    case 'assignments':
      if (post && q('action') === 'delete') { s.assignments = s.assignments.filter((a) => a.id !== q('id')); return done(); }
      if (post) { const { file, ...a } = b; upsert(s.assignments, { ...a, courseName: s.courses.find((c) => c.id === a.courseId)?.title }); return done(); }
      return json(s.assignments);
    case 'get_submissions': return json(s.submissions.filter((x) => x.assignmentId === q('assignmentId')));
    case 'student_dashboard': {
      const userId = q('userId');
      const enrollments = s.enrollments.filter((e) => e.userId === userId);
      const assignments = s.assignments.filter((a) => enrollments.some((e) => e.courseId === a.courseId)).map((a) => {
        const sub = s.submissions.find((x) => x.assignmentId === a.id && x.userId === userId);
        return { ...a, status: sub ? 'Submitted' : 'Pending', submissionDate: sub?.submissionDate };
      });
      return json({ userId, enrollments, assignments, certificates: [] });
    }
    case 'submit_assignment':
      s.submissions.push({ id: newId(), userId: b.userId, assignmentId: b.assignmentId, studentName: 'Demo Student', submissionDate: day(0), status: 'Submitted' });
      return done();
    case 'live_classes': {
      if (!post) return json(s.classes);
      const { action, ...c } = b;
      if (action === 'delete') s.classes = s.classes.filter((x) => x.sessionCode !== c.sessionCode);
      else upsert(s.classes, { ...(action === 'create' ? { id: newId(), status: 'scheduled', courseName: s.courses.find((x) => x.id === c.courseId)?.title } : {}), ...c, updatedAt: stamp() }, 'sessionCode');
      return done();
    }
    case 'live_session':
      if (post) { s.sessions[b.code] = b.content; return done(); }
      return json({ content: s.sessions[q('code')] || '' });
    case 'get_archives': return json(s.classes.filter((c) => c.status === 'ended').map((c) => ({ ...c, content: s.sessions[c.sessionCode] || '', resources: [] })));
    case 'get_session_resources': return json([]);
    case 'upload_resource': case 'delete_resource': return json({ success: false, message: 'File uploads are off in the demo.' });
    case 'questions': {
      if (!post) return json(s.questions.filter((x) => !q('sessionCode') || x.sessionCode === q('sessionCode')));
      if (b.action === 'ask') s.questions.push({ id: newId(), sessionCode: b.sessionCode, studentId: b.studentId, studentName: 'Demo Student', questionText: b.questionText, createdAt: stamp() });
      else { const x = s.questions.find((y) => y.id === b.questionId); if (x) Object.assign(x, { answerText: b.answerText, answeredBy: 'Demo Teacher', answeredAt: stamp() }); }
      return done();
    }
    case 'notifications':
      if (!post) return json(s.notifications.filter((n) => n.user_id === q('userId')));
      s.notifications.forEach((n) => { if (n.id === b.id || (b.action === 'mark_all_read' && n.user_id === b.userId)) n.is_read = 1; });
      return done();
    default: return json({ success: false, message: 'Not available in the demo.' }, 404);
  }
};

const showBanner = () => {
  const el = document.createElement('div');
  el.textContent = 'Demo: sample data only. Sign in with any email and password. Changes stay in your browser.';
  el.setAttribute('role', 'note');
  el.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:9999;max-width:min(360px,calc(100vw - 24px));padding:8px 12px;border-radius:8px;background:#111827;color:#fff;font:13px/1.4 system-ui,sans-serif;border:1px solid #4b5563;pointer-events:none';
  document.body.appendChild(el);
};
if ((import.meta as any).env?.VITE_DEMO_MODE === 'true') {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    const res = await handle(url, init);
    return res ?? realFetch(input, init);
  };
  if (document.body) showBanner(); else document.addEventListener('DOMContentLoaded', showBanner);
}

export {};
