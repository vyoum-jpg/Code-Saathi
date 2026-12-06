'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function ScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    // Reset scroll position to top on every route change
    window.scrollTo(0, 0);
  }, [pathname]);

  // Also reset on initial load and refresh
  useEffect(() => {
    // Disable browser's automatic scroll restoration
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    // Force scroll to top on mount
    window.scrollTo(0, 0);
  }, []);

  return null;
}