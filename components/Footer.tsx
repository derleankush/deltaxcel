
import React from 'react';
import { Cpu, Twitter, Linkedin, Github, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Footer: React.FC = () => {
  const { user } = useAuth();

  // Do not show footer if logged in
  if (user) return null;

  return (
    <footer className="bg-slate-950 border-t border-slate-900 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <Cpu className="h-6 w-6 text-indigo-500" />
              <span className="text-xl font-bold text-white">DeltaXcel</span>
            </Link>
            <p className="text-slate-400 max-w-sm mb-6">
              Empowering the next generation of AI pioneers. Join thousands of students mastering the technologies of tomorrow.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Linkedin className="h-5 w-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Github className="h-5 w-5" /></a>
            </div>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Platform</h3>
            <ul className="space-y-2">
              <li><Link to="/classes" className="text-slate-400 hover:text-indigo-400 transition-colors">Courses</Link></li>
              <li><Link to="/about" className="text-slate-400 hover:text-indigo-400 transition-colors">Mentors</Link></li>
              <li><Link to="/classes" className="text-slate-400 hover:text-indigo-400 transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              <li><Link to="/about" className="text-slate-400 hover:text-indigo-400 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-indigo-400 transition-colors">Contact</Link></li>
              <li><a href="#" className="text-slate-400 hover:text-indigo-400 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} DeltaXcel Inc. All rights reserved.</p>
          <div className="flex items-center space-x-2 text-slate-500 text-sm mt-4 md:mt-0">
            <Mail className="h-4 w-4" />
            <span>hello@deltaxcel.ai</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
