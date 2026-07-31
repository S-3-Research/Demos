import Script from "next/script";
import { ClerkProvider } from '@clerk/nextjs'
import { enUS, esES, jaJP } from '@clerk/localizations'
import { cookies } from 'next/headers'
import type { Metadata } from "next";
import "./globals.css";
import { FontSizeProvider } from "@/contexts/FontSizeContext";
import { VoiceInputModeProvider } from "@/contexts/VoiceInputModeContext";
import { ColorSchemeProvider } from "@/contexts/ColorSchemeContext";
import { ThemeScript } from "@/components/ThemeScript";
import { LOCALE_STORAGE_KEY, isSupportedLocale } from "@/lib/i18n/config";
import { LocaleProvider } from "@/contexts/LocaleContext";

const CLERK_LOCALIZATIONS = {
  en: enUS,
  es: esES,
  ja: jaJP,
} as const;

export const metadata: Metadata = {
  title: "S-3 Demo",
  description: "Demo page",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const storedLocale = cookieStore.get(LOCALE_STORAGE_KEY)?.value;
  const locale = isSupportedLocale(storedLocale) ? storedLocale : "en";

  return (
    <ClerkProvider
      afterSignOutUrl="/sign-in"
      localization={CLERK_LOCALIZATIONS[locale]}
    >
      <html lang={locale} className="text-base">
        <head>
          <ThemeScript />
          <Script
            src="https://cdn.platform.openai.com/deployments/chatkit/chatkit.js"
            strategy="beforeInteractive"
          />
          <Script 
            src="https://unpkg.com/@phosphor-icons/web" 
            strategy="lazyOnload" 
          />
        </head>
        <body className="antialiased min-h-screen flex flex-col bg-slate-950">
          <LocaleProvider>
            <ColorSchemeProvider>
              <FontSizeProvider>
                <VoiceInputModeProvider>
                  {children}
                </VoiceInputModeProvider>
              </FontSizeProvider>
            </ColorSchemeProvider>
          </LocaleProvider>
        </body>
      </html>
    </ClerkProvider>

  );
}
