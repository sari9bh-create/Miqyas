import { createContext, useContext } from 'react';
import type { SumuStoreContextValue } from '../types/sumu';

const SumuRuntimeContext = createContext<SumuStoreContextValue | null>(null);

export const SumuRuntimeProvider = SumuRuntimeContext.Provider;

export function useSumuStore(): SumuStoreContextValue {
  const ctx = useContext(SumuRuntimeContext);
  if (!ctx) {
    throw new Error('useSumuStore must be used inside SumuRuntimeProvider or SallaTwilightBridge.');
  }
  return ctx;
}

/**
 * Helper to invoke Salla's official browser SDK safely when running inside a Salla storefront,
 * while remaining SSR-safe under TanStack Start.
 */
export function getWindowSalla(): Record<string, any> | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { salla?: Record<string, any> }).salla;
}

export async function addToSallaOfficialCart(
  productId: number,
  quantity = 1,
  options?: Record<string, string>,
): Promise<boolean> {
  const salla = getWindowSalla();
  if (salla?.cart?.addItem) {
    await salla.cart.addItem({
      id: productId,
      quantity,
      options: options && Object.keys(options).length > 0 ? options : undefined,
    });
    return true;
  }
  return false;
}

export async function toggleSallaOfficialWishlist(
  productId: number,
  currentlyInWishlist: boolean,
): Promise<boolean> {
  const salla = getWindowSalla();
  if (salla?.wishlist) {
    if (currentlyInWishlist && typeof salla.wishlist.remove === 'function') {
      await salla.wishlist.remove(productId);
      return true;
    }
    if (!currentlyInWishlist && typeof salla.wishlist.add === 'function') {
      await salla.wishlist.add(productId);
      return true;
    }
  }
  return false;
}
