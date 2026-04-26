import type { Metadata } from 'next';
import './globals.css'; // Global styles
import { ThemeProvider } from '@/components/theme-provider';
import { SiteSettingsProvider } from '@/components/site-settings-provider';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { BackToTop } from '@/components/back-to-top';

export const metadata: Metadata = {
  title: 'Perry D. Beauty Studio',
  description: 'High-end eCommerce and Salon platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white dark:bg-[#1a1a1a] text-black dark:text-white font-sans antialiased overflow-x-hidden">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SiteSettingsProvider>
            <div className="relative flex min-h-screen flex-col">
              {/* Gold Mesh Background Accents */}
              <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[var(--primary-gold)] opacity-[0.15] blur-[120px] rounded-full pointer-events-none z-0"></div>
              <div className="fixed bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[var(--primary-gold)] opacity-[0.1] blur-[100px] rounded-full pointer-events-none z-0"></div>
              
              <Header />
              
              <main className="flex-1 relative z-10 p-4 md:p-8 flex flex-col items-center">
                <div className="w-full max-w-7xl">
                  {children}
                </div>
              </main>

              <BackToTop />
              <Footer />
            </div>
          </SiteSettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
