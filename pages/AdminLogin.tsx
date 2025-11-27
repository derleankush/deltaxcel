import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/db';
import { Mail, Lock, Loader2, Shield, AlertTriangle } from 'lucide-react';
import ParticlesBackground from '../components/ParticlesBackground';

const AdminLogin: React.FC = () => {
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
        // Force role to 'admin'
        const result = await db.authenticate(email, password, 'admin');

        if (result.success && result.user) {
            if (result.user.role !== 'admin') {
                setError("Access Denied: Insufficient Privileges.");
                setIsLoading(false);
                return;
            }

            login(result.user.email, result.user.role, result.user);
            navigate('/admin/dashboard');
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
    <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 bg-slate-950 relative overflow-hidden">
      <ParticlesBackground id="particles-admin" />
      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/80 backdrop-blur-md border border-emerald-900/50 rounded-2xl shadow-2xl overflow-hidden relative">
          
          <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-emerald-600 to-teal-600" />

          {/* Header */}
          <div className="p-8 pb-0 text-center">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                <Shield className="h-8 w-8 text-emerald-500" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Admin Portal</h1>
            <p className="text-slate-400 text-sm">Secure Access Only</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg flex items-start">
                <AlertTriangle className="h-4 w-4 mr-2 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Admin Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    placeholder="admin@deltaxcel.ai"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-400">Password</label>
                    <Link to="/forgot-password" className="text-sm text-emerald-400 hover:text-emerald-300">Forgot?</Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3 rounded-xl font-bold text-white transition-all transform hover:-translate-y-1 flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-5 w-5" /> Verifying...
                </>
              ) : (
                'Access Dashboard'
              )}
            </button>
            
            <div className="mt-6 text-center">
                 <p className="text-xs text-slate-500 uppercase tracking-widest">Confidential</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;