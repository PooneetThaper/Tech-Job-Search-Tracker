
import React, { useState } from 'react';
import { JobApplication, JobStatus, STATUS_CONFIG } from '../types';

interface JobCardProps {
  job: JobApplication;
  onClick: (job: JobApplication) => void;
  onEdit: (e: React.MouseEvent, job: JobApplication) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onClick, onEdit }) => {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const config = STATUS_CONFIG[job.status];

  // Logo fallback logic
  const logoUrl = `https://logo.clearbit.com/${job.company.replace(/[\s\W]+/g, '').toLowerCase()}.com`;
  const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company)}&background=random&size=64`;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('applicationId', job.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(!expanded);
  };

  const getInterestColor = (level: number) => {
    const colors = ['bg-slate-300', 'bg-blue-300', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-600'];
    return colors[level - 1] || 'bg-slate-200';
  };

  // Action Item Logic
  const hasAction = !!job.nextAction;
  const actionDate = job.nextActionDate ? new Date(job.nextActionDate) : null;
  const isOverdue = actionDate ? actionDate < new Date() : false;
  const isToday = actionDate ? actionDate.toDateString() === new Date().toDateString() : false;

  return (
    <div 
      draggable
      onDragStart={handleDragStart}
      onClick={() => onClick(job)}
      className={`
        glass-card p-0 rounded-xl cursor-grab active:cursor-grabbing group hover:shadow-xl transition-all duration-300 relative overflow-hidden mb-4 border-l-4
        ${job.responseNeeded ? 'border-l-red-500' : 'border-l-transparent'}
        ${job.status === JobStatus.OFFER ? 'ring-2 ring-emerald-400/30' : ''}
      `}
    >
      {/* Dynamic Background Tint */}
      <div className={`absolute top-0 left-0 w-full h-full ${config.bg} opacity-20 pointer-events-none`}></div>
      
      {/* Response Needed Indicator */}
      {job.responseNeeded && (
        <div className="absolute top-2 right-2 z-20 flex items-center gap-1 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse border border-red-200">
           <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
           RESPONSE NEEDED
        </div>
      )}

      {/* Main Content Area */}
      <div className="p-4 pb-2 relative z-10">
        <div className="flex gap-3 items-start">
          {/* Logo */}
          <div className="w-12 h-12 rounded-lg bg-white shadow-sm flex-shrink-0 overflow-hidden border border-slate-100 flex items-center justify-center relative">
            <img 
              src={imgError ? fallbackUrl : logoUrl} 
              onError={() => setImgError(true)}
              alt={job.company}
              className="w-full h-full object-contain"
            />
            {job.source === 'Referral' && (
              <div className="absolute bottom-0 right-0 bg-indigo-500 text-white text-[8px] px-1 rounded-tl-md font-bold" title="Referral">
                REF
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-slate-800 text-base leading-tight truncate pr-6">{job.company}</h3>
              <button 
                onClick={(e) => onEdit(e, job)}
                className="text-slate-300 hover:text-slate-600 transition-colors absolute top-4 right-4"
              >
                <i className="fa-solid fa-pen-to-square"></i>
              </button>
            </div>
            <p className="text-slate-600 text-sm truncate mb-1.5 font-medium">{job.role}</p>
            
            <div className="flex flex-wrap gap-1.5 mt-1">
              {job.location && (
                <span className="text-[10px] bg-white/60 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 truncate max-w-[100px]">
                  <i className="fa-solid fa-location-dot mr-1 text-slate-400"></i>{job.location}
                </span>
              )}
              {job.isScheduling && (
                <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200 font-bold flex items-center gap-1">
                  <i className="fa-regular fa-calendar-check"></i> Scheduling
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Prominent Action Item */}
        {hasAction && (
          <div className={`mt-3 p-2.5 rounded-lg text-xs font-medium border flex items-start gap-2 ${
            isOverdue || isToday 
              ? 'bg-orange-50 text-orange-800 border-orange-200 shadow-sm' 
              : 'bg-slate-50 text-slate-600 border-slate-200'
          }`}>
             <i className={`fa-regular mt-0.5 ${isOverdue ? 'fa-circle-exclamation text-orange-600' : 'fa-clock'}`}></i>
             <div className="flex-1">
                <span className={`block font-bold ${isOverdue ? 'text-orange-700' : 'text-slate-700'}`}>
                  {isOverdue ? 'Overdue: ' : isToday ? 'Today: ' : ''}{job.nextAction}
                </span>
                {job.nextActionDate && (
                  <span className={`text-[10px] ${isOverdue ? 'text-orange-600' : 'text-slate-400'}`}>
                    Target: {new Date(job.nextActionDate).toLocaleDateString()}
                  </span>
                )}
             </div>
          </div>
        )}
      </div>

      {/* Footer Area */}
      <div className="px-4 py-2 border-t border-slate-100/60 relative z-10 flex justify-between items-center bg-white/30">
        <div className="flex items-center gap-1.5">
          {job.interestLevel && job.interestLevel > 0 ? (
            <div className="flex gap-0.5" title={`Interest Level: ${job.interestLevel}/5`}>
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1.5 h-1.5 rounded-full ${i < (job.interestLevel || 0) ? getInterestColor(job.interestLevel || 0) : 'bg-slate-200'}`}
                  style={{ opacity: i < (job.interestLevel || 0) ? 1 : 0.3 }}
                />
              ))}
            </div>
          ) : (
            <span className="text-[10px] text-slate-400 font-medium">
              Updated: {new Date(job.lastUpdated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
        
        <button 
          onClick={toggleExpand}
          className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 px-2 py-1 rounded hover:bg-black/5 transition-colors"
        >
          {expanded ? 'Hide Timeline' : 'Timeline'} <i className={`fa-solid fa-chevron-${expanded ? 'up' : 'down'}`}></i>
        </button>
      </div>
      
      {/* Expandable History Section */}
      <div className={`bg-slate-50/50 border-t border-slate-100 transition-all duration-300 ease-in-out overflow-hidden ${expanded ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-3">
             <div className="relative pl-3 border-l-2 border-slate-200 space-y-3 ml-1">
               {(job.history || []).slice().reverse().map((event, idx) => (
                 <div key={idx} className="relative">
                   <div className="absolute -left-[17px] top-1.5 w-2 h-2 rounded-full bg-white border-2 border-slate-300"></div>
                   <div className="flex justify-between items-center text-[10px]">
                      <span className="font-semibold text-slate-600">{STATUS_CONFIG[event.status]?.label}</span>
                      <span className="text-slate-400 font-mono">{new Date(event.date).toLocaleDateString(undefined, {month:'numeric', day:'numeric'})}</span>
                   </div>
                 </div>
               ))}
               {(!job.history || job.history.length === 0) && (
                 <div className="text-[10px] text-slate-400 italic">No history recorded yet.</div>
               )}
             </div>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
