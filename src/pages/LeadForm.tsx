import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Globe, Linkedin, Twitter, Instagram, MessageCircle } from 'lucide-react';

export default function LeadForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { events, booths, products, addLead } = useStore();
  
  const eventId = searchParams.get('event');
  const boothId = searchParams.get('booth');

  const event = events.find(e => e.id === eventId);
  const booth = booths.find(b => b.id === boothId);
  
  // Use linked products if specified, otherwise show all global products
  const boothProducts = booth?.linkedProductIds && booth.linkedProductIds.length > 0 
    ? products.filter(p => booth.linkedProductIds!.includes(p.id))
    : products;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', company: '', designation: '', 
    country: '', state: '', city: '', budget: '', requirement: '', 
    productInterest: '', purchaseTimeline: '', notes: '', consent: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !boothId || !formData.consent) return;
    
    setIsSubmitting(true);
    
    try {
      await addLead({
        eventId,
        boothId,
        ...formData,
        qrSource: window.location.href,
        salesperson: booth?.representative || 'Unassigned',
        status: 'new'
      });
      setIsSuccess(true);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!event || !booth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Invalid Link</CardTitle>
            <CardDescription>This lead capture link appears to be invalid or expired.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const themeColor = booth.formConfig?.themeColor || '#4f46e5';

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4" style={{ backgroundColor: `${themeColor}10` }}>
        <Card className="w-full max-w-md text-center border-none shadow-xl overflow-hidden">
          <div className="h-2 w-full" style={{ backgroundColor: themeColor }} />
          <CardHeader className="pt-8">
            <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">Thank You!</CardTitle>
            <CardDescription className="text-base mt-2">
              Your information has been received. 
              {formData.productInterest && ' The product catalog will be sent to your email shortly.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {booth.socialLinks && (
              <div className="mt-6">
                <p className="text-sm font-medium text-slate-500 mb-4 uppercase tracking-widest">Follow us to stay updated</p>
                <div className="flex justify-center gap-4">
                  {booth.socialLinks.website && <a href={booth.socialLinks.website} target="_blank" rel="noreferrer" className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><Globe className="w-5 h-5 text-slate-700" /></a>}
                  {booth.socialLinks.linkedin && <a href={booth.socialLinks.linkedin} target="_blank" rel="noreferrer" className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><Linkedin className="w-5 h-5 text-[#0A66C2]" /></a>}
                  {booth.socialLinks.twitter && <a href={booth.socialLinks.twitter} target="_blank" rel="noreferrer" className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><Twitter className="w-5 h-5 text-[#1DA1F2]" /></a>}
                  {booth.socialLinks.instagram && <a href={booth.socialLinks.instagram} target="_blank" rel="noreferrer" className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><Instagram className="w-5 h-5 text-[#E1306C]" /></a>}
                  {booth.socialLinks.whatsapp && <a href={`https://wa.me/${booth.socialLinks.whatsapp}`} target="_blank" rel="noreferrer" className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><MessageCircle className="w-5 h-5 text-[#25D366]" /></a>}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="pb-8">
            <Button className="w-full h-12 text-md font-medium" style={{ backgroundColor: themeColor }} onClick={() => window.location.reload()}>
              Submit Another Response
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex py-12 justify-center p-4 transition-colors" style={{ backgroundColor: `${themeColor}08` }}>
      <Card className="w-full max-w-2xl h-fit border-none shadow-2xl overflow-hidden bg-white/80 backdrop-blur-xl">
        <div className="h-3 w-full" style={{ backgroundColor: themeColor }} />
        <CardHeader className="text-center space-y-4 pt-10 pb-8 px-8 border-b bg-white">
          {booth.logoUrl && (
            <div className="flex justify-center mb-2">
              <img src={booth.logoUrl} alt={booth.name} className="h-16 object-contain" />
            </div>
          )}
          <Badge className="w-fit mx-auto px-3 py-1 font-medium tracking-wide uppercase text-xs" style={{ backgroundColor: `${themeColor}20`, color: themeColor, borderColor: 'transparent' }} variant="outline">
            {event.name}
          </Badge>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-slate-900">{booth.name}</CardTitle>
          <CardDescription className="text-base text-slate-500 max-w-md mx-auto">
            Please fill out this form to connect with us and receive our latest catalogs.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8 py-8 bg-white/50">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {booth.formConfig?.requireName !== false && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" name="name" required value={formData.name} onChange={handleChange} />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} />
              </div>
              {booth.formConfig?.requirePhone !== false && (
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" name="phone" type="tel" required value={formData.phone} onChange={handleChange} />
                </div>
              )}
              {booth.formConfig?.requireCompany !== false && (
                <div className="space-y-2">
                  <Label htmlFor="company">Company *</Label>
                  <Input id="company" name="company" required value={formData.company} onChange={handleChange} />
                </div>
              )}
              {booth.formConfig?.requireDesignation && (
                <div className="space-y-2">
                  <Label htmlFor="designation">Designation / Title</Label>
                  <Input id="designation" name="designation" value={formData.designation} onChange={handleChange} />
                </div>
              )}
              {booth.formConfig?.requireLocation && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" name="country" value={formData.country} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input id="state" name="state" value={formData.state} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" name="city" value={formData.city} onChange={handleChange} />
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
              {booth.formConfig?.requireProductInterest !== false && (
                <div className="space-y-2">
                  <Label htmlFor="productInterest">Product of Interest</Label>
                  <Select value={formData.productInterest} onValueChange={(val) => handleSelectChange('productInterest', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product..." />
                    </SelectTrigger>
                    <SelectContent>
                      {boothProducts.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                      {boothProducts.length === 0 && (
                        <SelectItem value="general">General Inquiry</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {booth.formConfig?.requireBudget && (
                <div className="space-y-2">
                  <Label htmlFor="budget">Estimated Budget</Label>
                  <Select value={formData.budget} onValueChange={(val) => handleSelectChange('budget', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select range..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="<10k">Less than $10,000</SelectItem>
                      <SelectItem value="10k-50k">$10,000 - $50,000</SelectItem>
                      <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
                      <SelectItem value=">100k">More than $100,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              {booth.formConfig?.requirePurchaseTimeline && (
                <div className="space-y-2">
                  <Label htmlFor="purchaseTimeline">Purchase Timeline</Label>
                  <Select value={formData.purchaseTimeline} onValueChange={(val) => handleSelectChange('purchaseTimeline', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeline..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="1-3_months">1 - 3 Months</SelectItem>
                      <SelectItem value="3-6_months">3 - 6 Months</SelectItem>
                      <SelectItem value="6+_months">6+ Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              {booth.formConfig?.requireRequirement && (
                <div className="space-y-2">
                  <Label htmlFor="requirement">Specific Requirement</Label>
                  <Input id="requirement" name="requirement" value={formData.requirement} onChange={handleChange} />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea id="notes" name="notes" placeholder="Any specific questions or context?" value={formData.notes} onChange={handleChange} />
            </div>

            <div className="flex items-start space-x-2 bg-slate-100 dark:bg-slate-900 p-4 rounded-lg">
              <input 
                type="checkbox" 
                id="consent" 
                name="consent"
                className="mt-1 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                checked={formData.consent} 
                onChange={handleChange} 
                required 
              />
              <Label htmlFor="consent" className="text-sm font-normal text-slate-600 dark:text-slate-400">
                I consent to being contacted regarding my inquiry and receiving marketing communications. I understand my data will be saved securely. *
              </Label>
            </div>

            <Button type="submit" className="w-full h-12 text-md font-medium" style={{ backgroundColor: themeColor }} disabled={isSubmitting || !formData.consent}>
              {isSubmitting ? 'Submitting...' : 'Submit Request & Get Catalog'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
