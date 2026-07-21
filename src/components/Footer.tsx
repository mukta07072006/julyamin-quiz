"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin } from 'lucide-react';
import { db, SiteSettings } from '@/utils/db';
import { getLanguage, Language } from '@/utils/language';
import { MadeWithDyad } from './made-with-dyad';

const Footer = () => {
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [lang, setLang] = useState<Language>(getLanguage());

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

  const DefaultLogo = () => (
    <svg className="w-12 h-12 text-[#f2c14e]" viewBox="0 0 100 100" fill="currentColor">
      <path d="M50,10 A40,40 0 1,0 90,50 A30,30 0 1,1 50,10 Z" fill="#f2c14e" />
      <polygon points="55,35 58,42 66,42 60,47 62,55 55,50 48,55 50,47 44,42 52,42" fill="#d62828" />
    </svg>
  );

  return (
    <footer className="bg-[#0a5c2e] text-emerald-100 border-t-4 border-[#f2c14e] relative overflow-hidden">
      {/* Subtle Islamic Pattern Overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#f2c14e_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              {settings.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt={lang === 'bn' ? settings.siteNameBn : settings.siteNameEn} 
                  className="w-12 h-12 object-contain rounded-full border-2 border-[#f2c14e] bg-white p-0.5"
                />
              ) : (
                <DefaultLogo />
              )}
              <span className="text-white font-bold text-xl font-serif">
                {lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}
              </span>
            </div>
            <p className="text-sm text-emerald-200/90 leading-relaxed">
              {lang === 'bn' 
                ? '১২ই রবিউল আওয়াল জশনে জুলুস ঈদে মিলাদুন্নবী (সা.) উপলক্ষে আয়োজিত মাসব্যাপী সাপ্তাহিক কুইজ প্রতিযোগিতা। দ্বীনি জ্ঞান অর্জন ও প্রসারে আমাদের এই ক্ষুদ্র প্রয়াস।'
                : 'A month-long weekly quiz competition organized on the occasion of 12th Rabiul Awal Jasne Julus Eid-e-Miladunnabi (SAW). Our humble effort to acquire and spread Islamic knowledge.'}
            </p>
          </div>

          {/* Quick Links */}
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
                <Link to="/notices" className="hover:text-[#f2c14e] transition-colors flex items-center space-x-2">
                  <span>•</span> <span>{lang === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board'}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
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

        <div className="mt-12 pt-8 border-t border-emerald-800/60 text-center text-sm text-emerald-300/80 space-y-4">
          <p className="flex items-center justify-center gap-1">
            © {new Date().getFullYear()} <span className="text-white font-semibold">{lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}</span>. {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
          </p>
          <p className="flex items-center justify-center gap-1 text-xs">
            {lang === 'bn' ? 'দ্বীনি খেদমতে নিয়োজিত' : 'Dedicated to Islamic service'} <Heart className="w-3.5 h-3.5 text-[#d62828] fill-current" /> {lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}
          </p>
          <div className="pt-2">
            <MadeWithDyad />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;