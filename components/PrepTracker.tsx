import React, { useState } from 'react';
import { DailyHabit, SystemDesignTopic } from '../types';

interface PrepTrackerProps {
  habit: DailyHabit;
  topics: SystemDesignTopic[];
  onUpdateHabit: (field: keyof DailyHabit, value: number) => void;
  onUpdateTopic: (id: string, status: SystemDesignTopic['status']) => void;
  onAddTopic: (title: string) => void;
}

const PrepTracker: React.FC<PrepTrackerProps> = ({ habit, topics, onUpdateHabit, onUpdateTopic, onAddTopic }) => {
  const [newTopic, setNewTopic] = useState('');

  const handleAdd = () => {
    if (newTopic.trim()) {
      onAddTopic(newTopic);
      setNewTopic('');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'mastered': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'in_progress': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'mastered': return 'fa-check-circle';
      case 'in_progress': return 'fa-spinner fa-spin-pulse';
      default: return 'fa-circle';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Daily Habits Column */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel rounded-2xl p-6 border border-white/60">
          <h2 className="text-xl font-bold text-slate-800 mb-1">Daily Pulse</h2>
          <p className="text-slate-500 text-sm mb-6">Build momentum, one day at a time.</p>

          <div className="space-y-4">
            {/* LeetCode */}
            <div className="bg-white/60 rounded-xl p-4 border border-white shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center">
                  <i className="fa-solid fa-code"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-700">LeetCode</div>
                  <div className="text-xs text-slate-400">Problems Solved</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => onUpdateHabit('leetcodeCount', Math.max(0, habit.leetcodeCount - 1))} className="text-slate-400 hover:text-slate-600">
                  <i className="fa-solid fa-minus"></i>
                </button>
                <span className="text-2xl font-black text-slate-800 w-8 text-center">{habit.leetcodeCount}</span>
                <button onClick={() => onUpdateHabit('leetcodeCount', habit.leetcodeCount + 1)} className="text-brand-600 hover:text-brand-700">
                  <i className="fa-solid fa-plus-circle text-xl"></i>
                </button>
              </div>
            </div>

            {/* Applications */}
            <div className="bg-white/60 rounded-xl p-4 border border-white shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center">
                  <i className="fa-solid fa-paper-plane"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-700">Applications</div>
                  <div className="text-xs text-slate-400">Sent Today</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => onUpdateHabit('applicationsSent', Math.max(0, habit.applicationsSent - 1))} className="text-slate-400 hover:text-slate-600">
                  <i className="fa-solid fa-minus"></i>
                </button>
                <span className="text-2xl font-black text-slate-800 w-8 text-center">{habit.applicationsSent}</span>
                <button onClick={() => onUpdateHabit('applicationsSent', habit.applicationsSent + 1)} className="text-brand-600 hover:text-brand-700">
                  <i className="fa-solid fa-plus-circle text-xl"></i>
                </button>
              </div>
            </div>

             {/* Networking */}
             <div className="bg-white/60 rounded-xl p-4 border border-white shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-500 flex items-center justify-center">
                  <i className="fa-solid fa-handshake"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-700">Networking</div>
                  <div className="text-xs text-slate-400">Outreach Msgs</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => onUpdateHabit('networkingOutreach', Math.max(0, habit.networkingOutreach - 1))} className="text-slate-400 hover:text-slate-600">
                  <i className="fa-solid fa-minus"></i>
                </button>
                <span className="text-2xl font-black text-slate-800 w-8 text-center">{habit.networkingOutreach}</span>
                <button onClick={() => onUpdateHabit('networkingOutreach', habit.networkingOutreach + 1)} className="text-brand-600 hover:text-brand-700">
                  <i className="fa-solid fa-plus-circle text-xl"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Design Topics Column */}
      <div className="lg:col-span-2 flex flex-col h-full overflow-hidden">
        <div className="glass-panel rounded-2xl p-6 border border-white/60 flex flex-col h-full">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800">System Design Mastery</h2>
              <p className="text-slate-500 text-sm">Track your knowledge of key distributed system concepts.</p>
            </div>
            <div className="flex items-center bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
               <input 
                 type="text" 
                 value={newTopic}
                 onChange={(e) => setNewTopic(e.target.value)}
                 placeholder="New Topic..."
                 className="bg-transparent border-none outline-none text-sm px-3 w-40"
                 onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
               />
               <button onClick={handleAdd} className="bg-slate-900 text-white w-8 h-8 rounded flex items-center justify-center hover:bg-slate-700">
                 <i className="fa-solid fa-plus"></i>
               </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scroll pr-2 space-y-3">
             {topics.map(topic => (
               <div key={topic.id} className="group bg-white/50 hover:bg-white p-4 rounded-xl border border-white/50 hover:shadow-md transition-all flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <button 
                      onClick={() => onUpdateTopic(topic.id, topic.status === 'mastered' ? 'todo' : topic.status === 'todo' ? 'in_progress' : 'mastered')}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${topic.status === 'mastered' ? 'bg-emerald-500 text-white shadow-emerald-200 shadow-lg' : 'bg-slate-100 text-slate-300 hover:text-slate-400'}`}
                    >
                      <i className={`fa-solid ${topic.status === 'mastered' ? 'fa-check' : 'fa-graduation-cap'}`}></i>
                    </button>
                    <div>
                      <h3 className={`font-semibold text-slate-800 ${topic.status === 'mastered' ? 'line-through opacity-50' : ''}`}>{topic.title}</h3>
                      <div className="flex gap-2 mt-1">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getStatusColor(topic.status)}`}>
                           {topic.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                 </div>

                 <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => onUpdateTopic(topic.id, 'todo')}
                      className={`px-3 py-1 rounded text-xs font-medium border ${topic.status === 'todo' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                      To Do
                    </button>
                    <button 
                      onClick={() => onUpdateTopic(topic.id, 'in_progress')}
                      className={`px-3 py-1 rounded text-xs font-medium border ${topic.status === 'in_progress' ? 'bg-amber-500 text-white' : 'bg-white text-slate-600 hover:bg-amber-50'}`}
                    >
                      Studying
                    </button>
                    <button 
                      onClick={() => onUpdateTopic(topic.id, 'mastered')}
                      className={`px-3 py-1 rounded text-xs font-medium border ${topic.status === 'mastered' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-emerald-50'}`}
                    >
                      Mastered
                    </button>
                 </div>
               </div>
             ))}

             {topics.length === 0 && (
               <div className="text-center py-20 text-slate-400">
                 <i className="fa-solid fa-book-open text-4xl mb-4 opacity-50"></i>
                 <p>Start adding topics to track your progress.</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrepTracker;