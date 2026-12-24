'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LoginModal from '@/components/LoginModal';
import SignUpModal from '@/components/SignUpModal';
import { motion } from 'framer-motion';

export default function AboutPage() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);

  const openLogin = () => { setIsSignUpOpen(false); setIsLoginOpen(true); };
  const openSignUp = () => { setIsLoginOpen(false); setIsSignUpOpen(true); };
  const closeModals = () => { setIsLoginOpen(false); setIsSignUpOpen(false); };

  return (
    <main className="bg-[#0C0C0C] min-h-screen text-white">
      <Navbar onLoginClick={openLogin} />

      {/* Hero Section */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-3xl mx-auto"
          >
            <p className="text-[#1B7A53] text-sm tracking-[0.3em] uppercase mb-4">OUR STORY</p>
            <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-normal leading-tight mb-6">
              The Heritage of <span className="italic text-[#5a7a62]/80">Anant Ayurveda</span>
            </h1>
            <p className="text-gray-400 leading-relaxed text-lg">
              Based in Bhavnagar, Gujarat, Anant Naturals (Kutir Udyog) draws inspiration from traditional Indian practices and creates Ayurvedic-inspired products for everyday personal care.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Company Details */}
      <section className="py-16 lg:py-24 bg-[#111111] overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="font-playfair text-3xl sm:text-4xl font-semibold mb-6">Our Philosophy</h2>
              <div className="space-y-4 text-gray-400">
                <p>
                  At Anant Ayurveda, we draw inspiration from nature and traditional Indian practices. &quot;Anant&quot; is often translated as &quot;Endless&quot; or &quot;Infinite,&quot; reflecting our appreciation for botanical traditions.
                </p>
                <p>
                  Our products are inspired by Ayurvedic traditions and are intended for everyday personal care. Ayurveda includes traditional ideas about balance and wellbeing; our products are not a substitute for professional healthcare.
                </p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              <div className="bg-[#1A1A1A] p-8 rounded-xl border border-white/5 text-center">
                <div className="text-[#1B7A53] text-4xl mb-4">🌿</div>
                <h3 className="text-white font-semibold mb-2">Nature-Inspired</h3>
                <p className="text-xs text-gray-500">Products for everyday personal care</p>
              </div>
              <div className="bg-[#1A1A1A] p-8 rounded-xl border border-white/5 text-center">
                <div className="text-[#1B7A53] text-4xl mb-4">🏺</div>
                <h3 className="text-white font-semibold mb-2">Traditional Inspiration</h3>
                <p className="text-xs text-gray-500">Drawing on traditional Indian practices</p>
              </div>
              <div className="bg-[#1A1A1A] p-8 rounded-xl border border-white/5 text-center">
                <div className="text-[#1B7A53] text-4xl mb-4">⚕️</div>
                <h3 className="text-white font-semibold mb-2">Product Range</h3>
                <p className="text-xs text-gray-500">Aloe vera and hair care products</p>
              </div>
              <div className="bg-[#1A1A1A] p-8 rounded-xl border border-white/5 text-center">
                <div className="text-[#1B7A53] text-4xl mb-4">🌍</div>
                <h3 className="text-white font-semibold mb-2">Bhavnagar Roots</h3>
                <p className="text-xs text-gray-500">Based in Bhavnagar, Gujarat</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Product Approach */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto mb-16"
          >
            <h2 className="font-playfair text-3xl sm:text-4xl font-semibold mb-6">Our Approach to Personal Care</h2>
            <div className="w-16 h-1 bg-[#1B7A53] mx-auto rounded-full mb-8" />
            <p className="text-gray-400 text-lg">
              Our range includes aloe vera and hair care products, inspired by traditional Indian personal care practices.
            </p>
            <p className="text-gray-500 text-xs sm:text-sm mt-6">
              These products are not intended to diagnose, treat, cure, or prevent disease. For medical concerns, consult a qualified healthcare professional.
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
      <LoginModal isOpen={isLoginOpen} onClose={closeModals} onSwitchToSignUp={openSignUp} />
      <SignUpModal isOpen={isSignUpOpen} onClose={closeModals} onSwitchToLogin={openLogin} />
    </main>
  );
}
