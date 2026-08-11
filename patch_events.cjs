const fs = require('fs');
let code = fs.readFileSync('src/pages/Events.tsx', 'utf8');

// Add Pencil to lucide-react imports
code = code.replace(/Trash2, /g, 'Trash2, Pencil, ');

// Add editingEventId and updateEvent from store
code = code.replace('deleteEvent, addBooth,', 'deleteEvent, updateEvent, addBooth,');

code = code.replace('const [isAdding, setIsAdding] = useState(false);', `const [isAdding, setIsAdding] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);`);

const handleAddOld = `  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.name || !newEvent.date) return;
    
    const eventId = addEvent(newEvent);
    
    for (let i = 0; i < boothCount; i++) {
      addBooth({
        eventId,
        name: \`Booth \${i + 1} for \${newEvent.name}\`,
        representative: currentUser?.name || 'Unassigned',
      });
    }
    setNewEvent({ name: '', date: '', location: '', description: '', imageUrl: '', status: 'upcoming' });
    setBoothCount(1);
    setIsAdding(false);
  };`;

const handleAddNew = `  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.name || !newEvent.date) return;
    
    if (editingEventId) {
      updateEvent(editingEventId, newEvent);
    } else {
      const eventId = addEvent(newEvent);
      for (let i = 0; i < boothCount; i++) {
        addBooth({
          eventId,
          name: \`Booth \${i + 1} for \${newEvent.name}\`,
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
  };`;

code = code.replace(handleAddOld, handleAddNew);

code = code.replace('Cancel</Button>', `Cancel</Button>`);
code = code.replace(`onClick={() => setIsAdding(false)}>`, `onClick={() => { setIsAdding(false); setEditingEventId(null); setNewEvent({ name: '', date: '', location: '', description: '', imageUrl: '', status: 'upcoming' }); }}>`);
code = code.replace('<CardTitle>Add New Event</CardTitle>', '<CardTitle>{editingEventId ? "Edit Event" : "Add New Event"}</CardTitle>');

const buttonsOld = `<button onClick={(e) => { e.stopPropagation(); deleteEvent(event.id); }} className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>`;
const buttonsNew = `<button onClick={(e) => handleEdit(event, e)} className="text-slate-400 hover:text-indigo-500 transition-colors opacity-0 group-hover:opacity-100">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); deleteEvent(event.id); }} className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>`;

code = code.replace(buttonsOld, buttonsNew);

fs.writeFileSync('src/pages/Events.tsx', code);
