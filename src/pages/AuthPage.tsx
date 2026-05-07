import React, { useState } from 'react';
import { UserRole } from '../constants';
import { loginWithPhone, registerWithPhone, phoneToEmail } from '../lib/firebase';
import { userService, UserProfile } from '../services/userService';
import { Briefcase, User as UserIcon, Phone, Lock, UserPlus, LogIn, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuthPage({ onAuthSuccess }: { onAuthSuccess: (p: UserProfile) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>(UserRole.CANDIDATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const user = await loginWithPhone(formData.phone, formData.password);
        const profile = await userService.getProfile(user.uid);
        if (profile) {
          onAuthSuccess(profile);
        } else {
          // This case happens if account exists in Auth but not in Firestore
          setError("Profil topilmadi. Qayta ro'yxatdan o'ting.");
        }
      } else {
        // Register
        const user = await registerWithPhone(formData.phone, formData.password);
        const profile: UserProfile = {
          uid: user.uid,
          email: phoneToEmail(formData.phone),
          phone: formData.phone,
          displayName: formData.name,
          role: role,
        };
        await userService.createProfile(profile);
        onAuthSuccess(profile);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError("Telefon raqami yoki parol noto'g'ri.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("Ushbu telefon raqami allaqachon ro'yxatdan o'tgan.");
      } else {
        setError(err.message || "Tizimda xatolik yuz berdi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="minimal-card p-8 space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-brand-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Job-Hunter-ga {isLogin ? 'Xush kelibsiz' : "Ro'yxatdan o'ting"}
          </h1>
          <p className="text-zinc-500 text-sm">
            {isLogin 
              ? "Profilingizga kirish uchun ma'lumotlarni kiriting" 
              : "Platformada o'z faoliyatingizni boshlang"}
          </p>
        </div>

        {/* Role Selector during Registration */}
        {!isLogin && (
          <div className="flex p-1 bg-zinc-950 rounded-xl border border-zinc-800">
            <button
              onClick={() => setRole(UserRole.CANDIDATE)}
              className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                role === UserRole.CANDIDATE ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <UserIcon className="w-4 h-4" /> Ish izlovchi
            </button>
            <button
              onClick={() => setRole(UserRole.EMPLOYER)}
              className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                role === UserRole.EMPLOYER ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Briefcase className="w-4 h-4" /> Ish beruvchi
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <label className="text-xs font-semibold text-zinc-500 uppercase ml-1">Ismingiz</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                  <input
                    type="text"
                    required
                    placeholder="Ism Familiya"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3.5 focus:border-brand-primary outline-none transition-colors"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500 uppercase ml-1">Telefon raqam</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <input
                type="tel"
                required
                placeholder="+998 90 123 45 67"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3.5 focus:border-brand-primary outline-none transition-colors"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500 uppercase ml-1">Parol</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3.5 focus:border-brand-primary outline-none transition-colors"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-xl"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                {isLogin ? 'Kirish' : "Ro'yxatdan o'tish"}
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-4">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-sm text-zinc-500 hover:text-white transition-colors flex items-center justify-center gap-1 mx-auto"
          >
            {isLogin ? (
              <>Hali hisobingiz yo'qmi? <span className="text-brand-primary font-semibold">Ro'yxatdan o'tish</span></>
            ) : (
              <>Alla-qachon hisobingiz bormi? <span className="text-brand-primary font-semibold">Kirish</span></>
            )}
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
