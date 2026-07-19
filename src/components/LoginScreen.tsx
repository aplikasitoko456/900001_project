import React, { useState } from 'react';
import { User } from '../types';
import { authenticateUser, isSupabaseConfigured } from '../lib/supabase';
import { 
  Lock, 
  User as UserIcon, 
  Truck, 
  AlertCircle, 
  ShieldCheck, 
  Database,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser) {
      setErrorMsg('Silakan masukkan username Anda.');
      setLoading(false);
      return;
    }
    if (!password) {
      setErrorMsg('Silakan masukkan password Anda.');
      setLoading(false);
      return;
    }

    try {
      // Authenticates with hashed password comparison (bcryptjs)
      const user = await authenticateUser(cleanUser, password);
      
      if (user) {
        onLoginSuccess(user);
      } else {
        setErrorMsg('Username atau password salah. Silakan coba lagi.');
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Kesalahan sistem autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Absolute Decorative Geometric Shapes */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      {/* Main Login Card container */}
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden flex flex-col p-6 sm:p-8 relative z-10 transition-all duration-300">
        
        {/* Brand/Header Info */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-700 text-white shadow-md shadow-blue-500/20 mb-3">
            <Truck className="w-6 h-6" />
          </div>
          
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            PT. JAYAPURA TRANSPORT
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
            Sistem Informasi Akuntansi SAK
          </p>
        </div>

        {/* Status Indicator */}
        <div className="mb-5 flex justify-center">
          {isSupabaseConfigured ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <Database className="w-3 h-3" />
              Live Database Terkoneksi
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3" />
              Sandbox Mode (Local DB)
            </div>
          )}
        </div>

        {/* Error Alert Box */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl text-xs mb-5 flex items-center gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="font-semibold leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          
          {/* Username Input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Username
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-slate-400">
                <UserIcon className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username Anda"
                className="w-full text-xs p-3 pl-10 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/15 focus:border-blue-500 bg-slate-50/50 font-medium text-slate-800 placeholder-slate-400"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs p-3 pl-10 pr-10 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/15 focus:border-blue-500 bg-slate-50/50 font-mono text-slate-800 placeholder-slate-400"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
              loading 
                ? 'bg-blue-400 shadow-none cursor-not-allowed' 
                : 'bg-blue-700 hover:bg-blue-800 shadow-blue-700/10 hover:shadow-blue-700/20'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Memverifikasi Akun...</span>
              </>
            ) : (
              <>
                <span>Masuk Ke Sistem</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-[9px] text-center text-slate-400 mt-5 font-mono">
          SIA v1.4.0 • SAK Indonesia PT. Jayapura Transport
        </p>
      </div>
    </div>
  );
}
