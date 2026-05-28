import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Project, ProjectDocument } from '../types';
import { 
  Plus, Search, MapPin, Briefcase, Activity, 
  ChevronRight, ArrowRight, DollarSign, Calendar,
  MoreVertical, Edit3, Trash2, LayoutGrid, List,
  Layers, Package, Building, Receipt
} from 'lucide-react';

export default function Projects() {
  const { projects = [], currentUser, users = [], addProject, assignProject, updateProject } = useAppContext();
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name: '', type: 'Interior' as any, budget: 0, location: '', assignedUserId: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    
    await addProject({
      id: 'prj_' + Date.now(),
      name: formData.name,
      type: formData.type,
      status: 'Planning',
      progress: 0,
      budget: Number(formData.budget),
      spent: 0,
      location: formData.location,
      assignedUserId: formData.assignedUserId || undefined
    });
    
    setShowAddForm(false);
    setFormData({ name: '', type: 'Interior', budget: 0, location: '', assignedUserId: '' });
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-fade-in py-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-5xl heavy-text uppercase tracking-tighter text-gray-800">Projects</h1>
          <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">Strategic Asset Management • Live Feed</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="neu-button bg-accent-blue text-white px-8 py-4 flex items-center gap-2 font-black tracking-widest"
          >
            {showAddForm ? 'CANCEL' : '+ NEW PROJECT'}
          </button>
        </div>
      </header>

      {/* SEARCH HUB */}
      <section className="neu-card bg-neu-bg/50 flex gap-6 items-center">
         <div className="relative flex-1">
           <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
           <input 
             value={searchQuery}
             onChange={e => setSearchQuery(e.target.value)}
             className="neu-input pl-14" 
             placeholder="Query Project ID, Location or Client Name..." 
           />
         </div>
         <div className="flex gap-2">
            <button onClick={() => setViewMode('grid')} className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'neu-pressed bg-white text-accent-blue' : 'neu-flat text-gray-400 hover:text-gray-600'}`}>
               <LayoutGrid size={20}/>
            </button>
            <button onClick={() => setViewMode('list')} className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'neu-pressed bg-white text-accent-blue' : 'neu-flat text-gray-400 hover:text-gray-600'}`}>
               <List size={20}/>
            </button>
         </div>
      </section>

      {showAddForm && (
        <div className="neu-card animate-slide-up bg-white/40 backdrop-blur-sm">
           <h2 className="text-2xl heavy-text uppercase tracking-widest mb-10 text-gray-800">Initiate Project</h2>
           <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Project Designation</label>
                 <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="neu-input" placeholder="e.g. Skyline Residence" />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Categorization</label>
                 <select value={formData.type} onChange={e=>setFormData({...formData, type: e.target.value as any})} className="neu-input">
                    <option>Interior</option>
                    <option>Construction</option>
                    <option>Real Estate</option>
                 </select>
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Fiscal Budget ()</label>
                 <div className="relative">
                   <IndianRupee size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-accent-blue" />
                   <input required type="number" value={formData.budget || ''} onChange={e=>setFormData({...formData, budget: Number(e.target.value)})} className="neu-input pl-12 font-mono text-xl font-bold" placeholder="0" />
                 </div>
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Geographical Point</label>
                 <input required value={formData.location} onChange={e=>setFormData({...formData, location: e.target.value})} className="neu-input" placeholder="e.g. Indiranagar, Bangalore" />
              </div>
              <div className="md:col-span-2 space-y-1">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Lead Assignment</label>
                 <select value={formData.assignedUserId} onChange={e=>setFormData({...formData, assignedUserId: e.target.value})} className="neu-input">
                    <option value="">Unassigned Hub</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                 </select>
              </div>
              <button type="submit" className="md:col-span-2 neu-accent-button py-5 text-lg font-black tracking-[0.3em]">
                VERIFY & COMMIT PROJECT
              </button>
           </form>
        </div>
      )}

      {/* PROJECT GRID */}
      <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10' : 'space-y-6'} animate-fade-in`}>
         {filteredProjects.map(p => {
           const progressColor = p.progress > 80 ? 'text-green-500' : p.progress > 30 ? 'text-accent-blue' : 'text-accent-red';
           const spentRatio = (p.spent / p.budget) * 100;

           return (
             <div 
               key={p.id} 
               onClick={() => window.location.hash = `#projects?id=${p.id}`}
               className={`neu-card group cursor-pointer transition-all hover:bg-white/40 ${viewMode === 'list' ? 'flex flex-row items-center gap-10 p-6' : 'p-8 flex flex-col'}`}
             >
                <div className={`${viewMode === 'list' ? 'w-1/4' : 'mb-8'}`}>
                   <div className="flex justify-between items-start mb-4">
                      <div className={`p-3 rounded-2xl neu-pressed ${p.type === 'Interior' ? 'text-accent-blue' : 'text-accent-red'}`}>
                         {p.type === 'Interior' ? <Layers size={22}/> : <Building size={22}/>}
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] bg-white px-3 py-1 rounded-full neu-flat text-gray-400">
                        {p.status}
                      </span>
                   </div>
                   <h3 className="text-2xl heavy-text uppercase tracking-tight text-gray-800 leading-none group-hover:text-accent-blue transition-colors">{p.name}</h3>
                   <div className="flex items-center gap-2 mt-2 text-gray-400">
                      <MapPin size={12}/>
                      <span className="text-[10px] font-bold uppercase tracking-wider">{p.location}</span>
                   </div>
                </div>

                <div className={`flex-1 space-y-8 ${viewMode === 'list' ? 'border-l border-gray-100 pl-10' : ''}`}>
                   {/* Progress Logic */}
                   <div className="space-y-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Operational Phase</span>
                         <span className={`text-sm font-mono font-black ${progressColor}`}>{p.progress}%</span>
                      </div>
                      <div className="h-3 w-full bg-neu-bg rounded-full neu-pressed overflow-hidden p-1">
                         <div className={`h-full rounded-full transition-all duration-1000 ${p.progress > 80 ? 'bg-green-500' : 'bg-accent-blue'}`} style={{ width: `${p.progress}%` }}></div>
                      </div>
                   </div>

                   {/* Budget Hub */}
                   <div className="flex justify-between items-center gap-6">
                      <div className="space-y-1">
                         <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Allocation</span>
                         <div className="font-mono text-sm font-bold text-gray-900 leading-none">{p.budget.toLocaleString()}</div>
                      </div>
                      <div className="flex-1 h-3 bg-neu-bg rounded-full neu-pressed overflow-hidden p-1">
                         <div className={`h-full rounded-full transition-all duration-700 ${spentRatio > 100 ? 'bg-accent-red' : 'bg-green-500'}`} style={{ width: `${Math.min(spentRatio, 100)}%` }}></div>
                      </div>
                      <div className="space-y-1 text-right">
                         <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Burn</span>
                         <div className={`font-mono text-sm font-bold leading-none ${spentRatio > 100 ? 'text-accent-red' : 'text-gray-900'}`}>{p.spent.toLocaleString()}</div>
                      </div>
                   </div>

                   {/* Quick Actions */}
                   <div className="flex gap-4 pt-4">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.hash = `#expenditures?projectId=${p.id}`;
                        }}
                        className="flex-1 neu-button py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:text-accent-red"
                      >
                         <Receipt size={14}/> + EXPENSE
                      </button>
                      <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           // Deep assigned agent info view logic would go here
                         }}
                         className="neu-button p-3 text-gray-400 hover:text-accent-blue"
                      >
                         <MoreVertical size={18}/>
                      </button>
                   </div>
                </div>
             </div>
           );
         })}
      </div>
    </div>
  );
}
