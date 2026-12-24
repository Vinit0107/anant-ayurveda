'use client';

import { motion } from 'framer-motion';
import { MessageCircle, SendHorizonal } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import footerData from '@/data/footer.json';
import type { FooterData } from '@/types';

const data = footerData as FooterData;

/**
 * Site footer with contact details, links, and WhatsApp contact form.
 * 4-column responsive layout.
 */
export default function Footer() {
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [contactResult, setContactResult] = useState<{
    type: 'success' | 'error';
    message: string;
    whatsappUrl?: string;
  } | null>(null);

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const phoneNumber = data.phone.replace(/\D/g, '');

    if (
      !contact.name.trim() ||
      !contact.message.trim() ||
      (contact.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))
    ) {
      setContactResult({ type: 'error', message: 'Enter your name, a valid email if provided, and a message.' });
      return;
    }

    if (!/^\d{10,15}$/.test(phoneNumber)) {
      setContactResult({ type: 'error', message: 'The contact number is unavailable. Please use the phone link.' });
      return;
    }

    const details = [
      'Hello Anant Ayurveda,',
      `Name: ${contact.name.trim()}`,
      ...(contact.email.trim() ? [`Email: ${contact.email.trim()}`] : []),
      `Message: ${contact.message.trim()}`,
    ].join('\n');

    setContactResult({
      type: 'success',
      message: 'Your message is ready. Continue in WhatsApp to send it.',
      whatsappUrl: `https://wa.me/${phoneNumber}?text=${encodeURIComponent(details)}`,
    });
  };

  return (
    <footer id="contact" className="bg-[#0C0C0C] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1 - Logo & Contact */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Image
                src="/anant-ayurveda-logo.svg"
                alt={data.logo}
                width={240}
                height={64}
                unoptimized
                className="h-auto w-40"
              />
            </div>

            <h4 className="mb-2 text-white text-sm font-semibold tracking-wider uppercase">CONTACT</h4>
            <address className="not-italic text-gray-500 text-xs leading-relaxed">
              <p>{data.address}</p>
              <p className="mt-1">
                <a href={`tel:${data.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white">
                  {data.phone}
                </a>
              </p>
              <p className="mt-1">
                <a href={`mailto:${data.email}`} className="hover:text-white">
                  {data.email}
                </a>
              </p>
            </address>

            {/* Social icons */}
            <div className="flex gap-3 mt-4">
              {data.socialLinks.map((social) => {
                return (
                  <motion.a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-2 rounded-full border border-white/20 px-3 text-gray-400 hover:text-white hover:border-white/50 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={social.platform}
                  >
                    <MessageCircle size={14} aria-hidden="true" />
                    <span className="text-xs">WhatsApp</span>
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Column 2 - Quick Links */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              QUICK LINKS
            </h4>
            <ul className="space-y-2.5">
              {data.quickLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-gray-400 text-sm hover:text-white transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 - Support */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              SUPPORT
            </h4>
            <ul className="space-y-2.5">
              {data.supportLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-gray-400 text-sm hover:text-white transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 - Contact Form */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              {data.newsletter.heading}
            </h4>
            <p className="text-gray-400 text-sm mb-4">
              {data.newsletter.description}
            </p>
            <form onSubmit={handleContactSubmit} noValidate className="space-y-3">
              <input
                aria-label="Your name"
                autoComplete="name"
                maxLength={80}
                required
                value={contact.name}
                onChange={(event) => {
                  setContact({ ...contact, name: event.target.value });
                  setContactResult(null);
                }}
                placeholder="Your name"
                className="w-full rounded-lg border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-[#1B7A53] focus:outline-none"
              />
              <input
                type="email"
                aria-label="Your email (optional)"
                autoComplete="email"
                maxLength={254}
                value={contact.email}
                onChange={(event) => {
                  setContact({ ...contact, email: event.target.value });
                  setContactResult(null);
                }}
                placeholder="Your email (optional)"
                className="w-full rounded-lg border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-[#1B7A53] focus:outline-none"
              />
              <textarea
                aria-label="Your message"
                maxLength={1000}
                required
                value={contact.message}
                onChange={(event) => {
                  setContact({ ...contact, message: event.target.value });
                  setContactResult(null);
                }}
                placeholder="Your message"
                rows={3}
                className="w-full resize-y rounded-lg border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-[#1B7A53] focus:outline-none"
              />
              <motion.button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B7A53] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#166040]"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <SendHorizonal size={18} aria-hidden="true" />
                <span>Prepare WhatsApp message</span>
              </motion.button>
              {contactResult && (
                <div
                  role={contactResult.type === 'error' ? 'alert' : 'status'}
                  className={contactResult.type === 'error' ? 'text-sm text-red-400' : 'text-sm text-green-400'}
                >
                  <p>{contactResult.message}</p>
                  {contactResult.whatsappUrl && (
                    <a href={contactResult.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline">
                      Continue to WhatsApp
                    </a>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 mt-12 pt-8">
          <p className="text-center text-gray-600 text-xs tracking-wider uppercase">
            {data.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
