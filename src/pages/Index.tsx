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
    const loadData = async () => {
      setSettings(db.getSettings());
      const active = db.getActiveSession();
      setActiveSession(active);

      // Load leaderboard preview (Top 5)
      if (active) {
        const attempts = db.getAttempts().filter(a => a.session_id === active.id && a.status === 'submitted');
        const participants = await db.fetchParticipants();
        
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

  // Beautiful fallback placeholder logo (Crescent Moon & Star)
  const FallbackLogo = () => (
    <svg className="w-28 h-28 sm:w-36 sm:h-36 drop-shadow-xl mx-auto" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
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
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#0a5c2e] via-[#0e7c3f] to-[#074020] text-white py-16 px-4 sm:px-6 lg:px-8 overflow-hidden border-b-8 border-[#f2c14e]">
        {/* Islamic Geometric Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#f2c14e_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-800 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-900 rounded-full blur-3xl opacity-50"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          {/* Large Logo above the name */}
          <div className="flex justify-center mb-4">
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt="Official Logo" 
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-[#f2c14e] bg-white shadow-2xl transform hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <FallbackLogo />
            )}
          </div>

          {/* Organization Name - Large, Bold, with Premium Glow */}
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-wide font-serif text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] filter">
              {lang === 'bn' ? settings.siteNameBn : settings.siteNameEn}
            </h2>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-[#f2c14e]/40 text-[#f2c14e] text-xs sm:text-sm font-bold animate-pulse shadow-md">
              <Sparkles className="w-4 h-4" />
              <span>
                {lang === 'bn' 
                  ? '১২ই রবিউল আউয়াল জশনে জুলুস বিশেষ আয়োজন' 
                  : 'Special Arrangement on 12th Rabiul Awal Jasne Julus'}
              </span>
            </div>
          </div>

          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-serif leading-tight text-emerald-100 drop-shadow-md">
            {lang === 'bn' ? settings.heroTitleBn : settings.heroTitleEn}
          </h1>

          <p className="text-sm sm:text-lg text-emerald-200 max-w-3xl mx-auto font-medium">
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