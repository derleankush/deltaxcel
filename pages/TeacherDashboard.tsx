import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Course, User, LiveClass, ArchivedSession, Assignment, Question, SessionResource } from '../types';
import { Plus, Trash2, X, Loader2, Users, Radio, Play, FolderOpen, Edit2, MessageCircle, CheckCircle, Send, Upload, ChevronDown, ChevronUp, AlertCircle, FileText, BookOpen, Eye, Download, Video, Lock, File as FileIcon } from 'lucide-react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StatsCard } from '../components/DashboardWidgets';

type Tab = 'students' | 'live' | 'qa' | 'assignments';

const TeacherDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('live');
  const [loading, setLoading] = useState(true);
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [archivedSessions, setArchivedSessions] = useState<ArchivedSession[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [isLiveModalOpen, setIsLiveModalOpen] = useState(false);
  const [isEditingLiveClass, setIsEditingLiveClass] = useState(false);
  const [newLiveClass, setNewLiveClass] = useState({ title: '', courseId: '', sessionCode: '', meetingLink: '', passcode: '' });
  
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [courseToEnroll, setCourseToEnroll] = useState('');

  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);

  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [selectedSessionCode, setSelectedSessionCode] = useState<string | null>(null);
  const [sessionResources, setSessionResources] = useState<SessionResource[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Submissions
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [currentSubmissions, setCurrentSubmissions] = useState<any[]>([]);
  const [currentAssignmentTitle, setCurrentAssignmentTitle] = useState('');

  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user || user.role !== 'teacher') {
      navigate('/teacher');
      return;
    }
    const state = location.state as { activeTab?: Tab };
    if (state?.activeTab) {
        setActiveTab(state.activeTab);
    }
    fetchAllData();
  }, [user, navigate, location.state]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [cData, sData, lData, aData] = await Promise.all([
          db.getCourses(),
          db.getAllStudents(user?.id), // Pass teacher ID to filter students
          db.getLiveClasses('teacher', user?.id),
          db.getAllAssignments() 
      ]);

      // Filter courses based on assignedCourses array from user object
      const assignedCourseIds = user?.assignedCourses || [];
      const teacherCourses = cData.filter(c => assignedCourseIds.includes(c.id));
      setCourses(teacherCourses);

      setStudents(sData); // Should be filtered by backend now
      setLiveClasses(lData); // Already filtered by backend

      // Filter assignments based on assigned courses
      const teacherAssignments = aData.filter(a => assignedCourseIds.includes(a.courseId));
      setAssignments(teacherAssignments);

      const arcData = await db.getArchivedSessions('teacher', user?.id);
      setArchivedSessions(arcData);
      if (user) {
          const qData = await db.getQuestions('teacher', user.id);
          setQuestions(qData);
      }
    } catch (error) {
      console.error("Failed to fetch teacher data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLiveClass = () => {
      const defaultCourseId = courses.length > 0 ? courses[0].id : '';
      setNewLiveClass({ title: '', courseId: defaultCourseId, sessionCode: 'LIVE-' + Math.floor(1000 + Math.random() * 9000), meetingLink: '', passcode: '' });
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

  const handleDeleteLiveClass = async (code: string) => {
      if(confirm('Delete this live session?')) { await db.deleteLiveClass(code); fetchAllData(); }
  };

  const handleCreateAssignment = () => {
      const defaultCourseId = courses.length > 0 ? courses[0].id : '';
      setEditingAssignment({ id: Math.random().toString(36).substr(2, 9), courseId: defaultCourseId, courseName: courses[0]?.title || '', title: '', dueDate: '', description: '' });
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
      fetchAllData(); // Refresh list
  };

  const handleDeleteAssignment = async (id: string) => {
      if(window.confirm("Delete assignment?")) { await db.deleteAssignment(id); fetchAllData(); }
  };

  const handleViewSubmissions = async (assignment: Assignment) => {
      setCurrentAssignmentTitle(assignment.title);
      setSubmissionModalOpen(true);
      const subs = await db.getAssignmentSubmissions(assignment.id);
      setCurrentSubmissions(subs);
  };

  const handleEditStudent = (student: User) => { setEditingStudent(student); setCourseToEnroll(''); setIsStudentModalOpen(true); };
  const handleUpdateStudentProfile = async (e: React.FormEvent) => { e.preventDefault(); if (!editingStudent) return; await db.manageStudent('update_profile', editingStudent.id, { name: editingStudent.name, surname: editingStudent.surname, email: editingStudent.email, phone: editingStudent.phone, dob: editingStudent.dob }); alert("Profile updated successfully"); fetchAllData(); };
  const handleEnrollStudent = async () => { if (!editingStudent || !courseToEnroll) return; await db.enrollStudent(editingStudent.id, courseToEnroll); alert("Student enrolled successfully"); setCourseToEnroll(''); fetchAllData(); };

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

  const toggleQuestion = (id: number) => { if (expandedQuestionId === id) { setExpandedQuestionId(null); } else { setExpandedQuestionId(id); setReplyText(''); } };
  const handleSendReply = async (e: React.FormEvent, qId: number) => { e.preventDefault(); if (!user || !replyText) return; await db.answerQuestion(qId, user.id, replyText); setReplyText(''); fetchAllData(); };

  if (!user || user.role !== 'teacher') return null;

  return (
    <div className="pt-24 pb-20 min-h-screen px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8"><h1 className="text-3xl font-bold text-white">Teacher Dashboard</h1><p className="text-slate-400">Welcome, {user.name}. Manage your classes and students.</p></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard title="My Active Sessions" value={liveClasses.filter(c=>c.status==='live').length.toString()} change="Live" isPositive={true} icon={<Radio />} color="text-red-500"/>
        <StatsCard title="Scheduled Classes" value={liveClasses.filter(c=>c.status==='scheduled').length.toString()} change="Upcoming" isPositive={true} icon={<Play />} color="text-indigo-500"/>
        <StatsCard title="Pending Questions" value={questions.filter(q=>!q.answerText).length.toString()} change="Action Req" isPositive={true} icon={<MessageCircle />} color="text-yellow-500"/>
        <StatsCard title="Total Students" value={students.length.toString()} change="Active" isPositive={true} icon={<Users />} color="text-emerald-500"/>
      </div>
      <div className="flex border-b border-slate-800 mb-6 space-x-6 overflow-x-auto">
          <button onClick={() => setActiveTab('live')} className={`pb-3 font-medium transition-colors whitespace-nowrap flex items-center ${activeTab === 'live' ? 'text-red-400 border-b-2 border-red-400' : 'text-slate-400 hover:text-white'}`}><Radio className="h-4 w-4 mr-2"/> Live Classes</button>
          <button onClick={() => setActiveTab('assignments')} className={`pb-3 font-medium transition-colors whitespace-nowrap flex items-center ${activeTab === 'assignments' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-white'}`}><FileText className="h-4 w-4 mr-2"/> Assignments</button>
          <button onClick={() => setActiveTab('students')} className={`pb-3 font-medium transition-colors whitespace-nowrap ${activeTab === 'students' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-white'}`}>Students</button>
          <button onClick={() => setActiveTab('qa')} className={`pb-3 font-medium transition-colors whitespace-nowrap flex items-center ${activeTab === 'qa' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-white'}`}><MessageCircle className="h-4 w-4 mr-2"/> Student Q&A <span className="ml-2 bg-slate-800 text-xs px-2 rounded-full">{questions.filter(q=>!q.answerText).length}</span></button>
      </div>

      {loading ? <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500 h-8 w-8" /></div> : (
        <>
            {activeTab === 'live' && (
                <div>
                     <div className="flex justify-end mb-4"><button onClick={handleCreateLiveClass} className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg flex items-center shadow-lg shadow-red-500/20"><Radio className="h-4 w-4 mr-2" /> Schedule Live Session</button></div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left"><thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Session Title</th><th className="p-4">Course</th><th className="p-4">Code</th><th className="p-4">Meeting</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-800">
                                {liveClasses.map(l => (
                                    <tr key={l.sessionCode} className="hover:bg-slate-800/50">
                                        <td className="p-4 font-medium text-white">{l.title}</td><td className="p-4 text-slate-400">{l.courseName || l.courseId}</td><td className="p-4 font-mono text-xs text-indigo-400">{l.sessionCode}</td>
                                        <td className="p-4 text-sm text-slate-300">{l.meetingLink ? <span className="flex items-center text-emerald-400"><Video className="h-3 w-3 mr-1"/> Link Set</span> : <span className="text-slate-500">N/A</span>}</td>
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

            {activeTab === 'assignments' && (
                <div>
                    <div className="flex justify-end mb-4"><button onClick={handleCreateAssignment} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg flex items-center"><Plus className="h-4 w-4 mr-2" /> Create Assignment</button></div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left"><thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Title</th><th className="p-4">Course</th><th className="p-4">Due Date</th><th className="p-4">Instructions</th><th className="p-4 text-right">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-800">
                                {assignments.map(a => (
                                    <tr key={a.id} className="hover:bg-slate-800/50">
                                        <td className="p-4 font-medium text-white">{a.title}</td><td className="p-4 text-slate-400">{a.courseName}</td><td className="p-4 text-slate-300">{a.dueDate}</td>
                                        <td className="p-4">{a.fileUrl ? <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded">PDF Attached</span> : <span className="text-xs text-slate-500">None</span>}</td>
                                        <td className="p-4 text-right space-x-2">
                                            <button onClick={() => handleViewSubmissions(a)} className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-700 rounded" title="View Submissions"><Eye className="h-4 w-4"/></button>
                                            <button onClick={() => handleDeleteAssignment(a.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded" title="Delete"><Trash2 className="h-4 w-4"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* STUDENTS TAB */}
            {activeTab === 'students' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left"><thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-sm uppercase"><tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Courses</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-800">
                            {students.map(s => (
                                <tr key={s.id} className="hover:bg-slate-800/50">
                                    <td className="p-4 font-medium text-white">{s.name} {s.surname}</td><td className="p-4 text-slate-400">{s.email}</td><td className="p-4 text-slate-300">{s.courseCount || 0}</td>
                                    <td className="p-4"><span className={`px-2 py-1 rounded text-xs uppercase ${s.status === 'disabled' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>{s.status || 'active'}</span></td>
                                    <td className="p-4 text-right space-x-2"><button onClick={() => handleEditStudent(s)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded"><Edit2 className="h-4 w-4"/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'qa' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="divide-y divide-slate-800">
                        {questions.length === 0 ? <div className="p-8 text-center text-slate-500">No pending questions.</div> : questions.map(q => (
                            <div key={q.id} className="group bg-slate-950 hover:bg-slate-900 transition-colors">
                                <div onClick={() => toggleQuestion(q.id)} className="p-4 cursor-pointer flex justify-between items-start">
                                    <div className="flex-grow">
                                        <div className="flex items-center space-x-3 mb-1">
                                            <span className={`h-2 w-2 rounded-full ${q.answerText ? 'bg-emerald-500' : 'bg-yellow-500'}`}></span>
                                            <span className="text-sm font-bold text-slate-200">{q.studentName}</span>
                                            <span className="text-xs text-slate-500">• {q.sessionTitle}</span>
                                        </div>
                                        <p className="text-sm text-slate-300">{q.questionText}</p>
                                    </div>
                                    <div className="flex items-center text-slate-500">{expandedQuestionId === q.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</div>
                                </div>
                                {expandedQuestionId === q.id && (
                                    <div className="px-4 pb-4 pl-9">
                                        {q.answerText ? (
                                            <div className="bg-emerald-900/10 border-l-2 border-emerald-500 p-3 rounded-r"><p className="text-sm text-emerald-300 font-medium mb-1">Answered:</p><p className="text-sm text-slate-300">{q.answerText}</p></div>
                                        ) : (
                                            <form onSubmit={(e) => handleSendReply(e, q.id)} className="mt-2">
                                                <textarea value={replyText} onChange={e => setReplyText(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:border-indigo-500 focus:outline-none" placeholder="Type your answer..." rows={3}></textarea>
                                                <div className="flex justify-end mt-2"><button type="submit" disabled={!replyText} className="bg-indigo-600 text-white px-4 py-1.5 rounded text-sm hover:bg-indigo-500 disabled:opacity-50">Reply</button></div>
                                            </form>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
      )}

      {isAssignmentModalOpen && editingAssignment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg">
                <form onSubmit={handleSaveAssignment}>
                    <div className="p-6 border-b border-slate-800 flex justify-between"><h2 className="text-xl font-bold text-white">Create Assignment</h2><button type="button" onClick={() => setIsAssignmentModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button></div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="text-sm text-slate-400">Course</label>
                            <select 
                                value={editingAssignment.courseId} 
                                onChange={e => setEditingAssignment({...editingAssignment, courseId: e.target.value})} 
                                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white mt-1"
                            >
                                {courses.length > 0 ? (
                                    courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)
                                ) : (
                                    <option disabled value="">No assigned courses available</option>
                                )}
                            </select>
                        </div>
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

      {/* Submission Viewer Modal */}
      {submissionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl h-[80vh] flex flex-col">
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                      <div>
                          <h2 className="text-xl font-bold text-white">Submissions</h2>
                          <p className="text-sm text-slate-400">{currentAssignmentTitle}</p>
                      </div>
                      <button onClick={() => setSubmissionModalOpen(false)}><X className="text-slate-400 hover:text-white"/></button>
                  </div>
                  <div className="flex-grow overflow-auto p-6">
                      {currentSubmissions.length === 0 ? (
                          <div className="text-center text-slate-500 py-10">No submissions yet.</div>
                      ) : (
                          <div className="space-y-3">
                              {currentSubmissions.map((sub, idx) => (
                                  <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors">
                                      <div className="flex items-center space-x-4">
                                          <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-bold text-slate-300">{sub.studentName ? sub.studentName[0] : 'U'}</div>
                                          <div>
                                              <h4 className="text-white font-medium">{sub.studentName}</h4>
                                              <p className="text-xs text-slate-500">Submitted: {new Date(sub.submission_date).toLocaleString()}</p>
                                          </div>
                                      </div>
                                      {sub.file_url ? (
                                          <a href={sub.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 px-4 py-2 rounded-lg transition-colors text-sm border border-indigo-500/20">
                                              <Download className="h-4 w-4" /> <span>View PDF</span>
                                          </a>
                                      ) : (
                                          <span className="text-xs text-slate-500">File missing</span>
                                      )}
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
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
                        <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded text-sm">Save Profile Changes</button>
                    </form>

                    <div className="border-t border-slate-800 pt-6">
                        <h3 className="text-white font-bold mb-4 flex items-center"><BookOpen className="h-5 w-5 mr-2 text-indigo-500" /> Enrollments</h3>
                        <div className="flex items-end gap-4">
                            <div className="flex-grow"><label className="text-xs text-slate-500 uppercase">Select Course</label><select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" value={courseToEnroll} onChange={e => setCourseToEnroll(e.target.value)}><option value="">Choose...</option>{courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                            <button onClick={handleEnrollStudent} disabled={!courseToEnroll} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded text-sm mb-[1px]">Enroll Student</button>
                        </div>
                    </div>
                </div>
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
                          <div>
                              <label className="text-sm text-slate-400">Course</label>
                              <select value={newLiveClass.courseId} onChange={e => setNewLiveClass({...newLiveClass, courseId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1">
                                  {courses.length > 0 ? (
                                      courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)
                                  ) : (
                                      <option disabled value="">No assigned courses available</option>
                                  )}
                              </select>
                          </div>
                          <div><label className="text-sm text-slate-400">Session Title</label><input type="text" required value={newLiveClass.title} onChange={e => setNewLiveClass({...newLiveClass, title: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1" /></div>
                          <div><label className="text-sm text-slate-400">Session Code</label><div className="flex space-x-2"><input type="text" readOnly value={newLiveClass.sessionCode} className="w-full bg-slate-950/50 border border-slate-800 rounded px-4 py-2 text-slate-500 font-mono mt-1" /><button type="button" onClick={() => setNewLiveClass({...newLiveClass, sessionCode: 'LIVE-' + Math.floor(1000 + Math.random() * 9000)})} disabled={isEditingLiveClass} className="px-3 bg-slate-800 rounded text-slate-300 hover:text-white mt-1 disabled:opacity-50">Regen</button></div></div>
                          
                          <div className="border-t border-slate-800 pt-4 mt-2">
                              <div className="mb-3"><h4 className="text-sm font-bold text-indigo-400 flex items-center"><Video className="h-4 w-4 mr-2"/> Video Conferencing</h4></div>
                              <div className="space-y-3">
                                  <div><label className="text-xs text-slate-500 uppercase">Meeting Link (Zoom/Meet)</label><input type="url" placeholder="https://zoom.us/j/..." value={newLiveClass.meetingLink} onChange={e => setNewLiveClass({...newLiveClass, meetingLink: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1 text-sm" /></div>
                                  <div><label className="text-xs text-slate-500 uppercase">Passcode (Optional)</label><input type="text" placeholder="123456" value={newLiveClass.passcode} onChange={e => setNewLiveClass({...newLiveClass, passcode: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-white mt-1 text-sm" /></div>
                              </div>
                          </div>
                      </div>
                      <div className="p-6 border-t border-slate-800 flex justify-end gap-2"><button type="button" onClick={() => setIsLiveModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button><button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded">{isEditingLiveClass ? 'Update Session' : 'Schedule Session'}</button></div>
                  </form>
              </div>
          </div>
      )}

      {/* Resource Modal with File List */}
      {isResourceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md">
                  <form onSubmit={handleUploadResource}>
                      <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                          <h2 className="text-xl font-bold text-white">Manage Resources</h2>
                          <button type="button" onClick={() => setIsResourceModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button>
                      </div>
                      
                      <div className="p-6 space-y-6">
                          {/* Existing Resources List */}
                          <div className="space-y-2">
                              <h4 className="text-sm font-bold text-slate-400 uppercase">Attached Files</h4>
                              {sessionResources.length === 0 ? (
                                  <p className="text-xs text-slate-500 italic">No files attached yet.</p>
                              ) : (
                                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                                      {sessionResources.map(file => (
                                          <div key={file.id} className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800 group">
                                              <div className="flex items-center space-x-2 overflow-hidden">
                                                  <FileIcon className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                                                  <a href={file.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-300 hover:text-white truncate">{file.fileName}</a>
                                              </div>
                                              <button type="button" onClick={() => handleDeleteResource(file.id)} className="text-slate-600 hover:text-red-400 transition-colors"><Trash2 className="h-4 w-4" /></button>
                                          </div>
                                      ))}
                                  </div>
                              )}
                          </div>

                          {/* Upload Section */}
                          <div className="border-t border-slate-800 pt-4">
                              <h4 className="text-sm font-bold text-slate-400 uppercase mb-3">Upload New</h4>
                              <p className="text-xs text-slate-500 mb-2">Upload notes or datasets for session <span className="font-mono text-indigo-400">{selectedSessionCode}</span></p>
                              <input type="file" required onChange={e => setUploadFile(e.target.files ? e.target.files[0] : null)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm"/>
                          </div>
                      </div>

                      <div className="p-6 border-t border-slate-800 flex justify-end gap-2">
                          <button type="button" onClick={() => setIsResourceModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white">Done</button>
                          <button type="submit" disabled={isUploading || !uploadFile} className="px-4 py-2 bg-indigo-600 text-white rounded flex items-center disabled:opacity-50 disabled:cursor-not-allowed">
                              {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Upload className="h-4 w-4 mr-2"/>} Upload
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default TeacherDashboard;