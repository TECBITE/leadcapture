import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppState, Event, Booth, Product, Lead, User, Note } from './types';
import { initAuth, googleSignIn, googleSignOut, getAccessToken, setAccessToken } from './auth';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '@/lib/storage';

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
  getProductName: (productId: string) => string;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const defaultEvents: Event[] = [
  { id: 'evt-1', name: 'Global Tech Summit 2026', date: '2026-09-15', location: 'San Francisco, CA', status: 'upcoming' },
  { id: 'evt-2', name: 'SaaS Expo', date: '2026-10-05', location: 'London, UK', status: 'upcoming' },
];

const defaultBooths: Booth[] = [
  {
    id: 'bth-1',
    eventId: 'evt-1',
    name: 'Acme Corp Main Booth',
    description: 'Showcasing our new AI platform',
    representative: 'Jane Doe',
    linkedProductIds: ['prd-1', 'prd-2'],
    formConfig: {
      requireName: true, requirePhone: true, requireCompany: true,
      requireDesignation: false, requireLocation: true, requireBudget: false,
      requireRequirement: false, requireProductInterest: true, requirePurchaseTimeline: false,
    },
  },
];

const defaultProducts: Product[] = [
  { id: 'prd-1', name: 'Enterprise AI Suite', description: 'Complete AI automation platform', fileUrl: 'https://example.com/catalog.pdf' },
  { id: 'prd-2', name: 'Analytics API', description: 'Real-time data engine', fileUrl: 'https://example.com/api.pdf' },
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [events, setEvents] = useState<Event[]>(() => loadFromStorage(STORAGE_KEYS.events, defaultEvents));
  const [booths, setBooths] = useState<Booth[]>(() => loadFromStorage(STORAGE_KEYS.booths, defaultBooths));
  const [products, setProducts] = useState<Product[]>(() => loadFromStorage(STORAGE_KEYS.products, defaultProducts));
  const [leads, setLeads] = useState<Lead[]>(() => loadFromStorage(STORAGE_KEYS.leads, []));
  const [webhookUrl, setWebhookUrlState] = useState<string>(() => localStorage.getItem(STORAGE_KEYS.webhookUrl) || '');
  const [notes, setNotes] = useState<Note[]>(() => loadFromStorage(STORAGE_KEYS.notes, []));

  // Persist data to localStorage
  useEffect(() => { saveToStorage(STORAGE_KEYS.events, events); }, [events]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.booths, booths); }, [booths]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.products, products); }, [products]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.leads, leads); }, [leads]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.notes, notes); }, [notes]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setAccessToken(token);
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
    const result = await googleSignIn();
    if (result) {
      setCurrentUser({ id: result.user.uid, name: result.user.displayName || 'User', email: result.user.email || '', role: 'owner' });
      setIsAuthenticated(true);
    }
  };

  const logout = async () => {
    await googleSignOut();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const setWebhookUrl = (url: string) => {
    localStorage.setItem(STORAGE_KEYS.webhookUrl, url);
    setWebhookUrlState(url);
  };

  const addEvent = (event: Omit<Event, 'id'>) => {
    const id = `evt-${Date.now()}`;
    setEvents(prev => [...prev, { ...event, id }]);
    return id;
  };

  const updateEvent = async (id: string, updates: Partial<Event>) => {
    let calendarEventId: string | undefined;
    setEvents(prev => {
      const existing = prev.find(e => e.id === id);
      calendarEventId = existing?.calendarEventId;
      return prev.map(e => e.id === id ? { ...e, ...updates } : e);
    });

    if (calendarEventId) {
      const token = await getAccessToken();
      if (token) {
        try {
          const existing = events.find(e => e.id === id);
          await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${calendarEventId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              summary: updates.name ?? existing?.name,
              location: updates.location ?? existing?.location,
              description: updates.description ?? existing?.description,
              start: { date: updates.date ?? existing?.date },
              end: { date: updates.date ?? existing?.date },
            }),
          });
        } catch (error) {
          console.error('Failed to update event in calendar', error);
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
            headers: { 'Authorization': `Bearer ${token}` },
          });
        } catch (error) {
          console.error('Failed to delete event from calendar', error);
        }
      }
    }
  };

  const addBooth = (booth: Omit<Booth, 'id'>) => {
    setBooths(prev => [...prev, { ...booth, id: `bth-${Date.now()}` }]);
  };

  const updateBooth = (id: string, updates: Partial<Booth>) => {
    setBooths(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const deleteBooth = (id: string) => {
    setBooths(prev => prev.filter(b => b.id !== id));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    setProducts(prev => [...prev, { ...product, id: `prd-${Date.now()}` }]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addNote = (note: Omit<Note, 'id' | 'createdAt'>) => {
    setNotes(prev => [{ ...note, id: `nt-${Date.now()}`, createdAt: new Date().toISOString() }, ...prev]);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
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
          headers: { 'Content-Type': 'application/json' },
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

  const getProductName = useCallback((productId: string) => {
    return products.find(p => p.id === productId)?.name ?? productId;
  }, [products]);

  const syncEventsToCalendar = async () => {
    const token = await getAccessToken();
    if (!token) return;

    try {
      const timeMin = new Date();
      timeMin.setMonth(timeMin.getMonth() - 1);
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin.toISOString())}&maxResults=50&orderBy=startTime&singleEvents=true`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const data = await res.json();

      if (data.items) {
        setEvents(prev => {
          const newEvents = [...prev];
          let updated = false;
          for (const item of data.items) {
            if (!newEvents.find(e => e.calendarEventId === item.id)) {
              const startDate = item.start.date || (item.start.dateTime ? item.start.dateTime.split('T')[0] : null);
              if (startDate) {
                newEvents.push({
                  id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                  name: item.summary || 'Untitled Event',
                  date: startDate,
                  location: item.location || '',
                  description: item.description || '',
                  status: 'upcoming',
                  calendarEventId: item.id,
                });
                updated = true;
              }
            }
          }
          return updated ? newEvents : prev;
        });
      }
    } catch (error) {
      console.error('Failed to pull events from calendar', error);
    }

    const unsynced = events.filter(e => !e.calendarEventId);
    for (const event of unsynced) {
      try {
        const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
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
          setEvents(prev => prev.map(e => e.id === event.id ? { ...e, calendarEventId: data.id } : e));
        }
      } catch (error) {
        console.error('Failed to sync event to calendar', error);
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
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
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
        setEvents(prev => prev.map(e => e.id === id ? { ...e, calendarEventId: data.id } : e));
      }
    } catch (error) {
      console.error('Failed to sync event to calendar', error);
    }
  };

  return (
    <StoreContext.Provider value={{
      currentUser: currentUser as User,
      isAuthenticated,
      login, logout,
      events, booths, products, leads, notes, webhookUrl,
      addEvent, updateEvent, deleteEvent,
      addBooth, updateBooth, deleteBooth,
      addProduct, updateProduct, deleteProduct,
      addLead, updateLeadStatus,
      addNote, updateNote, deleteNote,
      setWebhookUrl, syncEventsToCalendar, syncEventToCalendar,
      getProductName,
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
