import React from 'react';
import { HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { TwilightProvider } from '@salla.sa/twilight-theme-engine';
import {
  ThemeHeadContent,
  ThemeStylesheet,
  createTwilightRootRoute,
} from '@salla.sa/twilight-theme-engine/tanstack';
import themeTranslations from 'virtual:twilight/theme-translations';
import { SallaTwilightBridge } from '../services/SallaTwilightBridge';
import { ThemeLayout } from '../components/layout/ThemeLayout';
import '../components/home/registerSumuComponents';
import sumuStylesUrl from '../../src/index.css?url';

function SumuShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <HeadContent />
        <ThemeStylesheet href={sumuStylesUrl} />
        <ThemeHeadContent />
      </head>
      <body data-theme="classic" suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function SumuRootLayout() {
  return (
    <TwilightProvider
      translations={themeTranslations}
      layout={({ children }) => (
        <SallaTwilightBridge>
          <ThemeLayout>{children}</ThemeLayout>
        </SallaTwilightBridge>
      )}
    >
      <Outlet />
    </TwilightProvider>
  );
}

export const Route = createTwilightRootRoute()({
  shellComponent: SumuShell,
  component: SumuRootLayout,
});
