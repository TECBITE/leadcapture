/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './store';
import { DashboardLayout } from './components/DashboardLayout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import QRGenerator from './pages/QRGenerator';
import LeadForm from './pages/LeadForm';
import Leads from './pages/Leads';
import Settings from './pages/Settings';
import Events from './pages/Events';
import Booths from './pages/Booths';
import Products from './pages/Products';
import Analytics from './pages/Analytics';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const AuthStub = ({ title }: { title: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
    <Card className="w-full max-w-sm text-center">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>This is a placeholder for the authentication flow.</CardDescription>
      </CardHeader>
      <CardContent>
        <Link to="/dashboard" className={buttonVariants({ className: "w-full" })}>
          Continue to Dashboard
        </Link>
      </CardContent>
    </Card>
  </div>
);

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/form" element={<LeadForm />} />
          <Route path="/login" element={<AuthStub title="Login" />} />
          <Route path="/signup" element={<AuthStub title="Create Account" />} />
          
          {/* Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="qr" element={<QRGenerator />} />
            <Route path="leads" element={<Leads />} />
            <Route path="settings" element={<Settings />} />
            <Route path="events" element={<Events />} />
            <Route path="booths" element={<Booths />} />
            <Route path="products" element={<Products />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
