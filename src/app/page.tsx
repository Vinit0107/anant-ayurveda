'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Products from '@/components/Products';
import Footer from '@/components/Footer';
import LoginModal from '@/components/LoginModal';
import SignUpModal from '@/components/SignUpModal';

/**
 * Main page component.
 * Composes all sections and manages modal state for login/signup.
 */
export default function Home() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);

  /** Open login modal */
  const openLogin = () => {
    setIsSignUpOpen(false);
    setIsLoginOpen(true);
  };

  /** Open signup modal */
  const openSignUp = () => {
    setIsLoginOpen(false);
    setIsSignUpOpen(true);
  };

  /** Close all modals */
  const closeModals = () => {
    setIsLoginOpen(false);
    setIsSignUpOpen(false);
  };

  return (
    <main>
      {/* Navigation */}
      <Navbar onLoginClick={openLogin} />

      {/* Hero Section */}
      <Hero />

      {/* Products Section */}
      <Products />

      {/* Footer */}
      <Footer />

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={closeModals}
        onSwitchToSignUp={openSignUp}
      />

      {/* Sign Up Modal */}
      <SignUpModal
        isOpen={isSignUpOpen}
        onClose={closeModals}
        onSwitchToLogin={openLogin}
      />
    </main>
  );
}
