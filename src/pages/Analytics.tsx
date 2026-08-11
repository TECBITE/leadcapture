import React, { useMemo, useState } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Activity, Users, TrendingUp, Calendar, Store, Filter } from 'lucide-react';

const COLORS = ['#4f46e5', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6'];

export default function Analytics() {
  const { leads, events, booths, products } = useStore();
  const [selectedEventId, setSelectedEventId] = useState<string>('all');

  // Compute overall stats
  const totalLeads = leads.length;
  const totalEvents = events.length;
  const totalBooths = booths.length;

  // Filter leads based on selected event
  const filteredLeads = useMemo(() => {
    if (selectedEventId === 'all') return leads;
    return leads.filter(l => l.eventId === selectedEventId);
  }, [leads, selectedEventId]);

  // Lead status distribution
  const statusData = useMemo(() => {
    const counts = filteredLeads.reduce((acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredLeads]);

  // Leads over time (by date)
  const timelineData = useMemo(() => {
    const counts = filteredLeads.reduce((acc, lead) => {
      const date = new Date(lead.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([date, count]) => ({ date, count })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [filteredLeads]);

  // Compare Events (Leads per event)
  const eventComparisonData = useMemo(() => {
    return events.map(event => {
      const eventLeads = leads.filter(l => l.eventId === event.id).length;
      return {
        name: event.name,
        leads: eventLeads
      };
    }).sort((a, b) => b.leads - a.leads);
  }, [events, leads]);

  // Compare Booths (Leads per booth)
  const boothComparisonData = useMemo(() => {
    let relevantBooths = booths;
    if (selectedEventId !== 'all') {
      relevantBooths = booths.filter(b => b.eventId === selectedEventId);
    }
    return relevantBooths.map(booth => {
      const boothLeads = leads.filter(l => l.boothId === booth.id).length;
      return {
        name: booth.name,
        leads: boothLeads
      };
    }).sort((a, b) => b.leads - a.leads);
  }, [booths, leads, selectedEventId]);

  // Products Interest (if we assume lead products represent interest, though leads don't currently track product arrays in types, 
  // they might track `interestedIn` or similar. Let's use lead notes or just mock it based on booth product counts for now, or just show product distribution by booth)
  const productsPerBoothData = useMemo(() => {
    return booths.map(booth => {
      const linkedProducts = booth.linkedProductIds?.length || 0;
      return {
        name: booth.name,
        products: linkedProducts
      }
    }).sort((a, b) => b.products - a.products).slice(0, 5);
  }, [booths]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Deep Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Comprehensive data insights comparing events, booths, and lead generation performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          <Select value={selectedEventId} onValueChange={setSelectedEventId}>
            <SelectTrigger className="w-[200px] bg-white dark:bg-slate-900">
              <SelectValue placeholder="Filter by Event" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events Overview</SelectItem>
              {events.map(e => (
                <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{filteredLeads.length}</div>
            <p className="text-xs text-slate-500 mt-1">From selected filter</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Events</CardTitle>
            <Calendar className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalEvents}</div>
            <p className="text-xs text-slate-500 mt-1">Total platform events</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Booths</CardTitle>
            <Store className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalBooths}</div>
            <p className="text-xs text-slate-500 mt-1">Across all events</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {filteredLeads.length > 0 ? Math.round((filteredLeads.filter(l => l.status === 'Hot').length / filteredLeads.length) * 100) : 0}%
            </div>
            <p className="text-xs text-slate-500 mt-1">Hot leads ratio</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 flex flex-col">
          <CardHeader>
            <CardTitle>Lead Generation Timeline</CardTitle>
            <CardDescription>Daily volume of leads captured</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            {timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 flex flex-col">
          <CardHeader>
            <CardTitle>Lead Quality Distribution</CardTitle>
            <CardDescription>Breakdown by lead status</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data available</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {selectedEventId === 'all' && (
          <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 flex flex-col">
            <CardHeader>
              <CardTitle>Event Comparison</CardTitle>
              <CardDescription>Total leads captured per event</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 min-h-[300px]">
              {eventComparisonData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={eventComparisonData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                    <XAxis type="number" axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="leads" fill="#8b5cf6" radius={[0, 4, 4, 0]} maxBarSize={40}>
                      {eventComparisonData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data available</div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className={selectedEventId === 'all' ? "shadow-sm border-slate-200/60 dark:border-slate-800/60 flex flex-col" : "shadow-sm border-slate-200/60 dark:border-slate-800/60 flex flex-col md:col-span-2"}>
          <CardHeader>
            <CardTitle>Booth Performance Comparison</CardTitle>
            <CardDescription>Top performing booths by leads generated</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            {boothComparisonData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={boothComparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="leads" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={60}>
                    {boothComparisonData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data available</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
