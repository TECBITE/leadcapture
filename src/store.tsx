import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, Event, Booth, Product, Lead, User, Note } from './types';
import { initAuth, googleSignIn, googleSignOut, getAccessToken } from './auth';

interface StoreContextType extends AppState {
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  addEvent: (event: Omit<Event, 'id'>) => string;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addBooth: (booth: Omit<Booth, 'id'>) => void;
  updateBooth: (id: string, booth: Partial<Booth>) => void;
  deleteBooth: (id: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addLead: (lead: Omit<Lead, 'id' | 'timestamp'>) => Promise<void>;
  updateLeadStatus: (id: string, status: Lead['status']) => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt'>) => void;
  updateNote: (id: string, note: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  setWebhookUrl: (url: string) => void;
  syncEventsToCalendar: () => Promise<void>;
  syncEventToCalendar: (id: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Initial mock data
const initialEvents: Event[] = [
  { id: 'evt-1', name: 'Global Tech Summit 2026', date: '2026-09-15', location: 'San Francisco, CA', status: 'upcoming' },
  { id: 'evt-2', name: 'SaaS Expo', date: '2026-10-05', location: 'London, UK', status: 'upcoming' },
];

const initialBooths: Booth[] = [
  { 
    id: 'bth-1', 
    eventId: 'evt-1', 
    name: 'Acme Corp Main Booth', 
    description: 'Showcasing our new AI platform', 
    representative: 'Jane Doe',
    linkedProductIds: ['prd-1', 'prd-2'],
    formConfig: {
      requireName: true,
      requirePhone: true,
      requireCompany: true,
      requireDesignation: false,
      requireLocation: true,
      requireBudget: false,
      requireRequirement: false,
      requireProductInterest: true,
      requirePurchaseTimeline: false,
    }
  },
];

const initialProducts: Product[] = [
  { id: 'prd-1', name: 'Enterprise AI Suite', description: 'Complete AI automation platform', fileUrl: 'https://example.com/catalog.pdf' },
  { id: 'prd-2', name: 'Analytics API', description: 'Real-time data engine', fileUrl: 'https://example.com/api.pdf' },
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [booths, setBooths] = useState<Booth[]>(initialBooths);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [webhookUrl, setWebhookUrlState] = useState<string>(localStorage.getItem('gasWebhookUrl') || '');

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setCurrentUser({ id: user.uid, name: user.displayName || 'User', email: user.email || '', role: 'owner' });
        setIsAuthenticated(true);
      },
      () => {
        setCurrentUser(null);
        setIsAuthenticated(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      await googleSignIn();
    } catch (error) {
      console.error(error);
    }
  };

  const logout = async () => {
    await googleSignOut();
  };

  const [notes, setNotes] = useState<Note[]>(() => {
    try { return JSON.parse(localStorage.getItem('user_notes') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('user_notes', JSON.stringify(notes));
  }, [notes]);

  const setWebhookUrl = (url: string) => {
    localStorage.setItem('gasWebhookUrl', url);
    setWebhookUrlState(url);
  };

  const addEvent = (event: Omit<Event, 'id'>) => {
    const id = `evt-${Date.now()}`;
    setEvents([...events, { ...event, id }]);
    return id;
  };

  const updateEvent = async (id: string, updates: Partial<Event>) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    
    // Sync to Google Calendar
    const event = events.find(e => e.id === id);
    if (event?.calendarEventId) {
      const token = await getAccessToken();
      if (token) {
        try {
          await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${event.calendarEventId}`, {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              summary: updates.name !== undefined ? updates.name : event.name,
              location: updates.location !== undefined ? updates.location : event.location,
              description: updates.description !== undefined ? updates.description : event.description,
              start: updates.date ? { date: updates.date } : { date: event.date },
              end: updates.date ? { date: updates.date } : { date: event.date },
            }),
          });
        } catch (error) {
          console.error("Failed to update event in calendar", error);
        }
      }
    }
  };

  const deleteEvent = async (id: string) => {
    const event = events.find(e => e.id === id);
    setEvents(prev => prev.filter(e => e.id !== id));
    setBooths(prev => prev.filter(b => b.eventId !== id));
    
    if (event?.calendarEventId) {
      const token = await getAccessToken();
      if (token) {
        try {
          await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${event.calendarEventId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
        } catch (error) {
          console.error("Failed to delete event from calendar", error);
        }
      }
    }
  };

  const addBooth = (booth: Omit<Booth, 'id'>) => {
    setBooths([...booths, { ...booth, id: `bth-${Date.now()}` }]);
  };

  const updateBooth = (id: string, updates: Partial<Booth>) => {
    setBooths(booths.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const deleteBooth = (id: string) => {
    setBooths(booths.filter(b => b.id !== id));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    setProducts([...products, { ...product, id: `prd-${Date.now()}` }]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const addNote = (note: Omit<Note, 'id' | 'createdAt'>) => {
    setNotes([{ ...note, id: `nt-${Date.now()}`, createdAt: new Date().toISOString() }, ...notes]);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(notes.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const addLead = async (leadData: Omit<Lead, 'id' | 'timestamp'>) => {
    const newLead: Lead = {
      ...leadData,
      id: `ld-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    
    setLeads(prev => [newLead, ...prev]);

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newLead),
        });
      } catch (error) {
        console.error('Failed to send lead to webhook:', error);
      }
    }
  };

  const updateLeadStatus = (id: string, status: Lead['status']) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const syncEventsToCalendar = async () => {
    const token = await getAccessToken();
    if (!token) return;

    // 1. Pull events from Google Calendar
    try {
      const timeMin = new Date();
      timeMin.setMonth(timeMin.getMonth() - 1);
      
      const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin.toISOString())}&maxResults=50&orderBy=startTime&singleEvents=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.items) {
        setEvents(prev => {
          const newEvents = [...prev];
          let updated = false;
          
          for (const item of data.items) {
            const existing = newEvents.find(e => e.calendarEventId === item.id);
            if (!existing) {
              const startDate = item.start.date || (item.start.dateTime ? item.start.dateTime.split('T')[0] : null);
              if (startDate) {
                newEvents.push({
                  id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                  name: item.summary || 'Untitled Event',
                  date: startDate,
                  location: item.location || '',
                  description: item.description || '',
                  status: 'upcoming',
                  calendarEventId: item.id
                });
                updated = true;
              }
            }
          }
          return updated ? newEvents : prev;
        });
      }
    } catch (error) {
      console.error("Failed to pull events from calendar", error);
    }

    // 2. Push unsynced local events
    for (const event of events) {
      if (!event.calendarEventId) {
        try {
          const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              summary: event.name,
              location: event.location,
              description: event.description || 'Synced from LeadCapture App',
              start: { date: event.date },
              end: { date: event.date },
            }),
          });
          const data = await res.json();
          if (data.id) {
            updateEvent(event.id, { calendarEventId: data.id });
          }
        } catch (error) {
          console.error("Failed to sync event to calendar", error);
        }
      }
    }
  };

  const syncEventToCalendar = async (id: string) => {
    const token = await getAccessToken();
    if (!token) return;
    
    const event = events.find(e => e.id === id);
    if (!event || event.calendarEventId) return;

    try {
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: event.name,
          location: event.location,
          description: event.description || 'Synced from LeadCapture App',
          start: { date: event.date },
          end: { date: event.date },
        }),
      });
      const data = await res.json();
      if (data.id) {
        updateEvent(event.id, { calendarEventId: data.id });
      }
    } catch (error) {
      console.error("Failed to sync event to calendar", error);
    }
  };

  return (
    <StoreContext.Provider value={{
      currentUser: currentUser as User,
      isAuthenticated,
      login,
      logout,
      events, booths, products, leads, notes, webhookUrl,
      addEvent, updateEvent, deleteEvent, addBooth, updateBooth, deleteBooth, addProduct, updateProduct, deleteProduct, addLead, updateLeadStatus, addNote, updateNote, deleteNote, setWebhookUrl, syncEventsToCalendar, syncEventToCalendar
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
