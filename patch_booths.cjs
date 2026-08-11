const fs = require('fs');
let code = fs.readFileSync('src/pages/Booths.tsx', 'utf8');

code = code.replace(/Trash2, /g, 'Trash2, Pencil, ');

code = code.replace('const [isAdding, setIsAdding] = useState(false);', `const [isAdding, setIsAdding] = useState(false);
  const [editingBoothId, setEditingBoothId] = useState<string | null>(null);`);

const handleAddOld = `  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBooth.eventId || !newBooth.name) return;
    addBooth({
      eventId: newBooth.eventId,
      name: newBooth.name,
      description: newBooth.description,
      representative: newBooth.representative,
      logoUrl: newBooth.logoUrl,
      socialLinks: {
        website: newBooth.website,
        linkedin: newBooth.linkedin,
        twitter: newBooth.twitter,
        instagram: newBooth.instagram,
        whatsapp: newBooth.whatsapp,
      },
      formConfig: {
        requireName: true,
        requirePhone: true,
        requireCompany: true,
        requireDesignation: false,
        requireLocation: false,
        requireBudget: false,
        requireRequirement: false,
        requireProductInterest: true,
        requirePurchaseTimeline: false,
        themeColor: newBooth.themeColor,
      }
    });
    setNewBooth({ 
      eventId: '', name: '', description: '', representative: '',
      website: '', linkedin: '', twitter: '', instagram: '', whatsapp: '',
      logoUrl: '', themeColor: '#4f46e5'
    });
    setIsAdding(false);
  };`;

const handleAddNew = `  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBooth.eventId || !newBooth.name) return;
    
    if (editingBoothId) {
      const booth = booths.find(b => b.id === editingBoothId);
      updateBooth(editingBoothId, {
        eventId: newBooth.eventId,
        name: newBooth.name,
        description: newBooth.description,
        representative: newBooth.representative,
        logoUrl: newBooth.logoUrl,
        socialLinks: {
          website: newBooth.website,
          linkedin: newBooth.linkedin,
          twitter: newBooth.twitter,
          instagram: newBooth.instagram,
          whatsapp: newBooth.whatsapp,
        },
        formConfig: {
          ...(booth?.formConfig || {}),
          themeColor: newBooth.themeColor,
        }
      });
    } else {
      addBooth({
        eventId: newBooth.eventId,
        name: newBooth.name,
        description: newBooth.description,
        representative: newBooth.representative,
        logoUrl: newBooth.logoUrl,
        socialLinks: {
          website: newBooth.website,
          linkedin: newBooth.linkedin,
          twitter: newBooth.twitter,
          instagram: newBooth.instagram,
          whatsapp: newBooth.whatsapp,
        },
        formConfig: {
          requireName: true,
          requirePhone: true,
          requireCompany: true,
          requireDesignation: false,
          requireLocation: false,
          requireBudget: false,
          requireRequirement: false,
          requireProductInterest: true,
          requirePurchaseTimeline: false,
          themeColor: newBooth.themeColor,
        }
      });
    }
    
    setNewBooth({ 
      eventId: '', name: '', description: '', representative: '',
      website: '', linkedin: '', twitter: '', instagram: '', whatsapp: '',
      logoUrl: '', themeColor: '#4f46e5'
    });
    setIsAdding(false);
    setEditingBoothId(null);
  };

  const handleEdit = (booth: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setNewBooth({
      eventId: booth.eventId,
      name: booth.name,
      description: booth.description || '',
      representative: booth.representative || '',
      website: booth.socialLinks?.website || '',
      linkedin: booth.socialLinks?.linkedin || '',
      twitter: booth.socialLinks?.twitter || '',
      instagram: booth.socialLinks?.instagram || '',
      whatsapp: booth.socialLinks?.whatsapp || '',
      logoUrl: booth.logoUrl || '',
      themeColor: booth.formConfig?.themeColor || '#4f46e5'
    });
    setEditingBoothId(booth.id);
    setIsAdding(true);
  };`;

code = code.replace(handleAddOld, handleAddNew);

code = code.replace(`onClick={() => setIsAdding(false)}>`, `onClick={() => { setIsAdding(false); setEditingBoothId(null); setNewBooth({ eventId: '', name: '', description: '', representative: '', website: '', linkedin: '', twitter: '', instagram: '', whatsapp: '', logoUrl: '', themeColor: '#4f46e5' }); }}>`);
code = code.replace('<CardTitle>Add New Booth</CardTitle>', '<CardTitle>{editingBoothId ? "Edit Booth" : "Add New Booth"}</CardTitle>');
code = code.replace('<Button type="submit">Save Booth</Button>', '<Button type="submit">{editingBoothId ? "Update Booth" : "Save Booth"}</Button>');

const buttonsOld = `<Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => { e.stopPropagation(); deleteBooth(booth.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>`;
const buttonsNew = `<Button variant="ghost" size="icon" className="text-slate-400 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => handleEdit(booth, e)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => { e.stopPropagation(); deleteBooth(booth.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>`;

code = code.replace(buttonsOld, buttonsNew);

fs.writeFileSync('src/pages/Booths.tsx', code);
