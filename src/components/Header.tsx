"use client";

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BookOpen, Trophy, ClipboardList, ShieldAlert, HelpCircle } from 'lucide-react';
import { db, SiteSettings } from '@/utils/db';

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const location = useLocation();

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(db.getSettings());
    };
    window.addEventListener('db-update', handleUpdate);
    return () => window.removeEventListener('db-update', handleUpdate);
  }, []);

  const navItems = [
    { name: 'হোম', path: '/', icon: BookOpen },
    { name: 'নিবন্ধন ও পেমেন্ট', path: '/register', icon: ClipboardList },
    { name: 'স্ট্যাটাস চেক', path: '/status', icon: HelpCircle },
    { name: 'লিডারবোর্ড', path: '/leaderboard', icon: Trophy },
    { name: 'নোটিশ বোর্ড', path: '/notices', icon: ShieldAlert },
  ];

  const isActive = (path: string) => location.pathname === path;

  // Beautiful Islamic Crescent & Star SVG Logo
  const DefaultLogo = () => (
    <svg className="w-10 h-10 text-[#f2c14e]" viewBox="0 0 100 100" fill="currentColor">
      <path d="M50,10 A40,40 0 1,0 90,50 A30,30 0 1,1 50,10 Z" fill="#f2c14e" />
      <polygon points="55,35 58,42 66,42 60,47 62,55 55,50 48,55 50,47 44,42 52,42" fill="#d62828" />
    </svg>
  );

  return (
    <header className="sticky top-0 z-50 bg-[#0e7c3f]/95 backdrop-blur-md border-b border-[#f2c14e]/30 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Title */}
          <Link to="/" className="flex items-center space-x-3 group">
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt="Logo" 
                className="w-12 h-12 object-contain rounded-full border-2 border-[#f2c14e] bg-white p-0.5"
              />
            ) : (
              <div className="p-1 bg-emerald-900/50 rounded-full border border-[#f2c14e]/40 group-hover:border-[#f2c14e] transition-colors">
                <DefaultLogo />
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-white font-bold text-lg sm:text-xl tracking-wide font-serif">
                {settings.siteName}
              </span>
              <span className="text-[#f2c14e] text-xs font-medium">
                জশনে জুলুস ঈদে মিলাদুন্নবী (সা.) কুইজ
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-[#f2c14e] text-[#0e7c3f] shadow-md shadow-[#f2c14e]/20 font-bold'
                      : 'text-emerald-100 hover:bg-emerald-800/50 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            <Link
              to="/admin"
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-[#f2c14e] hover:bg-emerald-800/50 transition-all duration-300 border border-[#f2c14e]/30 hover:border-[#f2c14e]"
            >
              এডমিন প্যানেল
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-emerald-100 hover:text-white hover:bg-emerald-800/50 focus:outline-none transition-colors"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#0e7c3f] border-b border-[#f2c14e]/20 px-4 pt-2 pb-4 space-y-1 shadow-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium transition-all ${
                  isActive(item.path)
                    ? 'bg-[#f2c14e] text-[#0e7c3f] font-bold'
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
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-[#f2c14e] hover:bg-emerald-800/50 border border-[#f2c14e]/20 mt-2"
          >
            <span>এডমিন প্যানেল</span>
          </Link>
        </div>
      )}
    </header>
  );
};

export default Header;