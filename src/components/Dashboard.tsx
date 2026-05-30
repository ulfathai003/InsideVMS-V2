import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  TrendingUp, IndianRupee, Users, FolderKanban, Receipt, ShieldCheck, 
  PieChart as PieIcon, BarChart3, Clock, ArrowUpRight, Search, Activity,
  FileDown, Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const StatCard = ({ title, value, subtitle, icon, color }: { title: string, value: any, subtitle: string, icon: any, color: string }) => (
  <motion.div 
    whileHover={{ y: -8, rotateX: 2, rotateY: 2 }}
    className="neu-card group hover:bg-white/40 transition-all duration-500 neu-interact"
  >
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 rounded-2xl ${color.includes('bg-[#') ? 'bg-accent-blue/10 text-accent-blue' : color} neu-pressed shadow-none border-none`}>
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 opacity-60 group-hover:opacity-100">{title}</span>
    </div>
    <div className="space-y-1">
      <h3 className="text-4xl heavy-text tracking-tighter text-gray-800">{value}</h3>
      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">{subtitle}</p>
    </div>
  </motion.div>
);

export default function Dashboard() {
  const { projects = [], invoices = [], leads = [], expenditures = [], logs = [], logActivity } = useAppContext();
  const [logFilter, setLogFilter] = useState<'all' | 'login' | 'financial' | 'project'>('all');
  const [reportMonth, setReportMonth] = useState<number>(new Date().getMonth());
  const [reportYear, setReportYear] = useState<number>(new Date().getFullYear());

  const totalBudget = projects.reduce((acc, curr) => acc + curr.budget, 0);
  const totalSpent = projects.reduce((acc, curr) => acc + curr.spent, 0);
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  const totalInvoicesPaid = invoices.filter(i => i.status === 'Paid').reduce((acc, curr) => acc + curr.amountPaid, 0);
  const totalInvoicesPending = invoices.filter(i => i.status === 'Pending').reduce((acc, curr) => acc + curr.amountPaid, 0);
  const totalExpendituresAmount = expenditures.reduce((acc, curr) => acc + curr.amount, 0);

  const barChartData = projects.slice(0, 5).map(p => ({
    name: p.name.substring(0, 10),
    Budget: p.budget,
    Spent: p.spent
  }));

  const COLORS = ['#1D3557', '#E63946', '#457B9D', '#A8DADC', '#F1FAEE'];

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.text("VMS Project Audit Report", 14, 20);
    doc.save("vms_report.pdf");
  };

  return (
    <div className="space-y-12 animate-fade-in py-6 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-5xl heavy-text uppercase tracking-tighter text-gray-800 leading-tight">Intelligence</h1>
          <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">VMS Command • Analytics Cluster</p>
        </div>
        
        <div className="flex gap-4">
           <div className="neu-pressed px-6 py-4 rounded-2xl flex items-center gap-4">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">System Link: Active</span>
           </div>
        </div>
      </header>

      {/* PRIMARY METRIC GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <StatCard 
          title="Active Projects" 
          value={activeProjects} 
          subtitle="Live Operations"
          icon={<FolderKanban size={20} />} 
          color="text-accent-blue" 
        />
        <StatCard 
          title="Leads" 
          value={leads.length} 
          subtitle="Pipeline Volume"
          icon={<Users size={20} />} 
          color="text-gray-600" 
        />
        <StatCard 
          title="Invoices" 
          value={`₹${(totalInvoicesPaid + totalInvoicesPending).toLocaleString()}`} 
          subtitle="Accounts Payable"
          icon={<Receipt size={20} />} 
          color="text-accent-blue" 
        />
        <StatCard 
          title="Outflow" 
          value={`₹${totalExpendituresAmount.toLocaleString()}`} 
          subtitle="Ledger Total"
          icon={<Activity size={20} />} 
          color="text-accent-red" 
        />
      </div>

      {/* ANALYTICS SECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
         {/* CHART 1: BUDGET DYNAMICS */}
         <motion.div 
            whileHover={{ rotateX: 1, rotateY: 1 }}
            className="lg:col-span-2 neu-card p-10 neu-interact"
         >
            <h3 className="text-xl heavy-text uppercase tracking-widest mb-10 text-gray-400 flex items-center gap-3">
               <TrendingUp size={18} className="text-accent-blue"/> Budget Allocation Matrix
            </h3>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData.length > 0 ? barChartData : [{name: 'Sample', Budget: 100, Spent: 40}]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dx={-10} />
                    <Tooltip 
                      contentStyle={{backgroundColor: '#E0E5EC', border: 'none', borderRadius: '16px', boxShadow: '9px 9px 16px #A3B1C6, -9px -9px 16px #FFFFFF'}}
                    />
                    <Bar dataKey="Budget" fill="#1D3557" radius={[6, 6, 0, 0]} barSize={24} />
                    <Bar dataKey="Spent" fill="#E63946" radius={[6, 6, 0, 0]} barSize={24} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </motion.div>

         {/* CHART 2: SYSTEM LOGS */}
         <motion.div 
            whileHover={{ rotateX: -1, rotateY: -1 }}
            className="neu-card p-10 flex flex-col neu-interact"
         >
            <h3 className="text-xl heavy-text uppercase tracking-widest mb-10 text-gray-400 flex items-center gap-3">
               <Clock size={18} className="text-accent-blue"/> Operations Pulse
            </h3>
            <div className="flex-1 space-y-6 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
               {logs.slice(0, 10).map((log, i) => (
                 <div key={i} className="neu-pressed p-5 rounded-2xl space-y-2 group">
                    <div className="flex justify-between items-center">
                       <span className="text-[9px] font-black uppercase tracking-widest text-accent-blue">{log.action}</span>
                       <span className="text-[8px] font-bold text-gray-400">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <p className="text-[10px] text-gray-600 font-medium leading-relaxed">{log.details}</p>
                 </div>
               ))}
            </div>
         </motion.div>
      </div>

      {/* PDF HUB */}
      <section className="neu-flat p-10 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-10">
         <div className="space-y-2 text-center md:text-left">
            <h4 className="text-2xl heavy-text uppercase tracking-tighter text-gray-800">Operational Audit</h4>
            <p className="text-xs uppercase tracking-widest text-gray-400 font-bold">Generate certified ledger statement for management</p>
         </div>
         <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <select className="neu-input py-4 px-8 min-w-[200px] text-xs font-black uppercase tracking-widest">
               <option>Select Audit Window</option>
               <option>May 2026</option>
               <option>April 2026</option>
            </select>
            <button 
               onClick={generatePDF}
               className="neu-button bg-accent-blue text-white px-10 py-4 flex items-center gap-3 font-black tracking-widest whitespace-nowrap"
            >
               <FileDown size={18}/> EXPORT
            </button>
         </div>
      </section>
    </div>
  );
}
