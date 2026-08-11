import React, { useState } from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Database, Link as LinkIcon, Save, User as UserIcon, MessageSquare, LayoutTemplate } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Settings() {
  const { webhookUrl, setWebhookUrl, currentUser, isAuthenticated, login, logout } = useStore();
  const [localUrl, setLocalUrl] = useState(webhookUrl);
  const [isSaved, setIsSaved] = useState(false);
  const [isAppearanceSaved, setIsAppearanceSaved] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  
  const handleSaveAppearance = () => {
    setIsAppearanceSaved(true);
    setTimeout(() => setIsAppearanceSaved(false), 3000);
  };
  
  const handleUploadLogo = () => {
    setIsUploadingLogo(true);
    setTimeout(() => setIsUploadingLogo(false), 2000);
  };
  
  const handleUploadBanner = () => {
    setIsUploadingBanner(true);
    setTimeout(() => setIsUploadingBanner(false), 2000);
  };

  const handleSave = () => {
    setWebhookUrl(localUrl);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="pb-2">
        <h2 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Settings & Configuration</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your integrations, platform preferences, and profile.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm hover:shadow-md hover:border-indigo-500/30 transition-all cursor-pointer">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-indigo-600" />
                <CardTitle>User Profile & Role</CardTitle>
              </div>
              <Button variant="ghost" size="sm" className="h-8">Edit Profile</Button>
            </div>
            <CardDescription>
              Manage your account details and role permissions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAuthenticated && currentUser ? (
              <div className="space-y-3 border rounded-xl p-4 bg-white dark:bg-slate-900 shadow-sm hover:border-indigo-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{currentUser.name}</p>
                    <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                  </div>
                  <Badge className="uppercase tracking-wide" variant="default">{currentUser.role}</Badge>
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground p-4 text-center border rounded-lg border-dashed">
                Not signed in
              </div>
            )}
          </CardContent>
          <CardFooter>
            {isAuthenticated ? (
              <Button variant="outline" onClick={logout} className="w-full">Sign Out</Button>
            ) : (
              <Button onClick={login} className="w-full">Sign In with Google</Button>
            )}
          </CardFooter>
        </Card>

        <Card className="hover:shadow-md hover:border-indigo-500/50 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-emerald-600" />
                <CardTitle>Integrations & Webhooks</CardTitle>
              </div>
            </div>
            <CardDescription>
              Connect to APIs, AI Services, and CRMs with a single click.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="webhookUrl">Primary Sync Webhook (e.g. Zapier)</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="webhookUrl" 
                    placeholder="https://hooks.zapier.com/..." 
                    className="pl-9"
                    value={localUrl}
                    onChange={(e) => setLocalUrl(e.target.value)}
                  />
                </div>
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  {isSaved ? 'Saved!' : 'Save'}
                </Button>
              </div>
            </div>
            
            <div className="pt-2 border-t space-y-4">
              <Label className="text-sm font-semibold">Active Integrations</Label>
              <div className="grid grid-cols-2 gap-3">
                {['Google Sheets', 'Notion', 'Salesforce', 'HubSpot', 'OpenAI', 'Gemini AI'].map(integration => (
                  <button key={integration} onClick={(e) => {
                    const btn = e.currentTarget;
                    const badge = btn.querySelector('.badge-connect');
                    if (badge) {
                      badge.textContent = badge.textContent === 'Connect' ? 'Connected' : 'Connect';
                      if (badge.textContent === 'Connected') {
                        badge.classList.remove('bg-secondary');
                        badge.classList.add('bg-emerald-100', 'text-emerald-700');
                      } else {
                        badge.classList.add('bg-secondary');
                        badge.classList.remove('bg-emerald-100', 'text-emerald-700');
                      }
                    }
                  }} className="group border rounded-lg p-3 flex items-center justify-between bg-white dark:bg-slate-900 hover:border-indigo-500 hover:shadow-sm transition-all cursor-pointer text-left">
                    <span className="font-medium text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{integration}</span>
                    <Badge variant="secondary" className="badge-connect text-[10px] group-hover:bg-indigo-100 group-hover:text-indigo-700 dark:group-hover:bg-indigo-900 dark:group-hover:text-indigo-300">Connect</Badge>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md hover:border-indigo-500/50 transition-all cursor-pointer">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-500" />
                <CardTitle>Messages & Notifications</CardTitle>
              </div>
            </div>
            <CardDescription>Configure email alerts, SMS notifications, and in-app messages.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b dark:border-slate-800 pb-4">
              <div>
                <p className="text-sm font-medium">New Lead Alerts</p>
                <p className="text-xs text-muted-foreground">Receive notification when a new lead is captured</p>
              </div>
              <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600">Enabled</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Daily Summary</p>
                <p className="text-xs text-muted-foreground">Daily email report of captured leads</p>
              </div>
              <Badge variant="outline">Disabled</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md hover:border-indigo-500/50 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-purple-500" />
                <CardTitle>Dashboard Settings</CardTitle>
              </div>
            </div>
            <CardDescription>Personalize the appearance of your dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input placeholder="Acme Corp" defaultValue="EventCapture Inc." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Theme Color</Label>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 border-2 border-slate-200 dark:border-slate-700 cursor-pointer hover:scale-110 transition-transform ring-2 ring-offset-2 ring-indigo-600"></div>
                  <div className="w-8 h-8 rounded-full bg-emerald-600 border-2 border-slate-200 dark:border-slate-700 cursor-pointer hover:scale-110 transition-transform"></div>
                  <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-slate-100 border-2 border-slate-200 dark:border-slate-700 cursor-pointer hover:scale-110 transition-transform"></div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Company Logo</Label>
                <Button variant="outline" size="sm" className="w-full" onClick={handleUploadLogo}>{isUploadingLogo ? "Uploading..." : "Upload Logo"}</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Dashboard Banner</Label>
              <Button variant="outline" size="sm" className="w-full" onClick={handleUploadBanner}>{isUploadingBanner ? "Uploading..." : "Upload Banner Image"}</Button>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleSaveAppearance}>{isAppearanceSaved ? "Saved!" : "Save Appearance"}</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
