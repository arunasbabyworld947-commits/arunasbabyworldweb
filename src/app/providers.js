'use client';
import { SessionProvider } from 'next-auth/react';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { LocationProvider } from '@/context/LocationContext';
import FloatingWhatsApp from '@/components/layout/FloatingWhatsApp';
import PageTracker from '@/components/layout/PageTracker';
import MotionEffects from '@/components/layout/MotionEffects';

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <LocationProvider>
        <CartProvider>
          <WishlistProvider>
            <PageTracker />
            <MotionEffects />
            {children}
            <FloatingWhatsApp />
          </WishlistProvider>
        </CartProvider>
      </LocationProvider>
    </SessionProvider>
  );
}