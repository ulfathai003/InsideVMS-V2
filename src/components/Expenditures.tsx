import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Expenditure } from '../types';
import { Trash2, Link as LinkIcon, Download, Filter, IndianRupee, LayoutGrid, List, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { resizeImage } from '../utils/imageResizer';

export default function Expenditures() {
  const { expenditures, projects, addExpenditure, deleteExpenditure, updateExpenditure, currentUser } = useAppContext();
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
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
    <div className="space-y-10 animate-fade-in py-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-5xl heavy-text uppercase tracking-tighter text-gray-800">Ledger</h1>
          <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">Financial Operations • Inside VMS</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <div className="neu-flat px-6 py-3 rounded-[20px] flex flex-col min-w-[140px]">
             <span className="heavy-text text-[10px] uppercase opacity-50 tracking-widest mb-1">Total Period</span>
             <span className="font-mono text-xl font-black text-accent-blue flex items-center">
               <IndianRupee size={16} className="mr-0.5" />
               {totalCalculated.toLocaleString()}
             </span>
          </div>
          
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className={`neu-button px-6 py-4 flex items-center gap-2 font-black ${showAddForm ? 'text-accent-red neu-pressed' : 'text-accent-blue'}`}
          >
            {showAddForm ? 'CANCEL' : '+ NEW ENTRY'}
          </button>
        </div>
      </header>

      {/* NEU FILTERS */}
      <section className="neu-card grid grid-cols-1 md:grid-cols-3 gap-6 bg-neu-bg/50">
         <div className="space-y-2">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2 pl-2">
             <Filter size={12}/> Project Scope
           </label>
           <select 
              value={filterProject} 
              onChange={e => setFilterProject(e.target.value)} 
              className="neu-input bg-transparent font-medium"
           >
              <option value="all">Global View</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
           </select>
         </div>
         <div className="space-y-2">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2 pl-2">
             <Filter size={12}/> Taxonomy
           </label>
           <select 
              value={filterCategory} 
              onChange={e => setFilterCategory(e.target.value)} 
              className="neu-input bg-transparent font-medium"
           >
              <option value="all">All Sectors</option>
              <option value="Material">Material Supplies</option>
              <option value="Labour">Workforce / Labour</option>
              <option value="Others">General Overheads</option>
           </select>
         </div>
         <div className="space-y-2">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2 pl-2">
             <Filter size={12}/> Timeline
           </label>
           <select 
              value={filterMonth} 
              onChange={e => setFilterMonth(e.target.value)} 
              className="neu-input bg-transparent font-medium"
           >
              <option value="all">Full History</option>
              {['01','02','03','04','05','06','07','08','09','10','11','12'].map(m => (
                <option key={m} value={m}>{new Date(2026, parseInt(m)-1).toLocaleString('default', { month: 'long' }).toUpperCase()}</option>
              ))}
           </select>
         </div>
      </section>

      {showAddForm && (
        <div className="neu-card animate-slide-up border-t-4 border-accent-blue">
           <h2 className="text-2xl heavy-text uppercase tracking-widest mb-8 text-gray-800">Capture Expenditure</h2>
           <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Allocation Details</label>
                <div className="grid grid-cols-2 gap-4">
                  <select required value={formData.category} onChange={e=>setFormData({...formData, category: e.target.value as any})} className="neu-input">
                     <option value="Material">Material</option>
                     <option value="Labour">Labour</option>
                     <option value="Others">Others</option>
                  </select>
                  <select required value={formData.projectId} onChange={e=>setFormData({...formData, projectId: e.target.value})} className="neu-input">
                     <option value="">Choose Project</option>
                     {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Transaction Hub</label>
                <div className="relative">
                  <IndianRupee size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-accent-blue" />
                  <input type="number" step="0.01" required value={formData.amount} onChange={e=>setFormData({...formData, amount: e.target.value})} className="neu-input pl-12 font-mono text-lg font-bold" placeholder="0.00" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Payee & Purpose</label>
                <div className="flex flex-col gap-4">
                  <input required value={formData.paidTo} onChange={e=>setFormData({...formData, paidTo: e.target.value})} className="neu-input" placeholder="Vendor / Entity Name" />
                  <input required value={formData.purpose} onChange={e=>setFormData({...formData, purpose: e.target.value})} className="neu-input" placeholder="Specific Utility / Reasoning" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Signing Authority</label>
                <input required value={formData.personName} onChange={e=>setFormData({...formData, personName: e.target.value})} className="neu-input" placeholder="Executor Name" />
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="neu-pressed p-4 rounded-[20px] flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-4">Evidential Support</label>
                  <input type="file" onChange={handleFileChange} className="text-xs font-mono text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-accent-blue file:text-white hover:file:opacity-80" />
                </div>
                
                <div className="flex items-center gap-4 px-4 py-2">
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, taxFiled: !formData.taxFiled})}
                    className={`h-8 w-14 rounded-full p-1 transition-all duration-300 ${formData.taxFiled ? 'bg-accent-blue neu-pressed' : 'bg-gray-300'}`}
                  >
                    <div className={`h-6 w-6 rounded-full bg-white shadow-md transform transition-transform ${formData.taxFiled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
                  <span className="text-[11px] font-black uppercase tracking-widest text-gray-600">Compliance / Tax Filed</span>
                </div>
              </div>

              <button type="submit" className="md:col-span-2 neu-accent-button py-5 text-lg font-black tracking-[0.2em]">
                VERIFY & COMMIT RECORD
              </button>
           </form>
        </div>
      )}

      {/* LIST VIEW (NEUMORPHIC TABLE) */}
      <section className="neu-card p-0 overflow-hidden bg-neu-bg/30">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Timeline</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Payee / Project</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Value</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-center">Tax Compliance</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExpenditures.length === 0 ? (
                <tr><td colSpan={5} className="p-20 text-center uppercase tracking-widest text-gray-400 font-black">No Data Points Detected</td></tr>
              ) : (
                filteredExpenditures.map((exp) => (
                  <tr key={exp.id} className="hover:bg-white/30 transition-colors group">
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="font-mono text-sm font-bold text-gray-800">{new Date(exp.date).toLocaleDateString()}</span>
                        <span className="text-[9px] uppercase font-black tracking-wider text-gray-400 mt-1">{exp.category}</span>
                      </div>
                    </td>
                    <td className="p-6">
                       <div className="flex flex-col gap-1">
                          <span className="heavy-text text-gray-800 uppercase tracking-tight">{exp.paidTo}</span>
                          <span className="text-[10px] font-mono font-medium text-accent-blue opacity-70">
                            {projects.find(p => p.id === exp.projectId)?.name || 'Standalone'}
                          </span>
                       </div>
                    </td>
                    <td className="p-6 text-right">
                       <span className="font-mono text-lg font-black text-gray-900">
                         {exp.amount.toLocaleString()}
                       </span>
                    </td>
                    <td className="p-6">
                       <div className="flex items-center justify-center gap-4">
                          <button 
                            onClick={() => handleInlineUpdate(exp.id, { taxFiled: !exp.taxFiled })}
                            className={`p-2 rounded-xl transition-all ${exp.taxFiled ? 'text-accent-blue neu-pressed' : 'text-gray-300 neu-flat'}`}
                            title={exp.taxFiled ? "Mark as Unfiled" : "Mark as Filed"}
                          >
                            <CheckCircle size={20} className={exp.taxFiled ? "opacity-100" : "opacity-30"} />
                          </button>
                          <div className={`p-2 rounded-xl neu-flat transition-opacity ${submitting === exp.id ? 'opacity-100' : 'opacity-0'}`}>
                             <div className="h-4 w-4 border-2 border-accent-blue border-t-transparent animate-spin rounded-full"></div>
                          </div>
                       </div>
                    </td>
                    <td className="p-6 text-right">
                       <div className="flex items-center justify-end gap-3">
                          {exp.attachmentData && (
                            <a href={exp.attachmentData} download={`bill_${exp.id}`} className="p-3 rounded-2xl neu-button text-accent-blue hover:text-accent-red">
                               <Download size={16} />
                            </a>
                          )}
                          <button 
                            onClick={() => deleteExpenditure(exp.id)} 
                            className="p-3 rounded-2xl neu-button text-accent-red opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={16} />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

