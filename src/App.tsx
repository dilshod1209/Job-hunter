import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, loginWithGoogle, logout } from './lib/firebase';
import { userService, UserProfile } from './services/userService';
import { UserRole } from './constants';
import { Briefcase, User as UserIcon, PlusCircle, LayoutDashboard, LogOut, Search, Filter, Loader2, BarChart3, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Pages
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import CreateVacancyPage from './pages/CreateVacancyPage';
import AdminPage from './pages/AdminPage';
import VacancyDetailsPage from './pages/VacancyDetailsPage';
import AuthPage from './pages/AuthPage';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedVacancyId, setSelectedVacancyId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const p = await userService.getProfile(u.uid);
        setProfile(p);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleAuthSuccess = (p: UserProfile) => {
    setProfile(p);
    setCurrentPage('home');
  };

  const navigateTo = (page: string, params?: any) => {
    if (page === 'vacancy-details') {
      if (!params || !params.id) {
        setCurrentPage('home');
        return;
      }
      setSelectedVacancyId(params.id);
    }
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage user={user} profile={profile} onSelectVacancy={(id: string) => navigateTo('vacancy-details', { id })} />;
      case 'auth':
        return <AuthPage onAuthSuccess={handleAuthSuccess} />;
      case 'dashboard':
        if (!user || !profile) return <AuthPage onAuthSuccess={handleAuthSuccess} />;
        return <DashboardPage user={user!} profile={profile!} onSelectVacancy={(id: string) => navigateTo('vacancy-details', { id })} />;
      case 'profile':
        if (!user) return <AuthPage onAuthSuccess={handleAuthSuccess} />;
        return <ProfilePage user={user!} initialProfile={profile} onSaved={(p: UserProfile) => setProfile(p)} />;
      case 'create-vacancy':
        if (!user || !profile) return <AuthPage onAuthSuccess={handleAuthSuccess} />;
        return <CreateVacancyPage user={user!} profile={profile!} onCreated={() => setCurrentPage('dashboard')} />;
      case 'admin':
        return <AdminPage />;
      case 'vacancy-details':
        return <VacancyDetailsPage vacancyId={selectedVacancyId!} user={user} profile={profile} onBack={() => setCurrentPage('home')} />;
      default:
        return <HomePage user={user} profile={profile} onSelectVacancy={(id: string) => navigateTo('vacancy-details', { id })} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 dark-glass shadow-lg">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => setCurrentPage('home')}
            id="logo-container"
          >
            <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center group-hover:rotate-6 transition-transform">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
              Job-Hunter
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <button onClick={() => setCurrentPage('home')} className={`nav-link ${currentPage === 'home' ? 'text-brand-primary' : ''}`}>Vakansiyalar</button>
            {profile?.role === UserRole.ADMIN && (
              <button onClick={() => setCurrentPage('admin')} className={`nav-link ${currentPage === 'admin' ? 'text-brand-primary' : ''}`}>Admin</button>
            )}
            {user && (
              <button onClick={() => setCurrentPage('dashboard')} className={`nav-link ${currentPage === 'dashboard' ? 'text-brand-primary' : ''}`}>Kabinet</button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {profile?.role === UserRole.EMPLOYER && (
                  <button 
                    onClick={() => setCurrentPage('create-vacancy')}
                    className="hidden sm:flex items-center gap-2 bg-brand-primary hover:bg-brand-secondary text-white px-4 py-2 rounded-full text-sm font-medium transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    E'lon berish
                  </button>
                )}
                <div className="relative group">
                  <button 
                    onClick={() => setCurrentPage('profile')}
                    className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center hover:border-brand-primary transition-colors"
                  >
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full rounded-full" referrerPolicy="no-referrer" />
                    ) : (
                      <UserIcon className="w-5 h-5 text-zinc-400" />
                    )}
                  </button>
                </div>
                <button 
                  onClick={logout}
                  className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                  title="Chiqish"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setCurrentPage('auth')}
                className="bg-white text-black px-6 py-2 rounded-full text-sm font-semibold hover:bg-zinc-200 transition-all flex items-center gap-2"
              >
                Kirish
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage + (selectedVacancyId || '')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-12 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-6 h-6 text-brand-primary" />
                <span className="text-xl font-bold tracking-tight">Job-Hunter</span>
              </div>
              <p className="text-zinc-500 text-sm">
                Qoraqalpog'iston hududidagi barcha bo'sh ish o'rinlari bir joyda. 
                Sizga mos ishni topishda yordam beramiz.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Havolalar</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><button onClick={() => setCurrentPage('home')} className="hover:text-brand-primary">Vakansiyalar</button></li>
                <li><button className="hover:text-brand-primary">Kompaniyalar</button></li>
                <li><button className="hover:text-brand-primary">Yordam</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Kontaktlar</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li>Email: info@jobhunter.uz</li>
                <li>Tel: +998 90 123 45 67</li>
                <li>Manzil: Nukus shahri, Mustaqillik ko'chasi</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-zinc-900 flex justify-between items-center text-xs text-zinc-600">
            <span>© 2026 Job-Hunter. Barcha huquqlar himoyalangan.</span>
            <div className="flex gap-4">
              <span>Foydalanish shartlari</span>
              <span>Maxfiylik siyosati</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Add these to src/index.css or here
const navStyles = `
.nav-link {
  @apply text-sm font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer;
}
`;
