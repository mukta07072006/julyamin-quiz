"use client";

import React, { useState, useEffect } from 'react';
import { Bell, Calendar, Award, ShieldAlert, Info } from 'lucide-react';
import { db, Notice } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Notices = () => {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    const loadNotices = () => {
      const allNotices = db.getNotices();
      // Sort by date desc
      allNotices.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setNotices(allNotices);
    };

    loadNotices();
    window.addEventListener('db-update', loadNotices);
    return () => window.removeEventListener('db-update', loadNotices);
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('bn-BD', options);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        
        {/* Header Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-[#0e7c3f] mb-2">
            <Bell className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-[#0e7c3f] font-serif">নোটিশ বোর্ড</h2>
          <p className="text-gray-500 text-sm">কুইজ প্রতিযোগিতার সর্বশেষ আপডেট ও বিজয়ী ঘোষণা</p>
        </div>

        {/* Notices List */}
        <div className="space-y-6">
          {notices.length > 0 ? (
            notices.map((notice) => (
              <div 
                key={notice.id} 
                className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-100 relative overflow-hidden space-y-4"
              >
                {/* Decorative Accent */}
                <div className={`absolute top-0 left-0 w-2 h-full ${
                  notice.type === 'winner' ? 'bg-[#f2c14e]' : 'bg-[#0e7c3f]'
                }`}></div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    notice.type === 'winner' 
                      ? 'bg-yellow-50 text-amber-800 border border-yellow-100' 
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                  }`}>
                    {notice.type === 'winner' ? <Award className="w-3.5 h-3.5" /> : <Info className="w-3.5 h-3.5" />}
                    {notice.type === 'winner' ? 'বিজয়ী ঘোষণা' : 'সাধারণ নোটিশ'}
                  </span>

                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(notice.created_at)}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-800 font-serif leading-snug">
                  {notice.title}
                </h3>

                <p className="text-gray-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {notice.content}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl shadow-xl border border-emerald-100 text-gray-500 space-y-2">
              <ShieldAlert className="w-12 h-12 text-gray-300 mx-auto" />
              <p>বর্তমানে কোনো নোটিশ নেই।</p>
            </div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default Notices;