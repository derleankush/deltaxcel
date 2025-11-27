import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Course, Assignment, Certificate, User, LiveClass, ArchivedSession, Question, SessionResource } from '../types';
import { Plus, Edit2, Trash2, Save, X, Loader2, DollarSign, Users, BookOpen, Radio, Play, FolderOpen, Upload, MessageCircle, RefreshCw, Calendar, Clock, List, CheckCircle, Video, File as FileIcon, ExternalLink } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StatsCard, RevenueChart, CourseDistributionChart } from '../components/DashboardWidgets';

type Tab = 'courses' | 'assignments' | 'certificates' | 'students' | 'teachers' | 'live' | 'qa';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('courses');
  const [loading, setLoading] = useState(true);
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [archivedSessions, setArchivedSessions] = useState<ArchivedSession[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  
  // Syllabus State for editing
  const [newSyllabusItem, setNewSyllabusItem] = useState({ topic: '', content: '' });

  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);

  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certificate | null>(null);

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [courseToEnroll, setCourseToEnroll] = useState('');
  
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null); // Track if editing existing
  const [newTeacher, setNewTeacher] = useState<{ name: string; surname: string; email: string; phone: string; password: string; assignedCourses: string[] }>({ 
      name: '', surname: '', email: '', phone: '', password: '', assignedCourses: [] 
  });

  const [isLiveModalOpen, setIsLiveModalOpen] = useState(false);
  const [isEditingLiveClass, setIsEditingLiveClass] = useState(false);
  const [newLiveClass, setNewLiveClass] = useState({ title: '', courseId: '', sessionCode: '', meetingLink: '', passcode: '' });

  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [selectedSessionCode, setSelectedSessionCode] = useState<string | null>(null);
  const [sessionResources, setSessionResources] = useState<SessionResource[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAllData();
  }, [user, navigate]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [cData, aData, certData, sData, tData, lData, qData] = await Promise.all([
          db.getCourses(),
          db.getAllAssignments(),
          db.getAllCertificates(),
          db.getAllStudents(),
          db.getTeachers(),
          db.getLiveClasses('admin'),
          db.getQuestions('admin', user?.id || 'admin')
      ]);
      setCourses(cData);
      setAssignments(aData);
      setCertificates(certData);
      setStudents(sData);
      setTeachers(tData);
      setLiveClasses(lData);
      setQuestions(qData);
      const arcData = await db.getArchivedSessions('admin');
      setArchivedSessions(arcData);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoading(false);
    }
  };

  // Course Handlers
  const handleAddSyllabusItem = () => {
      if (!editingCourse || !newSyllabusItem.topic) return;
      const currentSyllabus = editingCourse.syllabus || [];
      const nextWeek = currentSyllabus.length + 1;
      const updatedSyllabus = [...currentSyllabus, { ...newSyllabusItem, week: nextWeek }];
      setEditingCourse({ ...editingCourse, syllabus: updatedSyllabus });
      setNewSyllabusItem({ topic: '', content: '' });
  };

  const handleRemoveSyllabusItem = (idx: number) => {
      if (!editingCourse) return;
      const updated = (editingCourse.syllabus || []).filter((_, i) => i !== idx);
      const reindexed = updated.map((item, i) => ({ ...item, week: i + 1 }));
      setEditingCourse({ ...editingCourse, syllabus: reindexed });
  };

  const handleSaveCourse = async (e: React.FormEvent) => { 
      e.preventDefault(); 
      if (!editingCourse) return; 
      const sanitizedSyllabus = (editingCourse.syllabus || []).map((item, index) => ({ ...item, week: index + 1 }));
      const cleaned = { ...editingCourse, features: editingCourse.features.filter(f => f.trim() !== ''), syllabus: sanitizedSyllabus }; 
      await db.saveCourse(cleaned); 
      setIsCourseModalOpen(false); 
      fetchAllData(); 
  };
  const handleDeleteCourse = async (id: string) => { if(window.confirm("Delete batch?")) { await db.deleteCourse(id); fetchAllData(); } };
  
  // Teacher Handlers
  const handleAddTeacher = () => {
      setEditingTeacher(null);
      setNewTeacher({ name: '', surname: '', email: '', phone: '', password: '', assignedCourses: [] });
      setIsTeacherModalOpen(true);
  };

  const handleEditTeacher = (t: User) => {
      setEditingTeacher(t);
      setNewTeacher({ 
          name: t.name, 
          surname: t.surname || '', 
          email: t.email, 
          phone: t.phone || '', 
          password: '', // Leave empty to keep current
          assignedCourses: t.assignedCourses || []
      });
      setIsTeacherModalOpen(true);
  };

  const handleSaveTeacher = async (e: React.FormEvent) => { 
      e.preventDefault();
      let res;
      if (editingTeacher) {
          res = await db.updateTeacher({ id: editingTeacher.id, ...newTeacher });
      } else {
          res = await db.saveTeacher(newTeacher); 
      }
      
      if(res.success) { 
          setIsTeacherModalOpen(false); 
          setNewTeacher({ name: '', surname: '', email: '', phone: '', password: '', assignedCourses: [] }); 
          setEditingTeacher(null);
          fetchAllData(); 
      } else { 
          alert(res.message); 
      } 
  };
  
  const handleDeleteTeacher = async (id: string) => { if(confirm('Delete this instructor account?')) { await db.deleteTeacher(id); fetchAllData(); } };

  const toggleTeacherCourse = (courseId: string) => {
      setNewTeacher(prev => {
          const courses = prev.assignedCourses.includes(courseId) 
              ? prev.assignedCourses.filter(id => id !== courseId)
              : [...prev.assignedCourses, courseId];
          return { ...prev, assignedCourses: courses };
      });
  };

  // Assignment Handlers
  const handleCreateAssignment = () => {
      setEditingAssignment({ id: Math.random().toString(36).substr(2, 9), courseId: courses[0]?.id || '', courseName: courses[0]?.title || '', title: '', dueDate: '', description: '' });
      setAssignmentFile(null);
      setIsAssignmentModalOpen(true);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingAssignment) return;
      const selectedCourse = courses.find(c => c.id === editingAssignment.courseId);
      const toSave = { ...editingAssignment, courseName: selectedCourse?.title || 'Unknown Course' };
      setIsUploading(true);
      await db.saveAssignment(toSave, assignmentFile || undefined);
      setIsUploading(false);
      setIsAssignmentModalOpen(false);
      fetchAllData();
  };

  const handleDeleteAssignment = async (id: string) => { if(window.confirm("Delete assignment?")) { await db.deleteAssignment(id); fetchAllData(); } };

  // Student Handlers
  const handleEditStudent = (student: User) => { setEditingStudent(student); setNewPassword(''); setCourseToEnroll(''); setIsStudentModalOpen(true); };
  const handleUpdateStudentProfile = async (e: React.FormEvent) => { e.preventDefault(); if (!editingStudent) return; await db.manageStudent('update_profile', editingStudent.id, { name: editingStudent.name, surname: editingStudent.surname, email: editingStudent.email, phone: editingStudent.phone, dob: editingStudent.dob }); alert("Profile updated successfully"); fetchAllData(); };
  const handleResetPassword = async () => { if (!editingStudent || !newPassword) return; if (confirm(`Reset password for ${editingStudent.name}?`)) { await db.manageStudent('reset_password', editingStudent.id, { newPassword }); setNewPassword(''); alert("Password reset successfully"); } };
  const handleToggleStatus = async () => { if (!editingStudent) return; const newStatus = editingStudent.status === 'active' ? 'disabled' : 'active'; if (confirm(`${newStatus === 'disabled' ? 'Disable' : 'Enable'} account for ${editingStudent.name}?`)) { await db.manageStudent('toggle_status', editingStudent.id, { status: newStatus }); setEditingStudent({...editingStudent, status: newStatus}); fetchAllData(); } };
  const handleAdminEnroll = async () => { if (!editingStudent || !courseToEnroll) return; await db.enrollStudent(editingStudent.id, courseToEnroll); alert("Student enrolled successfully"); setCourseToEnroll(''); fetchAllData(); };

  // Live Class Handlers
  const handleCreateLiveClass = () => { 
      setNewLiveClass({ title: '', courseId: courses[0]?.id || '', sessionCode: 'LIVE-' + Math.floor(1000 + Math.random() * 9000), meetingLink: '', passcode: '' }); 
      setIsEditingLiveClass(false);
      setIsLiveModalOpen(true); 
  };

  const handleEditLiveClass = (lc: LiveClass) => {
      setNewLiveClass({
          title: lc.title,
          courseId: lc.courseId,
          sessionCode: lc.sessionCode,
          meetingLink: lc.meetingLink || '',
          passcode: lc.passcode || ''
      });
      setIsEditingLiveClass(true);
      setIsLiveModalOpen(true);
  };

  const handleSaveLiveClass = async (e: React.FormEvent) => { 
      e.preventDefault(); 
      if (isEditingLiveClass) {
          await db.updateLiveClass({
              title: newLiveClass.title,
              courseId: newLiveClass.courseId,
              sessionCode: newLiveClass.sessionCode,
              meetingLink: newLiveClass.meetingLink,
              passcode: newLiveClass.passcode
          });
      } else {
          await db.createLiveClass({ 
              title: newLiveClass.title, 
              courseId: newLiveClass.courseId, 
              sessionCode: newLiveClass.sessionCode, 
              instructorId: user!.id, 
              status: 'scheduled',
              meetingLink: newLiveClass.meetingLink,
              passcode: newLiveClass.passcode
          }); 
      }
      setIsLiveModalOpen(false); 
      fetchAllData(); 
  };
  const handleDeleteLiveClass = async (code: string) => { if(confirm('Delete this live session?')) { await db.deleteLiveClass(code); fetchAllData(); } };
  
  // Resource Handlers
  const fetchSessionResources = async (code: string) => {
      const res = await db.getSessionResources(code);
      setSessionResources(res);
  };

  const handleOpenResources = (sessionCode: string) => { 
      setSelectedSessionCode(sessionCode); 
      setUploadFile(null); 
      setSessionResources([]); 
      setIsResourceModalOpen(true); 
      fetchSessionResources(sessionCode);
  };

  const handleUploadResource = async (e: React.FormEvent) => { 
      e.preventDefault(); 
      if (!selectedSessionCode || !uploadFile) return; 
      setIsUploading(true); 
      const res = await db.uploadResource(selectedSessionCode, uploadFile); 
      setIsUploading(false); 
      if (res.success) { 
          alert("File uploaded successfully"); 
          setUploadFile(null); 
          fetchSessionResources(selectedSessionCode);
      } else { 
          alert("Upload failed: " + res.message); 
      } 
  };

  const handleDeleteResource = async (id: number) => {
      if(!confirm("Delete this file?")) return;
      await db.deleteResource(id);
      if (selectedSessionCode) fetchSessionResources(selectedSessionCode);
  };


  if (!user || user.role !== 'admin') return null;

  const currentSyllabusLength = editingCourse?.syllabus?.length || 0;
  const nextWeek = currentSyllabusLength + 1;

  return (
    <div className="pt-24 pb-20 min-h-screen px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
          <div><h1 className="text-3xl font-bold text-white">Admin Dashboard</h1><p className="text-slate-400">Welcome back, {user.name}.</p></div>
          <button onClick={fetchAllData} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:rotate-180 transition-all duration-500"><RefreshCw className="h-5 w-5" /></button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard title="Total Revenue" value="$124,500" change="12%" isPositive={true} icon={<DollarSign />} color="text-emerald-500"/>
        <StatsCard title="Active Students" value={students.length.toString()} change="5%" isPositive={true} icon={<Users />} color="text-blue-500"/>
        <StatsCard title="Batches" value={courses.length.toString()} change="2" isPositive={true} icon={<BookOpen />} color="text-purple-500"/>
        <StatsCard title="Active Sessions" value={liveClasses.filter(c=>c.status==='live').length.toString()} change="Now" isPositive={true} icon={<Radio />} color="text-red-500"/>
      </div>

      <div className="flex border-b border-slate-800 mb-6 space-x-6 overflow-x-auto">
          <button onClick={() => setActiveTab('courses')} className={`pb-3 font-medium transition-colors whitespace-nowrap ${activeTab === 'courses' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-white'}`}>Batches & Syllabus</button>
          <button onClick={() => setActiveTab('teachers')} className={`pb-3 font-medium transition-colors whitespace-nowrap flex items-center ${activeTab === 'teachers' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-white'}`}> Instructors</button>
          <button onClick={() => setActiveTab('assignments')} className={`pb-3 font-medium transition-colors whitespace-nowrap ${activeTab === 'assignments' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-white'}`}>Assignments</button>
          <button onClick={() => setActiveTab('students')} className={`pb-3 font-medium transition-colors whitespace-nowrap ${activeTab === 'students' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-white'}`}>Students</button>
          <button onClick={() => setActiveTab('live')} className={`pb-3 font-medium transition-colors whitespace-nowrap flex items-center ${activeTab === 'live' ? 'text-red-400 border-b-2 border-red-400' : 'text-slate-400 hover:text-white'}`}><Radio className="h-4 w-4 mr-2"/> Live Classes</button>
          <button onClick={() => setActiveTab('qa')} className={`pb-3 font-medium transition-colors whitespace-nowrap flex items-center ${activeTab === 'qa' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-white'}`}><MessageCircle className="h-4 w-4 mr-2"/> Q&A Monitor</button>
      </div>

      {loading ? <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500 h-8 w-8" /></div> : (
        <>
            {/* COURSES TAB */}
            {activeTab === 'courses' && (
                <div>
                    <div className="flex justify-end mb-4">
                        <button onClick={() => { 
                            setEditingCourse({ 
                                id: Math.random().toString(36).substr(2, 9), 
                                title: '', description: '', level: 'Beginner', duration: '', price: '$', 
                                image: 'https://picsum.photos/800/600', features: [''], 
                                startDate: '', schedule: '', syllabus: [], language: 'English', timing: ''
                            }); 
                            setIsCourseModalOpen(true); 
                        }} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg flex items-center">
                            <Plus className="h-4 w-4 mr-2" /> Create New Batch
                        </button>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Batch Name</th><th className="p-4">Start Date</th><th className="p-4">Schedule</th><th className="p-4 text-right">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-800">{courses.map(c => (
                                <tr key={c.id} className="hover:bg-slate-800/50">
                                    <td className="p-4 flex items-center space-x-3"><img src={c.image} className="w-10 h-10 rounded bg-slate-800 object-cover" alt="" /><span className="font-medium text-white">{c.title}</span></td>
                                    <td className="p-4 text-slate-400">{c.startDate || 'TBA'}</td>
                                    <td className="p-4 text-slate-300">
                                        <div>{c.schedule || 'TBA'}</div>
                                        {c.timing && <div className="text-xs text-slate-500">{c.timing}</div>}
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        <button onClick={() => { setEditingCourse(c); setIsCourseModalOpen(true); }} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded"><Edit2 className="h-4 w-4"/></button>
                                        <button onClick={() => handleDeleteCourse(c.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded"><Trash2 className="h-4 w-4"/></button>
                                    </td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TEACHERS TAB */}
            {activeTab === 'teachers' && (
                <div>
                    <div className="flex justify-end mb-4"><button onClick={handleAddTeacher} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg flex items-center"><Plus className="h-4 w-4 mr-2" /> Add Teacher</button></div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Assigned Batches</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-800">
                                {teachers.map(t => (
                                    <tr key={t.id} className="hover:bg-slate-800/50">
                                        <td className="p-4 font-medium text-white">{t.name} {t.surname}</td>
                                        <td className="p-4 text-slate-400">{t.email}</td>
                                        <td className="p-4 text-slate-300">
                                            {t.assignedCourses && t.assignedCourses.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {t.assignedCourses.map(cid => {
                                                        const c = courses.find(x => x.id === cid);
                                                        return c ? <span key={cid} className="text-xs bg-indigo-900 text-indigo-200 px-2 py-0.5 rounded">{c.title}</span> : null;
                                                    })}
                                                </div>
                                            ) : <span className="text-xs text-slate-500">None</span>}
                                        </td>
                                        <td className="p-4"><span className="bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded text-xs uppercase">{t.status}</span></td>
                                        <td className="p-4 text-right space-x-2">
                                            <button onClick={() => handleEditTeacher(t)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded"><Edit2 className="h-4 w-4"/></button>
                                            <button onClick={() => handleDeleteTeacher(t.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded"><Trash2 className="h-4 w-4"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            
            {/* STUDENTS TAB */}
            {activeTab === 'students' && (<div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"><table className="w-full text-left"><thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Courses</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-800">{students.map(s => (<tr key={s.id} className="hover:bg-slate-800/50"><td className="p-4 font-medium text-white">{s.name} {s.surname}</td><td className="p-4 text-slate-400">{s.email}</td><td className="p-4 text-slate-300">{s.courseCount || 0}</td><td className="p-4"><span className={`px-2 py-1 rounded text-xs uppercase ${s.status === 'disabled' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>{s.status || 'active'}</span></td><td className="p-4 text-right space-x-2"><button onClick={() => handleEditStudent(s)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded"><Edit2 className="h-4 w-4"/></button></td></tr>))}</tbody></table></div>)}
            
            {/* ASSIGNMENTS TAB */}
            {activeTab === 'assignments' && (<div><div className="flex justify-end mb-4"><button onClick={handleCreateAssignment} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg flex items-center"><Plus className="h-4 w-4 mr-2" /> Create Assignment</button></div><div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"><table className="w-full text-left"><thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Title</th><th className="p-4">Course</th><th className="p-4">Due Date</th><th className="p-4">PDF</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-800">{assignments.map(a => (<tr key={a.id} className="hover:bg-slate-800/50"><td className="p-4 font-medium text-white">{a.title}</td><td className="p-4 text-slate-400">{a.courseName}</td><td className="p-4 text-slate-300">{a.dueDate}</td><td className="p-4 text-slate-300">{a.fileUrl ? <span className="text-indigo-400 text-xs">Yes</span> : <span className="text-slate-500 text-xs">No</span>}</td><td className="p-4 text-right"><button onClick={() => handleDeleteAssignment(a.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded"><Trash2 className="h-4 w-4"/></button></td></tr>))}</tbody></table></div></div>)}

            {/* Q&A MONITOR */}
            {activeTab === 'qa' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center"><h3 className="text-white font-bold">Global Q&A Monitor</h3><span className="text-xs text-slate-400">All questions from all sessions</span></div>
                    <div className="divide-y divide-slate-800">
                        {questions.length === 0 ? <div className="p-8 text-center text-slate-500">No questions asked yet.</div> : questions.map(q => (
                            <div key={q.id} className="p-4 hover:bg-slate-800/30 transition-colors">
                                <div className="flex justify-between items-start mb-1"><div className="flex items-center space-x-2"><span className={`h-2 w-2 rounded-full ${q.answerText ? 'bg-emerald-500' : 'bg-yellow-500'}`}></span><span className="text-white font-medium text-sm">{q.studentName || 'Unknown Student'}</span><span className="text-xs text-slate-500">• {q.sessionTitle} ({q.sessionCode})</span></div><span className="text-xs text-slate-500">{new Date(q.createdAt).toLocaleDateString()}</span></div>
                                <p className="text-sm text-slate-300 ml-4 mb-2">"{q.questionText}"</p>
                                {q.answerText ? <div className="ml-8 text-xs text-emerald-400 flex items-center"><CheckCircle className="h-3 w-3 mr-1" /> Answered by Instructor</div> : <div className="ml-8 text-xs text-yellow-500">Pending Answer</div>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* LIVE CLASSES */}
            {activeTab === 'live' && (
                <div>
                    <div className="flex justify-end mb-4"><button onClick={handleCreateLiveClass} className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg flex items-center shadow-lg shadow-red-500/20"><Radio className="h-4 w-4 mr-2" /> Create Live Session</button></div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left"><thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Session Title</th><th className="p-4">Course</th><th className="p-4">Code</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-800">
                                {liveClasses.map(l => (
                                    <tr key={l.sessionCode} className="hover:bg-slate-800/50">
                                        <td className="p-4 font-medium text-white">{l.title}</td><td className="p-4 text-slate-400">{l.courseName || l.courseId}</td><td className="p-4 font-mono text-xs text-indigo-400">{l.sessionCode}</td>
                                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium border ${l.status === 'live' ? 'bg-red-500/10 text-red-500 border-red-500/20 animate-pulse' : l.status === 'ended' ? 'bg-slate-500/10 text-slate-500 border-slate-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'}`}>{l.status === 'live' ? '● LIVE' : l.status.toUpperCase()}</span></td>
                                        <td className="p-4 text-right flex justify-end space-x-2">
                                            <Link to={`/live/${l.sessionCode}`} className="p-2 text-slate-400 hover:text-green-400 hover:bg-slate-700 rounded" title="Launch Interface"><Play className="h-4 w-4"/></Link>
                                            <button onClick={() => handleEditLiveClass(l)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded" title="Edit Session"><Edit2 className="h-4 w-4"/></button>
                                            {l.status === 'ended' && (<button onClick={() => handleOpenResources(l.sessionCode)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-700 rounded" title="Manage Resources"><FolderOpen className="h-4 w-4"/></button>)}
                                            <button onClick={() => handleDeleteLiveClass(l.sessionCode)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded" title="Delete"><Trash2 className="h-4 w-4"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </>
      )}

      {/* Course Modal */}
      {isCourseModalOpen && editingCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSaveCourse}>
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
                        <h2 className="text-xl font-bold text-white">Manage Live Batch</h2>
                        <button type="button" onClick={() => setIsCourseModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button>
                    </div>
                    
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Basic Info */}
                        <div className="space-y-4">
                            <h3 className="text-indigo-400 font-bold text-sm uppercase mb-2">Batch Details</h3>
                            <div><label className="text-xs text-slate-500 uppercase">Batch Title</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.title} onChange={e => setEditingCourse({...editingCourse, title: e.target.value})} /></div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="text-xs text-slate-500 uppercase">Price</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.price} onChange={e => setEditingCourse({...editingCourse, price: e.target.value})} /></div>
                                <div><label className="text-xs text-slate-500 uppercase">Language</label><select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.language} onChange={e => setEditingCourse({...editingCourse, language: e.target.value})}><option>English</option><option>Hindi</option><option>Hinglish</option></select></div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="text-xs text-slate-500 uppercase">Duration</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.duration} onChange={e => setEditingCourse({...editingCourse, duration: e.target.value})} /></div>
                                <div><label className="text-xs text-slate-500 uppercase">Level</label><select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.level} onChange={e => setEditingCourse({...editingCourse, level: e.target.value as any})}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
                            </div>
                            <div><label className="text-xs text-slate-500 uppercase">Description</label><textarea rows={3} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.description} onChange={e => setEditingCourse({...editingCourse, description: e.target.value})} /></div>
                            <div><label className="text-xs text-slate-500 uppercase">Image URL</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.image} onChange={e => setEditingCourse({...editingCourse, image: e.target.value})} /></div>
                        </div>

                        {/* Schedule & Syllabus */}
                        <div className="space-y-4">
                            <h3 className="text-indigo-400 font-bold text-sm uppercase mb-2">Schedule & Syllabus</h3>
                            <div><label className="text-xs text-slate-500 uppercase">Start Date</label><input type="date" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingCourse.startDate || ''} onChange={e => setEditingCourse({...editingCourse, startDate: e.target.value})} /></div>
                            <div className="grid grid-cols-2 gap-2">
                                <div><label className="text-xs text-slate-500 uppercase">Days</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" placeholder="Mon/Wed" value={editingCourse.schedule || ''} onChange={e => setEditingCourse({...editingCourse, schedule: e.target.value})} /></div>
                                <div><label className="text-xs text-slate-500 uppercase">Time</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" placeholder="7:00 PM IST" value={editingCourse.timing || ''} onChange={e => setEditingCourse({...editingCourse, timing: e.target.value})} /></div>
                            </div>

                            <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 mt-4">
                                <h4 className="text-white font-bold text-sm mb-3">Syllabus Builder</h4>
                                <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-2">
                                    {(editingCourse.syllabus || []).map((item, idx) => (
                                        <div key={idx} className="flex items-start justify-between bg-slate-900 p-2 rounded border border-slate-800 text-sm">
                                            <div><span className="text-indigo-400 font-bold">Week {idx + 1}:</span> <span className="text-white">{item.topic}</span></div>
                                            <button type="button" onClick={() => handleRemoveSyllabusItem(idx)} className="text-red-400 hover:text-white"><Trash2 className="h-3 w-3"/></button>
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-2 border-t border-slate-800 pt-3">
                                    <input type="text" placeholder="Topic (e.g. Intro to Python)" className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-white" value={newSyllabusItem.topic} onChange={e => setNewSyllabusItem({...newSyllabusItem, topic: e.target.value})} />
                                    <textarea placeholder="Details (e.g. Syntax, Loops, Functions)" rows={2} className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-white" value={newSyllabusItem.content} onChange={e => setNewSyllabusItem({...newSyllabusItem, content: e.target.value})} />
                                    <button type="button" onClick={handleAddSyllabusItem} className="w-full bg-slate-800 hover:bg-indigo-600 text-white py-1 rounded text-sm transition-colors">Add Week {nextWeek}</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border-t border-slate-800 flex justify-end gap-2 sticky bottom-0 bg-slate-900">
                        <button type="button" onClick={() => setIsCourseModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold">Save Batch</button>
                    </div>
                </form>
            </div>
          </div>
      )}

      {/* Assignment, Student, etc. modals remain same ... */}
      {isAssignmentModalOpen && editingAssignment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg">
                <form onSubmit={handleSaveAssignment}>
                    <div className="p-6 border-b border-slate-800 flex justify-between"><h2 className="text-xl font-bold text-white">Create Assignment</h2><button type="button" onClick={() => setIsAssignmentModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button></div>
                    <div className="p-6 space-y-4">
                        <div><label className="text-sm text-slate-400">Course</label><select value={editingAssignment.courseId} onChange={e => setEditingAssignment({...editingAssignment, courseId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white mt-1">{courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                        <div><label className="text-sm text-slate-400">Title</label><input type="text" required value={editingAssignment.title} onChange={e => setEditingAssignment({...editingAssignment, title: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white mt-1" /></div>
                        <div><label className="text-sm text-slate-400">Due Date</label><input type="date" required value={editingAssignment.dueDate} onChange={e => setEditingAssignment({...editingAssignment, dueDate: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white mt-1" /></div>
                        <div><label className="text-sm text-slate-400">Description</label><textarea value={editingAssignment.description} onChange={e => setEditingAssignment({...editingAssignment, description: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white mt-1" rows={3}></textarea></div>
                        <div><label className="text-sm text-slate-400">Instructions PDF (Optional)</label><input type="file" accept=".pdf" onChange={e => setAssignmentFile(e.target.files ? e.target.files[0] : null)} className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white mt-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"/></div>
                    </div>
                    <div className="p-6 border-t border-slate-800 flex justify-end gap-2"><button type="button" onClick={() => setIsAssignmentModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button><button type="submit" disabled={isUploading} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded flex items-center">{isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : null} Publish</button></div>
                </form>
            </div>
          </div>
      )}
      
      {/* Student Edit Modal */}
      {isStudentModalOpen && editingStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <div><h2 className="text-xl font-bold text-white">Manage Student</h2><p className="text-sm text-slate-400">{editingStudent.email}</p></div>
                    <button onClick={() => setIsStudentModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button>
                </div>
                <div className="p-6 space-y-8">
                    <form onSubmit={handleUpdateStudentProfile}>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div><label className="text-xs text-slate-500 uppercase">First Name</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingStudent.name} onChange={e => setEditingStudent({...editingStudent, name: e.target.value})} /></div>
                            <div><label className="text-xs text-slate-500 uppercase">Surname</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingStudent.surname || ''} onChange={e => setEditingStudent({...editingStudent, surname: e.target.value})} /></div>
                            <div><label className="text-xs text-slate-500 uppercase">Phone</label><input type="text" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingStudent.phone || ''} onChange={e => setEditingStudent({...editingStudent, phone: e.target.value})} /></div>
                            <div><label className="text-xs text-slate-500 uppercase">DOB</label><input type="date" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={editingStudent.dob || ''} onChange={e => setEditingStudent({...editingStudent, dob: e.target.value})} /></div>
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded text-sm">Save Profile</button>
                            <button type="button" onClick={handleResetPassword} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded text-sm">Reset Password</button>
                            <button type="button" onClick={handleToggleStatus} className={`px-4 py-2 rounded text-sm text-white ${editingStudent.status === 'disabled' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'}`}>{editingStudent.status === 'disabled' ? 'Enable Account' : 'Disable Account'}</button>
                        </div>
                    </form>

                    <div className="border-t border-slate-800 pt-6">
                        <h3 className="text-white font-bold mb-4 flex items-center"><BookOpen className="h-5 w-5 mr-2 text-indigo-500" /> Enrollments</h3>
                        <div className="flex items-end gap-4">
                            <div className="flex-grow"><label className="text-xs text-slate-500 uppercase">Select Course</label><select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={courseToEnroll} onChange={e => setCourseToEnroll(e.target.value)}><option value="">Choose...</option>{courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                            <button onClick={handleAdminEnroll} disabled={!courseToEnroll} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded text-sm mb-[1px]">Enroll Student</button>
                        </div>
                    </div>
                </div>
            </div>
          </div>
      )}
      
      {/* Updated Teacher Modal with Course Selection */}
      {isTeacherModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                  <form onSubmit={handleSaveTeacher}>
                      <div className="p-6 border-b border-slate-800 flex justify-between"><h2 className="text-xl font-bold text-white">{editingTeacher ? 'Edit Instructor' : 'Add Instructor'}</h2><button type="button" onClick={() => setIsTeacherModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button></div>
                      <div className="p-6 space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className="text-sm text-slate-400">First Name</label><input required className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white" value={newTeacher.name} onChange={e => setNewTeacher({...newTeacher, name: e.target.value})} /></div>
                              <div><label className="text-sm text-slate-400">Surname</label><input required className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white" value={newTeacher.surname} onChange={e => setNewTeacher({...newTeacher, surname: e.target.value})} /></div>
                          </div>
                          <div><label className="text-sm text-slate-400">Email</label><input type="email" required className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white" value={newTeacher.email} onChange={e => setNewTeacher({...newTeacher, email: e.target.value})} /></div>
                          <div><label className="text-sm text-slate-400">Phone</label><input type="tel" className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white" value={newTeacher.phone} onChange={e => setNewTeacher({...newTeacher, phone: e.target.value})} /></div>
                          <div>
                              <label className="text-sm text-slate-400">{editingTeacher ? 'New Password (Optional)' : 'Password'}</label>
                              <input type="password" required={!editingTeacher} className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white" value={newTeacher.password} onChange={e => setNewTeacher({...newTeacher, password: e.target.value})} />
                          </div>
                          
                          <div className="border-t border-slate-800 pt-4">
                              <label className="text-sm font-bold text-indigo-400 uppercase mb-2 block">Assign Batches</label>
                              <div className="max-h-40 overflow-y-auto space-y-2 bg-slate-950 p-2 rounded border border-slate-800">
                                  {courses.map(c => (
                                      <label key={c.id} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-slate-800 rounded">
                                          <input 
                                              type="checkbox" 
                                              checked={newTeacher.assignedCourses.includes(c.id)} 
                                              onChange={() => toggleTeacherCourse(c.id)}
                                              className="form-checkbox h-4 w-4 text-indigo-600 bg-slate-900 border-slate-600 rounded focus:ring-indigo-500"
                                          />
                                          <span className="text-sm text-slate-300">{c.title}</span>
                                      </label>
                                  ))}
                              </div>
                          </div>
                      </div>
                      <div className="p-6 border-t border-slate-800 flex justify-end gap-2">
                          <button type="button" onClick={() => setIsTeacherModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button>
                          <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded">{editingTeacher ? 'Update Account' : 'Create Account'}</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
      
      {/* Live Class Modal */}
      {isLiveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg">
                  <form onSubmit={handleSaveLiveClass}>
                      <div className="p-6 border-b border-slate-800 flex justify-between"><h2 className="text-xl font-bold text-white">{isEditingLiveClass ? 'Edit Live Session' : 'Create Live Session'}</h2><button type="button" onClick={() => setIsLiveModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button></div>
                      <div className="p-6 space-y-4">
                          <div><label className="text-sm text-slate-400">Course</label><select value={newLiveClass.courseId} onChange={e => setNewLiveClass({...newLiveClass, courseId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1">{courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                          <div><label className="text-sm text-slate-400">Session Title</label><input type="text" required value={newLiveClass.title} onChange={e => setNewLiveClass({...newLiveClass, title: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1" /></div>
                          <div><label className="text-sm text-slate-400">Session Code</label><div className="flex space-x-2"><input type="text" readOnly value={newLiveClass.sessionCode} className="w-full bg-slate-950/50 border border-slate-800 rounded px-4 py-2 text-slate-500 font-mono mt-1" /><button type="button" onClick={() => setNewLiveClass({...newLiveClass, sessionCode: 'LIVE-' + Math.floor(1000 + Math.random() * 9000)})} disabled={isEditingLiveClass} className="px-3 bg-slate-800 rounded text-slate-300 hover:text-white mt-1 disabled:opacity-50">Regen</button></div></div>
                          <div className="border-t border-slate-800 pt-4 mt-2"><div className="mb-3"><h4 className="text-sm font-bold text-indigo-400 flex items-center"><Video className="h-4 w-4 mr-2"/> Video Conferencing</h4></div><div className="space-y-3"><div><label className="text-xs text-slate-500 uppercase">Meeting Link (Zoom/Meet)</label><input type="url" placeholder="https://zoom.us/j/..." value={newLiveClass.meetingLink} onChange={e => setNewLiveClass({...newLiveClass, meetingLink: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1 text-sm" /></div><div><label className="text-xs text-slate-500 uppercase">Passcode (Optional)</label><input type="text" placeholder="123456" value={newLiveClass.passcode} onChange={e => setNewLiveClass({...newLiveClass, passcode: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1 text-sm" /></div></div></div>
                      </div>
                      <div className="p-6 border-t border-slate-800 flex justify-end gap-2"><button type="button" onClick={() => setIsLiveModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button><button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded">{isEditingLiveClass ? 'Update Session' : 'Schedule Session'}</button></div>
                  </form>
              </div>
          </div>
      )}

      {/* Resource Modal */}
      {isResourceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md">
                  <form onSubmit={handleUploadResource}>
                      <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                          <h2 className="text-xl font-bold text-white">Manage Resources</h2>
                          <button type="button" onClick={() => setIsResourceModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button>
                      </div>
                      <div className="p-6 space-y-6">
                          <div className="space-y-2">
                              <h4 className="text-sm font-bold text-slate-400 uppercase">Attached Files</h4>
                              {sessionResources.length === 0 ? (<p className="text-xs text-slate-500 italic">No files attached yet.</p>) : (<div className="max-h-40 overflow-y-auto space-y-2 pr-1">{sessionResources.map(file => (<div key={file.id} className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800 group"><div className="flex items-center space-x-2 overflow-hidden"><FileIcon className="h-4 w-4 text-indigo-400 flex-shrink-0" /><a href={file.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-300 hover:text-white truncate">{file.fileName}</a></div><button type="button" onClick={() => handleDeleteResource(file.id)} className="text-slate-600 hover:text-red-400 transition-colors"><Trash2 className="h-4 w-4" /></button></div>))}</div>)}
                          </div>
                          <div className="border-t border-slate-800 pt-4"><h4 className="text-sm font-bold text-slate-400 uppercase mb-3">Upload New</h4><input type="file" required onChange={e => setUploadFile(e.target.files ? e.target.files[0] : null)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm"/></div>
                      </div>
                      <div className="p-6 border-t border-slate-800 flex justify-end gap-2"><button type="button" onClick={() => setIsResourceModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white">Done</button><button type="submit" disabled={isUploading || !uploadFile} className="px-4 py-2 bg-indigo-600 text-white rounded flex items-center disabled:opacity-50 disabled:cursor-not-allowed">{isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Upload className="h-4 w-4 mr-2"/>} Upload</button></div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;