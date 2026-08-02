import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Sistema de Suscripciones PayPal & Next.js TypeScript',
  description: 'Gestión completa de planes, suscripciones recurrentes, renovaciones y webhooks de PayPal Sandbox y Producción.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-dark-900 text-gray-100 antialiased min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Sistema de Suscripciones PayPal con Next.js TypeScript & Laravel API</span>
            <span className="text-paypal-gold font-medium">Entorno Sandbox & Live Ready</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
