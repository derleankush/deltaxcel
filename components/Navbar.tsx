import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Cpu, LogOut, User as UserIcon, Shield, LayoutDashboard, Radio, GraduationCap, Bell, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/db';
import { Notification } from '../types';

const Navbar: React.FC = React.memo(() => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    
    const handleClickOutside = (event: MouseEvent) => {
        if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
            setShowNotifications(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
        window.removeEventListener('scroll', handleScroll);
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Polling for notifications
  useEffect(() => {
      if (!user) return;

      const fetchNotifs = async () => {
          const data = await db.getNotifications(user.id);
          setNotifications(data);
      };

      fetchNotifs();
      const interval = setInterval(fetchNotifs, 10000); // Poll every 10s

      return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotificationClick = async (notification: Notification) => {
      // Mark as read
      await db.markNotificationRead(notification.id);
      setNotifications(notifications.map(n => n.id === notification.id ? { ...n, isRead: true } : n));
      
      setShowNotifications(false);

      // Navigation Logic
      if (notification.type === 'answer' && user?.role === 'student') {
          // Navigate to student dashboard with a state flag to open the Q&A modal
          navigate('/student/dashboard', { state: { openQa: true, timestamp: Date.now() } });
      } else if (notification.type === 'question' && (user?.role === 'teacher' || user?.role === 'admin')) {
          const targetPath = user.role === 'admin' ? '/admin/dashboard' : '/teacher/dashboard';
          // Navigate to dashboard's QA tab
          navigate(targetPath, { state: { activeTab: 'qa', timestamp: Date.now() } });
      } else if (notification.type === 'alert' && user?.role === 'student') {
          // Navigate to assignments tab
          navigate('/student/dashboard', { state: { activeTab: 'assignments', timestamp: Date.now() } });
      }
  };

  const markAllRead = async () => {
      if (!user) return;
      await db.markAllNotificationsRead(user.id);
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Classes', path: '/classes' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'teacher') return '/teacher/dashboard';
    return '/student/dashboard';
  };

  const getDashboardIcon = () => {
      if (!user) return null;
      if (user.role === 'admin') return <Shield className="h-4 w-4" />;
      if (user.role === 'teacher') return <GraduationCap className="h-4 w-4" />;
      return <LayoutDashboard className="h-4 w-4" />;
  };

  // Logic to show/hide public navigation
  const showPublicNav = !user;

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-slate-950/90 backdrop-blur-md border-b border-slate-800' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to={user ? getDashboardLink() : "/"} className="flex items-center space-x-2 group">
            <div className="p-2 bg-indigo-600 rounded-lg group-hover:bg-indigo-500 transition-colors">
              <Cpu className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white group-hover:text-indigo-200 transition-colors">
              DeltaXcel
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-6">
              {showPublicNav && navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === link.path
                      ? 'text-indigo-400'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {/* Auth Buttons */}
              {isAuthenticated && user ? (
                <div className={`flex items-center space-x-4 ${showPublicNav ? 'pl-4 border-l border-slate-700' : ''}`}>
                  
                  {/* Notifications */}
                  <div className="relative" ref={notifRef}>
                      <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
                      >
                          <Bell className="h-5 w-5" />
                          {unreadCount > 0 && (
                              <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
                          )}
                      </button>

                      {showNotifications && (
                          <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                              <div className="p-3 border-b border-slate-800 flex justify-between items-center">
                                  <h3 className="text-sm font-bold text-white">Notifications</h3>
                                  {unreadCount > 0 && (
                                      <button onClick={markAllRead} className="text-xs text-indigo-400 hover:text-indigo-300">Mark all read</button>
                                  )}
                              </div>
                              <div className="max-h-80 overflow-y-auto">
                                  {notifications.length === 0 ? (
                                      <div className="p-6 text-center text-slate-500 text-sm">No notifications</div>
                                  ) : (
                                      notifications.map(n => (
                                          <div key={n.id} onClick={() => handleNotificationClick(n)} className={`p-3 border-b border-slate-800 hover:bg-slate-800 cursor-pointer transition-colors ${!n.isRead ? 'bg-slate-800/50' : ''}`}>
                                              <div className="flex justify-between items-start">
                                                  <p className={`text-sm ${!n.isRead ? 'text-white font-medium' : 'text-slate-400'}`}>{n.message}</p>
                                                  {!n.isRead && <span className="h-2 w-2 bg-indigo-500 rounded-full mt-1 shrink-0"></span>}
                                              </div>
                                              <p className="text-xs text-slate-600 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                                          </div>
                                      ))
                                  )}
                              </div>
                          </div>
                      )}
                  </div>

                  <Link 
                    to={getDashboardLink()} 
                    className={`flex items-center space-x-1 text-sm font-medium ${
                        user.role === 'admin' ? 'text-emerald-400 hover:text-emerald-300' : 
                        user.role === 'teacher' ? 'text-purple-400 hover:text-purple-300' :
                        'text-indigo-400 hover:text-indigo-300'
                    }`}
                  >
                    {getDashboardIcon()}
                    <span>Dashboard</span>
                  </Link>
                  
                  <div className="flex items-center space-x-2 text-slate-300">
                    <UserIcon className="h-4 w-4" />
                    <span className="text-sm font-medium capitalize">{user.name}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3 pl-4 border-l border-slate-700">
                  <Link
                    to="/login"
                    className="text-slate-300 hover:text-white text-sm font-medium px-3 py-2"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-all transform hover:scale-105 shadow-lg shadow-indigo-500/20"
                  >
                    Start Learning
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 absolute w-full">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {showPublicNav && navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  location.pathname === link.path
                    ? 'text-indigo-400 bg-slate-800'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            {isAuthenticated && user ? (
              <>
                <div className="border-t border-slate-800 my-2 pt-2">
                   <Link
                    to={getDashboardLink()}
                    className={`block px-3 py-2 rounded-md text-base font-medium hover:bg-slate-800 ${
                        user.role === 'admin' ? 'text-emerald-400' : 
                        user.role === 'teacher' ? 'text-purple-400' :
                        'text-indigo-400'
                    }`}
                  >
                    Dashboard
                  </Link>
                   <button
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-400 hover:text-white hover:bg-slate-800"
                   >
                     Logout ({user.name})
                   </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-4">
                <Link
                  to="/login"
                  className="block text-center px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block text-center bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-md text-base font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
});

export default Navbar;