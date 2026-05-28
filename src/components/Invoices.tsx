import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Invoice, Project, Expenditure } from '../types';
import { 
  FileText, Plus, Search, Filter, Trash2, Download, 
  IndianRupee, Calendar, CheckCircle, AlertCircle, 
  ExternalLink, Paperclip, ChevronDown, CheckSquare, Square
} from 'lucide-react';

export default function Invoices() {
  const { invoices = [], projects = [], expenditures = [], addInvoice, deleteInvoice, updateInvoice, currentUser } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [filterProject, setFilterProject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [submitting, setSubmitting] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    projectId: '', payee: '', amountPaid: '', description: '',
    category: 'Materials' as any, status: 'Pending' as any, date: new Date().toISOString().split('T')[0],
    taxFiled: false, detailedNotes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInvoice({
      ...formData,
      id: 'inv_' + Date.now(),
      amountPaid: Number(formData.amountPaid)
    } as Invoice);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      projectId: '', payee: '', amountPaid: '', description: '',
      category: 'Materials', status: 'Pending', date: new Date().toISOString().split('T')[0],
      taxFiled: false, detailedNotes: ''
    });
    setShowForm(false);
  };

  const handleStatusToggle = async (invoice: Invoice) => {
    setSubmitting(invoice.id);
    const newStatus = invoice.status === 'Paid' ? 'Pending' : 'Paid';
    await updateInvoice(invoice.id, { status: newStatus });
    setSubmitting(null);
  };

  const handleTaxToggle = async (invoice: Invoice) => {
    setSubmitting(invoice.id);
    await updateInvoice(invoice.id, { taxFiled: !invoice.taxFiled });
    setSubmitting(null);
  };

  // Sync logic: Find related expenditures for a project
  const getProjectExpenditures = (projectId: string) => {
    return (expenditures || []).filter(exp => exp.projectId === projectId && exp.attachmentData);
  };

  const filteredInvoices = (invoices || []).filter(inv => {
    if (filterProject !== 'all' && inv.projectId !== filterProject) return false;
    if (filterStatus !== 'all' && inv.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return inv.payee.toLowerCase().includes(q) || inv.description.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPaid = filteredInvoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.amountPaid, 0);
  const totalPending = filteredInvoices.filter(i => i.status === 'Pending').reduce((sum, i) => sum + i.amountPaid, 0);

  return (
    <div className="space-y-10 animate-fade-in py-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-5xl heavy-text uppercase tracking-tighter text-gray-800">Invoices</h1>
          <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">Accounts Payable • Institutional Control</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <button 
            onClick={() => setShowForm(!showForm)}
            className="neu-button bg-accent-blue text-white px-8 py-4 flex items-center gap-2 font-black tracking-widest"
          >
            {showForm ? 'CLOSE' : '+ GENERATE'}
          </button>
        </div>
      </header>

      {/* TALLY CARDS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="neu-card border-l-8 border-green-500">
            <div className="flex justify-between items-center">
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Settled Volume</span>
               <div className="p-2 rounded-full neu-flat bg-green-50 text-green-600"><CheckCircle size={16}/></div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
               <span className="font-mono text-4xl font-black text-gray-900"><IndianRupee size={24} className="inline mr-1"/>{totalPaid.toLocaleString()}</span>
            </div>
         </div>
         <div className="neu-card border-l-8 border-accent-red">
            <div className="flex justify-between items-center">
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Outstanding Debt</span>
               <div className="p-2 rounded-full neu-flat bg-red-50 text-accent-red"><AlertCircle size={16}/></div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
               <span className="font-mono text-4xl font-black text-gray-900"><IndianRupee size={24} className="inline mr-1"/>{totalPending.toLocaleString()}</span>
            </div>
         </div>
      </section>

      {/* FILTER BAR */}
      <section className="neu-card bg-neu-bg/50 grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="relative">
           <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
           <input 
             value={searchQuery}
             onChange={e => setSearchQuery(e.target.value)}
             className="neu-input pl-14" 
             placeholder="Search Payee or Notes..." 
           />
         </div>
         <select value={filterProject} onChange={e => setFilterProject(e.target.value)} className="neu-input font-medium uppercase text-xs tracking-widest">
            <option value="all">Global Project View</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
         </select>
         <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="neu-input font-medium uppercase text-xs tracking-widest">
            <option value="all">All Financial States</option>
            <option value="Paid">Cleared / Paid</option>
            <option value="Pending">Unpaid / Pending</option>
         </select>
      </section>

      {showForm && (
        <div className="neu-card animate-slide-up bg-white/40 backdrop-blur-sm">
           <h2 className="text-2xl heavy-text uppercase tracking-widest mb-10 text-gray-800">New Bill Entry</h2>
           <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Allocation</label>
                    <select required value={formData.projectId} onChange={e=>setFormData({...formData, projectId: e.target.value})} className="neu-input">
                       <option value="">Select Project</option>
                       {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Payee Entity</label>
                    <input required value={formData.payee} onChange={e=>setFormData({...formData, payee: e.target.value})} className="neu-input" placeholder="e.g. Vertex Supplies" />
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Monetary Value</label>
                    <div className="relative">
                       <IndianRupee size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-accent-blue" />
                       <input type="number" step="0.01" required value={formData.amountPaid} onChange={e=>setFormData({...formData, amountPaid: e.target.value})} className="neu-input pl-12 font-mono text-xl font-bold" placeholder="0.00" />
                    </div>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Transaction Hub</label>
                    <input type="date" value={formData.date} onChange={e=>setFormData({...formData, date: e.target.value})} className="neu-input" />
                 </div>
              </div>

              <div className="md:col-span-2 space-y-1">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 pl-4">Narrative / Description</label>
                 <textarea value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} className="neu-input min-h-[100px]" placeholder="Brief context of this payment..."></textarea>
              </div>

              <button type="submit" className="md:col-span-2 neu-accent-button py-5 text-lg font-black tracking-[0.3em]">
                VERIFY & LOG INVOICE
              </button>
           </form>
        </div>
      )}

      {/* DATA LIST */}
      <section className="space-y-8">
         {filteredInvoices.length === 0 ? (
           <div className="neu-card p-20 text-center uppercase tracking-[0.5em] text-gray-400 font-black">Null Set Detected</div>
         ) : (
           filteredInvoices.map(inv => (
             <div key={inv.id} className="neu-card p-8 group transition-all hover:bg-white/40">
                <div className="flex flex-col lg:flex-row justify-between gap-10">
                   {/* Left Col: Info */}
                   <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-3">
                         <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${inv.status === 'Paid' ? 'bg-green-50 text-green-600 neu-pressed' : 'bg-red-50 text-accent-red neu-flat'}`}>
                           {inv.status}
                         </span>
                         <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                           {projects.find(p => p.id === inv.projectId)?.name || 'General'}
                         </span>
                      </div>
                      
                      <div className="space-y-1">
                         <h3 className="text-3xl heavy-text uppercase tracking-tight text-gray-800">{inv.payee}</h3>
                         <p className="text-sm font-medium text-gray-500 max-w-2xl">{inv.description}</p>
                      </div>

                      <div className="flex items-center gap-6 pt-4">
                         <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-gray-400"/>
                            <span className="font-mono text-xs font-bold text-gray-600">{new Date(inv.date).toLocaleDateString()}</span>
                         </div>
                         <button 
                            onClick={() => handleTaxToggle(inv)}
                            className="flex items-center gap-2 group/tax"
                          >
                            <div className={`p-1.5 rounded-lg transition-all ${inv.taxFiled ? 'bg-accent-blue text-white neu-pressed' : 'neu-flat text-gray-300 group-hover/tax:text-gray-400'}`}>
                               {inv.taxFiled ? <CheckSquare size={16}/> : <Square size={16}/>}
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${inv.taxFiled ? 'text-accent-blue' : 'text-gray-400'}`}>Tax Filed</span>
                         </button>
                      </div>

                      {/* Expenditure Sync Hub */}
                      <div className="mt-6 pt-6 border-t border-gray-100">
                         <div className="flex items-center gap-2 mb-4">
                            <Paperclip size={14} className="text-accent-blue rotate-45"/>
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Related Expenditure Attachments</span>
                         </div>
                         <div className="flex flex-wrap gap-3">
                            {getProjectExpenditures(inv.projectId).length === 0 ? (
                               <span className="text-[9px] uppercase font-bold text-gray-300 tracking-wider">No active project expenditure clusters found</span>
                            ) : (
                               getProjectExpenditures(inv.projectId).map(exp => (
                                 <a 
                                   key={exp.id} 
                                   href={exp.attachmentData} 
                                   download={`exp_ref_${exp.id}`}
                                   className="neu-button px-4 py-2 text-[9px] font-black flex items-center gap-2 hover:text-accent-red"
                                 >
                                   B_REF: {exp.amount.toLocaleString()} <Download size={10}/>
                                 </a>
                               ))
                            )}
                         </div>
                      </div>
                   </div>

                   {/* Right Col: Value & Actions */}
                   <div className="flex flex-col items-end gap-6 min-w-[200px] justify-between">
                      <div className="text-right">
                         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1 block">Transactional Worth</span>
                         <span className="font-mono text-4xl font-black text-gray-900"><IndianRupee size={22} className="inline mr-1 stroke-black"/>{inv.amountPaid.toLocaleString()}</span>
                      </div>
                      
                      <div className="flex gap-4 items-center">
                         <button 
                            onClick={() => handleStatusToggle(inv)}
                            className={`neu-button px-6 py-3 text-[10px] font-black uppercase tracking-widest ${inv.status === 'Paid' ? 'text-gray-400' : 'text-green-600'}`}
                         >
                            {inv.status === 'Paid' ? 'MARK PENDING' : 'SET AS PAID'}
                         </button>
                         <button 
                            onClick={() => deleteInvoice(inv.id)}
                            className="neu-button p-3 text-accent-red opacity-30 group-hover:opacity-100 transition-opacity"
                         >
                            <Trash2 size={18}/>
                         </button>
                      </div>
                      
                      {submitting === inv.id && (
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-tighter text-accent-blue animate-pulse">
                           <div className="h-2 w-2 bg-accent-blue rounded-full"></div>
                           Syncing Chain...
                        </div>
                      )}
                   </div>
                </div>
             </div>
           ))
         )}
      </section>
    </div>
  );
}
