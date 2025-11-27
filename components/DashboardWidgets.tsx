import React from 'react';
import { ArrowUpRight, ArrowDownRight, MoreVertical } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ReactElement;
  color: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, change, isPositive, icon, color }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-all">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
        {React.cloneElement(icon as React.ReactElement<any>, { size: 64 })}
      </div>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl bg-slate-950 border border-slate-800 ${color} text-white`}>
          {icon}
        </div>
        <div className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
          {isPositive ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
          {change}
        </div>
      </div>
      <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
  );
};

export const RevenueChart: React.FC = () => {
  // Mock Data for 6 months
  const data = [65, 59, 80, 81, 56, 95, 110];
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const max = Math.max(...data) * 1.2;

  // Calculate points for SVG polyline
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (val / max) * 100;
    return `${x},${y}`;
  }).join(' ');

  // Calculate fill area
  const areaPoints = `${points} 100,120 0,120`;

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-white">Revenue Overview</h3>
          <p className="text-slate-400 text-sm">Monthly earnings performance</p>
        </div>
        <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>
      
      <div className="relative h-64 w-full pt-4 ml-4">
        {/* Y-Axis Grid Lines */}
        <div className="absolute inset-0 flex flex-col justify-between text-xs text-slate-500 pointer-events-none pr-4">
          {[100, 75, 50, 25, 0].map((tick) => (
             <div key={tick} className="w-full border-b border-slate-800/50 flex items-center h-0 relative">
               <span className="absolute -left-8 opacity-50 w-6 text-right">${Math.round(max * (tick/100))}k</span>
             </div>
          ))}
        </div>

        {/* Chart Area */}
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible pr-4" preserveAspectRatio="none">
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={areaPoints} fill="url(#gradient)" />
          <polyline points={points} fill="none" stroke="#6366f1" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
          
          {/* Data Points */}
          {data.map((val, i) => {
             const x = (i / (data.length - 1)) * 100;
             const y = 100 - (val / max) * 100;
             return (
               <circle key={i} cx={x} cy={y} r="3" className="fill-indigo-500 stroke-slate-900 stroke-[3px] hover:r-6 transition-all cursor-pointer" vectorEffect="non-scaling-stroke">
                  <title>${val}k</title>
               </circle>
             )
          })}
        </svg>

        {/* X-Axis Labels */}
        <div className="flex justify-between mt-4 text-xs text-slate-500 pr-4">
           {labels.map(l => <span key={l}>{l}</span>)}
        </div>
      </div>
    </div>
  );
};

export const CourseDistributionChart: React.FC = () => {
    const data = [
        { label: 'AI 101', value: 35, color: 'bg-indigo-500' },
        { label: 'ML Mastery', value: 45, color: 'bg-purple-500' },
        { label: 'NLP', value: 25, color: 'bg-pink-500' },
        { label: 'Computer Vision', value: 30, color: 'bg-emerald-500' },
    ];
    const max = Math.max(...data.map(d => d.value)) * 1.1;

    return (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl h-full">
            <h3 className="text-lg font-bold text-white mb-2">Popular Courses</h3>
            <p className="text-slate-400 text-sm mb-6">Student enrollment by course</p>

            <div className="space-y-6">
                {data.map((item) => (
                    <div key={item.label}>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-white font-medium">{item.label}</span>
                            <span className="text-slate-400">{item.value}%</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div 
                                className={`h-2 rounded-full ${item.color} transition-all duration-1000 ease-out`} 
                                style={{ width: `${(item.value / max) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-800">
                <div className="text-center text-sm text-slate-400">
                    Most popular category: <span className="text-white font-semibold">Machine Learning</span>
                </div>
            </div>
        </div>
    );
}

// Student Specific Chart
export const StudyActivityChart: React.FC = () => {
  // Mock Data: Hours studied over 7 days
  const data = [2.5, 4.0, 1.5, 5.0, 3.5, 6.0, 4.5];
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const max = 7; // max hours

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-white">Study Activity</h3>
          <p className="text-slate-400 text-sm">Hours spent learning this week</p>
        </div>
      </div>
      
      <div className="flex items-end justify-between h-56 w-full pt-4 px-2 space-x-2">
        {data.map((val, i) => {
           const heightPercentage = (val / max) * 100;
           return (
             <div key={i} className="flex flex-col items-center justify-end h-full w-full group">
               <div className="relative w-full flex items-end justify-center h-full">
                  <div 
                    className="w-full max-w-[30px] bg-indigo-600/50 hover:bg-indigo-500 rounded-t-md transition-all duration-500 relative group-hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                    style={{ height: `${heightPercentage}%` }}
                  >
                     <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-700">
                        {val} hrs
                     </div>
                  </div>
               </div>
               <span className="text-xs text-slate-500 mt-3">{labels[i]}</span>
             </div>
           )
        })}
      </div>
    </div>
  );
};