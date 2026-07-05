import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';
import Header from '@/components/storefront/Header';
import Footer from '@/components/storefront/Footer';

export const metadata: Metadata = {
  title: {
    default: 'ORZU — Premium Ladies Bags',
    template: '%s — ORZU',
  },
  description:
    'Discover ORZU — elegant, trend-forward ladies bags crafted for the modern woman. Handbags, totes, clutches, and more.',
  keywords: [
    'ladies bags',
    'handbags',
    'tote bags',
    'clutches',
    'shoulder bags',
    'crossbody bags',
    'backpacks',
    'sling bags',
    'women accessories',
    'premium bags',
    'ORZU',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        <ToastProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
