import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, LayoutGrid, List } from 'lucide-react';
import { useI18n } from '@/src/i18n';

export default function Leads() {
  const { leads, updateLeadStatus, getProductName } = useStore();
  const { t, formatDate } = useI18n();
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<string>(() => searchParams.get('status') || 'all');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  useEffect(() => {
    const status = searchParams.get('status');
    if (status) setStatusFilter(status);
  }, [searchParams]);

  const getStatusLabel = (status: string) => {
    const key = `leads.status.${status}` as 'leads.status.new';
    return t(key);
  };

  const filteredLeads = statusFilter === 'all' 
    ? leads 
    : leads.filter(l => l.status === statusFilter);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new': return <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 shadow-none">{getStatusLabel('new')}</Badge>;
      case 'contacted': return <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 shadow-none">{getStatusLabel('contacted')}</Badge>;
      case 'qualified': return <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 shadow-none">{getStatusLabel('qualified')}</Badge>;
      case 'lost': return <Badge className="bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 shadow-none">{getStatusLabel('lost')}</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleExportCSV = () => {
    if (filteredLeads.length === 0) return;
    
    const headers = Object.keys(filteredLeads[0]).join(',');
    const csvRows = filteredLeads.map(lead => {
      return Object.values(lead).map(value => {
        // Escape quotes and wrap in quotes for CSV safety
        const stringValue = String(value).replace(/"/g, '""');
        return `"${stringValue}"`;
      }).join(',');
    });
    
    const csvContent = [headers, ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100">{t('leads.title')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('leads.desc')}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-md border mr-2 shadow-sm">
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px] shadow-sm">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('leads.allStatuses')}</SelectItem>
              <SelectItem value="new">{getStatusLabel('new')}</SelectItem>
              <SelectItem value="contacted">{getStatusLabel('contacted')}</SelectItem>
              <SelectItem value="qualified">{getStatusLabel('qualified')}</SelectItem>
              <SelectItem value="lost">{getStatusLabel('lost')}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExportCSV} className="shadow-sm">
            <Download className="mr-2 h-4 w-4" />
            {t('leads.export')}
          </Button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-sm font-bold">Recent Captures</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="rounded-md border-0">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Date</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Name</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Company</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Product Interest</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No leads found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLeads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDate(lead.timestamp)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {lead.name}
                          <div className="text-xs text-muted-foreground font-normal">{lead.email}</div>
                          <div className="text-xs text-muted-foreground font-normal">{lead.phone}</div>
                        </TableCell>
                        <TableCell>{lead.company}</TableCell>
                        <TableCell>
                          <span className="truncate block max-w-[150px]">{lead.productInterest ? getProductName(lead.productInterest) : 'General'}</span>
                        </TableCell>
                        <TableCell>{getStatusBadge(lead.status)}</TableCell>
                        <TableCell className="text-right">
                          <Select 
                            defaultValue={lead.status} 
                            onValueChange={(val: any) => updateLeadStatus(lead.id, val)}
                          >
                            <SelectTrigger className="w-[120px] ml-auto h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="contacted">Contacted</SelectItem>
                              <SelectItem value="qualified">Qualified</SelectItem>
                              <SelectItem value="lost">Lost</SelectItem>
                            </SelectContent>
                          </Select>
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
          {filteredLeads.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-dashed rounded-xl">
              <p className="text-muted-foreground">No leads found.</p>
            </div>
          ) : (
            filteredLeads.map(lead => (
              <Card key={lead.id} className="flex flex-col hover:shadow-md hover:border-indigo-500/50 transition-all cursor-pointer">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{lead.name}</CardTitle>
                      <CardDescription>{lead.company}</CardDescription>
                    </div>
                    {getStatusBadge(lead.status)}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-3 pt-2 text-sm">
                  <div className="grid grid-cols-1 gap-1 text-slate-600">
                    <p className="truncate">📧 {lead.email}</p>
                    {lead.phone && <p>📞 {lead.phone}</p>}
                    {lead.designation && <p>💼 {lead.designation}</p>}
                    {lead.city && <p>📍 {lead.city}, {lead.country}</p>}
                  </div>
                  {(lead.productInterest || lead.requirement) && (
                    <div className="pt-3 border-t">
                      {lead.productInterest && <p className="font-medium text-slate-900 truncate">Interest: {lead.productInterest}</p>}
                      {lead.requirement && <p className="text-slate-500 line-clamp-2 mt-1">{lead.requirement}</p>}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="border-t bg-slate-50 pt-3 pb-3">
                  <div className="w-full flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{new Date(lead.timestamp).toLocaleDateString()}</span>
                    <Select 
                      defaultValue={lead.status} 
                      onValueChange={(val: any) => updateLeadStatus(lead.id, val)}
                    >
                      <SelectTrigger className="w-[110px] h-8 text-xs bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
