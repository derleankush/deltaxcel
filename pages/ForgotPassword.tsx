import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/db';
import { Mail, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import ParticlesBackground from '../components/ParticlesBackground';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await db.requestPasswordReset(email);
      if (res.success) {
        setSubmitted(true);
      } else {
        setError(res.message || 'Failed to process request.');
      }
    } catch (e) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 bg-slate-950 relative overflow-hidden">
        <ParticlesBackground id="particles-forgot-success" />
        <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-8 text-center shadow-xl relative z-10">
           <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
             <CheckCircle className="h-8 w-8 text-emerald-500" />
           </div>
           <h2 className="text-2xl font-bold text-white mb-4">Check Your Email</h2>
           <p className="text-slate-400 mb-8">
             If an account exists for <strong>{email}</strong>, we have sent password reset instructions to it.
           </p>
           <Link to="/login" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors inline-block">
             Return to Login
           </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 bg-slate-950 relative overflow-hidden">
      <ParticlesBackground id="particles-forgot" />
      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl overflow-hidden p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Reset Password</h1>
            <p className="text-slate-400">Enter your email to receive a recovery link.</p>
          </div>

          {error && (
             <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg text-center">
               {error}
             </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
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
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-white transition-all bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20"
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <>Send Reset Link <ArrowRight className="ml-2 h-4 w-4" /></>}
            </button>
          </form>

          <div className="mt-6 text-center">
             <Link to="/login" className="text-slate-500 hover:text-white text-sm">Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;