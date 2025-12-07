
import React, { useState, useEffect } from 'react';
import { JobApplication, JobStatus, STATUS_CONFIG, Note } from '../types';
import { generateInterviewPrep } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface JobDetailModalProps {
  job: JobApplication | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedJob: JobApplication) => void;
  onDelete: (jobId: string) => void;
}

const JobDetailModal: React.FC<JobDetailModalProps> = ({ job, isOpen, onClose, onUpdate, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'notes' | 'ai'>('details');
  const [editedJob, setEditedJob] = useState<JobApplication | null>(null);
  const [newNote, setNewNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>('');

  useEffect(() => {
    if (job) {
      setEditedJob({ ...job });
      setAiResponse(''); // Reset AI on new job open
    }
  }, [job]);

  if (!isOpen || !editedJob) return null;

  const handleSave = () => {
    if (editedJob) {
      onUpdate({
        ...editedJob,
        lastUpdated: new Date().toISOString()
      });
      onClose();
    }
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note: Note = {
      id: Date.now().toString(),
      content: newNote,
      createdAt: new Date().toISOString(),
      type: 'general'
    };
    setEditedJob(prev => prev ? ({
      ...prev,
      notes: [note, ...prev.notes]
    }) : null);
    setNewNote('');
  };

  const handleGenerateAi = async () => {
    setAiLoading(true);
    const result = await generateInterviewPrep(editedJob);
    setAiResponse(result);
    setAiLoading(false);
    
    // Auto-save insight as a note
    const note: Note = {
      id: Date.now().toString(),
      content: result,
      createdAt: new Date().toISOString(),
      type: 'ai-insight'
    };
    setEditedJob(prev => prev ? ({
      ...prev,
      notes: [note, ...prev.notes]
    }) : null);
  };

  const config = STATUS_CONFIG[editedJob.status];

  // Helper for Interest Level selection
  const renderInterestSelector = () => {
    return (
      <div className="flex gap-2 items-center">
        {[1, 2, 3, 4, 5].map((level) => {
          const isSelected = (editedJob.interestLevel || 0) >= level;
          const colors = ['bg-slate-300', 'bg-blue-300', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-600'];
          const activeColor = colors[level - 1];
          
          return (
            <button
              key={level}
              onClick={() => setEditedJob({ ...editedJob, interestLevel: level })}
              className={`w-8 h-8 rounded-full transition-all duration-300 transform hover:scale-110 flex items-center justify-center
                ${isSelected ? activeColor : 'bg-slate-100 hover:bg-slate-200'}
              `}
              style={{ opacity: isSelected ? 0.4 + (level * 0.12) : 1 }}
              title={`Interest Level ${level}`}
            >
               {isSelected && <i className="fa-solid fa-check text-white text-[10px]"></i>}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl h-[85vh] flex flex-col overflow-hidden animate-fade-in-up">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
          <div className="flex-1">
             <input 
               type="text" 
               value={editedJob.company}
               onChange={(e) => setEditedJob({...editedJob, company: e.target.value})}
               className="text-2xl font-bold text-slate-800 w-full focus:outline-none focus:bg-white rounded px-2 -ml-2 mb-1"
               placeholder="Company Name"
             />
             <input 
               type="text" 
               value={editedJob.role}
               onChange={(e) => setEditedJob({...editedJob, role: e.target.value})}
               className="text-lg text-slate-500 font-medium w-full focus:outline-none focus:bg-white rounded px-2 -ml-2"
               placeholder="Role Title"
             />
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3 bg-white border-b border-slate-100 flex items-center gap-4 overflow-x-auto">
           <select 
             value={editedJob.status}
             onChange={(e) => setEditedJob({...editedJob, status: e.target.value as JobStatus})}
             className={`text-xs font-semibold px-3 py-1.5 rounded-full border appearance-none cursor-pointer ${config.color} bg-white`}
           >
             {Object.keys(STATUS_CONFIG).map(s => (
               <option key={s} value={s}>{STATUS_CONFIG[s as JobStatus].label}</option>
             ))}
           </select>
           
           <div className="flex bg-slate-100 rounded-lg p-1">
             <button 
               onClick={() => setActiveTab('details')}
               className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'details' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               Details
             </button>
             <button 
               onClick={() => setActiveTab('notes')}
               className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'notes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               Notes ({editedJob.notes.length})
             </button>
             <button 
               onClick={() => setActiveTab('ai')}
               className={`px-3 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${activeTab === 'ai' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-indigo-600'}`}
             >
               <i className="fa-solid fa-wand-magic-sparkles"></i> AI Prep
             </button>
           </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30">
          
          {activeTab === 'details' && (
            <div className="space-y-8">
              
              {/* Toggles */}
              <div className="flex flex-wrap gap-4">
                 <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${editedJob.responseNeeded ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                    <input 
                      type="checkbox" 
                      checked={editedJob.responseNeeded || false}
                      onChange={(e) => setEditedJob({...editedJob, responseNeeded: e.target.checked})}
                      className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                    />
                    <div className="flex flex-col">
                      <span className={`text-sm font-bold ${editedJob.responseNeeded ? 'text-red-700' : 'text-slate-700'}`}>Response Needed</span>
                      <span className="text-[10px] text-slate-500">Flag this as urgent</span>
                    </div>
                 </label>

                 <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${editedJob.isScheduling ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                    <input 
                      type="checkbox" 
                      checked={editedJob.isScheduling || false}
                      onChange={(e) => setEditedJob({...editedJob, isScheduling: e.target.checked})}
                      className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                    />
                    <div className="flex flex-col">
                      <span className={`text-sm font-bold ${editedJob.isScheduling ? 'text-amber-700' : 'text-slate-700'}`}>Scheduling</span>
                      <span className="text-[10px] text-slate-500">Active coordination</span>
                    </div>
                 </label>
              </div>

              {/* Interest Level */}
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Interest Level</label>
                {renderInterestSelector()}
              </div>

              {/* Basic Fields */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Location</label>
                  <input 
                    type="text" 
                    value={editedJob.location || ''}
                    onChange={(e) => setEditedJob({...editedJob, location: e.target.value})}
                    placeholder="e.g. Remote, NYC"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Salary Range</label>
                  <input 
                    type="text" 
                    value={editedJob.salaryRange || ''}
                    onChange={(e) => setEditedJob({...editedJob, salaryRange: e.target.value})}
                    placeholder="e.g. $140k - $180k"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Source & Referral */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Application Source</label>
                   <select 
                      value={editedJob.source || ''} 
                      onChange={(e) => setEditedJob({...editedJob, source: e.target.value})}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all"
                   >
                      <option value="">Select Source</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Company Site">Company Site</option>
                      <option value="Referral">Referral</option>
                      <option value="Recruiter">Recruiter Outreach</option>
                      <option value="Agency">Agency</option>
                      <option value="Other">Other</option>
                   </select>
                </div>
                <div className="space-y-1">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Referral Contact / Notes</label>
                   <input 
                      type="text" 
                      value={editedJob.referralContact || ''}
                      onChange={(e) => setEditedJob({...editedJob, referralContact: e.target.value})}
                      placeholder="e.g. Jane Doe (Engineering Mgr)"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all"
                   />
                </div>
              </div>

              {/* Next Action */}
              <div className="space-y-1">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Next Action</label>
                 <div className="flex gap-3">
                   <input 
                      type="text" 
                      value={editedJob.nextAction || ''}
                      onChange={(e) => setEditedJob({...editedJob, nextAction: e.target.value})}
                      placeholder="e.g. Follow up with recruiter"
                      className="flex-1 p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all"
                    />
                    <input 
                      type="date"
                      value={editedJob.nextActionDate || ''}
                      onChange={(e) => setEditedJob({...editedJob, nextActionDate: e.target.value})} 
                      className="w-40 p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 outline-none"
                    />
                 </div>
              </div>

              {/* URL */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Job Link</label>
                <div className="flex gap-2">
                  <input 
                    type="url" 
                    value={editedJob.url || ''}
                    onChange={(e) => setEditedJob({...editedJob, url: e.target.value})}
                    placeholder="https://..."
                    className="flex-1 p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all"
                  />
                  {editedJob.url && (
                    <a href={editedJob.url} target="_blank" rel="noreferrer" className="p-2.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">
                      <i className="fa-solid fa-external-link-alt"></i>
                    </a>
                  )}
                </div>
              </div>

              {/* History Visualization in Edit Mode */}
              <div className="pt-4 border-t border-slate-200">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4 block">Process Timeline</label>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  {(editedJob.history || []).length === 0 ? (
                    <p className="text-slate-400 text-sm italic text-center py-2">No history logged yet. Status changes will appear here.</p>
                  ) : (
                    <div className="space-y-4">
                       {[...(editedJob.history || [])].reverse().map((h, i) => (
                         <div key={i} className="flex gap-4">
                            <div className="w-24 text-right text-xs text-slate-400 pt-1">
                              {new Date(h.date).toLocaleDateString()}
                            </div>
                            <div className="relative flex-1 pb-4 border-l border-slate-200 pl-4 last:border-0 last:pb-0">
                               <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white"></div>
                               <div className="bg-slate-50 p-2 rounded text-sm font-medium text-slate-700 inline-block">
                                 {STATUS_CONFIG[h.status]?.label || h.status}
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="flex flex-col h-full">
               <div className="mb-4 flex gap-2">
                 <textarea 
                   value={newNote}
                   onChange={(e) => setNewNote(e.target.value)}
                   placeholder="Add a note about this job..."
                   className="flex-1 p-3 border border-slate-200 rounded-lg text-sm resize-none h-20 focus:border-slate-400 outline-none transition-all"
                   onKeyDown={(e) => { if(e.key === 'Enter' && e.metaKey) handleAddNote() }}
                 />
                 <button 
                   onClick={handleAddNote}
                   className="px-4 bg-slate-800 text-white rounded-lg hover:bg-slate-900 font-medium transition-colors"
                 >
                   Add
                 </button>
               </div>
               
               <div className="space-y-3 pb-4">
                 {editedJob.notes.map((note) => (
                   <div key={note.id} className={`p-4 rounded-lg border text-sm shadow-sm ${note.type === 'ai-insight' ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-slate-200'}`}>
                     <div className="flex justify-between items-center mb-2">
                       <span className={`text-xs font-bold uppercase ${note.type === 'ai-insight' ? 'text-indigo-600' : 'text-slate-500'}`}>
                         {note.type === 'ai-insight' ? <><i className="fa-solid fa-robot mr-1"></i> AI Insight</> : 'Note'}
                       </span>
                       <span className="text-[10px] text-slate-400">{new Date(note.createdAt).toLocaleString()}</span>
                     </div>
                     <div className="prose prose-sm prose-slate max-w-none">
                        <ReactMarkdown>{note.content}</ReactMarkdown>
                     </div>
                   </div>
                 ))}
                 {editedJob.notes.length === 0 && (
                   <div className="text-center text-slate-400 py-10">No notes yet.</div>
                 )}
               </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="flex flex-col h-full items-center">
              {!aiResponse && !aiLoading && (
                <div className="text-center mt-10 max-w-md">
                  <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4 shadow-lg shadow-indigo-100">
                    <i className="fa-solid fa-wand-magic-sparkles"></i>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Generate Interview Prep</h3>
                  <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                    Use Gemini to analyze the <strong>{editedJob.role}</strong> role at <strong>{editedJob.company}</strong>. 
                    Get technical questions, cultural insights, and tips for the <strong>{STATUS_CONFIG[editedJob.status].label}</strong> stage.
                  </p>
                  <button 
                    onClick={handleGenerateAi}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                  >
                    Generate Insights
                  </button>
                </div>
              )}

              {aiLoading && (
                <div className="flex flex-col items-center justify-center mt-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
                  <p className="text-indigo-600 font-medium animate-pulse">Consulting Gemini...</p>
                </div>
              )}

              {aiResponse && (
                <div className="w-full h-full bg-white rounded-lg border border-indigo-100 p-6 overflow-y-auto shadow-sm">
                   <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-indigo-900">AI Analysis</h3>
                     <button onClick={() => setAiResponse('')} className="text-xs text-slate-400 hover:text-slate-600">Clear</button>
                   </div>
                   <div className="prose prose-sm prose-indigo max-w-none">
                     <ReactMarkdown>{aiResponse}</ReactMarkdown>
                   </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-white flex justify-between items-center gap-3">
          <button 
             onClick={() => onDelete(editedJob.id)}
             className="text-xs text-red-500 hover:text-red-700 px-2 py-1"
           >
             Delete Job
           </button>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-lg transition-colors">Cancel</button>
            <button onClick={handleSave} className="px-6 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 shadow-lg shadow-slate-200 transition-transform active:scale-95">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailModal;
