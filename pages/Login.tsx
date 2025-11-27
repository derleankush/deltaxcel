import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/db';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import ParticlesBackground from '../components/ParticlesBackground';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
        // Force role to 'student'
        const result = await db.authenticate(email, password, 'student');

        if (result.success && result.user) {
            // Security check
            if (result.user.role !== 'student') {
                setError("Please use the Admin Portal for staff access.");
                setIsLoading(false);
                return;
            }

            login(result.user.email, result.user.role, result.user);
            navigate('/student/dashboard');
        } else {
            setError(result.message || 'Login failed');
        }
    } catch (err) {
        console.error(err);
        setError('An unexpected error occurred.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 relative overflow-hidden">
      <ParticlesBackground id="particles-login" />
      
      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="p-8 pb-0 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">Student Portal</h1>
            <p className="text-slate-400">Sign in to access your courses</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg text-center">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="student@gmail.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-400">Password</label>
                    <Link to="/forgot-password" className="text-sm text-indigo-400 hover:text-indigo-300">Forgot?</Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3 rounded-xl font-bold text-white transition-all transform hover:-translate-y-1 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-5 w-5" /> Authenticating...
                </>
              ) : (
                <>
                   Sign In <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
            
            <p className="mt-6 text-center text-sm text-slate-500">
              New to DeltaXcel?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium">
                Create an account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;