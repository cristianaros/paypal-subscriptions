'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, CreditCard, Activity, BookOpen } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Mi Suscripción', icon: CreditCard },
    { href: '/pricing', label: 'Ver Planes', icon: ShieldCheck },
    { href: '/webhooks', label: 'Monitor de Webhooks', icon: Activity },
    { href: '/guide', label: 'Guía Sandbox & Producción', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800 bg-dark-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-paypal-blue to-paypal-lightBlue flex items-center justify-center shadow-lg shadow-paypal-blue/20 group-hover:scale-105 transition-transform">
            <span className="font-extrabold text-white text-xl tracking-tighter">P</span>
          </div>
          <div>
            <span className="font-bold text-lg text-white tracking-tight">PayPal</span>
            <span className="text-paypal-gold font-semibold ml-1 text-sm">Subs TS</span>
          </div>
        </Link>

        {/* Links */}
        <nav className="hidden md:flex items-center space-x-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-paypal-blue/20 text-paypal-gold border border-paypal-blue/40 shadow-sm'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-paypal-gold' : 'text-gray-400'}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sandbox Badge */}
        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2"></span>
            PayPal Sandbox Active
          </span>
        </div>
      </div>
    </header>
  );
}
