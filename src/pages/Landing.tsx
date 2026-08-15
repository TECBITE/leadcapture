import React from 'react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { QrCode, FileText, Database } from 'lucide-react';
import { useI18n } from '@/src/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function Landing() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-6 lg:px-8 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <QrCode className="h-6 w-6 text-indigo-600" />
          <span className="font-bold text-xl">{t('brand.name')}</span>
        </div>
        <nav className="flex items-center gap-4 sm:gap-6">
          <LanguageSwitcher />
          <Link to="/login" className="text-sm font-medium hover:underline underline-offset-4">
            {t('nav.login')}
          </Link>
          <Link to="/signup" className={buttonVariants({ size: 'sm' })}>
            {t('nav.signup')}
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-slate-50 dark:bg-slate-950">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                  {t('landing.hero')}
                </h1>
                <p className="mx-auto max-w-[700px] text-slate-500 md:text-xl dark:text-slate-400">
                  {t('landing.subtitle')}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/signup" className={buttonVariants({ size: 'lg', className: 'h-11 px-8' })}>
                  {t('landing.cta')}
                </Link>
                <Link to="/dashboard" className={buttonVariants({ variant: 'outline', size: 'lg', className: 'h-11 px-8' })}>
                  {t('landing.demo')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-3 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/50">
                  <QrCode className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">{t('landing.feature.qr')}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    {t('landing.feature.qr.desc')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/50">
                  <Database className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">{t('landing.feature.sheets')}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    {t('landing.feature.sheets.desc')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/50">
                  <FileText className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">{t('landing.feature.catalog')}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    {t('landing.feature.catalog.desc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
