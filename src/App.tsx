/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './store';
import { I18nProvider } from '@/src/i18n';
import { ToastProvider } from '@/lib/toast';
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
import LoginPage from './pages/Login';

export default function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/form" element={<LeadForm />} />
              <Route path="/login" element={<LoginPage mode="login" />} />
              <Route path="/signup" element={<LoginPage mode="signup" />} />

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
      </ToastProvider>
    </I18nProvider>
  );
}
