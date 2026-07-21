"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Award, Users, ArrowRight, Clock, ShieldCheck, Sparkles, Volume2 } from 'lucide-react';
import { db, SiteSettings, WeeklySession } from '@/utils/db';
import { getLanguage, Language } from '@/utils/language';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Index = () => {
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [activeSession, setActiveSession] = useState<WeeklySession | undefined>(db.getActiveSession());
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [lang, setLang] = useState<Language>(getLanguage());

  useEffect(() => {
    const loadData = () => {
      setSettings(db.getSettings());
      const active = db.getActiveSession();
      setActiveSession(active);

      // Load leaderboard preview (Top 5)
      if (active) {
        const attempts = db.getAttempts().filter(a => a.session_id === active.id && a.status === 'submitted');
        const participants = db.getParticipants();
        
        const list = attempts.map(att => {
          const p = participants.find(item => item.id === att.participant_id);
          return {
            name: p?.full_name || 'অজানা প্রতিযোগী',
            institution: p?.institution || 'শিক্ষা প্রতিষ্ঠান',
            score: att.score || 0,
            percentage: att.percentage || 0,
            timeTaken: att.submitted_at && att.started_at 
              ? Math.round((new Date(att.submitted_at).getTime() - new Date(att.started_at).getTime()) / 1000)
              : 9999
          };
        });

        // Sort by score (desc), then by timeTaken (asc)
        const sorted = list.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          return a.timeTaken - b.timeTaken;
        });

        setLeaderboard(sorted.slice(0, 5));
      }
    };

    const handleLangChange = () => {
      setLang(getLanguage());
    };

    loadData();
    window.addEventListener('db-update', loadData);
    window.addEventListener('language-change', handleLangChange);
    return () => {
      window.removeEventListener('db-update', loadData);
      window.removeEventListener('language-change', handleLangChange);
    };
  }, []);

  // Countdown Timer for Active Session
  useEffect(() => {
    if (!activeSession?.end_at) return;

    const interval = setInterval(() => {
      const difference = new Date(activeSession.end_at).getTime() - Date.now();
      
      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession]);

  const formatTime = (num: number) => {
    if (lang === 'en') return num.toString();
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-[#0e7c3f] text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden border-b-8 border-[#f2c14e]">
        {/* Islamic Geometric Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#f2c14e_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-800 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-900 rounded-full blur-3xl opacity-50"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-900/60 border border-[#f2c14e]/40 text-[#f2c14e] text-sm font-semibold animate-pulse">
            <Sparkles className="w-4 h-4" />
            <span>
              {lang === 'bn' 
                ? '১২ই রবিউল আউয়াল জশনে জুলুস বিশেষ আয়োজন' 
                : 'Special Arrangement on 12th Rabiul Awal Jasne Julus'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-serif leading-tight text-white drop-shadow-md">
            {lang === 'bn' ? settings.heroTitleBn : settings.heroTitleEn}
          </h1>

          <p className="text-lg sm:text-2xl text-emerald-100 max-w-3xl mx-auto font-medium">
            {lang === 'bn' ? settings.heroSubtitleBn : settings.heroSubtitleEn}
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              to="/register"
              className="px-8 py-4 rounded-full bg-[#f2c14e] text-[#0e7c3f] font-bold text-lg shadow-lg hover:bg-[#f2c14e]/90 transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2"
            >
              <span>{lang === 'bn' ? 'কুইজে অংশ নিন' : 'Participate in Quiz'}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/status"
              className="px-8 py-4 rounded-full bg-emerald-900/50 text-white font-semibold text-lg border border-emerald-400/40 hover:bg-emerald-900/80 transition-all duration-300"
            >
              {lang === 'bn' ? 'স্ট্যাটাস চেক করুন' : 'Check Status'}
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        
        {/* Program Introduction & Active Week Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* About Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-10"></div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif mb-6 flex items-center gap-3">
              <span className="p-2 bg-emerald-50 rounded-2xl text-[#0e7c3f]">
                <Volume2 className="w-6 h-6" />
              </span>
              {lang === 'bn' ? 'প্রোগ্রাম পরিচিতি' : 'Program Introduction'}
            </h2>
            <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">
              {lang === 'bn' ? settings.aboutTextBn : settings.aboutTextEn}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 p-3 bg-emerald-50/50 rounded-2xl">
                <Calendar className="w-8 h-8 text-[#0e7c3f]" />
                <div>
                  <p className="text-xs text-gray-500">{lang === 'bn' ? 'সময়কাল' : 'Duration'}</p>
                  <p className="font-bold text-gray-800 text-sm">{lang === 'bn' ? 'মাসব্যাপী' : 'Month-long'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-emerald-50/50 rounded-2xl">
                <Award className="w-8 h-8 text-[#f2c14e]" />
                <div>
                  <p className="text-xs text-gray-500">{lang === 'bn' ? 'পুরস্কার' : 'Prizes'}</p>
                  <p className="font-bold text-gray-800 text-sm">{lang === 'bn' ? 'আকর্ষণীয় উপহার' : 'Attractive Gifts'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-emerald-50/50 rounded-2xl">
                <Users className="w-8 h-8 text-[#d62828]" />
                <div>
                  <p className="text-xs text-gray-500">{lang === 'bn' ? 'অংশগ্রহণকারী' : 'Participants'}</p>
                  <p className="font-bold text-gray-800 text-sm">{lang === 'bn' ? 'উন্মুক্ত সবার জন্য' : 'Open for All'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Active Week Countdown Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0e7c3f] to-[#0a5c2e] text-white rounded-3xl p-8 shadow-xl border-2 border-[#f2c14e] relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#f2c14e]/10 rounded-full"></div>
            
            {activeSession ? (
              <div className="space-y-6">
                <div className="inline-block px-3 py-1 rounded-full bg-[#f2c14e] text-[#0e7c3f] text-xs font-bold uppercase tracking-wider">
                  {lang === 'bn' ? 'চলমান সপ্তাহ' : 'Active Week'}
                </div>
                <h3 className="text-2xl font-bold font-serif text-white">
                  {activeSession.title}
                </h3>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-emerald-200">
                    <span>{lang === 'bn' ? 'এন্ট্রি ফি:' : 'Entry Fee:'}</span>
                    <span className="font-bold text-[#f2c14e]">{formatTime(activeSession.entry_fee)} {lang === 'bn' ? 'টাকা' : 'TK'}</span>
                  </div>
                  <div className="flex justify-between text-sm text-emerald-200">
                    <span>{lang === 'bn' ? 'প্রশ্ন সংখ্যা:' : 'Questions:'}</span>
                    <span className="font-bold text-white">{formatTime(activeSession.questions_per_attempt)} {lang === 'bn' ? 'টি' : ''}</span>
                  </div>
                  <div className="flex justify-between text-sm text-emerald-200">
                    <span>{lang === 'bn' ? 'সময়:' : 'Duration:'}</span>
                    <span className="font-bold text-white">{formatTime(activeSession.duration_minutes)} {lang === 'bn' ? 'মিনিট' : 'Mins'}</span>
                  </div>
                </div>

                {/* Countdown Timer */}
                <div className="pt-4 border-t border-emerald-700/50">
                  <p className="text-center text-xs text-emerald-200 mb-3 flex items-center justify-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#f2c14e]" />
                    {lang === 'bn' ? 'কুইজ শেষ হতে বাকি সময়' : 'Time remaining for quiz'}
                  </p>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-700/40">
                      <span className="block text-xl sm:text-2xl font-bold text-[#f2c14e]">{formatTime(timeLeft.days)}</span>
                      <span className="text-[10px] text-emerald-300">{lang === 'bn' ? 'দিন' : 'Days'}</span>
                    </div>
                    <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-700/40">
                      <span className="block text-xl sm:text-2xl font-bold text-[#f2c14e]">{formatTime(timeLeft.hours)}</span>
                      <span className="text-[10px] text-emerald-300">{lang === 'bn' ? 'ঘণ্টা' : 'Hours'}</span>
                    </div>
                    <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-700/40">
                      <span className="block text-xl sm:text-2xl font-bold text-[#f2c14e]">{formatTime(timeLeft.minutes)}</span>
                      <span className="text-[10px] text-emerald-300">{lang === 'bn' ? 'মিনিট' : 'Mins'}</span>
                    </div>
                    <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-700/40">
                      <span className="block text-xl sm:text-2xl font-bold text-[#f2c14e]">{formatTime(timeLeft.seconds)}</span>
                      <span className="text-[10px] text-emerald-300">{lang === 'bn' ? 'সেকেন্ড' : 'Secs'}</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/register"
                  className="block w-full text-center py-3.5 rounded-2xl bg-[#f2c14e] text-[#0e7c3f] font-bold hover:bg-[#f2c14e]/90 transition-colors shadow-md"
                >
                  {lang === 'bn' ? 'এখনই অংশ নিন' : 'Participate Now'}
                </Link>
              </div>
            ) : (
              <div className="text-center py-12 space-y-4">
                <ShieldCheck className="w-16 h-16 text-[#f2c14e] mx-auto" />
                <h3 className="text-xl font-bold">{lang === 'bn' ? 'বর্তমানে কোনো কুইজ সেশন চালু নেই' : 'No active quiz session currently'}</h3>
                <p className="text-sm text-emerald-200">{lang === 'bn' ? 'পরবর্তী সেশনের জন্য নোটিশ বোর্ড লক্ষ্য করুন।' : 'Please check the notice board for the next session.'}</p>
              </div>
            )}
          </div>

        </div>

        {/* Live Leaderboard Preview */}
        {activeSession && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif flex items-center gap-3">
                  <span className="p-2 bg-emerald-50 rounded-2xl text-[#0e7c3f]">
                    <Award className="w-6 h-6" />
                  </span>
                  {lang === 'bn' ? 'লাইভ লিডারবোর্ড (সেরা ৫)' : 'Live Leaderboard (Top 5)'}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {lang === 'bn' ? 'চলমান সপ্তাহের রিয়েল-টাইম ফলাফল' : 'Real-time results of the active week'}
                </p>
              </div>
              <Link
                to="/leaderboard"
                className="text-[#0e7c3f] font-bold hover:text-[#0e7c3f]/80 flex items-center gap-1.5 text-sm group"
              >
                <span>{lang === 'bn' ? 'সম্পূর্ণ লিডারবোর্ড দেখুন' : 'View Full Leaderboard'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {leaderboard.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 text-sm">
                      <th className="pb-4 font-semibold text-center w-16">{lang === 'bn' ? 'স্থান' : 'Rank'}</th>
                      <th className="pb-4 font-semibold">{lang === 'bn' ? 'নাম' : 'Name'}</th>
                      <th className="pb-4 font-semibold">{lang === 'bn' ? 'শিক্ষা প্রতিষ্ঠান' : 'Institution'}</th>
                      <th className="pb-4 font-semibold text-center">{lang === 'bn' ? 'প্রাপ্ত নম্বর' : 'Score'}</th>
                      <th className="pb-4 font-semibold text-center">{lang === 'bn' ? 'সময়' : 'Time'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {leaderboard.map((item, index) => (
                      <tr key={index} className="hover:bg-emerald-50/30 transition-colors">
                        <td className="py-4 text-center">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                            index === 0 ? 'bg-[#f2c14e] text-[#0e7c3f]' :
                            index === 1 ? 'bg-gray-200 text-gray-800' :
                            index === 2 ? 'bg-amber-100 text-amber-800' :
                            'bg-gray-50 text-gray-600'
                          }`}>
                            {formatTime(index + 1)}
                          </span>
                        </td>
                        <td className="py-4 font-semibold text-gray-800">{item.name}</td>
                        <td className="py-4 text-gray-600 text-sm">{item.institution}</td>
                        <td className="py-4 text-center font-bold text-[#0e7c3f]">{formatTime(item.score)}</td>
                        <td className="py-4 text-center text-gray-500 text-sm">{formatTime(item.timeTaken)} {lang === 'bn' ? 'সেকেন্ড' : 'Secs'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>{lang === 'bn' ? 'এখনো কেউ কুইজে অংশগ্রহণ করেনি। প্রথম প্রতিযোগী হিসেবে অংশ নিন!' : 'No one has participated in the quiz yet. Be the first to join!'}</p>
              </div>
            )}
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default Index;