import React, { useState } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Store, Plus, Settings2, Trash2, Pencil } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';

export default function Booths() {
  const { booths, events, products, addBooth, updateBooth, deleteBooth } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingBoothId, setEditingBoothId] = useState<string | null>(null);
  const [newBooth, setNewBooth] = useState({ 
    eventId: '', name: '', description: '', representative: '',
    website: '', linkedin: '', twitter: '', instagram: '', whatsapp: '',
    logoUrl: '', themeColor: '#4f46e5'
  });
  const [selectedBooth, setSelectedBooth] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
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
  };

  const handleConfigToggle = (boothId: string, field: string, value: boolean) => {
    const booth = booths.find(b => b.id === boothId);
    if (!booth || !booth.formConfig) return;
    updateBooth(boothId, {
      formConfig: { ...booth.formConfig, [field]: value }
    });
  };

  const handleProductLinkToggle = (boothId: string, productId: string, isLinked: boolean) => {
    const booth = booths.find(b => b.id === boothId);
    if (!booth) return;
    const currentLinked = booth.linkedProductIds || [];
    let newLinked = [...currentLinked];
    if (isLinked) {
      if (!newLinked.includes(productId)) newLinked.push(productId);
    } else {
      newLinked = newLinked.filter(id => id !== productId);
    }
    updateBooth(boothId, { linkedProductIds: newLinked });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Booths</h2>
          <p className="text-muted-foreground">Manage booths and configure custom lead capture forms.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)}>
          <Plus className="mr-2 h-4 w-4" />
          New Booth
        </Button>
      </div>

      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle>{editingBoothId ? "Edit Booth" : "Add New Booth"}</CardTitle>
          </CardHeader>
          <form onSubmit={handleAdd}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Select Event</Label>
                  <Select value={newBooth.eventId} onValueChange={(v) => setNewBooth({...newBooth, eventId: v})}>
                    <SelectTrigger><SelectValue placeholder="Event..." /></SelectTrigger>
                    <SelectContent>
                      {events.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Booth Name</Label>
                  <Input required value={newBooth.name} onChange={e => setNewBooth({ ...newBooth, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Representative</Label>
                  <Input required value={newBooth.representative} onChange={e => setNewBooth({ ...newBooth, representative: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Theme Color</Label>
                  <Input type="color" className="h-10 p-1" value={newBooth.themeColor} onChange={e => setNewBooth({ ...newBooth, themeColor: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Description</Label>
                  <Input value={newBooth.description} onChange={e => setNewBooth({ ...newBooth, description: e.target.value })} />
                </div>
                
                {/* Branding & Social */}
                <div className="space-y-2 col-span-2 pt-2 border-t">
                  <Label className="font-semibold text-base">Branding & Social Links (Optional)</Label>
                  <p className="text-xs text-muted-foreground">These will be displayed on the lead capture form.</p>
                </div>
                <div className="space-y-2">
                  <Label>Logo Image URL</Label>
                  <Input placeholder="https://..." value={newBooth.logoUrl} onChange={e => setNewBooth({ ...newBooth, logoUrl: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Website URL</Label>
                  <Input placeholder="https://..." value={newBooth.website} onChange={e => setNewBooth({ ...newBooth, website: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp Number</Label>
                  <Input placeholder="+123456789" value={newBooth.whatsapp} onChange={e => setNewBooth({ ...newBooth, whatsapp: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn URL</Label>
                  <Input placeholder="https://linkedin.com/..." value={newBooth.linkedin} onChange={e => setNewBooth({ ...newBooth, linkedin: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>X (Twitter) URL</Label>
                  <Input placeholder="https://x.com/..." value={newBooth.twitter} onChange={e => setNewBooth({ ...newBooth, twitter: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Instagram URL</Label>
                  <Input placeholder="https://instagram.com/..." value={newBooth.instagram} onChange={e => setNewBooth({ ...newBooth, instagram: e.target.value })} />
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => { setIsAdding(false); setEditingBoothId(null); setNewBooth({ eventId: '', name: '', description: '', representative: '', website: '', linkedin: '', twitter: '', instagram: '', whatsapp: '', logoUrl: '', themeColor: '#4f46e5' }); }}>Cancel</Button>
              <Button type="submit">{editingBoothId ? "Update Booth" : "Save Booth"}</Button>
            </CardFooter>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {booths.map((booth) => {
          const event = events.find(e => e.id === booth.eventId);
          const configFields = [
            { id: 'requireName', label: 'Name' },
            { id: 'requirePhone', label: 'Phone' },
            { id: 'requireCompany', label: 'Company' },
            { id: 'requireDesignation', label: 'Designation' },
            { id: 'requireLocation', label: 'Location' },
            { id: 'requireBudget', label: 'Budget' },
            { id: 'requireRequirement', label: 'Requirement' },
            { id: 'requireProductInterest', label: 'Product Interest' },
            { id: 'requirePurchaseTimeline', label: 'Purchase Timeline' },
          ];

          return (
            <Card key={booth.id} className="group flex flex-col overflow-hidden relative hover:shadow-md hover:border-indigo-500/50 transition-all cursor-pointer">
              <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: booth.formConfig?.themeColor || '#4f46e5' }} />
              <CardHeader className="pt-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-3">
                    {booth.logoUrl && (
                      <div className="w-10 h-10 rounded-full border bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                        <img src={booth.logoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-xl">{booth.name}</CardTitle>
                      <p className="text-sm text-slate-500 mt-1">{event?.name || 'Unknown Event'}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedBooth(booth.id)}>
                          <Settings2 className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Lead Form Configuration</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <p className="text-sm text-muted-foreground">Toggle fields that will be visible on the QR capture form for this booth.</p>
                          <div className="grid grid-cols-2 gap-4">
                            {configFields.map((field) => (
                              <div key={field.id} className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  id={`${booth.id}-${field.id}`}
                                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                                  checked={booth.formConfig?.[field.id as keyof typeof booth.formConfig] || false}
                                  onChange={(e) => handleConfigToggle(booth.id, field.id, e.target.checked)}
                                />
                                <Label htmlFor={`${booth.id}-${field.id}`}>{field.label}</Label>
                              </div>
                            ))}
                          </div>
                          
                          {products.length > 0 && (
                            <div className="pt-4 border-t mt-2">
                              <p className="text-sm font-semibold mb-2">Linked Products (Catalog)</p>
                              <p className="text-xs text-muted-foreground mb-3">Select specific products for this booth. Leave all unchecked to show all products.</p>
                              <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-2">
                                {products.map((product) => (
                                  <div key={product.id} className="flex items-center space-x-2">
                                    <input
                                      type="checkbox"
                                      id={`${booth.id}-prod-${product.id}`}
                                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                                      checked={(booth.linkedProductIds || []).includes(product.id)}
                                      onChange={(e) => handleProductLinkToggle(booth.id, product.id, e.target.checked)}
                                    />
                                    <Label htmlFor={`${booth.id}-prod-${product.id}`} className="truncate">{product.name}</Label>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <DialogFooter>
                          <Button type="button" onClick={() => setSelectedBooth(null)}>Done</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => handleEdit(booth, e)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => { e.stopPropagation(); deleteBooth(booth.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4" />
                  Rep: {booth.representative}
                </div>
                {booth.description && <p className="mt-2 text-xs">{booth.description}</p>}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
