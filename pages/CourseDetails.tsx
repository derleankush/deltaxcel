import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../lib/db';
import { Course } from '../types';
import { TEAM, TESTIMONIALS } from '../constants';
import { 
  Clock, Globe, Calendar, CheckCircle, Star, 
  BookOpen, User, ChevronDown, ChevronUp, 
  PlayCircle, Award, ShieldCheck, ArrowRight, Loader2
} from 'lucide-react';
import ParticlesBackground from '../components/ParticlesBackground';

const CourseDetails: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [openSyllabusWeek, setOpenSyllabusWeek] = useState<number | null>(1);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId) return;
      const courses = await db.getCourses();
      const found = courses.find(c => c.id === courseId);
      if (found) setCourse(found);
      setLoading(false);
    };
    fetchCourse();
  }, [courseId]);

  const toggleSyllabus = (week: number) => {
    setOpenSyllabusWeek(openSyllabusWeek === week ? null : week);
  };

  if (loading) {
    return <div className="min-h-screen pt-32 flex justify-center"><Loader2 className="h-10 w-10 text-indigo-500 animate-spin" /></div>;
  }

  if (!course) {
    return (
      <div className="min-h-screen pt-32 text-center text-white">
        <h1 className="text-2xl font-bold mb-4">Batch Not Found</h1>
        <Link to="/classes" className="text-indigo-400 hover:underline">Return to Schedule</Link>
      </div>
    );
  }

  // Resolve Instructor (Mock logic if ID missing)
  const instructor = TEAM.find(t => t.id === course.instructorId) || TEAM[0];

  return (
    <div className="min-h-screen bg-slate-950 pt-20 pb-20">
      
      {/* Hero Section */}
      <div className="relative bg-slate-900 border-b border-slate-800 overflow-hidden">
        <ParticlesBackground id="particles-course-details" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center space-x-2 text-sm text-slate-400 mb-4">
                <Link to="/classes" className="hover:text-white">Batches</Link>
                <span>/</span>
                <span className="text-indigo-400">{course.title}</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">{course.title}</h1>
              <p className="text-lg text-slate-300 leading-relaxed max-w-2xl">{course.description}</p>
              
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center text-yellow-400 bg-yellow-400/10 px-3 py-1.5 rounded-lg border border-yellow-400/20">
                  <Star className="h-4 w-4 mr-1 fill-current" />
                  <span className="font-bold mr-1">4.8</span>
                  <span className="text-yellow-200/70">(120 reviews)</span>
                </div>
                <div className="flex items-center text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                  <Globe className="h-4 w-4 mr-2 text-indigo-400" />
                  {course.language || 'English'}
                </div>
                <div className="flex items-center text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                  <Calendar className="h-4 w-4 mr-2 text-indigo-400" />
                  Starts {course.startDate ? new Date(course.startDate).toLocaleDateString() : 'Soon'}
                </div>
              </div>

              <div className="flex items-center space-x-4 pt-4">
                <div className="flex items-center space-x-2">
                  <img src={instructor.image} alt={instructor.name} className="w-10 h-10 rounded-full border-2 border-indigo-500" />
                  <div className="text-sm">
                    <p className="text-slate-400">Instructor</p>
                    <p className="text-white font-medium">{instructor.name}</p>
                  </div>
                </div>
                <div className="h-8 w-px bg-slate-700 mx-4"></div>
                <div className="text-sm">
                  <p className="text-slate-400">Last Updated</p>
                  <p className="text-white font-medium">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* What You Learn */}
            <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">What you'll learn</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {course.features.map((feature, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-300 text-sm">{feature}</span>
                  </div>
                ))}
                <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-300 text-sm">Real-world Projects & Portfolio Building</span>
                </div>
                <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-300 text-sm">Lifetime Access to Course Materials</span>
                </div>
              </div>
            </section>

            {/* Syllabus */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <BookOpen className="h-6 w-6 mr-3 text-indigo-500" /> Syllabus
              </h2>
              <div className="space-y-4">
                {(!course.syllabus || course.syllabus.length === 0) ? (
                   <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl text-center text-slate-500 italic">
                     Detailed curriculum is being finalized for this batch.
                   </div>
                ) : (
                  course.syllabus.map((week, index) => (
                    <div key={index} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden transition-all duration-300 hover:border-slate-700">
                      <button 
                        onClick={() => toggleSyllabus(week.week)}
                        className="w-full flex items-center justify-between p-5 text-left focus:outline-none"
                      >
                        <div className="flex items-center space-x-4">
                          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 rounded">
                            Week {week.week}
                          </span>
                          <span className="font-bold text-white text-lg">{week.topic}</span>
                        </div>
                        {openSyllabusWeek === week.week ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                      </button>
                      
                      {openSyllabusWeek === week.week && (
                        <div className="px-5 pb-5 pt-0 ml-2 border-l-2 border-slate-800 ml-8 mb-4">
                          <p className="text-slate-400 text-sm leading-relaxed mt-2">{week.content}</p>
                          <div className="mt-4 flex gap-2">
                             <span className="inline-flex items-center text-xs text-slate-500 bg-slate-950 px-2 py-1 rounded border border-slate-800"><PlayCircle className="h-3 w-3 mr-1"/> 2 Lectures</span>
                             <span className="inline-flex items-center text-xs text-slate-500 bg-slate-950 px-2 py-1 rounded border border-slate-800"><Award className="h-3 w-3 mr-1"/> 1 Assignment</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Instructor */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6">Your Instructor</h2>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col md:flex-row gap-8 items-start">
                <img src={instructor.image} alt={instructor.name} className="w-32 h-32 rounded-xl object-cover border-2 border-slate-700 shadow-lg" />
                <div>
                  <h3 className="text-xl font-bold text-white">{instructor.name}</h3>
                  <p className="text-indigo-400 font-medium mb-4">{instructor.role}</p>
                  <p className="text-slate-300 text-sm leading-relaxed mb-6">{instructor.bio}</p>
                  
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center text-slate-400"><User className="h-4 w-4 mr-1 text-slate-500" /> 15,000+ Students</div>
                    <div className="flex items-center text-slate-400"><PlayCircle className="h-4 w-4 mr-1 text-slate-500" /> 12 Courses</div>
                    <div className="flex items-center text-slate-400"><Star className="h-4 w-4 mr-1 text-yellow-500" /> 4.9 Rating</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Student Testimonials */}
             <section>
              <h2 className="text-2xl font-bold text-white mb-6">Student Feedback</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {TESTIMONIALS.map((t) => (
                  <div key={t.id} className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
                    <div className="flex items-center space-x-3 mb-4">
                      <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full" />
                      <div>
                        <h4 className="text-white font-bold text-sm">{t.name}</h4>
                        <p className="text-slate-500 text-xs">{t.role}</p>
                      </div>
                    </div>
                    <p className="text-slate-300 text-sm italic">"{t.content}"</p>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <div className="mb-6">
                  <span className="text-3xl font-bold text-white">{course.price}</span>
                  <span className="text-slate-500 ml-2 line-through text-sm">$999</span>
                </div>
                
                <Link 
                  to={`/register?course=${course.id}`}
                  className="block w-full bg-indigo-600 hover:bg-indigo-500 text-white text-center font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02] mb-4"
                >
                  Enroll Now
                </Link>
                
                <p className="text-center text-xs text-slate-500 mb-6">30-Day Money-Back Guarantee</p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm border-b border-slate-800 pb-3">
                    <span className="text-slate-400 flex items-center"><Clock className="h-4 w-4 mr-2"/> Duration</span>
                    <span className="text-white">{course.duration}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm border-b border-slate-800 pb-3">
                    <span className="text-slate-400 flex items-center"><Globe className="h-4 w-4 mr-2"/> Language</span>
                    <span className="text-white">{course.language || 'English'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm border-b border-slate-800 pb-3">
                    <span className="text-slate-400 flex items-center"><Award className="h-4 w-4 mr-2"/> Certificate</span>
                    <span className="text-white">Yes</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pb-1">
                    <span className="text-slate-400 flex items-center"><ShieldCheck className="h-4 w-4 mr-2"/> Access</span>
                    <span className="text-white">Lifetime</span>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-900/20 border border-indigo-500/20 p-6 rounded-2xl">
                <h4 className="font-bold text-white mb-2">Training for Teams?</h4>
                <p className="text-sm text-indigo-200/70 mb-4">Get customized training for your engineering team.</p>
                <Link to="/contact" className="text-indigo-400 text-sm font-bold hover:underline flex items-center">
                  Contact Sales <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CourseDetails;