import React, { useState } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Store, QrCode, ArrowUpRight, Activity, X, Calendar, DollarSign, FileText, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { useI18n } from '@/src/i18n';

export default function Dashboard() {
  const { leads, booths, events, notes, addNote, deleteNote } = useStore();
  const { t, formatTime } = useI18n();
  const [newNoteText, setNewNoteText] = useState('');
  const [newExpenseText, setNewExpenseText] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [newExpenseEvent, setNewExpenseEvent] = useState('');

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    addNote({
      text: newNoteText,
      color: '#ffffff',
      isImportant: false,
      isExpense: false,
    });
    setNewNoteText('');
  };

  const handleAddExpense = () => {
    if (!newExpenseText.trim() || !newExpenseAmount.trim()) return;
    addNote({
      text: newExpenseText,
      color: '#ffffff',
      isImportant: false,
      isExpense: true,
      amount: newExpenseAmount,
      eventContext: newExpenseEvent,
    });
    setNewExpenseText('');
    setNewExpenseAmount('');
    setNewExpenseEvent('');
  };

  const qualifiedLeads = leads.filter(l => l.status === 'qualified').length;
  
  // Calculate Lead Status Distribution for Analysis
  const leadStatusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  let statusData = Object.entries(leadStatusCounts).map(([name, value]) => ({ name, value }));

  const STATUS_COLORS: Record<string, string> = {
    'new': '#6366f1',
    'contacted': '#f59e0b',
    'qualified': '#10b981',
    'lost': '#ef4444'
  };
  const PIE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#6366f1'];
  
  // Recent Leads
  const recentLeads = [...leads].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5);

  const tasksAndNotes = notes.filter(n => !n.isExpense);
  const expenses = notes.filter(n => n.isExpense);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">{t('dashboard.overview')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t('dashboard.overview.desc')}
          </p>
        </div>
        {leads.length > 0 && (
        <div className="mt-4 sm:mt-0 flex items-center gap-2 text-xs font-medium bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
          <Activity className="w-3.5 h-3.5" /> {t('dashboard.syncActive')}
        </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/dashboard/leads" className="block outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl">
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm hover:shadow-lg hover:-translate-y-1 hover:border-indigo-500/30 transition-all cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('dashboard.totalLeads')}</CardTitle>
              <Users className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{leads.length}</div>
              <p className="text-xs text-slate-500 mt-1 font-medium">{t('dashboard.clickView')}</p>
            </CardContent>
          </Card>
        </Link>
        
        <Link to="/dashboard/leads?status=qualified" className="block outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl">
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm hover:shadow-lg hover:-translate-y-1 hover:border-emerald-500/30 transition-all cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('dashboard.qualifiedLeads')}</CardTitle>
              <QrCode className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{qualifiedLeads}</div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center mt-1 font-medium">
                <ArrowUpRight className="w-3 h-3 mr-0.5" /> {t('dashboard.highPriority')}
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/dashboard/booths" className="block outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-xl">
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm hover:shadow-lg hover:-translate-y-1 hover:border-amber-500/30 transition-all cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('dashboard.activeBooths')}</CardTitle>
              <Store className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{booths.length}</div>
              <p className="text-xs text-slate-500 mt-1 font-medium">{t('dashboard.manageBooths')}</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/dashboard/events" className="block outline-none focus-visible:ring-2 focus-visible:ring-pink-500 rounded-xl">
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm hover:shadow-lg hover:-translate-y-1 hover:border-pink-500/30 transition-all cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('dashboard.events')}</CardTitle>
              <Calendar className="h-4 w-4 text-pink-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{events.length}</div>
              <p className="text-xs text-slate-500 mt-1 font-medium">{t('dashboard.upcomingEvents')}</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold">{t('dashboard.leadAnalysis')}</CardTitle>
            <CardDescription className="text-xs">{t('dashboard.pipeline')}</CardDescription>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <>
                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px'}} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {statusData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[entry.name] || PIE_COLORS[index % PIE_COLORS.length] }} />
                      <span className="truncate capitalize">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-sm text-slate-400">{t('analytics.noData')}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="lg:col-span-1">
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/20">
              <CardTitle className="text-sm font-bold">Recent Activity</CardTitle>
              <CardDescription className="text-xs">Latest leads captured</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {recentLeads.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {recentLeads.map((lead) => (
                    <div key={lead.id} className="p-3 sm:p-4 flex items-center justify-between hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex flex-shrink-0 items-center justify-center text-xs font-bold">
                          {lead.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{lead.name}</p>
                          <p className="text-xs text-slate-500 truncate">{lead.company} • {lead.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end flex-shrink-0 ml-2">
                        <span className={cn(
                          "text-[10px] px-2 py-0.5 rounded-full font-medium mb-1",
                          lead.status === 'new' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          lead.status === 'qualified' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        )}>
                          {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(lead.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-slate-500">
                  <p>No recent activity.</p>
                  <p className="text-xs mt-1">New captures will appear here instantly.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Notes and Expenses */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm h-full flex flex-col">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/20">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" /> Notes & Tasks
              </CardTitle>
              <CardDescription className="text-xs">Your personal reminders</CardDescription>
            </CardHeader>
            <CardContent className="p-4 flex flex-col gap-3 flex-1 overflow-y-auto min-h-[300px] max-h-[400px]">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a note..."
                  className="flex-1 text-sm bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 rounded-md px-3 py-2 outline-none transition-colors"
                  value={newNoteText}
                  onChange={e => setNewNoteText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                />
                <button onClick={handleAddNote} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-md transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {tasksAndNotes.length > 0 ? (
                tasksAndNotes.map((note) => (
                  <div 
                    key={note.id} 
                    className={cn(
                      "group relative p-3 rounded-lg shadow-sm border text-sm flex flex-col gap-1 transition-all",
                      note.isImportant ? "border-l-4 border-l-red-500 border-y-slate-200 border-r-slate-200 dark:border-y-slate-700 dark:border-r-slate-700" : "border-slate-200 dark:border-slate-700"
                    )}
                    style={{ backgroundColor: document.documentElement.classList.contains('dark') ? '#1e293b' : note.color || '#ffffff' }}
                  >
                    <div className="flex justify-between items-start">
                      <p className="pr-6 whitespace-pre-wrap text-slate-700 dark:text-slate-300 flex-1">{note.text}</p>
                      <button onClick={() => deleteNote(note.id)} className="p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(note.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-sm text-slate-500 h-full flex flex-col items-center justify-center">
                  <p>No notes or tasks.</p>
                  <p className="text-xs mt-1">Use the quick notes menu in the header to add one.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm h-full flex flex-col">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/20">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" /> Event Expenses
              </CardTitle>
              <CardDescription className="text-xs">Track costs per event</CardDescription>
            </CardHeader>
            <CardContent className="p-4 flex flex-col gap-3 flex-1 overflow-y-auto min-h-[300px] max-h-[400px]">
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Amount ($)"
                    className="w-24 text-sm bg-emerald-50 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 rounded-md px-3 py-2 outline-none transition-colors"
                    value={newExpenseAmount}
                    onChange={e => setNewExpenseAmount(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Event/Context"
                    className="flex-1 text-sm bg-emerald-50 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 rounded-md px-3 py-2 outline-none transition-colors"
                    value={newExpenseEvent}
                    onChange={e => setNewExpenseEvent(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Expense description..."
                    className="flex-1 text-sm bg-emerald-50 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 rounded-md px-3 py-2 outline-none transition-colors"
                    value={newExpenseText}
                    onChange={e => setNewExpenseText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddExpense()}
                  />
                  <button onClick={handleAddExpense} className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-md transition-colors">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {expenses.length > 0 ? (
                expenses.map((expense) => (
                  <div 
                    key={expense.id} 
                    className="group relative p-3 rounded-lg shadow-sm border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-900/10 text-sm flex flex-col gap-1 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="pr-6 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">${expense.amount || '0'}</span>
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">{expense.eventContext || 'General'}</span>
                        </div>
                        <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">{expense.text}</p>
                      </div>
                      <button onClick={() => deleteNote(expense.id)} className="p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-2">
                      {new Date(expense.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-sm text-slate-500 h-full flex flex-col items-center justify-center">
                  <p>No expenses logged.</p>
                  <p className="text-xs mt-1">Add expenses via the Quick Notes menu.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
