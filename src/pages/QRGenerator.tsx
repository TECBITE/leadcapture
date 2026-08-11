import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download } from 'lucide-react';

export default function QRGenerator() {
  const { events, booths } = useStore();
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedBoothId, setSelectedBoothId] = useState<string>('');
  const [qrUrl, setQrUrl] = useState<string>('');
  
  const componentRef = useRef<HTMLDivElement>(null);

  const filteredBooths = booths.filter(b => b.eventId === selectedEventId);
  const selectedEvent = events.find(e => e.id === selectedEventId);
  const selectedBooth = booths.find(b => b.id === selectedBoothId);

  const generateQR = () => {
    if (!selectedEventId || !selectedBoothId) return;
    
    const baseUrl = window.location.origin;
    const url = `${baseUrl}/form?event=${selectedEventId}&booth=${selectedBoothId}`;
    setQrUrl(url);
  };

  const downloadQR = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;
    
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_Booth_${selectedBoothId}.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">QR Generator & Print Cards</h2>
        <p className="text-muted-foreground">
          Generate dynamic QR codes and printable event cards for your booths.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Select the event and booth to route visitors to.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Event</Label>
              <Select value={selectedEventId} onValueChange={(val) => {
                setSelectedEventId(val);
                setSelectedBoothId('');
                setQrUrl('');
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select event..." />
                </SelectTrigger>
                <SelectContent>
                  {events.map(event => (
                    <SelectItem key={event.id} value={event.id}>{event.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Booth</Label>
              <Select value={selectedBoothId} onValueChange={(val) => {
                setSelectedBoothId(val);
                setQrUrl('');
              }} disabled={!selectedEventId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select booth..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredBooths.map(booth => (
                    <SelectItem key={booth.id} value={booth.id}>{booth.name}</SelectItem>
                  ))}
                  {filteredBooths.length === 0 && (
                    <SelectItem value="none" disabled>No booths available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={generateQR} disabled={!selectedEventId || !selectedBoothId} className="w-full">
              Generate Printable Card
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview & Export</CardTitle>
            <CardDescription>Your printable card will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            {qrUrl && selectedEvent && selectedBooth ? (
              <div className="w-full space-y-4">
                <div 
                  ref={componentRef}
                  className="bg-white rounded-xl shadow-sm border p-8 flex flex-col items-center justify-center text-center space-y-6 print:shadow-none print:border-none print:w-[800px] print:h-[1000px] print:justify-center mx-auto"
                >
                  <div className="space-y-2">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{selectedEvent.name}</h1>
                    <p className="text-slate-500 font-medium">{new Date(selectedEvent.date).toLocaleDateString()} • {selectedEvent.location}</p>
                  </div>
                  
                  <div className="my-6 p-4 bg-white rounded-xl shadow-lg border">
                    <QRCodeSVG 
                      id="qr-code-svg"
                      value={qrUrl} 
                      size={240}
                      level="H"
                      includeMargin={true}
                      fgColor={selectedBooth.formConfig?.themeColor || '#000000'}
                      imageSettings={selectedBooth.logoUrl ? {
                        src: selectedBooth.logoUrl,
                        x: undefined,
                        y: undefined,
                        height: 48,
                        width: 48,
                        excavate: true,
                      } : undefined}
                    />
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-slate-800">{selectedBooth.name}</h2>
                    <p className="text-slate-600">Scan to connect with {selectedBooth.representative}</p>
                  </div>
                  
                  <div className="pt-8 border-t w-full">
                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Powered by LeadCapture</p>
                  </div>
                </div>
                
                <div className="w-full space-y-2">
                  <Label>Public Form URL</Label>
                  <div className="flex gap-2">
                    <Input readOnly value={qrUrl} />
                    <Button variant="outline" onClick={() => navigator.clipboard.writeText(qrUrl)}>
                      Copy
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                <p>Configure event and booth to generate a card.</p>
              </div>
            )}
          </CardContent>
          {qrUrl && (
            <CardFooter className="flex gap-2">
              <Button variant="secondary" onClick={downloadQR} className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                QR Only
              </Button>
              <Button onClick={() => {
                window.print();
              }} className="flex-1">
                <Printer className="w-4 h-4 mr-2" />
                Print Card
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
}
