
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { JobApplication, JobStatus, DailyHabit, STATUS_CONFIG, SystemDesignTopic } from './types';
import JobCard from './components/JobCard';
import JobDetailModal from './components/JobDetailModal';
import FlowVisualizer from './components/FlowVisualizer';
import PrepTracker from './components/PrepTracker';

const App: React.FC = () => {
  // --- State ---
  const [currentView, setCurrentView] = useState<'overview' | 'applications'>('overview');
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [habits, setHabits] = useState<DailyHabit[]>([]);
  const [topics, setTopics] = useState<SystemDesignTopic[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Job State
  const [newJobData, setNewJobData] = useState({ company: '', role: '' });

  // --- Persistence ---
  useEffect(() => {
    const savedJobs = localStorage.getItem('careerflow_jobs');
    const savedHabits = localStorage.getItem('careerflow_habits');
    const savedTopics = localStorage.getItem('careerflow_topics');
    
    if (savedJobs) {
      // Parse and ensure new fields exist for backward compatibility
      const parsed = JSON.parse(savedJobs);
      setJobs(parsed.map((j: any) => ({
        ...j,
        history: j.history || [], 
        responseNeeded: j.responseNeeded || false,
        isScheduling: j.isScheduling || false,
        interestLevel: j.interestLevel || 0,
        source: j.source || '',
        referralContact: j.referralContact || ''
      })));
    }
    
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    else {
      const today = new Date().toISOString().split('T')[0];
      setHabits([{
        date: today,
        leetcodeCount: 0,
        systemDesignMinutes: 0,
        applicationsSent: 0,
        networkingOutreach: 0
      }]);
    }

    if (savedTopics) {
      setTopics(JSON.parse(savedTopics));
    } else {
      // Seed default topics
      const defaults = [
        'Load Balancers', 'Consistent Hashing', 'CAP Theorem', 'Database Sharding', 
        'Message Queues', 'Caching Strategies', 'Rate Limiting', 'Leader Election'
      ];
      setTopics(defaults.map(t => ({
        id: t.toLowerCase().replace(' ', '-'),
        title: t,
        status: 'todo'
      })));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('careerflow_jobs', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('careerflow_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('careerflow_topics', JSON.stringify(topics));
  }, [topics]);

  // --- Handlers ---
  const handleAddJob = () => {
    if (!newJobData.company || !newJobData.role) return;
    
    const now = new Date().toISOString();
    const newJob: JobApplication = {
      id: Date.now().toString(),
      company: newJobData.company,
      role: newJobData.role,
      status: JobStatus.TO_APPLY,
      dateAdded: now,
      lastUpdated: now,
      notes: [],
      history: [{ status: JobStatus.TO_APPLY, date: now }],
      interestLevel: 3 // default middle interest
    };
    
    setJobs(prev => [newJob, ...prev]);
    setNewJobData({ company: '', role: '' });
    setIsNewJobModalOpen(false);
  };

  const handleUpdateJob = (updated: JobApplication) => {
    setJobs(prev => prev.map(j => {
      if (j.id !== updated.id) return j;
      
      // Check if status changed to record history
      const statusChanged = j.status !== updated.status;
      let newHistory = j.history || [];
      
      if (statusChanged) {
        newHistory = [...newHistory, { status: updated.status, date: new Date().toISOString() }];
      }
      
      return {
        ...updated,
        history: newHistory
      };
    }));
  };

  const handleDeleteJob = (id: string) => {
    if(confirm('Are you sure you want to delete this job application?')) {
        setJobs(prev => prev.filter(j => j.id !== id));
        setIsModalOpen(false);
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: JobStatus) => {
    e.preventDefault();
    const jobId = e.dataTransfer.getData('applicationId');
    const job = jobs.find(j => j.id === jobId);
    
    if (job && job.status !== status) {
      handleUpdateJob({ 
        ...job, 
        status: status, 
        lastUpdated: new Date().toISOString() 
      });
    }
  };

  const updateHabit = (field: keyof DailyHabit, value: number) => {
    const today = new Date().toISOString().split('T')[0];
    setHabits(prev => {
      const existingIndex = prev.findIndex(h => h.date === today);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], [field]: value };
        return updated;
      } else {
        return [...prev, {
          date: today,
          leetcodeCount: 0,
          systemDesignMinutes: 0,
          applicationsSent: 0,
          networkingOutreach: 0,
          [field]: value
        }];
      }
    });
  };

  const updateTopic = (id: string, status: SystemDesignTopic['status']) => {
    setTopics(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const addTopic = (title: string) => {
    const newTopic: SystemDesignTopic = {
      id: Date.now().toString(),
      title,
      status: 'todo'
    };
    setTopics(prev => [newTopic, ...prev]);
  };

  const openEditModal = (e: React.MouseEvent, job: JobApplication) => {
    e.stopPropagation();
    setSelectedJob(job);
    setIsModalOpen(true);
  }

  // --- Export / Import ---

  const handleExportJSON = () => {
    const backup = {
      version: 1,
      date: new Date().toISOString(),
      jobs,
      habits,
      topics
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `careerflow_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.jobs && Array.isArray(json.jobs)) {
          if (confirm(`Found ${json.jobs.length} jobs in backup. Overwrite current data?`)) {
            setJobs(json.jobs);
            if (json.habits) setHabits(json.habits);
            if (json.topics) setTopics(json.topics);
            alert('Data imported successfully!');
          }
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Error parsing JSON file.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = ''; 
  };

  const exportToCSV = () => {
    const headers = [
      'ID', 'Company', 'Role', 'Status', 'Date Added', 'Last Updated', 
      'Location', 'Salary', 'Interest Level', 'Source', 'Referral Contact', 
      'Response Needed', 'Scheduling', 'Next Action'
    ];

    const rows = jobs.map(job => [
      job.id,
      `"${job.company}"`,
      `"${job.role}"`,
      job.status,
      job.dateAdded,
      job.lastUpdated,
      `"${job.location || ''}"`,
      `"${job.salaryRange || ''}"`,
      job.interestLevel || 0,
      `"${job.source || ''}"`,
      `"${job.referralContact || ''}"`,
      job.responseNeeded ? 'Yes' : 'No',
      job.isScheduling ? 'Yes' : 'No',
      `"${job.nextAction || ''}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `career_flow_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Derived Data ---
  const todaysHabit = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return habits.find(h => h.date === today) || {
      date: today, leetcodeCount: 0, systemDesignMinutes: 0, applicationsSent: 0, networkingOutreach: 0
    };
  }, [habits]);

  return (
    <div className="flex h-screen w-full relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float"></div>
         <div className="absolute top-[20%] right-[-5%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" style={{animationDelay: '2s'}}></div>
         <div className="absolute bottom-[-10%] left-[20%] w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Slim Navigation Rail */}
      <nav className="w-20 bg-white/80 backdrop-blur-xl border-r border-white/50 flex flex-col items-center py-8 z-20 shadow-sm">
        <div className="w-10 h-10 bg-gradient-to-tr from-brand-600 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-200 mb-12">
          <i className="fa-solid fa-wind"></i>
        </div>
        
        <div className="flex flex-col gap-6 w-full">
          <button 
            onClick={() => setCurrentView('overview')}
            className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center transition-all duration-300 relative group ${currentView === 'overview' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400 hover:bg-white hover:text-slate-600'}`}
          >
            <i className="fa-solid fa-house text-lg"></i>
            <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">Overview & Prep</span>
          </button>
          
          <button 
            onClick={() => setCurrentView('applications')}
            className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center transition-all duration-300 relative group ${currentView === 'applications' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400 hover:bg-white hover:text-slate-600'}`}
          >
            <i className="fa-solid fa-layer-group text-lg"></i>
             <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">Applications</span>
          </button>

          <div className="w-8 h-[1px] bg-slate-200 mx-auto my-2"></div>

          {/* Data Tools */}
          <button 
            onClick={handleExportJSON}
            className="w-10 h-10 mx-auto rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all relative group"
            title="Backup Data"
          >
            <i className="fa-solid fa-file-export"></i>
            <span className="absolute left-14 bg-slate-700 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">Backup JSON</span>
          </button>
          <button 
            onClick={handleImportClick}
            className="w-10 h-10 mx-auto rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all relative group"
            title="Import Data"
          >
            <i className="fa-solid fa-file-import"></i>
            <span className="absolute left-14 bg-slate-700 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">Restore JSON</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".json"
          />
        </div>

        <div className="mt-auto">
          <button 
             onClick={() => setIsNewJobModalOpen(true)}
             className="w-12 h-12 mx-auto rounded-full bg-brand-50 text-brand-600 flex items-center justify-center hover:bg-brand-100 hover:scale-110 transition-all border border-brand-100 shadow-sm"
          >
            <i className="fa-solid fa-plus"></i>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden z-10 relative">
        
        {/* View: Overview & Prep */}
        {currentView === 'overview' && (
          <div className="flex-1 overflow-y-auto custom-scroll p-8">
            <div className="max-w-7xl mx-auto space-y-8">
               <header className="flex justify-between items-center mb-4">
                 <div>
                   <h1 className="text-3xl font-bold text-slate-800">Career Flow</h1>
                   <p className="text-slate-500">Your professional journey, visualized.</p>
                 </div>
                 <div className="text-right">
                   <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Today</div>
                   <div className="text-xl font-bold text-slate-700">{new Date().toLocaleDateString(undefined, {weekday: 'long', month: 'long', day: 'numeric'})}</div>
                 </div>
               </header>

               {/* Top Section: Flow Visualization (Sankey-ish) */}
               <section className="animate-fade-in-up">
                 <FlowVisualizer jobs={jobs} />
               </section>

               {/* Bottom Section: Combined Prep Dashboard */}
               <section className="h-[600px]">
                 <PrepTracker 
                   habit={todaysHabit}
                   topics={topics}
                   onUpdateHabit={updateHabit}
                   onUpdateTopic={updateTopic}
                   onAddTopic={addTopic}
                 />
               </section>
            </div>
          </div>
        )}

        {/* View: Applications Kanban */}
        {currentView === 'applications' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <header className="px-8 py-6 flex items-center justify-between bg-white/30 backdrop-blur-sm border-b border-white/50">
               <div>
                  <h1 className="text-2xl font-bold text-slate-800">Application Board</h1>
                  <p className="text-slate-500 text-sm">{jobs.length} active applications</p>
               </div>
               <div className="flex gap-2">
                 <button onClick={exportToCSV} className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-600 text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
                   <i className="fa-solid fa-file-csv"></i> Export CSV
                 </button>
                 <button onClick={() => setIsNewJobModalOpen(true)} className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 shadow-lg shadow-slate-200 transition-transform active:scale-95">
                   <i className="fa-solid fa-plus mr-2"></i>New Application
                 </button>
               </div>
            </header>

            <div className="flex-1 overflow-x-auto overflow-y-hidden p-6 custom-scroll">
              <div className="flex h-full gap-5 w-max">
                {Object.values(JobStatus).map((status) => {
                  const statusJobs = jobs.filter(j => j.status === status);
                  const config = STATUS_CONFIG[status];
                  return (
                    <div 
                      key={status} 
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, status)}
                      className="w-80 flex flex-col h-full glass-panel rounded-2xl border-white/60 transition-colors hover:bg-white/40"
                    >
                      <div className="p-4 flex items-center gap-3 border-b border-white/30 sticky top-0 bg-inherit rounded-t-2xl z-20">
                        <div className={`w-3 h-3 rounded-full ${config.color.replace('text-', 'bg-')}`}></div>
                        <h3 className="font-bold text-slate-700">{config.label}</h3>
                        <span className="ml-auto bg-white/50 px-2 py-0.5 rounded-full text-xs text-slate-500 font-bold">{statusJobs.length}</span>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto p-3 custom-scroll">
                        {statusJobs.map(job => (
                          <JobCard 
                            key={job.id} 
                            job={job} 
                            onClick={(j) => { setSelectedJob(j); setIsModalOpen(true); }} 
                            onEdit={openEditModal}
                          />
                        ))}
                        {statusJobs.length === 0 && (
                           <div className="h-full flex flex-col items-center justify-center text-slate-400/50 pb-20">
                             <i className={`${config.icon} text-3xl mb-2`}></i>
                             <span className="text-xs font-medium">No Jobs</span>
                           </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Detail Modal */}
      <JobDetailModal 
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedJob(null); }}
        onUpdate={handleUpdateJob}
        onDelete={handleDeleteJob}
      />

      {/* New Job Modal */}
      {isNewJobModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 border border-white/50 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 to-blue-500"></div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Track New Opportunity</h2>
            <p className="text-slate-500 text-sm mb-6">Where are you applying today?</p>
            
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newJobData.company}
                  onChange={(e) => setNewJobData({...newJobData, company: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                  placeholder="e.g. Google"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role Title</label>
                <input 
                  type="text" 
                  value={newJobData.role}
                  onChange={(e) => setNewJobData({...newJobData, role: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                  placeholder="e.g. Senior Frontend Engineer"
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button 
                onClick={() => setIsNewJobModalOpen(false)}
                className="px-5 py-2.5 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddJob}
                disabled={!newJobData.role || !newJobData.company}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-200 transition-all hover:-translate-y-0.5"
              >
                Start Tracking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
