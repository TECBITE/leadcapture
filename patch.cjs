const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

code = code.replace(
  '  syncEventsToCalendar: () => Promise<void>;',
  '  syncEventsToCalendar: () => Promise<void>;\n  syncEventToCalendar: (id: string) => Promise<void>;'
);

code = code.replace(
  'addEvent, updateEvent, deleteEvent, addBooth, updateBooth, deleteBooth, addProduct, updateProduct, deleteProduct, addLead, updateLeadStatus, addNote, updateNote, deleteNote, setWebhookUrl, syncEventsToCalendar',
  'addEvent, updateEvent, deleteEvent, addBooth, updateBooth, deleteBooth, addProduct, updateProduct, deleteProduct, addLead, updateLeadStatus, addNote, updateNote, deleteNote, setWebhookUrl, syncEventsToCalendar, syncEventToCalendar'
);

const oldSyncFn = `  const syncEventsToCalendar = async () => {
    const token = await getAccessToken();
    if (!token) return;

    for (const event of events) {
      if (!event.calendarEventId) {
        try {
          const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
              'Authorization': \`Bearer \${token}\`,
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
  };`;

const newSyncFn = `  const syncEventsToCalendar = async () => {
    const token = await getAccessToken();
    if (!token) return;

    // 1. Pull events from Google Calendar
    try {
      const timeMin = new Date();
      timeMin.setMonth(timeMin.getMonth() - 1);
      
      const res = await fetch(\`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=\${encodeURIComponent(timeMin.toISOString())}&maxResults=50&orderBy=startTime&singleEvents=true\`, {
        headers: { 'Authorization': \`Bearer \${token}\` }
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
                  id: \`evt-\${Date.now()}-\${Math.random().toString(36).substr(2, 9)}\`,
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
              'Authorization': \`Bearer \${token}\`,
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
          'Authorization': \`Bearer \${token}\`,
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
  };`;

code = code.replace(oldSyncFn, newSyncFn);
fs.writeFileSync('src/store.tsx', code);
