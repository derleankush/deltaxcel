import React from 'react';
import { Target, Award, Users } from 'lucide-react';
import { TEAM } from '../constants';

const About: React.FC = () => {
  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Mission */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-8">Bridging the Gap Between <span className="text-indigo-400">Curiosity</span> and <span className="text-indigo-400">Mastery</span></h1>
          <p className="text-lg text-slate-400 leading-relaxed">
            DeltaXcel was founded on a simple premise: Artificial Intelligence is the most transformative technology of our time, and education should keep pace. We are not just a coding school; we are an incubator for the next generation of innovators.
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800 text-center">
            <div className="inline-flex p-4 rounded-full bg-indigo-500/10 text-indigo-400 mb-6">
              <Target className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Precision Curriculum</h3>
            <p className="text-slate-400">Our courses are ruthlessly updated to match industry standards. No legacy code, only state-of-the-art.</p>
          </div>
          <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800 text-center">
            <div className="inline-flex p-4 rounded-full bg-purple-500/10 text-purple-400 mb-6">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Community First</h3>
            <p className="text-slate-400">Join a global network of ambitious learners. Collaboration is at the heart of everything we do.</p>
          </div>
          <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800 text-center">
            <div className="inline-flex p-4 rounded-full bg-pink-500/10 text-pink-400 mb-6">
              <Award className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Excellence</h3>
            <p className="text-slate-400">We don't settle for "good enough". Our mentors are industry veterans who demand the best.</p>
          </div>
        </div>

        {/* Team */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-12 text-center">Meet the Mentors</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {TEAM.map((member) => (
              <div key={member.id} className="bg-slate-900 rounded-2xl overflow-hidden flex flex-col md:flex-row items-center md:items-start border border-slate-800">
                 <div className="w-full md:w-48 h-48 md:h-full shrink-0">
                   <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                 </div>
                 <div className="p-6">
                   <h3 className="text-xl font-bold text-white">{member.name}</h3>
                   <p className="text-indigo-400 text-sm font-medium mb-4 uppercase">{member.role}</p>
                   <p className="text-slate-400 text-sm">{member.bio}</p>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
