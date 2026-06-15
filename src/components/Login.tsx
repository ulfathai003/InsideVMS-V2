import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Lock } from 'lucide-react';
import { VmsLogo } from './VmsLogo';

// @ts-ignore
import logoUrl from '../assets/logo.png';


export default function Login() {
  const { login } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4">
      <div className="bauhaus-card w-full max-w-md p-8 md:p-12 border-8 relative overflow-hidden bg-white z-10">
        {isLoading && (
          <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center">
            <VmsLogo className="w-24 h-24 mb-10 animate-pulse" />
            <div className="flex gap-2">
              <div className="w-4 h-4 rounded-full bg-accent-blue animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-4 h-4 rounded-full bg-accent-red animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-4 h-4 rounded-full bg-accent-blue animate-bounce"></div>
            </div>
            <p className="heavy-text uppercase tracking-[0.3em] font-black text-xs text-gray-400 mt-8">
              Verifying Security Node
            </p>
          </div>
        )}
        <div className="mb-10 text-center">
          <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center p-2">
             <VmsLogo className="w-full h-full" />
          </div>
          <h1 className="text-3xl heavy-text uppercase leading-none tracking-tighter">
            Inside VMS<br/><span className="text-[10px] tracking-[0.5em] font-black text-accent-blue opacity-50">PRODUCTION CLUSTER</span>
          </h1>
        </div>

        {error && (
          <div className="bg-[#FFB703] p-3 mb-6 font-semibold text-sm border-4 border-black text-center">
            ERROR: {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block heavy-text uppercase mb-2 text-xs tracking-widest">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-4 border-4 border-black font-black text-sm outline-none tracking-widest text-black focus:bg-accent-blue/5 uppercase"
              placeholder="ULFATH397@GMAIL.COM"
              required
            />
          </div>

          <div>
            <label className="block heavy-text uppercase mb-2 text-xs tracking-widest">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black font-semibold text-sm outline-none tracking-wide text-black focus:bg-orange-50/20"
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="w-full py-4 text-center bg-[#1D3557] text-white bauhaus-button hover:bg-[#E63946] text-lg mt-4 shadow-[8px_8px_0_0_#000]">
            Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
