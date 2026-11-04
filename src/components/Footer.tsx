import { Link } from '@/lib/router';
import { Logo } from '@/components/Logo';
import { Heart, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export function Footer() {
  const sections = [
    {
      title: 'Platform',
      links: [
        { label: 'Explore Campaigns', to: '/campaigns' },
        { label: 'Start a Fundraiser', to: '/register' },
        { label: 'How It Works', to: '/how-it-works' },
        { label: 'Success Stories', to: '/success-stories' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Help Centre', to: '/help' },
        { label: 'FAQs', to: '/faqs' },
        { label: 'Fundraising Guidelines', to: '/guidelines' },
        { label: 'Trust & Safety', to: '/trust-safety' },
        { label: 'Contact Us', to: '/contact' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Terms & Conditions', to: '/terms' },
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Refund Policy', to: '/refund-policy' },
        { label: 'About Us', to: '/about' },
      ],
    },
  ];

  return (
    <footer className="mt-16 bg-midnight-700 text-ivory-100 sm:mt-20">
      <div className="container-app py-10 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none">
                <rect width="40" height="40" rx="8" fill="#F8F6F0" fillOpacity="0.1" />
                <path d="M20 8 L28 16 L20 32 L12 16 Z" fill="#087F5B" />
                <circle cx="20" cy="14" r="3" fill="#D6A84B" />
              </svg>
              <div className="flex flex-col leading-none">
                <span className="font-serif text-lg font-semibold tracking-tight text-ivory-100">Donors Arena</span>
                <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-300">Where Generosity Makes a Difference</span>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory-100/60">
              A trusted crowdfunding platform connecting generosity with need across Kenya and beyond. Every campaign verified. Every donation protected.
            </p>
            <div className="mt-5 space-y-2 text-sm text-ivory-100/60">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-300" /> support@donorsarena.com
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-300" /> +254 700 000 000
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-300" /> Nairobi, Kenya
              </div>
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-300">{section.title}</h4>
              <ul className="mt-3 space-y-1">
                {section.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="inline-flex py-1.5 text-sm text-ivory-100/60 transition-colors hover:text-emerald-300">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ivory-100/10 pt-8 md:flex-row">
          <p className="text-xs text-ivory-100/50">
            © {new Date().getFullYear()} Donors Arena. All rights reserved. Registered in Kenya.
          </p>
          <div className="flex items-center gap-3">
            {[
              { Icon: Facebook, href: 'https://facebook.com/donorsarena', label: 'Facebook' },
              { Icon: Twitter, href: 'https://twitter.com/donorsarena', label: 'Twitter / X' },
              { Icon: Instagram, href: 'https://instagram.com/donorsarena', label: 'Instagram' },
              { Icon: Linkedin, href: 'https://linkedin.com/company/donorsarena', label: 'LinkedIn' },
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-ivory-100/5 text-ivory-100/60 transition-colors hover:bg-emerald-500 hover:text-white"
                aria-label={label}
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-ivory-100/40">
          <Heart className="h-3 w-3 text-emerald-300" />
          Made with care for communities across Kenya and beyond
        </div>
      </div>
    </footer>
  );
}
