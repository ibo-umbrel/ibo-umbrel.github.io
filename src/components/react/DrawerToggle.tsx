import { useEffect, useState } from 'react';

/**
 * Mobile-only hamburger that slides in the server rail + channel sidebar.
 * Works by toggling `data-drawer` on <html>; the layout CSS does the rest.
 */
export default function DrawerToggle() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.drawer = open ? 'open' : 'closed';
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      // Close when tapping the backdrop or following a link inside the drawer.
      if (el.closest('[data-drawer-close]') || el.closest('.drawer a')) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <button
      type="button"
      className="drawer-toggle"
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 6h18v2H3V6Zm0 5h18v2H3v-2Zm0 5h18v2H3v-2Z" />
      </svg>
    </button>
  );
}
