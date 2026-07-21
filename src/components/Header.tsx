"use client";

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BookOpen, Trophy, ClipboardList, ShieldAlert, HelpCircle, Globe } from 'lucide-react';
import { db, SiteSettings } from '@/utils/db';
import { getLanguage, setLanguage, Language } from '@/utils/language';

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [lang, setLang] = useState<Language>(getLanguage());
  const location = useLocation();

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(db.getSettings());
    };
    const handleLangChange = () => {
      setLang(getLanguage());
    };
    window.addEventListener('db-update', handleUpdate);
    window.addEventListener('language-change', handleLangChange);
    return () => {
      window.removeEventListener('db-update', handleUpdate);
      window.removeEventListener('language-change', handleLangChange);
    };
  }, []);

  const toggleLanguage = () => {
    const newLang = lang === 'bn' ? 'en' : 'bn';
    setLanguage(newLang);
  };

  const navItems = [
    { name: lang === 'bn' ? 'হোম' : 'Home', path: '/', icon: BookOpen },
    { name: lang === 'bn' ? 'নিবন্ধন ও পেমেন্ট' : 'Register & Pay', path: '/register', icon: ClipboardList },
    { name: lang === 'bn' ? 'স্ট্যাটাস চেক' : 'Check Status', path: '/status', icon: HelpCircle },
    { name: lang === 'bn' ? 'লিডারবোর্ড' : 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: lang === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board', path: '/notices', icon: ShieldAlert },
  ];

  const isActive = (path: string) => location.pathname === path;

  // Beautiful fallback placeholder logo (Crescent Moon & Star)
  const FallbackLogo = () => (
    <svg className="w-14 h-14 drop-shadow-md" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="54" fill="white" />
      <path d="M60 15C35.147 15 15 35.147 15 60C15 78.5 26.2 94.3 42.2 101C34.2 91.5 29.5 79.3 29.5 66C29.5 43.6 47.6 25.5 70 25.5C79.3 25.5 87.8 28.7 94.6 34C86.2 22.2 72.5 15 60 15Z" fill="#d62828" />
      <path d="M60 15C84.853 15 105 35.147 105 60C105 78.5 93.8 94.3 77.8 101C85.8 91.5 90.5 79.3 90.5 66C90.5 43.6 72.4 25.5 50 25.5C40.7 25.5 32.2 28.7 25.4 34C33.8 22.2 47.5 15 60 15Z" fill="#d62828" />
      <circle cx="60" cy="66" r="28" fill="#f2c14e" stroke="#d62828" strokeWidth="1.5" />
      <polygon points="60,38 64,48 74,48 66,54 69,64 60,58 51,64 54,54 46,48 56,48" fill="#00a8cc" />
      <path d="M48 72C52 76 68 76 72 72" stroke="#111" strokeWidth="2" strokeLinecap="round" />
      <path d="M52 66C55 69 65 69 68 66" stroke="#111" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M15 65C15 65 25 60 35 65C45 70 55 85 60 85C65 85 75 70 85 65C95 60 105 65 105 65C105 65 108 80 95 88C82 96 68 102 60 102C52 102 38 96 25 88C12 80 15 65 15 65Z" fill="#0e7c3f" stroke="#0a5c2e" strokeWidth="1" />
      <circle cx="22" cy="78" r="2" fill="white" />
      <circle cx="98" cy="78" r="2" fill="white" />
    </svg>
  );

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#0a5c2e] via-[#0e7c3f] to-[#0a5c2e] border-b-2 border-[#f2c14e] shadow-xl">
      {/* Top Bar with Organization Name */}
      <div className="bg-[#074020] py-1.5 px-4 text-center border-b border-emerald-800/40 hidden sm:block">
        <p className="text-[#f2c14e] text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#f2c14e] animate-ping"></span>
          {lang === 'bn' ? 'যুল-ইয়ামিন ছাত্রকল্যাণ পরিষদ কর্তৃক পরিচালিত' : 'Managed by Jul-Yamin Chattrakollan Porishad'}
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-22 py-2">
          {/* Logo & Title */}
          <Link to="/" className="flex items-center space-x-4 group">
            <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt="Logo" 
                  className="w-14 h-14 rounded-full object-cover border-2 border-[#f2c14e] bg-white shadow-md"
                  onError={(e) => {
                    // Fallback if image fails to load
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <FallbackLogo />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-white font-extrabold text-xl sm:text-2xl tracking-wide font-serif bg-gradient-to-r from-white via-emerald-100 to-[#f2c14e] bg-clip-text text-transparent drop-shadow-sm">
                {lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}
              </span>
              <span className="text-[#f2c14e] text-xs sm:text-sm font-semibold tracking-wider">
                {lang === 'bn' ? 'জশনে জুলুস ঈদে মিলাদুন্নবী (সা.) কুইজ' : 'Jasne Julus Eid-e-Miladunnabi (SAW) Quiz'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-[#f2c14e] text-[#0e7c3f] shadow-lg shadow-[#f2c14e]/30 scale-105'
                      : 'text-emerald-100 hover:bg-emerald-800/60 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            
            <Link
              to="/admin"
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#f2c14e] hover:bg-emerald-800/60 transition-all duration-300 border border-[#f2c14e]/40 hover:border-[#f2c14e]"
            >
              {lang === 'bn' ? 'এডমিন' : 'Admin'}
            </Link>

            {/* Language Toggle Button */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-3.5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold bg-emerald-900/80 text-[#f2c14e] border border-[#f2c14e]/40 hover:bg-emerald-800 transition-all ml-2 shadow-inner"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            {/* Language Toggle for Mobile */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-3 py-2 rounded-full text-xs font-extrabold bg-emerald-900/80 text-[#f2c14e] border border-[#f2c14e]/30"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 rounded-xl text-emerald-100 hover:text-white hover:bg-emerald-800/50 focus:outline-none transition-colors"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="lg:hidden bg-[#0a5c2e] border-b border-[#f2c14e]/30 px-4 pt-2 pb-5 space-y-1 shadow-2xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl text-base font-bold transition-all ${
                  isActive(item.path)
                    ? 'bg-[#f2c14e] text-[#0e7c3f]'
                    : 'text-emerald-100 hover:bg-emerald-800/50 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <Link
            to="/admin"
            onClick={() => setIsOpen(false)}
            className="flex items-center space-x-3 px-4 py-3.5 rounded-xl text-base font-bold text-[#f2c14e] hover:bg-emerald-800/50 border border-[#f2c14e]/20 mt-2"
          >
            <span>{lang === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}</span>
          </Link>
        </div>
      )}
    </header>
  );
};

export default Header;