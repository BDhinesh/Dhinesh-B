import { Heart, Instagram, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AppSection } from '../../types/v3';

interface FooterProps {
  onNavigate: (section: AppSection) => void;
  legalModal: 'about' | 'contact' | 'privacy' | 'terms' | null;
  onOpenLegal: (page: 'about' | 'contact' | 'privacy' | 'terms' | null) => void;
}

export function FooterAndLegal({ onNavigate, legalModal, onOpenLegal }: FooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContact = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message }),
    });
    if (res.ok) {
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    }
  };

  return (
    <>
      <footer className="border-t border-rose-200 dark:border-rose-950 bg-white/80 dark:bg-[#190D15]/80 pb-20 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-display text-xl font-semibold text-[#BE123C] dark:text-rose-300">
                <Heart className="w-5 h-5 fill-[#E11D48] text-[#E11D48]" />
                <span>V3LOVECRAFT</span>
              </div>
              <p className="text-xs text-[#5C3A48] dark:text-rose-200/80">
                V3LOVECRAFT – Crafted with Love, Made for Memories. ❤️ · 100% Free Forever.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#5C3A48] dark:text-rose-200/80">
              <button type="button" onClick={() => onOpenLegal('about')} className="hover:text-[#BE123C]">
                About Us
              </button>
              <button type="button" onClick={() => onOpenLegal('contact')} className="hover:text-[#BE123C]">
                Contact Us
              </button>
              <button type="button" onClick={() => onOpenLegal('privacy')} className="hover:text-[#BE123C]">
                Privacy Policy
              </button>
              <button type="button" onClick={() => onOpenLegal('terms')} className="hover:text-[#BE123C]">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#BE123C]">
                Owner Portal
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-rose-100 dark:border-rose-950 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#715562] dark:text-rose-300/70">
            <span>Every Feeling Deserves a Beautiful Surprise.</span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://www.instagram.com/v3_pirate_2003/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#BE123C] dark:text-rose-300 hover:underline"
              >
                <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                <span>@v3_pirate_2003</span>
              </a>
              <a href="#whatsapp" onClick={(e) => { e.preventDefault(); onOpenLegal('about'); }} className="hover:text-[#BE123C]">
                WhatsApp Community
              </a>
              <a href="#pinterest" onClick={(e) => { e.preventDefault(); onOpenLegal('about'); }} className="hover:text-[#BE123C]">
                Pinterest
              </a>
            </div>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#190D15] border border-rose-200 dark:border-rose-900 p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold capitalize">
                {legalModal === 'about'
                  ? 'About V3LOVECRAFT'
                  : legalModal === 'contact'
                    ? 'Contact Us'
                    : legalModal === 'privacy'
                      ? 'Privacy Policy'
                      : 'Terms & Conditions'}
              </h2>
              <button type="button" onClick={() => onOpenLegal(null)} aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            {legalModal === 'about' && (
              <div className="space-y-3 text-sm text-[#5C3A48] dark:text-rose-200/85 leading-relaxed">
                <p>
                  V3LOVECRAFT is a 100% free creative platform built for crafting heartfelt birthday
                  websites, love letters, greeting cards, heart animations, love stories, and photo
                  memories. No subscriptions, no paywalls—crafted with love for everyone worldwide.
                </p>
                <p>
                  Owner Instagram:{' '}
                  <a
                    href="https://www.instagram.com/v3_pirate_2003/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#BE123C] dark:text-rose-300 hover:underline"
                  >
                    <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>@v3_pirate_2003</span>
                  </a>
                </p>
              </div>
            )}

            {legalModal === 'privacy' && (
              <p className="text-sm text-[#5C3A48] dark:text-rose-200/85 leading-relaxed">
                Your love letters, photos, and passcode-locked surprises are stored securely on our
                server database. Passcodes and passwords are encrypted using salted scrypt hashing
                and never exposed publicly. We never sell or monetize your personal memories.
              </p>
            )}

            {legalModal === 'terms' && (
              <p className="text-sm text-[#5C3A48] dark:text-rose-200/85 leading-relaxed">
                All templates, music tracks, downloads, and sharing links on V3LOVECRAFT are free
                forever for personal and celebratory use. Please craft respectfully and do not upload
                harmful or unlawful content.
              </p>
            )}

            {legalModal === 'contact' && (
              <form onSubmit={(e) => void handleContact(e)} className="space-y-3">
                <p className="text-xs text-[#5C3A48] dark:text-rose-200/80">
                  Connect directly with the owner on Instagram:{' '}
                  <a
                    href="https://www.instagram.com/v3_pirate_2003/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#BE123C] dark:text-rose-300 hover:underline"
                  >
                    <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>@v3_pirate_2003</span>
                  </a>
                </p>
                {sent && (
                  <p className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-xs text-emerald-700 dark:text-emerald-200">
                    Thank you! Your message has been delivered to the V3LOVECRAFT team.
                  </p>
                )}
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message or feedback..."
                  className="w-full p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
                <button
                  type="submit"
                  className="w-full min-h-[42px] py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
