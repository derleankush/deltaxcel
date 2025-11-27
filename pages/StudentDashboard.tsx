import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Course, StudentData, LiveClass, ArchivedSession, Question, StudentAssignment } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, Clock, Award, TrendingUp, CheckCircle, 
  FileText, Download, PlayCircle, Loader2, ArrowUpRight, Radio, Archive, File as FileIcon, Upload, MessageCircle, Send, X, AlertTriangle, ChevronDown, ChevronUp, HelpCircle, Eye, Video, Lock, Terminal
} from 'lucide-react';
import { StatsCard, StudyActivityChart } from '../components/DashboardWidgets';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'assignments' | 'certificates' | 'archives'>('overview');
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [archivedSessions, setArchivedSessions] = useState<ArchivedSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Assignment Upload State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Assignment Detail View State
  const [viewingAssignment, setViewingAssignment] = useState<StudentAssignment | null>(null);

  // Q&A State
  const [qaModalOpen, setQaModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<ArchivedSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [loadingQa, setLoadingQa] = useState(false);
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(null);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [sData, cData, lData, archiveData] = await Promise.all([
          db.getStudentData(user.id),
          db.getCourses(),
          db.getLiveClasses('student', user.id),
          db.getArchivedSessions('student', user.id)
        ]);
        setStudentData(sData);
        setCourses(cData);
        setLiveClasses(lData);
        setArchivedSessions(archiveData);

        // Handle Redirect from Notification
        const state = location.state as { openQa?: boolean, activeTab?: any };
        if (state?.openQa && archiveData.length > 0) {
            setActiveTab('archives');
            handleOpenQa(archiveData[0]); // Open most recent as fallback default
        } else if (state?.activeTab) {
            setActiveTab(state.activeTab);
        }

      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate, location.state]);

  // Format date helper
  const formatDate = (dateStr?: string) => {
      if (!dateStr || dateStr === '0000-00-00 00:00:00' || dateStr === 'Invalid Date') return 'Date Unavailable';
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Date Unavailable';
      return date.toLocaleDateString(undefined, {
          year: 'numeric', month: 'long', day: 'numeric'
      });
  };

  const handleOpenUpload = (assignmentId: string) => {
      setSelectedAssignmentId(assignmentId);
      setAssignmentFile(null);
      setUploadModalOpen(true);
  };

  const handleViewAssignment = (assignment: StudentAssignment) => {
      setViewingAssignment(assignment);
  };

  const handleAssignmentUpload = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !selectedAssignmentId || !assignmentFile) return;

      setIsUploading(true);
      const res = await db.submitAssignment(user.id, selectedAssignmentId, assignmentFile);
      
      if (res.success) {
          alert("Assignment submitted successfully!");
          setUploadModalOpen(false);
          // Also close details modal if it was open for this assignment
          if (viewingAssignment?.id === selectedAssignmentId) {
              setViewingAssignment(null);
          }
          const updatedData = await db.getStudentData(user.id);
          setStudentData(updatedData);
      } else {
          alert("Submission failed: " + res.message);
      }
      setIsUploading(false);
  };

  const downloadNotebook = async (sessionCode: string) => {
      const content = await db.getLiveSession(sessionCode);
      if(!content) {
          alert("No content available for this session.");
          return;
      }
      let notebookStructure;
      try {
          const cells = JSON.parse(content);
          if (Array.isArray(cells)) {
               notebookStructure = {
                cells: cells,
                metadata: {
                    kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
                    language_info: { codemirror_mode: { name: "ipython", version: 3 }, file_extension: ".py", mimetype: "text/x-python", name: "python", nbconvert_exporter: "python", pygments_lexer: "ipython3", version: "3.8.5" }
                },
                nbformat: 4,
                nbformat_minor: 4
            };
          } else throw new Error();
      } catch (e) {
          notebookStructure = {
              cells: [{ cell_type: "code", source: [content], outputs: []}],
              metadata: {}, nbformat: 4, nbformat_minor: 4
          };
      }
      const blob = new Blob([JSON.stringify(notebookStructure, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Lecture-${sessionCode}.ipynb`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // Q&A Handlers
  const handleOpenQa = async (session: ArchivedSession) => {
      setSelectedSession(session);
      setQaModalOpen(true);
      setLoadingQa(true);
      if (user) {
          const qs = await db.getQuestions('student', user.id, session.sessionCode);
          setQuestions(qs);
      }
      setLoadingQa(false);
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !selectedSession || !newQuestion.trim()) return;

      setLoadingQa(true);
      await db.askQuestion(selectedSession.sessionCode, user.id, newQuestion);
      setNewQuestion('');
      const qs = await db.getQuestions('student', user.id, selectedSession.sessionCode);
      setQuestions(qs);
      setLoadingQa(false);
  };

  const toggleQuestionExpand = (id: number) => {
      setExpandedQuestionId(expandedQuestionId === id ? null : id);
  };

  if (loading || !studentData) {
    return (
      <div className="min-h-screen pt-32 flex justify-center items-start">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  const activeCourses = studentData.enrollments.filter(e => e.status === 'Active').length;
  const pendingAssignments = studentData.assignments.filter(a => a.status === 'Pending').length;
  const getCourseDetails = (courseId: string) => courses.find(c => c.id === courseId);

  return (
    <div className="pt-24 pb-20 min-h-screen px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Student Dashboard</h1>
          <p className="text-slate-400">Welcome back, {user?.name}.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-2">
            <Link to="/classes" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Browse Courses</Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto space-x-1 border-b border-slate-800 mb-8 pb-1 scrollbar-hide">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'courses', label: 'My Courses', icon: BookOpen },
          { id: 'archives', label: 'Class Archives', icon: Archive },
          { id: 'assignments', label: 'Assignments', icon: FileText },
          { id: 'certificates', label: 'Certificates', icon: Award },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-8">
        
        {activeTab === 'overview' && (
          <>
            {liveClasses.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center"><Radio className="h-5 w-5 mr-2 text-red-500 animate-pulse"/> Live Now & Upcoming</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {liveClasses.map(lc => (
                            <div key={lc.sessionCode} className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 border border-indigo-500/30 rounded-2xl p-6 flex flex-col justify-between group relative overflow-hidden">
                                <div className="relative z-10">
                                    <div className="flex items-center mb-2">
                                        <span className={`px-2 py-0.5 text-xs rounded-full mr-2 ${lc.status === 'live' ? 'bg-red-500 text-white animate-pulse' : 'bg-indigo-500 text-white'}`}>
                                            {lc.status === 'live' ? 'LIVE NOW' : 'SCHEDULED'}
                                        </span>
                                        <span className="text-sm text-slate-300 truncate">{lc.courseName}</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-1">{lc.title}</h3>
                                    <p className="text-xs text-slate-400 font-mono mb-1">Code: {lc.sessionCode}</p>
                                    <p className="text-xs text-slate-400 mb-3">Instructor: <span className="text-indigo-300">{lc.instructorName || 'DeltaXcel Faculty'}</span></p>
                                    
                                    {/* Meeting Link Display */}
                                    {lc.meetingLink && (
                                        <div className="bg-black/30 p-3 rounded-lg border border-white/10 mb-4">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-bold text-emerald-400 uppercase flex items-center"><Video className="h-3 w-3 mr-1"/> Zoom/Meet</span>
                                                {lc.passcode && <span className="text-xs text-slate-300 flex items-center"><Lock className="h-3 w-3 mr-1"/> Pass: <span className="font-mono ml-1 select-all">{lc.passcode}</span></span>}
                                            </div>
                                            <a href={lc.meetingLink} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-300 hover:text-white hover:underline break-all block">{lc.meetingLink}</a>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex gap-2 mt-2 relative z-10">
                                    {lc.meetingLink && (
                                        <a 
                                            href={lc.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 text-center px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-lg shadow-emerald-500/20 transition-all text-sm flex items-center justify-center"
                                        >
                                            <Video className="h-4 w-4 mr-2" /> Join Call
                                        </a>
                                    )}
                                    <Link 
                                        to={`/live/${lc.sessionCode}`} 
                                        className={`flex-1 text-center px-4 py-2 rounded-lg font-bold text-white shadow-lg transition-all flex items-center justify-center text-sm ${lc.status === 'live' ? 'bg-red-600 hover:bg-red-500 shadow-red-600/20' : 'bg-slate-700 hover:bg-slate-600'}`}
                                    >
                                        <Terminal className="h-4 w-4 mr-2" /> {lc.status === 'live' ? 'Open Notebook' : 'Wait Room'}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard title="Courses in Progress" value={activeCourses.toString()} change="+1" isPositive={true} icon={<BookOpen />} color="text-indigo-500" />
              <StatsCard title="Certificates Earned" value={studentData.certificates.length.toString()} change="+1" isPositive={true} icon={<Award />} color="text-yellow-500" />
              <StatsCard title="Avg. Grade" value={`92%`} change="+2%" isPositive={true} icon={<CheckCircle />} color="text-emerald-500" />
              <StatsCard title="Learning Hours" value="34.5" change="+5.2" isPositive={true} icon={<Clock />} color="text-purple-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2"><StudyActivityChart /></div>
              <div className="lg:col-span-1">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl h-full">
                  <h3 className="text-lg font-bold text-white mb-4">Pending Assignments</h3>
                  {pendingAssignments === 0 ? (
                      <div className="text-slate-400 text-sm text-center py-10">No pending work! 🎉</div>
                  ) : (
                    <div className="space-y-4">
                        {studentData.assignments.filter(a => a.status === 'Pending').slice(0, 3).map(assignment => (
                            <div key={assignment.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 hover:border-indigo-500/50 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-semibold px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded-full">{assignment.courseName}</span>
                                    <span className="text-xs text-red-400 font-medium">Due: {assignment.dueDate}</span>
                                </div>
                                <h4 className="text-white font-medium text-sm">{assignment.title}</h4>
                                <button onClick={() => handleViewAssignment(assignment)} className="mt-3 text-xs text-slate-400 hover:text-white flex items-center">
                                    View Details <ArrowUpRight className="h-3 w-3 ml-1" />
                                </button>
                            </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {studentData.enrollments.map((enrollment) => {
              const course = getCourseDetails(enrollment.courseId);
              if (!course) return null;
              return (
                <div key={enrollment.courseId} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden group hover:border-indigo-500/50 transition-all">
                  <div className="h-40 overflow-hidden relative">
                    <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-slate-950/40" />
                    <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex justify-between text-xs text-white mb-1 font-medium"><span>{enrollment.progress}% Complete</span><span>{enrollment.status}</span></div>
                        <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden"><div className="bg-indigo-500 h-full rounded-full" style={{ width: `${enrollment.progress}%` }} /></div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-white mb-2">{course.title}</h3>
                    <button className="w-full py-2 bg-slate-800 hover:bg-indigo-600 text-white rounded-lg transition-colors font-medium flex items-center justify-center"><PlayCircle className="h-4 w-4 mr-2" /> Continue Learning</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'archives' && (
            <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center"><Archive className="h-5 w-5 mr-2 text-indigo-400"/> Previous Class Notes</h2>
                    <div className="space-y-4">
                        {archivedSessions.map(session => (
                            <div key={session.sessionCode} className="bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 hover:border-slate-700 transition-colors">
                                <div className="flex-grow">
                                    <div className="flex items-center space-x-2 mb-2">
                                        <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">{session.sessionCode}</span>
                                        <span className="text-xs text-slate-500">{formatDate(session.updatedAt)}</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-1">{session.title}</h3>
                                    <p className="text-sm text-slate-400 mb-4">{session.courseName}</p>
                                    {session.resources && session.resources.length > 0 && (
                                        <div className="mt-4">
                                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Attached Resources</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {session.resources.map(res => (
                                                    <a key={res.id} href={res.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-indigo-300 transition-colors">
                                                        <FileIcon className="h-3 w-3" /> <span>{res.fileName}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-shrink-0 flex flex-col space-y-2">
                                    <button onClick={() => downloadNotebook(session.sessionCode)} className="w-full md:w-auto flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-indigo-500/20 text-sm"><Download className="h-4 w-4" /> <span>Download Notebook</span></button>
                                    <button onClick={() => handleOpenQa(session)} className="w-full md:w-auto flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg font-medium transition-colors border border-slate-700 text-sm"><MessageCircle className="h-4 w-4" /> <span>Ask Instructor</span></button>
                                </div>
                            </div>
                        ))}
                        {archivedSessions.length === 0 && <div className="text-center py-10 text-slate-500 italic">No archived sessions available yet.</div>}
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'assignments' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800">
                  <th className="p-4 text-slate-400 font-medium text-sm uppercase">Assignment</th>
                  <th className="p-4 text-slate-400 font-medium text-sm uppercase">Due Date</th>
                  <th className="p-4 text-slate-400 font-medium text-sm uppercase">Status</th>
                  <th className="p-4 text-slate-400 font-medium text-sm uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {studentData.assignments.map((assignment) => (
                  <tr key={assignment.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-4">
                        <div className="text-white font-medium">{assignment.title}</div>
                        <div className="text-xs text-slate-500 mt-1">{assignment.courseName}</div>
                    </td>
                    <td className="p-4 text-slate-400 text-sm">{assignment.dueDate}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                        assignment.status === 'Graded' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        assignment.status === 'Submitted' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                        'bg-slate-500/10 text-slate-400 border-slate-500/20'
                      }`}>{assignment.status}</span>
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                       <button onClick={() => handleViewAssignment(assignment)} className="text-sm text-slate-400 hover:text-white px-3 py-1.5 rounded-lg flex items-center hover:bg-slate-700 transition-colors" title="View Details">
                           <Eye className="h-4 w-4" />
                       </button>
                       {assignment.status === 'Pending' && (
                           <button onClick={() => handleOpenUpload(assignment.id)} className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors flex items-center"><Upload className="h-3 w-3 mr-1"/> Submit</button>
                       )}
                    </td>
                  </tr>
                ))}
                {studentData.assignments.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-500">No assignments due.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'certificates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {studentData.certificates.map((cert) => (
                <div key={cert.id} className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between shadow-xl relative overflow-hidden">
                    <div className="flex items-center space-x-6 z-10">
                        <div className="w-16 h-16 bg-yellow-500/10 rounded-full flex items-center justify-center border border-yellow-500/20"><Award className="h-8 w-8 text-yellow-500" /></div>
                        <div><h3 className="text-xl font-bold text-white mb-1">{cert.courseName}</h3><p className="text-sm text-slate-500">Issued on: {cert.issueDate}</p></div>
                    </div>
                    <button className="mt-6 md:mt-0 flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-lg transition-colors z-10 border border-slate-700"><Download className="h-4 w-4" /><span>Download PDF</span></button>
                </div>
            ))}
             {studentData.certificates.length === 0 && <div className="col-span-full text-center py-20 bg-slate-900/50 rounded-2xl border border-dashed border-slate-800"><h3 className="text-lg font-bold text-white">No Certificates Yet</h3></div>}
          </div>
        )}
      </div>

      {/* Assignment Detail Modal */}
      {viewingAssignment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
                <div className="p-6 border-b border-slate-800 flex justify-between items-start sticky top-0 bg-slate-900 z-10">
                    <div>
                        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded uppercase">{viewingAssignment.courseName}</span>
                        <h2 className="text-2xl font-bold text-white mt-2 break-words">{viewingAssignment.title}</h2>
                    </div>
                    <button onClick={() => setViewingAssignment(null)}><X className="text-slate-400 hover:text-white" /></button>
                </div>
                
                <div className="p-6 space-y-6 flex-grow">
                    <div className="flex items-center space-x-6 text-sm">
                        <div className="flex items-center text-slate-300">
                            <Clock className="h-4 w-4 mr-2 text-indigo-500" />
                            <span>Due: {viewingAssignment.dueDate}</span>
                        </div>
                        <div className="flex items-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                                viewingAssignment.status === 'Submitted' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                viewingAssignment.status === 'Graded' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                'bg-slate-500/10 text-slate-400 border-slate-500/20'
                            }`}>
                                Status: {viewingAssignment.status}
                            </span>
                        </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 overflow-hidden">
                        <h3 className="text-sm font-bold text-white uppercase mb-3 flex items-center"><FileText className="h-4 w-4 mr-2 text-indigo-500"/> Description</h3>
                        <p className="text-slate-300 whitespace-pre-wrap leading-relaxed text-sm break-words break-all">
                            {viewingAssignment.description || "No additional description provided."}
                        </p>
                    </div>

                    {viewingAssignment.fileUrl ? (
                        <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-xl p-4 flex items-center justify-between">
                            <div className="flex items-center space-x-3 overflow-hidden">
                                <div className="bg-indigo-500/20 p-2 rounded-lg shrink-0"><FileIcon className="h-5 w-5 text-indigo-400"/></div>
                                <div className="min-w-0">
                                    <h4 className="text-white font-medium text-sm truncate">Assignment Instructions</h4>
                                    <p className="text-indigo-300 text-xs">PDF Document</p>
                                </div>
                            </div>
                            <a 
                                href={viewingAssignment.fileUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center shrink-0"
                            >
                                <Download className="h-4 w-4 mr-2" /> Download
                            </a>
                        </div>
                    ) : (
                        <div className="text-center text-slate-500 text-xs italic bg-slate-950 p-3 rounded border border-slate-800 border-dashed">No instruction file attached.</div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-800 bg-slate-950 sticky bottom-0 rounded-b-2xl flex justify-end space-x-3">
                    <button onClick={() => setViewingAssignment(null)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Close</button>
                    {viewingAssignment.status === 'Pending' && (
                        <button 
                            onClick={() => handleOpenUpload(viewingAssignment.id)} 
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold transition-colors text-sm flex items-center shadow-lg shadow-emerald-500/20"
                        >
                            <Upload className="h-4 w-4 mr-2" /> Submit Assignment
                        </button>
                    )}
                </div>
            </div>
          </div>
      )}

      {/* Assignment Upload Modal */}
      {uploadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md">
                <form onSubmit={handleAssignmentUpload}>
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center"><h2 className="text-xl font-bold text-white">Submit Assignment</h2><button type="button" onClick={() => setUploadModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button></div>
                    <div className="p-6 space-y-4">
                        <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg flex items-start"><AlertTriangle className="h-5 w-5 text-yellow-500 mr-2 shrink-0" /><p className="text-xs text-yellow-200">Only PDF files are accepted for security reasons. Max size 10MB.</p></div>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-700 border-dashed rounded-lg cursor-pointer bg-slate-900 hover:bg-slate-800 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6"><Upload className="w-8 h-8 mb-2 text-slate-400" /><p className="text-sm text-slate-500"><span className="font-semibold">Click to upload PDF</span></p></div>
                            <input type="file" className="hidden" accept=".pdf" onChange={(e) => setAssignmentFile(e.target.files ? e.target.files[0] : null)} />
                        </label>
                        {assignmentFile && <p className="text-sm text-indigo-400 text-center">Selected: {assignmentFile.name}</p>}
                    </div>
                    <div className="p-6 border-t border-slate-800 flex justify-end gap-2"><button type="button" onClick={() => setUploadModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button><button type="submit" disabled={!assignmentFile || isUploading} className="px-4 py-2 bg-indigo-600 text-white rounded flex items-center">{isUploading ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Send className="h-4 w-4 mr-2"/>} Submit</button></div>
                </form>
            </div>
          </div>
      )}

      {/* Q&A Modal */}
      {qaModalOpen && selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
             <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl h-[80vh] flex flex-col">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center"><div><h2 className="text-xl font-bold text-white">Q&A: {selectedSession.title}</h2></div><button type="button" onClick={() => setQaModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button></div>
                <div className="flex-grow overflow-y-auto p-6 space-y-4">
                    {loadingQa ? <div className="flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div> : questions.length === 0 ? <div className="text-center text-slate-500 py-10">No questions asked yet.</div> : questions.map(q => (
                        <div key={q.id} className="border border-slate-800 rounded-xl overflow-hidden transition-all hover:border-slate-700">
                            <div onClick={() => toggleQuestionExpand(q.id)} className="bg-slate-950 p-4 cursor-pointer flex justify-between items-center">
                                <div className="flex items-center space-x-3 overflow-hidden"><span className={`h-2 w-2 rounded-full flex-shrink-0 ${q.answerText ? 'bg-emerald-500' : 'bg-yellow-500'}`}></span><p className="text-slate-200 text-sm truncate font-medium">{q.questionText}</p></div>
                                <div className="flex items-center space-x-3 flex-shrink-0"><span className="text-xs text-slate-500">{new Date(q.createdAt).toLocaleDateString()}</span>{expandedQuestionId === q.id ? <ChevronUp className="h-4 w-4 text-slate-500"/> : <ChevronDown className="h-4 w-4 text-slate-500"/>}</div>
                            </div>
                            {expandedQuestionId === q.id && (
                                <div className="bg-slate-900 p-6 border-t border-slate-800">
                                    <div className="mb-4"><h5 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">Your Question</h5><p className="text-slate-300 text-sm leading-relaxed">{q.questionText}</p></div>
                                    {q.answerText ? <div className="bg-emerald-900/10 border-l-2 border-emerald-500 pl-4 py-2 rounded-r"><h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Instructor Answer</h5><p className="text-white text-sm leading-relaxed">{q.answerText}</p></div> : <div className="flex items-center text-yellow-500/80 text-xs italic bg-yellow-500/5 p-2 rounded"><Clock className="h-3 w-3 mr-2" /> Waiting for instructor response...</div>}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className="p-6 border-t border-slate-800 bg-slate-950">
                    <form onSubmit={handleAskQuestion}><label className="block text-xs font-medium text-slate-400 uppercase mb-2">Ask a Question</label><div className="flex gap-2"><input type="text" className="flex-grow bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="Type your question here..." value={newQuestion} onChange={e => setNewQuestion(e.target.value)} /><button type="submit" disabled={loadingQa || !newQuestion.trim()} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg flex items-center"><Send className="h-4 w-4" /></button></div></form>
                </div>
             </div>
          </div>
      )}
    </div>
  );
};

export default StudentDashboard;