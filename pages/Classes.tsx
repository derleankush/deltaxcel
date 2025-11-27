
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, BarChart, Check, Loader2, Calendar, List, X, BookOpen, Globe, ArrowRight } from 'lucide-react';
import { db } from '../lib/db';
import { Course } from '../types';

const Classes: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
        try {
            const data = await db.getCourses();
            setCourses(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    fetchCourses();
  }, []);

  const filteredCourses = filter === 'All' 
    ? courses 
    : courses.filter(c => c.level === filter);

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Upcoming Live Batches</h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Interactive, live mentorship sessions with industry experts. Secure your spot in the next cohort.
          </p>
        </div>

        {/* Filter */}
        <div className="flex justify-center mb-12 flex-wrap gap-2">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level as any)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                filter === level
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading ? (
            <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
            </div>
        ) : (
            /* Course Grid */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
            ))}
            </div>
        )}

        {!loading && filteredCourses.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-500 text-xl">No live batches scheduled for this level yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const CourseCard: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <div className="flex flex-col md:flex-row bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-all hover:bg-slate-900 group h-full">
      <div className="md:w-2/5 relative overflow-hidden">
        <img 
          src={course.image} 
          alt={course.title} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-transparent transition-colors" />
        {course.startDate && (
            <div className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                Starts {new Date(course.startDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
            </div>
        )}
      </div>
      <div className="p-6 md:w-3/5 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-bold text-white leading-tight">{course.title}</h3>
            <span className="text-indigo-400 font-bold text-lg whitespace-nowrap ml-2">{course.price}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
             <div className="bg-slate-800/50 p-2 rounded text-slate-300">
                 <span className="block text-slate-500 text-[10px] uppercase">Duration</span>
                 {course.duration}
             </div>
             <div className="bg-slate-800/50 p-2 rounded text-slate-300">
                 <span className="block text-slate-500 text-[10px] uppercase">Mode</span>
                 {course.language || 'English'}
             </div>
             <div className="bg-slate-800/50 p-2 rounded text-slate-300 col-span-2">
                 <span className="block text-slate-500 text-[10px] uppercase">Schedule</span>
                 {course.timing ? `${course.schedule} • ${course.timing}` : (course.schedule || 'Flexible')}
             </div>
          </div>

          <p className="text-slate-400 text-sm mb-4 line-clamp-2">{course.description}</p>
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800 gap-2">
          <Link 
            to={`/course/${course.id}`}
            className="text-xs font-medium text-slate-400 hover:text-white flex items-center transition-colors"
          >
            <List className="h-3 w-3 mr-1" /> View Details
          </Link>
          <Link 
            to={`/register?course=${course.id}`}
            className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
          >
            Join Batch
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Classes;