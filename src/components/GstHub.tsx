import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  Shield, Filter, Plus, Calendar, IndianRupee, 
  CheckCircle, AlertCircle, Edit3, Save, X 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GstHub() {
  const { invoices = [], updateInvoice } = useAppContext();
  const [filterMonth, setFilterMonth] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    invoiceNumber: '',
    date: '',
    amountPaid: 0,
    baseValue: 0,
    fillingDeadline: '',
    status: 'Pending' as 'Paid' | 'Pending'
  });

  const uniqueMonths = Array.from(new Set(invoices.map(i => i.date.substring(0, 7)))).sort().reverse();
  const filteredInvoices = invoices.filter(inv => filterMonth === 'all' || inv.date.startsWith(filterMonth));

  const stats = filteredInvoices.reduce((acc, inv) => {
    const total = inv.amountPaid || 0;
    const base = Number((total / 1.18).toFixed(2));
    const gst = total - base;
    
    acc.totalBase += base;
    acc.totalGst += gst;
    if (inv.taxFiled) {
      acc.filedGst += gst;
    } else {
      acc.pendingGst += gst;
    }
    return acc;
  }, { totalBase: 0, totalGst: 0, filedGst: 0, pendingGst: 0 });

  const handleEdit = (inv: any) => {
    setEditingId(inv.id);
    setEditForm({
      invoiceNumber: inv.id.replace('inv_', 'VMS-'),
      date: inv.date,
      amountPaid: inv.amountPaid,
      baseValue: Number((inv.amountPaid / 1.18).toFixed(2)),
      fillingDeadline: inv.date, // Default to same month
      status: inv.status
    });
  };

  const handleSave = async (id: string) => {
    await updateInvoice(id, {
      amountPaid: Number(editForm.amountPaid),
      date: editForm.date,
      status: editForm.status
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-10 animate-fade-in py-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-5xl heavy-text uppercase tracking-tighter text-gray-800">GST HUB</h1>
          <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">Fiscal Compliance • Tax Shield</p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="neu-flat px-6 py-4 rounded-2xl flex items-center gap-3">
              <Filter size={16} className="text-accent-blue" />
              <select 
                value={filterMonth} 
                onChange={e => setFilterMonth(e.target.value)} 
                className="bg-transparent text-[10px] font-black uppercase outline-none cursor-pointer tracking-widest text-gray-600"
              >
                <option value="all">Cumulative View</option>
                {uniqueMonths.map(m => (
                  <option key={m} value={m}>{new Date(m + '-01').toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</option>
                ))}
              </select>
           </div>
        </div>
      </header>

      {/* COMPLIANCE METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="neu-card group">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-6 block">Subject Base</span>
          <div className="font-mono text-3xl font-black text-gray-900 leading-none">
             ₹{stats.totalBase.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="neu-card group bg-white/40">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent-blue mb-6 block">Total GST (18%)</span>
          <div className="font-mono text-3xl font-black text-gray-900 leading-none">
             ₹{stats.totalGst.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="neu-card group border-b-8 border-green-500">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-green-600 mb-6 block">Filed Credits</span>
          <div className="font-mono text-3xl font-black text-gray-900 leading-none">
             ₹{stats.filedGst.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="neu-card group border-b-8 border-accent-red">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent-red mb-6 block">Tax Liability</span>
          <div className="font-mono text-3xl font-black text-gray-900 leading-none">
             ₹{stats.pendingGst.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* INTERACTIVE FILING TABLE */}
      <div className="neu-card p-0 overflow-hidden">
        <div className="bg-accent-blue text-white p-6 heavy-text uppercase text-xs tracking-[0.4em] flex justify-between items-center">
           Compliance Ledger
           <span className="opacity-60 text-[10px]">{filteredInvoices.length} Entries Identified</span>
        </div>
        <div className="p-8 overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px] border-separate border-spacing-y-4">
            <thead>
              <tr className="uppercase tracking-widest text-gray-400 font-black">
                <th className="pb-4 pl-6">Invoice ID</th>
                <th className="pb-4 px-4">Filling Date</th>
                <th className="pb-4 px-4">Taxable Value</th>
                <th className="pb-4 px-4">Total Amount</th>
                <th className="pb-4 px-4">Deadline</th>
                <th className="pb-4 px-4">Status</th>
                <th className="pb-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => {
                const isEditing = editingId === inv.id;
                const baseValue = Number((inv.amountPaid / 1.18).toFixed(2));
                
                return (
                  <tr key={inv.id} className="neu-flat group hover:bg-white/40 transition-all rounded-2xl">
                    <td className="py-6 pl-6 font-black text-xs text-gray-800 rounded-l-2xl">
                      {isEditing ? (
                        <input 
                          className="bg-transparent border-b border-accent-blue outline-none w-24" 
                          value={editForm.invoiceNumber}
                          onChange={e => setEditForm({...editForm, invoiceNumber: e.target.value})}
                        />
                      ) : inv.id.replace('inv_', 'VMS-')}
                    </td>
                    <td className="py-6 px-4">
                      {isEditing ? (
                        <input 
                          type="date"
                          className="bg-transparent border-b border-accent-blue outline-none" 
                          value={editForm.date}
                          onChange={e => setEditForm({...editForm, date: e.target.value})}
                        />
                      ) : new Date(inv.date).toLocaleDateString()}
                    </td>
                    <td className="py-6 px-4 font-bold text-gray-500">
                      ₹{baseValue.toLocaleString()}
                    </td>
                    <td className="py-6 px-4 font-black text-gray-800">
                      {isEditing ? (
                        <input 
                          type="number"
                          className="bg-transparent border-b border-accent-blue outline-none w-20" 
                          value={editForm.amountPaid}
                          onChange={e => setEditForm({...editForm, amountPaid: Number(e.target.value)})}
                        />
                      ) : `₹${inv.amountPaid.toLocaleString()}`}
                    </td>
                    <td className="py-6 px-4 text-gray-400">
                      {isEditing ? (
                        <input 
                          type="date"
                          className="bg-transparent border-b border-accent-blue outline-none" 
                          value={editForm.fillingDeadline}
                          onChange={e => setEditForm({...editForm, fillingDeadline: e.target.value})}
                        />
                      ) : new Date(inv.date).toLocaleDateString()}
                    </td>
                    <td className="py-6 px-4">
                      <div className={`px-4 py-1.5 rounded-full inline-flex items-center gap-2 font-black ${inv.status === 'Paid' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-accent-red'}`}>
                        {inv.status}
                      </div>
                    </td>
                    <td className="py-6 pr-6 text-right rounded-r-2xl">
                       {isEditing ? (
                         <div className="flex gap-2 justify-end">
                            <button onClick={() => handleSave(inv.id)} className="p-3 neu-button text-green-600 group-hover:scale-110"><Save size={14}/></button>
                            <button onClick={() => setEditingId(null)} className="p-3 neu-button text-accent-red group-hover:scale-110"><X size={14}/></button>
                         </div>
                       ) : (
                         <button onClick={() => handleEdit(inv)} className="p-4 neu-button opacity-0 group-hover:opacity-100 transition-all hover:scale-110">
                           <Edit3 size={16} />
                         </button>
                       )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredInvoices.length === 0 && (
            <div className="text-center py-20 uppercase tracking-[0.5em] text-gray-400 font-black opacity-30">
               Zero Trace Compliance
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
