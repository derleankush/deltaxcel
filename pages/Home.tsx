
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Zap, Globe, Users, Clock } from 'lucide-react';
import { TESTIMONIALS } from '../constants';
import { db } from '../lib/db';
import { Course } from '../types';
import ParticlesBackground from '../components/ParticlesBackground';

const Home: React.FC = () => {
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  
  useEffect(() => {
    // Fetch Courses
    const loadCourses = async () => {
      const data = await db.getCourses();
      setFeaturedCourses(data.slice(0, 3));
    };
    loadCourses();

  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden min-h-[700px] flex flex-col justify-center">
        {/* Particles Container */}
        <ParticlesBackground id="particles-home" />

        {/* Abstract Background Element */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none z-0">
           <div className="absolute top-[20%] right-[10%] w-72 h-72 bg-indigo-600/20 rounded-full blur-[100px]" />
           <div className="absolute top-[30%] left-[10%] w-72 h-72 bg-purple-600/20 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-medium backdrop-blur-sm">
            🚀 Live: Advanced Computer Vision Cohort
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
            Master AI with Live <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              Interactive Mentorship
            </span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-400 mb-10">
            DeltaXcel isn't just another video library. Join live batches, code in real-time with experts, and build a portfolio that stands out.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-all transform hover:scale-105 shadow-xl shadow-indigo-600/20 flex items-center justify-center"
            >
              Apply for Batch <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/classes"
              className="w-full sm:w-auto px-8 py-4 bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 hover:border-slate-600 rounded-xl font-semibold transition-all backdrop-blur-sm"
            >
              View Schedule
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y border-slate-900 bg-slate-950/50 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Users, label: 'Live Students', value: '15k+' },
              { icon: Globe, label: 'Countries', value: '120+' },
              { icon: CheckCircle, label: 'Placement Rate', value: '96%' },
              { icon: Zap, label: 'Salary Hike', value: '3x' },
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center p-4">
                <stat.icon className="h-8 w-8 text-indigo-500 mb-2" />
                <span className="text-3xl font-bold text-white">{stat.value}</span>
                <span className="text-sm text-slate-400">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="py-24 bg-slate-950 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Upcoming Live Batches</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Secure your spot in our next cohort. Spots are limited to ensure personalized attention.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredCourses.map((course) => (
              <div key={course.id} className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all hover:shadow-2xl hover:shadow-indigo-500/10">
                <div className="h-48 overflow-hidden relative">
                  <img 
                    src={course.image} 
                    alt={course.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-transparent transition-colors" />
                  {course.startDate && (
                      <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded border border-white/10">
                          Starts {new Date(course.startDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                      </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                      course.level === 'Beginner' ? 'bg-green-500/10 text-green-400' :
                      course.level === 'Intermediate' ? 'bg-yellow-500/10 text-yellow-400' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {course.level}
                    </span>
                    <span className="text-indigo-300 text-sm font-bold">{course.price}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{course.title}</h3>
                  <div className="flex items-center text-xs text-slate-400 mb-4 space-x-3">
                      <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {course.duration}</span>
                      <span className="flex items-center"><Globe className="h-3 w-3 mr-1" /> {course.language || 'English'}</span>
                  </div>
                  <p className="text-slate-400 text-sm mb-6 line-clamp-2">{course.description}</p>
                  <Link 
                    to={`/register?course=${course.id}`}
                    className="block w-full text-center py-3 rounded-lg border border-slate-700 text-white font-medium hover:bg-indigo-600 hover:border-indigo-600 transition-colors"
                  >
                    Join Batch
                  </Link>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Link to="/classes" className="text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center group">
              View full schedule <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-900/50 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Student Stories</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TESTIMONIALS.map((testimonial) => (
              <div key={testimonial.id} className="bg-slate-950 p-8 rounded-2xl border border-slate-800">
                <div className="flex items-center space-x-4 mb-6">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full ring-2 ring-indigo-500/30" />
                  <div>
                    <h4 className="text-white font-bold">{testimonial.name}</h4>
                    <p className="text-indigo-400 text-sm">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-slate-300 italic">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
