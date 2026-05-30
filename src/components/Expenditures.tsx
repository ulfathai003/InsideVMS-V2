import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Expenditure } from '../types';
import { Trash2, Link as LinkIcon, Download, Filter, IndianRupee, LayoutGrid, List, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { resizeImage } from '../utils/imageResizer';

export default function Expenditures() {
  const { expenditures, projects, addExpenditure, deleteExpenditure, updateExpenditure, currentUser } = useAppContext();
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterProject, setFilterProject] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [submitting, setSubmitting] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    amount: '', purpose: '', paidTo: '', projectId: '', personName: '', attachmentData: '', category: 'Material' as 'Material' | 'Labour' | 'Others', taxFiled: false
  });

  useEffect(() => {
    const hashData = window.location.hash;
    const match = hashData.match(/[?&]id=([^&]+)/) || hashData.match(/[?&]projectId=([^&]+)/);
    if (match && match[1]) {
      const pId = match[1];
      const foundProj = projects.find(p => p.id === pId);
      if (foundProj) {
        setFormData(prev => ({
          ...prev,
          projectId: foundProj.id,
          personName: currentUser?.name || ''
        }));
        setFilterProject(foundProj.id);
        setShowAddForm(true);
      }
    }
  }, [projects, currentUser]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        try {
          const compressedBase64 = await resizeImage(file, 800, 800, 0.6);
          setFormData({ ...formData, attachmentData: compressedBase64 });
        } catch (err) {
          console.error("Image resize failed", err);
        }
      } else {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData({ ...formData, attachmentData: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpenditure({
      id: 'exp_' + Date.now(),
      amount: Number(formData.amount),
      purpose: formData.purpose,
      paidTo: formData.paidTo,
      projectId: formData.projectId,
      personName: formData.personName,
      attachmentData: formData.attachmentData,
      category: formData.category,
      taxFiled: formData.taxFiled,
      date: new Date().toISOString()
    });
    setFormData({ amount: '', purpose: '', paidTo: '', projectId: '', personName: '', attachmentData: '', category: 'Material', taxFiled: false });
    setShowAddForm(false);
  };

  const handleInlineUpdate = async (id: string, updates: Partial<Expenditure>) => {
    setSubmitting(id);
    await updateExpenditure(id, updates);
    setSubmitting(null);
  };

  const filteredExpenditures = expenditures.filter(exp => {
    if (filterProject !== 'all' && exp.projectId !== filterProject) return false;
    if (filterCategory !== 'all' && exp.category !== filterCategory) return false;
    if (filterMonth !== 'all') {
      const expDate = new Date(exp.date);
      const m = (expDate.getMonth() + 1).toString().padStart(2, '0');
      if (m !== filterMonth) return false;
    }
    return true;
  });

  const totalCalculated = filteredExpenditures.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="space-y-10 animate-fade-in py-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-5xl heavy-text uppercase tracking-tighter text-gray-800">Ledger</h1>
          <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">Financial Operations • Institutional Control</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto overflow-x-auto">
          <div className="neu-flat px-8 py-4 rounded-[24px] flex flex-col min-w-[160px]">
             <span className="heavy-text text-[9px] uppercase opacity-50 tracking-[0.3em] mb-1">Balance Period</span>
             <span className="font-mono text-2xl font-black text-accent-blue flex items-center">
               <IndianRupee size={20} className="mr-1" />
               {totalCalculated.toLocaleString()}
             </span>
          </div>
          
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="neu-button px-10 py-5 flex items-center gap-2 font-black tracking-widest bg-accent-blue text-white"
          >
            {showAddForm ? 'CANCEL' : '+ NEW ENTRY'}
          </button>
        </div>
      </header>

      {/* SOFT FILTERS */}
      <section className="neu-flat p-8 rounded-[32px] grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="space-y-3">
           <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 flex items-center gap-2 pl-4">
             <Filter size={12}/> Project Scope
           </label>
           <select 
              value={filterProject} 
              onChange={e => setFilterProject(e.target.value)} 
              className="neu-input font-medium"
           >
              <option value="all">Global View</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
           </select>
         </div>
         <div className="space-y-3">
           <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 flex items-center gap-2 pl-4">
             <Filter size={12}/> Taxonomy
           </label>
           <select 
              value={filterCategory} 
              onChange={e => setFilterCategory(e.target.value)} 
              className="neu-input font-medium"
           >
              <option value="all">All Sectors</option>
              <option value="Material">Material Supplies</option>
              <option value="Labour">Workforce / Labour</option>
              <option value="Others">General Overheads</option>
           </select>
         </div>
         <div className="space-y-3">
           <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 flex items-center gap-2 pl-4">
             <Filter size={12}/> Timeline
           </label>
           <select 
              value={filterMonth} 
              onChange={e => setFilterMonth(e.target.value)} 
              className="neu-input font-medium"
           >
              <option value="all">Full History</option>
              {['01','02','03','04','05','06','07','08','09','10','11','12'].map(m => (
                <option key={m} value={m}>{new Date(2026, parseInt(m)-1).toLocaleString('default', { month: 'long' }).toUpperCase()}</option>
              ))}
           </select>
         </div>
      </section>

      {showAddForm && (
        <div className="neu-card animate-slide-up bg-white/40">
           <h2 className="text-3xl heavy-text uppercase tracking-tighter mb-12 text-gray-800">Initiate Expenditure</h2>
           <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Allocation Mapping</label>
                <div className="grid grid-cols-2 gap-6">
                  <select required value={formData.category} onChange={e=>setFormData({...formData, category: e.target.value as any})} className="neu-input">
                     <option value="Material">Material</option>
                     <option value="Labour">Labour</option>
                     <option value="Others">Others</option>
                  </select>
                  <select required value={formData.projectId} onChange={e=>setFormData({...formData, projectId: e.target.value})} className="neu-input">
                     <option value="">Linked Project</option>
                     {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Fiscal Amount</label>
                <div className="relative">
                  <IndianRupee size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-accent-blue" />
                  <input type="number" step="0.01" required value={formData.amount} onChange={e=>setFormData({...formData, amount: e.target.value})} className="neu-input pl-14 font-mono text-xl font-bold" placeholder="0.00" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Payee Entity</label>
                <input required value={formData.paidTo} onChange={e=>setFormData({...formData, paidTo: e.target.value})} className="neu-input" placeholder="Vendor / Contractor / Entity" />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Operational Purpose</label>
                <input required value={formData.purpose} onChange={e=>setFormData({...formData, purpose: e.target.value})} className="neu-input" placeholder="Detailed logic for payment" />
              </div>

              <div className="md:col-span-2 space-y-6">
                <div className="neu-pressed p-6 rounded-[24px] flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-6">Document Evidence</label>
                  <input type="file" onChange={handleFileChange} className="text-xs font-mono text-gray-400 file:mr-6 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-accent-blue file:text-white" />
                </div>
                
                <div className="flex items-center gap-6 px-6 py-4">
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, taxFiled: !formData.taxFiled})}
                    className={`h-10 w-18 rounded-full p-1.5 transition-all duration-300 ${formData.taxFiled ? 'bg-accent-blue neu-pressed' : 'bg-gray-300'}`}
                  >
                    <div className={`h-7 w-7 rounded-full bg-white shadow-xl transform transition-transform ${formData.taxFiled ? 'translate-x-[2rem]' : 'translate-x-0'}`}></div>
                  </button>
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-gray-600">Tax Compliance Toggle</span>
                </div>
              </div>

              <button type="submit" className="md:col-span-2 neu-accent-button py-6 text-xl font-black tracking-[0.5em] hover:scale-[1.01] active:scale-[0.99]">
                COMMIT RECORD
              </button>
           </form>
        </div>
      )}

      {/* FEED VIEW (PURE NEUMORPHIC CARDS) */}
      <section className="space-y-8 pb-20">
        {filteredExpenditures.length === 0 ? (
          <div className="neu-flat p-32 rounded-[40px] text-center">
             <span className="text-xl font-black uppercase tracking-[0.4em] text-gray-400">Ledger Empty</span>
          </div>
        ) : (
          filteredExpenditures.map((exp) => (
            <div key={exp.id} className="neu-card group hover:bg-white/40 transition-all p-10 flex flex-col md:flex-row items-center gap-12">
               <div className="w-full md:w-32 flex flex-col items-center md:items-start">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-1">Entry Point</span>
                  <span className="font-mono text-lg font-black text-gray-800">{new Date(exp.date).toLocaleDateString()}</span>
                  <span className={`text-[9px] font-black uppercase tracking-widest mt-2 px-3 py-1 rounded-full neu-flat ${exp.category === 'Labour' ? 'text-accent-red' : 'text-accent-blue'}`}>
                    {exp.category}
                  </span>
               </div>

               <div className="flex-1 w-full space-y-2">
                  <div className="flex justify-between items-start">
                     <div>
                        <h3 className="text-2xl heavy-text uppercase tracking-tight text-gray-800 leading-none mb-2">{exp.paidTo}</h3>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">{exp.purpose}</p>
                     </div>
                     <span className="text-2xl font-mono font-black text-gray-900 bg-neu-bg px-6 py-3 rounded-2xl neu-pressed">
                       <IndianRupee size={18} className="inline mb-1 mr-1 text-accent-blue" />
                       {exp.amount.toLocaleString()}
                     </span>
                  </div>
                  <div className="pt-4 flex items-center gap-3">
                     <Briefcase size={12} className="text-accent-blue" />
                     <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                        {projects.find(p => p.id === exp.projectId)?.name || 'Standalone Asset'}
                     </span>
                  </div>
               </div>

               <div className="w-full md:w-auto flex items-center gap-6 justify-center md:justify-end border-t md:border-t-0 md:border-l border-transparent pt-6 md:pt-0 md:pl-10">
                  <div className="flex flex-col items-center gap-2">
                     <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Compliance</span>
                     <button 
                       onClick={() => handleInlineUpdate(exp.id, { taxFiled: !exp.taxFiled })}
                       className={`p-4 rounded-2xl transition-all ${exp.taxFiled ? 'text-accent-blue neu-pressed scale-95' : 'text-gray-300 neu-flat hover:text-gray-600'}`}
                     >
                       <CheckCircle size={28} />
                     </button>
                  </div>

                  <div className="h-12 w-[1px] bg-gray-200/20 hidden md:block"></div>

                  <div className="flex gap-4">
                     {exp.attachmentData && (
                       <a href={exp.attachmentData} download={`bill_${exp.id}`} className="neu-button p-4 text-accent-blue">
                          <Download size={20} />
                       </a>
                     )}
                     <button 
                       onClick={() => deleteExpenditure(exp.id)} 
                       className="neu-button p-4 text-accent-red opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                     >
                       <Trash2 size={20} />
                     </button>
                  </div>
               </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
