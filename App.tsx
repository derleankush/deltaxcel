import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Classes from './pages/Classes';
import Registration from './pages/Registration';
import Contact from './pages/Contact';
import About from './pages/About';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import TeacherLogin from './pages/TeacherLogin';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import LiveClassroom from './pages/LiveClassroom';
import CourseDetails from './pages/CourseDetails';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Component to handle routing logic and redirects
const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  const getDashboard = () => {
      if (!user) return '/';
      if (user.role === 'admin') return '/admin/dashboard';
      if (user.role === 'teacher') return '/teacher/dashboard';
      return '/student/dashboard';
  };

  return (
    <Routes>
        {/* Public Routes - Redirect to Dashboard if Logged In */}
        <Route path="/" element={user ? <Navigate to={getDashboard()} /> : <Home />} />
        
        <Route path="/login" element={user ? <Navigate to={getDashboard()} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={getDashboard()} /> : <Registration />} />
        <Route path="/admin" element={user ? <Navigate to={getDashboard()} /> : <AdminLogin />} />
        <Route path="/teacher" element={user ? <Navigate to={getDashboard()} /> : <TeacherLogin />} />
        
        {/* Public Content Pages */}
        <Route path="/classes" element={<Classes />} />
        <Route path="/course/:courseId" element={<CourseDetails />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Protected Routes */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/live/:sessionCode" element={<LiveClassroom />} />
    </Routes>
  );
};

// Layout wrapper to provide context to Footer and Navbar
const Layout: React.FC = () => {
    return (
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-50 font-sans">
          <Navbar />
          <main className="flex-grow">
            <AppRoutes />
          </main>
          <Footer />
        </div>
    );
}

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Layout />
      </Router>
    </AuthProvider>
  );
};

export default App;