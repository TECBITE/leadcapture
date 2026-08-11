const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const oldEventsCode = `  const updateEvent = (id: string, updates: Partial<Event>) => {
    setEvents(events.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };`;

const newEventsCode = `  const updateEvent = async (id: string, updates: Partial<Event>) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    
    // Sync to Google Calendar
    const event = events.find(e => e.id === id);
    if (event?.calendarEventId) {
      const token = await getAccessToken();
      if (token) {
        try {
          await fetch(\`https://www.googleapis.com/calendar/v3/calendars/primary/events/\${event.calendarEventId}\`, {
            method: 'PATCH',
            headers: {
              'Authorization': \`Bearer \${token}\`,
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
          await fetch(\`https://www.googleapis.com/calendar/v3/calendars/primary/events/\${event.calendarEventId}\`, {
            method: 'DELETE',
            headers: {
              'Authorization': \`Bearer \${token}\`,
            },
          });
        } catch (error) {
          console.error("Failed to delete event from calendar", error);
        }
      }
    }
  };`;

code = code.replace(oldEventsCode, newEventsCode);
fs.writeFileSync('src/store.tsx', code);
