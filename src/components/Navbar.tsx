'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ShoppingBag, Menu, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import navigationData from '@/data/navigation.json';
import type { NavigationData } from '@/types';
import CartDrawer from '@/components/CartDrawer';
import { useCartStore } from '@/store/useCartStore';

const MotionLink = motion.create(Link);
const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface NavbarProps {
  onLoginClick: () => void;
}

const navData = navigationData as NavigationData;

/** Main navigation, account controls, and the shared cart drawer. */
export default function Navbar({ onLoginClick }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hash, setHash] = useState('');
  const isHydrated = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
  const cartCount = useCartStore((state) => state.getCartCount());
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('popstate', syncHash);
    };
  }, []);

  const updateActiveHash = (href: string) => {
    const hashIndex = href.indexOf('#');
    setHash(hashIndex < 0 ? '' : href.slice(hashIndex));
  };

  const isLinkActive = (href: string) => {
    const hashIndex = href.indexOf('#');
    const path = hashIndex < 0 ? href : href.slice(0, hashIndex);
    const targetPath = path || pathname;
    const targetHash = hashIndex < 0 ? '' : href.slice(hashIndex);
    return pathname === targetPath && hash === targetHash;
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    if (session) router.push('/checkout');
    else {
      alert('Please sign in to complete your purchase.');
      onLoginClick();
    }
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="sticky top-0 z-50 border-b border-white/5 bg-[#111111]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between lg:h-20">
            <Link href="/" className="flex items-center">
              <Image
                src="/anant-ayurveda-logo.svg"
                alt={`${navData.logo.text1} ${navData.logo.text2}`}
                width={240}
                height={64}
                unoptimized
                className="h-auto w-44 lg:w-52"
              />
            </Link>

            <div className="hidden items-center gap-8 md:flex">
              {navData.links.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <MotionLink
                    key={link.id}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => updateActiveHash(link.href)}
                    className={`text-sm tracking-widest transition-colors duration-300 hover:text-white ${active ? 'text-[#1B7A53]' : 'text-gray-300'}`}
                    whileHover={{ y: -2 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    {link.label}
                  </MotionLink>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              {session ? (
                <div className="flex items-center gap-3">
                  <span className="hidden text-xs text-gray-400 sm:block">Hi, {session.user?.name}</span>
                  {session.user?.email === 'vinitpathak16@gmail.com' && (
                    <Link href="/admin/orders" className="text-xs font-bold uppercase tracking-wider text-[#1B7A53] transition-colors hover:text-white">
                      Admin
                    </Link>
                  )}
                  <Link href="/orders" className="text-xs uppercase tracking-wider text-gray-300 transition-colors hover:text-white">
                    Orders
                  </Link>
                  <motion.button
                    type="button"
                    onClick={() => signOut()}
                    className="rounded border border-white/20 px-3 py-1 text-xs uppercase tracking-wider text-gray-300 transition-colors hover:text-white"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Logout
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  type="button"
                  onClick={onLoginClick}
                  className="text-gray-300 transition-colors hover:text-white"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="User account"
                >
                  <User size={22} />
                </motion.button>
              )}

              <motion.button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative text-gray-300 transition-colors hover:text-white"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Shopping cart"
                aria-expanded={isCartOpen}
                aria-controls="cart-drawer"
              >
                <ShoppingBag size={22} />
                {isHydrated && cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#1B7A53] text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </motion.button>

              <button
                type="button"
                className="text-gray-300 hover:text-white md:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t border-white/5 bg-[#111111] md:hidden"
            >
              <div className="space-y-3 px-4 py-4">
                {navData.links.map((link) => {
                  const active = isLinkActive(link.href);
                  return (
                    <Link
                      key={link.id}
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={`block py-2 text-sm tracking-widest transition-colors hover:text-white ${active ? 'text-[#1B7A53]' : 'text-gray-300'}`}
                      onClick={() => {
                        updateActiveHash(link.href);
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} onCheckout={handleCheckout} />
    </>
  );
}
