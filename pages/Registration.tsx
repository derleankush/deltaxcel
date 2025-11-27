import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { db } from '../lib/db';
import { Course } from '../types';
import { ChevronDown, Loader2, Lock, User, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ParticlesBackground from '../components/ParticlesBackground';

const Registration: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, isAuthenticated } = useAuth();
  
  const queryParams = new URLSearchParams(location.search);
  const preSelectedCourse = queryParams.get('course') || '';

  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState(preSelectedCourse);
  
  // Registration Form State
  const [regForm, setRegForm] = useState({
    name: '',
    surname: '',
    email: '',
    password: '',
    phone: '',
    dob: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [enrollmentSuccess, setEnrollmentSuccess] = useState(false);

  useEffect(() => {
    const loadCourses = async () => {
        const courses = await db.getCourses();
        setAvailableCourses(courses);
    };
    loadCourses();
  }, []);

  useEffect(() => {
      if(preSelectedCourse) setSelectedCourseId(preSelectedCourse);
  }, [preSelectedCourse]);

  const handleRegChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegForm({ ...regForm, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      setError('');
      
      try {
          const res = await db.registerUser(regForm);
          if (res.success && res.user) {
              login(res.user.email, 'student', res.user);
          } else {
              setError(res.message || 'Registration failed');
          }
      } catch (err) {
          setError('An unexpected error occurred');
      } finally {
          setIsSubmitting(false);
      }
  };

  const handleEnroll = async () => {
      if (!user || !selectedCourseId) return;
      setIsSubmitting(true);
      try {
          const res = await db.enrollStudent(user.id, selectedCourseId);
          if (res.success) {
              setEnrollmentSuccess(true);
              window.scrollTo(0, 0);
          } else {
              setError(res.message || 'Enrollment failed');
          }
      } catch (err) {
          setError("Enrollment failed");
      } finally {
          setIsSubmitting(false);
      }
  };

  // --- Success State ---
  if (enrollmentSuccess) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 relative overflow-hidden">
        <ParticlesBackground id="particles-success" />
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-8 rounded-2xl max-w-lg w-full text-center shadow-2xl relative z-10">
          <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Enrollment Complete!</h2>
          <p className="text-slate-400 mb-8">
            Welcome to the class, <strong>{user?.name}</strong>. You now have full access to the curriculum and resources.
          </p>
          <div className="flex flex-col space-y-3">
             <button 
                onClick={() => navigate('/student/dashboard')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-medium transition-colors"
            >
                Go to Dashboard
            </button>
             <button 
                onClick={() => navigate('/')}
                className="text-slate-400 hover:text-white"
            >
                Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selectedCourseDetails = availableCourses.find(c => c.id === selectedCourseId);

  return (
    <div className="min-h-screen pt-32 pb-20 relative overflow-hidden">
      <ParticlesBackground id="particles-register" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Student Registration</h1>
            <p className="text-slate-400">Join the elite community of AI practitioners.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            
            {/* Left Column: Account Creation / Login Status */}
            <div>
                {!isAuthenticated ? (
                    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-xl">
                        <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-slate-800">
                            <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400">
                                <User className="h-6 w-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">Create Account</h2>
                                <p className="text-sm text-slate-400">Required to track your progress</p>
                            </div>
                        </div>

                        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4">{error}</div>}

                        <form onSubmit={handleRegister} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">First Name</label>
                                    <input required type="text" name="name" value={regForm.name} onChange={handleRegChange} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="John" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Surname</label>
                                    <input required type="text" name="surname" value={regForm.surname} onChange={handleRegChange} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="Doe" />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Date of Birth</label>
                                    <input required type="date" name="dob" value={regForm.dob} onChange={handleRegChange} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Phone</label>
                                    <input required type="tel" name="phone" value={regForm.phone} onChange={handleRegChange} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="+1..." />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                                <input required type="email" name="email" value={regForm.email} onChange={handleRegChange} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="john@example.com" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Password</label>
                                <input required type="password" name="password" value={regForm.password} onChange={handleRegChange} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="••••••••" />
                            </div>

                            <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all mt-4 flex justify-center items-center">
                                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Account & Continue'}
                            </button>
                            
                            <p className="text-center text-sm text-slate-500 mt-4">
                                Already have an account? <Link to="/login" className="text-indigo-400 hover:underline">Log in</Link>
                            </p>
                        </form>
                    </div>
                ) : (
                    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-xl text-center">
                         <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-8 h-8" />
                         </div>
                         <h2 className="text-xl font-bold text-white mb-2">Logged In as {user?.name}</h2>
                         <p className="text-slate-400 mb-6">{user?.email}</p>
                         <p className="text-sm text-indigo-300 bg-indigo-500/10 py-2 px-4 rounded-full inline-block">Step 1 Complete</p>
                    </div>
                )}
            </div>

            {/* Right Column: Course Selection & Enrollment */}
            <div className={`transition-opacity duration-500 ${!isAuthenticated ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
                <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-xl relative">
                     {!isAuthenticated && (
                         <div className="absolute inset-0 z-10 flex items-center justify-center">
                             <div className="bg-slate-950/80 backdrop-blur-sm p-4 rounded-lg flex items-center space-x-2 border border-slate-700">
                                 <Lock className="h-5 w-5 text-slate-400" />
                                 <span className="text-slate-200 font-medium">Create account to unlock</span>
                             </div>
                         </div>
                     )}

                     <div className="mb-6 pb-6 border-b border-slate-800">
                        <h2 className="text-xl font-bold text-white">Enrollment Details</h2>
                        <p className="text-sm text-slate-400">Select your path and confirm payment</p>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Select Course</label>
                            <div className="relative">
                                <select
                                    value={selectedCourseId}
                                    onChange={(e) => setSelectedCourseId(e.target.value)}
                                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-white appearance-none focus:outline-none focus:border-indigo-500"
                                >
                                    <option value="" disabled>Choose a course...</option>
                                    {availableCourses.map(c => (
                                        <option key={c.id} value={c.id}>{c.title} - {c.price}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                            </div>
                        </div>

                        {selectedCourseDetails && (
                            <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Duration:</span>
                                    <span className="text-white">{selectedCourseDetails.duration}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Level:</span>
                                    <span className="text-white">{selectedCourseDetails.level}</span>
                                </div>
                                <div className="border-t border-slate-800 pt-2 flex justify-between items-center mt-2">
                                    <span className="font-bold text-white">Total</span>
                                    <span className="font-bold text-indigo-400 text-xl">{selectedCourseDetails.price}</span>
                                </div>
                            </div>
                        )}

                        <button 
                            onClick={handleEnroll}
                            disabled={!selectedCourseId || isSubmitting}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                             {isSubmitting ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : 'Confirm Enrollment & Pay'}
                        </button>
                         <p className="text-center text-xs text-slate-500">
                            By clicking confirm, you agree to our Terms of Service.
                        </p>
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Registration;