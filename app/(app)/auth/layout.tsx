'use client';

import { ReactNode } from 'react';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <GoogleReCaptchaProvider
      scriptProps={{ async: true, defer: true }}
      reCaptchaKey={process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY!}
    >
      <div className="flex container items-center mx-auto justify-center px-4 sm:px-2 min-h-80">
        {children}
      </div>
    </GoogleReCaptchaProvider>
  );
}
