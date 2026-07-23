"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Code } from 'lucide-react';
import { db, SiteSettings } from '@/utils/db';
import { getLanguage, getLanguageSync, Language } from '@/utils/language';
import { MadeWithDyad } from './made-with-dyad';

const Footer = () => {
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [lang, setLang] = useState<Language>(getLanguageSync());

  useEffect(() => {
    const loadLanguage = async () => {
      const savedLang = await getLanguage();
      setLang(savedLang);
    };
    loadLanguage();

    const handleUpdate = () => {
      setSettings(db.getSettings());
    };
    const handleLangChange = async () => {
      setLang(await getLanguage());
    };
    window.addEventListener('db-update', handleUpdate);
    window.addEventListener('language-change', handleLangChange);
    return () => {
      window.removeEventListener('db-update', handleUpdate);
      window.removeEventListener('language-change', handleLangChange);
    };
  }, []);

  const YaminLogo = () => (
    <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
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
    <footer className="bg-[#0a5c2e] text-emerald-100 border-t-4 border-[#f2c14e] relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#f2c14e_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <YaminLogo />
              <span className="text-white font-bold text-xl font-serif">
                {lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}
              </span>
            </div>
            <p className="text-sm text-emerald-200/90 leading-relaxed">
              {lang === 'bn' 
                ? '১২ই রবিউল আওয়াল জশনে জুলুস ঈদে মিলাদুন্নবী (সা.) উপলক্ষে আয়োজিত মাসব্যাপী কুইজ প্রতিযোগিতা। দ্বীনি জ্ঞান অর্জন ও প্রসারে আমাদের এই ক্ষুদ্র প্রয়াস।'
                : 'A month-long weekly quiz competition organized on the occasion of 12th Rabiul Awal Jasne Julus Eid-e-Miladunnabi (SAW). Our humble effort to acquire and spread Islamic knowledge.'}
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-bold text-lg border-b border-[#f2c14e]/30 pb-2">
              {lang === 'bn' ? 'গুরুত্বপূর্ণ লিঙ্ক' : 'Important Links'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'হোম পেজ' : 'Home Page'}</span>
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'নিবন্ধন ও পেমেন্ট' : 'Register & Payment'}</span>
                </Link>
              </li>
              <li>
                <Link to="/status" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'পেমেন্ট স্ট্যাটাস চেক' : 'Check Payment Status'}</span>
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'লাইভ লিডারবোর্ড' : 'Live Leaderboard'}</span>
                </Link>
              </li>
              <li>
                <Link to="/contribute" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'প্রশ্ন পাঠান' : 'Contribute Question'}</span>
                </Link>
              </li>
              <li>
                <Link to="/notices" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board'}</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-bold text-lg border-b border-[#f2c14e]/30 pb-2">
              {lang === 'bn' ? 'যোগাযোগ' : 'Contact'}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-[#f2c14e] shrink-0" />
                <span>{lang === 'bn' ? 'চট্টগ্রাম, বাংলাদেশ' : 'Chittagong, Bangladesh'}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-[#f2c14e] shrink-0" />
                <span>{settings.bkashNumber} ({lang === 'bn' ? 'বিকাশ হেল্পলাইন' : 'bKash Helpline'})</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-[#f2c14e] shrink-0" />
                <span>info@julyamin.org</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-emerald-800/60 text-center text-sm text-emerald-300/80 space-y-3">
          <p className="flex items-center justify-center gap-1">
            © {new Date().getFullYear()} <span className="text-white font-semibold">{lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}</span>. {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
          </p>
          <p className="flex items-center justify-center gap-1 text-xs">
            {lang === 'bn' ? 'দ্বীনি খেদমতে নিয়োজিত' : 'Dedicated to Islamic service'} <Heart className="w-3.5 h-3.5 text-[#d62828] fill-current" /> {lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}
          </p>

          {/* Developer Credit Line */}
          <div className="pt-2 text-xs text-[#f2c14e] font-mono flex items-center justify-center gap-1">
            <Code className="w-3.5 h-3.5 shrink-0" />
            <span>Website developed by Moinur Rahaman Sihan | 01972887181</span>
          </div>

          <div className="pt-2">
            <MadeWithDyad />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;