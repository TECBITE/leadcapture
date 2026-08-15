import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useStore } from '../store';
import { useI18n } from '@/src/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useToast } from '@/lib/toast';

interface LoginPageProps {
  mode: 'login' | 'signup';
}

export default function LoginPage({ mode }: LoginPageProps) {
  const { login, isAuthenticated } = useStore();
  const { t } = useI18n();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await login();
      toast(t('common.saved'), 'success');
    } catch {
      toast(t('common.error'), 'error');
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <Card className="w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle>{t('auth.login')}</CardTitle>
            <CardDescription>{t('common.saved')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/dashboard">
              <Button className="w-full">{t('nav.dashboard')}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="px-6 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <Link to="/" className="flex items-center gap-2">
          <QrCode className="h-6 w-6 text-indigo-600" />
          <span className="font-bold text-xl">{t('brand.name')}</span>
        </Link>
        <LanguageSwitcher />
      </header>
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {mode === 'login' ? t('auth.login') : t('auth.signup')}
            </CardTitle>
            <CardDescription>{t('auth.desc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              className="w-full h-11"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              {loading ? t('common.loading') : t('auth.google')}
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>
            <Link to="/dashboard">
              <Button variant="outline" className="w-full">{t('auth.demo')}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
