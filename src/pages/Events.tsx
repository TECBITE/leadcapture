import React, { useState } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar, Plus, CalendarCheck, MapPin, Trash2, Pencil, LayoutGrid, LayoutList } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function Events() {
  const { events, currentUser, addEvent, deleteEvent, updateEvent, addBooth, syncEventsToCalendar, syncEventToCalendar, isAuthenticated, login } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid');
  
  const [newEvent, setNewEvent] = useState({ name: '', date: '', location: '', description: '', imageUrl: '', status: 'upcoming' as const });
  const [boothCount, setBoothCount] = useState(1);
  
  const [currentMonth, setCurrentMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.name || !newEvent.date) return;
    
    if (editingEventId) {
      updateEvent(editingEventId, newEvent);
    } else {
      const eventId = addEvent(newEvent);
      for (let i = 0; i < boothCount; i++) {
        addBooth({
          eventId,
          name: `Booth ${i + 1} for ${newEvent.name}`,
          representative: currentUser?.name || 'Unassigned',
        });
      }
    }

    setNewEvent({ name: '', date: '', location: '', description: '', imageUrl: '', status: 'upcoming' });
    setBoothCount(1);
    setEditingEventId(null);
    setIsAdding(false);
  };

  const handleEdit = (event: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setNewEvent({
      name: event.name,
      date: event.date,
      location: event.location,
      description: event.description || '',
      imageUrl: event.imageUrl || '',
      status: event.status
    });
    setEditingEventId(event.id);
    setIsAdding(true);
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleDateClick = (dateString: string) => {
    setNewEvent({ ...newEvent, date: dateString });
    setIsAdding(true);
  };

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
        <div>
          <h2 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Events</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your events and sync them with Google Calendar.
          </p>
        </div>
        <div className="flex gap-2">
          {isAuthenticated ? (
            <Button variant="outline" onClick={syncEventsToCalendar} className="bg-white/50 backdrop-blur-sm border-slate-200 shadow-sm font-medium h-10">
              <CalendarCheck className="mr-2 h-4 w-4 text-slate-500" />
              Sync Google Calendar
            </Button>
          ) : (
            <Button variant="outline" onClick={login} className="bg-white/50 backdrop-blur-sm border-slate-200 shadow-sm font-medium h-10">
              Sign in to Sync
            </Button>
          )}
          <Button onClick={() => setIsAdding(!isAdding)} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-medium h-10 px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Event
          </Button>
        </div>
      </div>

      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle>{editingEventId ? "Edit Event" : "Add New Event"}</CardTitle>
          </CardHeader>
          <form onSubmit={handleAdd}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Event Name</Label>
                  <Input required value={newEvent.name} onChange={e => setNewEvent({ ...newEvent, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" required value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input required value={newEvent.location} onChange={e => setNewEvent({ ...newEvent, location: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label>Booths to create automatically</Label>
                  <Input type="number" min="0" max="10" value={boothCount} onChange={e => setBoothCount(parseInt(e.target.value) || 0)} />
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label>Banner Image URL</Label>
                  <Input placeholder="https://..." value={newEvent.imageUrl} onChange={e => setNewEvent({ ...newEvent, imageUrl: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Description</Label>
                  <Input value={newEvent.description} onChange={e => setNewEvent({ ...newEvent, description: e.target.value })} />
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => { setIsAdding(false); setEditingEventId(null); setNewEvent({ name: '', date: '', location: '', description: '', imageUrl: '', status: 'upcoming' }); }}>Cancel</Button>
              <Button type="submit">Save Event</Button>
            </CardFooter>
          </form>
        </Card>
      )}

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('grid')}>
          <LayoutGrid className="mr-2 h-4 w-4" /> Grid View
        </Button>
        <Button variant={viewMode === 'calendar' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('calendar')}>
          <Calendar className="mr-2 h-4 w-4" /> Calendar View
        </Button>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id} className="flex flex-col overflow-hidden hover:shadow-md hover:border-indigo-500/50 transition-all group">
              {event.imageUrl && (
                <div className="h-32 w-full overflow-hidden">
                  <img src={event.imageUrl} alt={event.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              )}
              <CardHeader className={event.imageUrl ? "pt-4" : ""}>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{event.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={event.status === 'completed' ? 'secondary' : 'default'}>
                      {event.status}
                    </Badge>
                    <button onClick={(e) => handleEdit(event, e)} className="text-slate-400 hover:text-indigo-500 transition-colors opacity-0 group-hover:opacity-100">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); deleteEvent(event.id); }} className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(event.date).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {event.location}
                </div>
                {event.description && <p className="mt-2 text-xs line-clamp-2">{event.description}</p>}
              </CardContent>
              <CardFooter className="border-t pt-4 text-xs text-muted-foreground flex justify-between bg-slate-50 dark:bg-slate-900/50">
                <span>ID: {event.id}</span>
                {event.calendarEventId ? (
                  <span className="text-emerald-600 flex items-center gap-1"><CalendarCheck className="h-3 w-3" /> Synced</span>
                ) : isAuthenticated ? (
                  <Button variant="outline" size="sm" className="h-7 text-xs px-2 py-0" onClick={(e) => { e.stopPropagation(); syncEventToCalendar(event.id); }}>
                    Add to Calendar
                  </Button>
                ) : null}
              </CardFooter>
            </Card>
          ))}
          {events.length === 0 && (
            <div className="col-span-full p-8 text-center border rounded-lg border-dashed">
              <p className="text-muted-foreground">No events found. Add one to get started.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 overflow-x-auto">
          <div className="min-w-[700px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={prevMonth}>Previous</Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</Button>
                <Button variant="outline" size="sm" onClick={nextMonth}>Next</Button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-2 text-center font-medium text-sm text-slate-500 mb-2">
              <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {(() => {
                const year = currentMonth.getFullYear();
                const month = currentMonth.getMonth();
                const daysInMonth = getDaysInMonth(year, month);
                const firstDay = getFirstDayOfMonth(year, month);
                
                const cells = [];
                // Empty cells for days before the 1st
                for (let i = 0; i < firstDay; i++) {
                  cells.push(<div key={`empty-${i}`} className="min-h-[100px] border border-transparent p-2"></div>);
                }
                
                // Actual days
                for (let day = 1; day <= daysInMonth; day++) {
                  const date = new Date(year, month, day);
                  // Ensure local date string doesn't shift due to timezone
                  const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayEvents = events.filter(e => e.date === dateString);
                  const isToday = date.toDateString() === new Date().toDateString();
                  
                  cells.push(
                    <div 
                      key={day} 
                      onClick={() => handleDateClick(dateString)}
                      className={cn(
                        "min-h-[100px] border rounded-lg p-2 flex flex-col gap-1 transition-colors cursor-pointer",
                        isToday 
                          ? "bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800"
                          : "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      )}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className={cn(
                          "text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full",
                          isToday ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-400"
                        )}>
                          {day}
                        </span>
                        <Plus className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      
                      <div className="flex flex-col gap-1 overflow-y-auto max-h-[70px]">
                        {dayEvents.map(e => (
                          <div 
                            key={e.id} 
                            onClick={(ev) => ev.stopPropagation()}
                            className="text-[10px] bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 p-1.5 rounded truncate font-medium cursor-pointer hover:opacity-80 transition-opacity flex justify-between items-center group/event"
                            title={e.name}
                          >
                            <span className="truncate">{e.name}</span>
                            <button onClick={(ev) => { ev.stopPropagation(); deleteEvent(e.id); }} className="opacity-0 group-hover/event:opacity-100 text-red-500 hover:text-red-700">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                return cells;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
