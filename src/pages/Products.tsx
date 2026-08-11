import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, Plus, Upload, Download, Trash2, Camera, Sparkles, Loader2, List, LayoutGrid, Edit } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Product } from '../types';

export default function Products() {
  const { products, booths, addProduct, updateProduct, deleteProduct } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', fileUrl: '', imageUrl: '', address: '' });
  const [viewMode, setViewMode] = useState<'card' | 'table'>('table');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const aiImageInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name) return;
    addProduct(newProduct);
    setNewProduct({ name: '', description: '', fileUrl: '', imageUrl: '', address: '' });
    setIsAdding(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name) return;
    updateProduct(editingProduct.id, editingProduct);
    setEditingProduct(null);
  };

  const handleExport = () => {
    const headers = 'id,name,description,fileUrl,imageUrl,address\n';
    const csvContent = products.map(p => 
      `"${p.id}","${p.name.replace(/"/g, '""')}","${(p.description||'').replace(/"/g, '""')}","${p.fileUrl||''}","${p.imageUrl||''}","${(p.address||'').replace(/"/g, '""')}"`
    ).join('\n');

    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      // Skip header
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)?.map(val => val.replace(/(^"|"$)/g, '').replace(/""/g, '"'));
        if (parts && parts.length >= 2) {
          addProduct({
            name: parts[1] || 'Imported Product',
            description: parts[2] || '',
            fileUrl: parts[3] || '',
            imageUrl: parts[4] || '',
            address: parts[5] || '',
          });
        }
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleAiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsGenerating(true);
    setIsAdding(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const result = evt.target?.result as string;
        const base64Data = result.split(',')[1];
        
        // Use placeholder image immediately to show we caught it
        setNewProduct(prev => ({ ...prev, imageUrl: result }));

        const response = await fetch('/api/generate-catalog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            imageBase64: base64Data,
            mimeType: file.type
          }),
        });

        if (!response.ok) throw new Error('Failed to generate');
        
        const data = await response.json();
        
        setNewProduct(prev => ({
          ...prev,
          name: data.name || prev.name,
          description: data.description || prev.description,
        }));
      } catch (error) {
        console.error("AI Generation failed", error);
      } finally {
        setIsGenerating(false);
        if (aiImageInputRef.current) aiImageInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Products & Catalogs</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your product offerings and digital catalogs.</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-md border border-slate-200 dark:border-slate-700 mr-2 shadow-sm">
            <Button 
              variant={viewMode === 'table' ? 'secondary' : 'ghost'} 
              size="sm" 
              className={`h-8 px-2 ${viewMode === 'table' ? 'shadow-sm text-indigo-600' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button 
              variant={viewMode === 'card' ? 'secondary' : 'ghost'} 
              size="sm" 
              className={`h-8 px-2 ${viewMode === 'card' ? 'shadow-sm text-indigo-600' : ''}`}
              onClick={() => setViewMode('card')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          <input type="file" accept=".csv" className="hidden" ref={fileInputRef} onChange={handleImport} />
          <input type="file" accept="image/*" className="hidden" ref={aiImageInputRef} onChange={handleAiImageUpload} />
          <Button variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 hover:text-indigo-800 shadow-sm" onClick={() => aiImageInputRef.current?.click()}>
            <Sparkles className="mr-2 h-4 w-4" />
            AI Catalog via Image
          </Button>
          <Button variant="outline" className="shadow-sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Button variant="outline" className="shadow-sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => setIsAdding(!isAdding)} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
            <Plus className="mr-2 h-4 w-4" />
            New Product
          </Button>
        </div>
      </div>

      {isAdding && (
        <Card className="border-indigo-100 dark:border-indigo-900/30 relative overflow-hidden">
          {isGenerating && (
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
              <p className="text-indigo-900 dark:text-indigo-200 font-medium animate-pulse">Extracting product details with AI...</p>
            </div>
          )}
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Add New Product 
              {isGenerating && <span className="text-xs font-normal text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full flex items-center"><Sparkles className="w-3 h-3 mr-1"/> AI Active</span>}
            </CardTitle>
          </CardHeader>
          <form onSubmit={handleAdd}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <Label>Product Name</Label>
                  <Input required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <Label>Catalog Link (PDF/Video URL)</Label>
                  <Input type="url" value={newProduct.fileUrl} onChange={e => setNewProduct({ ...newProduct, fileUrl: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Image URL</Label>
                  <Input type="url" value={newProduct.imageUrl} onChange={e => setNewProduct({ ...newProduct, imageUrl: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Description</Label>
                  <Input value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Address / Contact Details</Label>
                  <Input value={newProduct.address} onChange={e => setNewProduct({ ...newProduct, address: e.target.value })} />
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit">Save Product</Button>
            </CardFooter>
          </form>
        </Card>
      )}

      {viewMode === 'table' ? (
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <CardContent className="p-0">
            <div className="rounded-md border-0">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Image</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Name</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Description</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Catalog</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                        No products found. Click "New Product" to add one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((product) => (
                      <TableRow key={product.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                        <TableCell>
                          {product.imageUrl ? (
                            <div className="h-10 w-10 rounded-md overflow-hidden bg-slate-100">
                              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                            </div>
                          ) : (
                            <div className="h-10 w-10 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                              <Package className="h-5 w-5 text-slate-400" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="max-w-[200px] truncate text-slate-500">{product.description}</TableCell>
                        <TableCell>
                          {product.fileUrl ? (
                            <a href={product.fileUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-sm font-medium">
                              View Link
                            </a>
                          ) : (
                            <span className="text-slate-400 text-sm">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => setEditingProduct(product)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" onClick={() => deleteProduct(product.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col overflow-hidden hover:shadow-md hover:border-indigo-500/50 transition-all group">
              {product.imageUrl && (
                <div className="h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                </div>
              )}
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{product.name}</CardTitle>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-indigo-600" onClick={(e) => { e.stopPropagation(); setEditingProduct(product); }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={(e) => { e.stopPropagation(); deleteProduct(product.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {product.description && <p>{product.description}</p>}
                {product.address && <p className="text-xs mt-2 border-t pt-2">Address: {product.address}</p>}
              </CardContent>
              <CardFooter className="border-t pt-4">
                {product.fileUrl ? (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={product.fileUrl} target="_blank" rel="noopener noreferrer">View Catalog</a>
                  </Button>
                ) : (
                  <p className="text-xs text-muted-foreground w-full text-center">No catalog available</p>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Product Dialog */}
      <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <form onSubmit={handleEditSubmit}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label>Product Name</Label>
                  <Input 
                    required 
                    value={editingProduct.name} 
                    onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Catalog Link (PDF/Video URL)</Label>
                  <Input 
                    type="url" 
                    value={editingProduct.fileUrl || ''} 
                    onChange={e => setEditingProduct({ ...editingProduct, fileUrl: e.target.value })} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input 
                    type="url" 
                    value={editingProduct.imageUrl || ''} 
                    onChange={e => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input 
                    value={editingProduct.description || ''} 
                    onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Address / Contact Details</Label>
                  <Input 
                    value={editingProduct.address || ''} 
                    onChange={e => setEditingProduct({ ...editingProduct, address: e.target.value })} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingProduct(null)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
