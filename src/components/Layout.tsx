import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Menu, X, LayoutDashboard, FolderKanban, Receipt, Users, LogOut, Shield, IndianRupee, FileText, Settings, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { VmsLogo } from './VmsLogo';
import GlobalCrmSearch from './GlobalCrmSearch';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, toggleRole } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#dashboard');

  useEffect(() => {
    const onHashChange = () => setCurrentHash(window.location.hash || '#dashboard');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navItems = [
    { title: 'Dashboard', hash: '#dashboard', icon: <LayoutDashboard size={18} /> },
    { title: 'Projects', hash: '#projects', icon: <FolderKanban size={18} /> },
    { title: 'Invoices', hash: '#invoices', icon: <Receipt size={18} /> },
    { title: 'Leads', hash: '#leads', icon: <Users size={18} /> },
    { title: 'Ledger', hash: '#expenditures', icon: <IndianRupee size={18} /> },
    { title: 'Tax Hub', hash: '#taxes', icon: <Shield size={18} /> },
    { title: 'Vendors', hash: '#vendors', icon: <Users size={18} /> },
    { title: 'Docs', hash: '#generator', icon: <FileText size={18} /> },
  ];

  if (currentUser?.role === 'ADMIN') {
    navItems.push({ title: 'Control', hash: '#admin', icon: <Settings size={18} /> });
  }

  return (
    <div className="min-h-screen bg-neu-bg flex flex-col md:flex-row perspective-1000 overflow-hidden">
      {/* Mobile Header (Neumorphic) */}
      <div className="md:hidden flex items-center justify-between p-6 bg-neu-bg z-30">
        <div className="flex items-center gap-3">
           <VmsLogo className="w-10 h-10" />
           <span className="heavy-text text-xl tracking-tighter uppercase text-gray-800">Inside VMS</span>
        </div>
        <button 
          onClick={() => setMenuOpen(!menuOpen)} 
          className="neu-button p-4 text-accent-blue"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar (Clean Neumorphism) */}
      <motion.aside 
        initial={false}
        animate={{ x: menuOpen ? 0 : (window.innerWidth < 768 ? -300 : 0) }}
        className="fixed md:static inset-y-0 left-0 w-72 bg-neu-bg z-40 flex flex-col p-6 space-y-10"
      >
        <div className="flex items-center gap-4 px-2">
          <div className="p-3 rounded-2xl neu-flat">
            <VmsLogo className="w-10 h-10" />
          </div>
          <div className="flex flex-col">
            <span className="heavy-text text-xl uppercase tracking-tighter text-gray-800">Inside VMS</span>
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-accent-blue">Institutional</span>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
          {navItems.map(item => {
            const active = currentHash === item.hash;
            return (
              <motion.a
                key={item.hash}
                href={item.hash}
                whileHover={{ x: 5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-4 p-5 rounded-2x transition-all duration-300 font-bold uppercase text-[10px] tracking-widest ${active ? 'neu-pressed text-accent-blue' : 'text-gray-500 hover:text-gray-800'}`}
              >
                <div className={`p-2 rounded-xl ${active ? 'bg-accent-blue text-white shadow-lg' : 'neu-flat'}`}>
                  {item.icon}
                </div>
                {item.title}
              </motion.a>
            );
          })}
        </nav>

        {/* User context (Cred style isolated card) */}
        <div className="neu-card p-6 space-y-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-accent-blue rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl">
                 {currentUser?.name?.charAt(0)}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-tight text-gray-800 truncate max-w-[120px]">{currentUser?.name}</span>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{currentUser?.role}</span>
              </div>
           </div>
           
           <div className="flex gap-2">
              <button 
                onClick={toggleRole}
                className="flex-1 neu-button py-3 text-[9px] font-black text-gray-500 hover:text-accent-blue"
              >
                ROLES
              </button>
              <button 
                onClick={logout}
                className="neu-button p-3 text-accent-red"
              >
                <LogOut size={16} />
              </button>
           </div>
        </div>
      </motion.aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto relative perspective-1000">
         {/* Top Bar glassmorphism */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div className="flex-1 max-w-2xl">
               <GlobalCrmSearch />
            </div>
            <div className="flex gap-6 items-center">
               <div className="hidden lg:flex flex-col items-end">
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Security Latency</span>
                  <span className="text-xs font-mono font-bold text-green-500">Normal / 12ms</span>
               </div>
               <div className="neu-button p-4 text-gray-400 rounded-full">
                  <Search size={20}/>
               </div>
            </div>
         </div>

         {/* Screen Transition Wrapper */}
         <motion.div 
            key={currentHash}
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1"
         >
            {children}
         </motion.div>
      </main>

      {/* Desktop / Global Logo Background (Subtle glassmorphism) */}
      <div className="fixed bottom-0 right-0 p-12 opacity-5 pointer-events-none z-[-1] select-none">
         <VmsLogo className="w-[80vh] h-auto grayscale" />
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)} 
            className="fixed inset-0 bg-black/10 backdrop-blur-sm z-30 md:hidden" 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
