import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Activity, Calendar, Store, Package, Users, Settings, QrCode,
  Bell, Moon, Sun, Globe, Clock, StickyNote, LogOut, ChevronLeft, ChevronRight, X, Plus, Menu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '../store';
import { useI18n } from '@/src/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { MobileNav } from '@/components/MobileNav';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '@/lib/storage';

// Basic click-outside hook
function useOnClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      handler();
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const { currentUser, logout, notes, addNote, deleteNote, leads } = useStore();
  const { t, formatDate, formatTime } = useI18n();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => loadFromStorage(STORAGE_KEYS.darkMode, false));
  
  // Dropdown states
  const [activeDropdown, setActiveDropdown] = useState<'clock' | 'notes' | 'notifications' | 'profile' | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(dropdownRef, () => setActiveDropdown(null));

  // Notes state for new input
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteColor, setNewNoteColor] = useState('#fef3c7'); // Default yellow
  const [newNoteImportant, setNewNoteImportant] = useState(false);
  const [isExpenseMode, setIsExpenseMode] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseEvent, setExpenseEvent] = useState('');

  // World clock state
  const [timezones, setTimezones] = useState([
    { label: 'Local', tz: Intl.DateTimeFormat().resolvedOptions().timeZone },
    { label: 'New York (EST)', tz: 'America/New_York' },
    { label: 'London (GMT)', tz: 'Europe/London' },
    { label: 'Tokyo (JST)', tz: 'Asia/Tokyo' },
    { label: 'Dubai (GST)', tz: 'Asia/Dubai' }
  ]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [pinnedTimezone, setPinnedTimezone] = useState(() => {
    return localStorage.getItem('user_pinned_tz') || Intl.DateTimeFormat().resolvedOptions().timeZone;
  });

  useEffect(() => {
    localStorage.setItem('user_pinned_tz', pinnedTimezone);
  }, [pinnedTimezone]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    saveToStorage(STORAGE_KEYS.darkMode, isDarkMode);
  }, [isDarkMode]);

  const recentLeads = leads.slice(0, 5);
  const newLeadCount = leads.filter(l => l.status === 'new').length;

  const navigation = [
    { name: t('nav.dashboard'), href: '/dashboard', icon: LayoutDashboard },
    { name: t('nav.analytics'), href: '/dashboard/analytics', icon: Activity },
    { name: t('nav.events'), href: '/dashboard/events', icon: Calendar },
    { name: t('nav.booths'), href: '/dashboard/booths', icon: Store },
    { name: t('nav.products'), href: '/dashboard/products', icon: Package },
    { name: t('nav.leads'), href: '/dashboard/leads', icon: Users },
    { name: t('nav.qr'), href: '/dashboard/qr', icon: QrCode },
    { name: t('nav.settings'), href: '/dashboard/settings', icon: Settings },
  ];

  const toggleDropdown = (name: typeof activeDropdown) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    addNote({
      text: newNoteText,
      color: newNoteColor,
      isImportant: newNoteImportant,
      isExpense: isExpenseMode,
      amount: expenseAmount,
      eventContext: expenseEvent
    });
    setNewNoteText('');
    setNewNoteImportant(false);
    setExpenseAmount('');
    setExpenseEvent('');
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-200">
      {/* Sidebar */}
      <aside 
        className={cn(
          "border-r bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-slate-200/60 dark:border-slate-800/60 hidden md:flex flex-col transition-all duration-300 relative z-30 shrink-0",
          isSidebarCollapsed ? "w-20" : "w-[260px]"
        )}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200/60 dark:border-slate-800/60 shrink-0">
          {!isSidebarCollapsed && (
            <Link to="/" className="font-extrabold text-[22px] tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {t('brand.name')}
            </Link>
          )}
          {isSidebarCollapsed && (
            <Link to="/" className="font-extrabold text-[22px] tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent mx-auto">
              EC
            </Link>
          )}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="absolute -right-3.5 top-5 p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 shadow-sm transition-all"
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
        
        <nav className="p-4 flex-1 overflow-y-auto space-y-1 mt-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                title={isSidebarCollapsed ? item.name : undefined}
                className={cn(
                  "flex items-center rounded-lg text-[15px] font-medium transition-all duration-200 group relative",
                  isSidebarCollapsed ? "justify-center p-3" : "px-4 py-2.5 gap-3",
                  isActive 
                    ? "bg-indigo-50/80 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-50"
                )}
              >
                {isActive && !isSidebarCollapsed && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 rounded-r-full" />
                )}
                <item.icon className={cn("h-5 w-5 shrink-0 transition-colors", isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300")} />
                {!isSidebarCollapsed && <span className="truncate">{item.name}</span>}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-20 shrink-0">
          <div className="flex items-center gap-4">
            <div className="md:hidden flex items-center gap-2">
              <button onClick={() => setMobileNavOpen(true)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={t('nav.menu')}>
                <Menu className="w-5 h-5" />
              </button>
              <Link to="/" className="font-extrabold text-xl text-indigo-600 dark:text-indigo-400">
                {t('brand.name')}
              </Link>
            </div>
            <div className="hidden md:flex items-center text-sm text-slate-500 font-medium">
              {navigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 relative" ref={dropdownRef}>
            {/* Pinned Clock Display */}
            <Link 
              to="/dashboard/events"
              className={cn(
                "hidden sm:flex items-center gap-3 pr-4 mr-2 border-r hover:opacity-80 transition-all text-left rounded-l-md px-2 py-1",
                location.pathname === '/dashboard/events' 
                  ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-800" 
                  : "border-slate-200 dark:border-slate-800"
              )}
            >
              <Calendar className="w-4 h-4 text-slate-400" />
              <div className="flex flex-col justify-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase leading-none tracking-wider mb-1">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-none font-mono">
                  {currentTime.toLocaleTimeString('en-US', { timeZone: pinnedTimezone, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </Link>

            {/* World Clock Toggle (Mobile) */}
            <button 
              onClick={() => toggleDropdown('clock')}
              className={cn("p-2 rounded-full transition-colors sm:hidden", activeDropdown === 'clock' ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20" : "hover:bg-slate-100 text-slate-600 dark:text-slate-300 dark:hover:bg-slate-800")}
              title="World Clock"
            >
              <Globe className="w-5 h-5" />
            </button>
            
            {/* Notes Toggle */}
            <button 
              onClick={() => toggleDropdown('notes')}
              className={cn("p-2 rounded-full transition-colors", activeDropdown === 'notes' ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20" : "hover:bg-slate-100 text-slate-600 dark:text-slate-300 dark:hover:bg-slate-800")}
              title="Quick Notes"
            >
              <StickyNote className="w-5 h-5" />
            </button>

            {/* Notifications Toggle */}
            <button 
              onClick={() => toggleDropdown('notifications')}
              className={cn("p-2 rounded-full transition-colors relative", activeDropdown === 'notifications' ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20" : "hover:bg-slate-100 text-slate-600 dark:text-slate-300 dark:hover:bg-slate-800")}
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white dark:border-slate-900" />
            </button>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* Theme Toggle */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full transition-colors hover:bg-slate-100 text-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Toggle Day/Night"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-2" />

            {/* Profile Toggle */}
            <button 
              onClick={() => toggleDropdown('profile')}
              className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold text-sm">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
            </button>

            {/* Dropdowns Content */}
            {activeDropdown === 'clock' && (
              <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in slide-in-from-top-2">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="font-semibold text-sm">World Clock</span>
                  <Clock className="w-4 h-4 text-slate-400" />
                </div>
                <div className="p-2 max-h-[60vh] overflow-y-auto">
                  {timezones.map((tz, i) => (
                    <button 
                      key={i} 
                      onClick={() => { setPinnedTimezone(tz.tz); setActiveDropdown(null); }}
                      className={cn(
                        "w-full flex justify-between items-center p-3 rounded-lg transition-colors text-left",
                        pinnedTimezone === tz.tz 
                          ? "bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800/50" 
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      )}
                    >
                      <span className={cn("text-sm font-medium", pinnedTimezone === tz.tz ? "text-indigo-700 dark:text-indigo-400" : "text-slate-700 dark:text-slate-300")}>{tz.label}</span>
                      <span className={cn("text-sm font-mono", pinnedTimezone === tz.tz ? "text-indigo-600 dark:text-indigo-400 font-semibold" : "text-slate-500")}>
                        {currentTime.toLocaleTimeString('en-US', { timeZone: tz.tz, hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeDropdown === 'notes' && (
              <div className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in slide-in-from-top-2 flex flex-col max-h-[70vh]">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <span className="font-semibold text-sm">Quick Notes</span>
                </div>
                <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-900/20">
                  {notes.length === 0 ? (
                    <div className="text-center py-6 text-sm text-slate-400">No notes yet. Add one below!</div>
                  ) : (
                    notes.map((note) => (
                      <div 
                        key={note.id} 
                        className={cn(
                          "group relative p-3 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700 text-sm",
                          note.isImportant ? "border-l-4 border-l-red-500" : ""
                        )}
                        style={{ backgroundColor: isDarkMode ? '#1e293b' : note.color || '#ffffff' }}
                      >
                        <p className="pr-6 whitespace-pre-wrap text-slate-700 dark:text-slate-300">{note.text}</p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-[10px] text-slate-400">
                            {new Date(note.createdAt).toLocaleDateString()}
                          </span>
                          <button onClick={() => deleteNote(note.id)} className="p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 mb-1 px-1">
                      <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={isExpenseMode} onChange={e => setIsExpenseMode(e.target.checked)} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                        Log Expense
                      </label>
                    </div>
                    {isExpenseMode && (
                      <div className="flex gap-2 mb-1">
                        <input
                          type="number"
                          placeholder="Amount ($)"
                          className="w-24 text-sm bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 rounded-md px-3 py-2 outline-none transition-colors"
                          value={expenseAmount}
                          onChange={e => setExpenseAmount(e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="Event/Context"
                          className="flex-1 text-sm bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 rounded-md px-3 py-2 outline-none transition-colors"
                          value={expenseEvent}
                          onChange={e => setExpenseEvent(e.target.value)}
                        />
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder={isExpenseMode ? "Expense description..." : "Type a note..."}
                        className="flex-1 text-sm bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 rounded-md px-3 py-2 outline-none transition-colors"
                        value={newNoteText}
                        onChange={e => setNewNoteText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                      />
                      <button onClick={handleAddNote} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-md transition-colors">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {!isExpenseMode && (
                      <div className="flex items-center justify-between px-1 mt-1">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setNewNoteColor('#fef3c7')} className={cn("w-4 h-4 rounded-full bg-amber-100 border border-amber-200", newNoteColor === '#fef3c7' && 'ring-2 ring-offset-1 ring-amber-400')} />
                          <button onClick={() => setNewNoteColor('#dcfce7')} className={cn("w-4 h-4 rounded-full bg-green-100 border border-green-200", newNoteColor === '#dcfce7' && 'ring-2 ring-offset-1 ring-green-400')} />
                          <button onClick={() => setNewNoteColor('#dbeafe')} className={cn("w-4 h-4 rounded-full bg-blue-100 border border-blue-200", newNoteColor === '#dbeafe' && 'ring-2 ring-offset-1 ring-blue-400')} />
                          <button onClick={() => setNewNoteColor('#fce7f3')} className={cn("w-4 h-4 rounded-full bg-pink-100 border border-pink-200", newNoteColor === '#fce7f3' && 'ring-2 ring-offset-1 ring-pink-400')} />
                          <button onClick={() => setNewNoteColor('#ffffff')} className={cn("w-4 h-4 rounded-full bg-white border border-slate-200", newNoteColor === '#ffffff' && 'ring-2 ring-offset-1 ring-slate-400')} />
                        </div>
                        <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                          <input type="checkbox" checked={newNoteImportant} onChange={e => setNewNoteImportant(e.target.checked)} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                          Important
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeDropdown === 'notifications' && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in slide-in-from-top-2">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="font-semibold text-sm">{t('common.notifications')}</span>
                  {newLeadCount > 0 && (
                    <span className="text-xs text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full">{newLeadCount} New</span>
                  )}
                </div>
                <div className="max-h-[60vh] overflow-y-auto">
                  {recentLeads.length > 0 ? recentLeads.map(lead => (
                    <div key={lead.id} className="p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{t('common.newLead')}</p>
                      <p className="text-xs text-slate-500 mt-1">{lead.name} from {lead.company}</p>
                      <p className="text-[10px] text-slate-400 mt-2">{formatTime(lead.timestamp)}</p>
                    </div>
                  )) : (
                    <div className="p-6 text-center text-sm text-slate-400">{t('common.noNotifications')}</div>
                  )}
                </div>
              </div>
            )}

            {activeDropdown === 'profile' && (
              <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in slide-in-from-top-2">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">{currentUser?.name || 'User'}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{currentUser?.email || 'user@example.com'}</p>
                </div>
                <div className="p-2">
                  <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors">
                    <LogOut className="w-4 h-4" />
                    {t('nav.signOut')}
                  </button>
                </div>
              </div>
            )}

          </div>
        </header>

        {/* Dashboard Pages Context */}
        <div className="flex-1 overflow-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
          <div className="mx-auto max-w-7xl animate-in fade-in duration-300">
            <Outlet />
          </div>
        </div>
      </main>
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
    </div>
  );
};

