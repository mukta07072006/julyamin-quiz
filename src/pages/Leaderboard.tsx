"use client";

import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Calendar, Users, Search } from 'lucide-react';
import { db, WeeklySession, ExamAttempt, Participant } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly'>('weekly');
  const [sessions, setSessions] = useState<WeeklySession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadData = () => {
      const allSessions = db.getSessions();
      setSessions(allSessions);
      
      const active = allSessions.find(s => s.is_active) || allSessions[0];
      if (active && !selectedSessionId) {
        setSelectedSessionId(active.id);
      }
    };

    loadData();
    window.addEventListener('db-update', loadData);
    return () => window.removeEventListener('db-update', loadData);
  }, []);

  useEffect(() => {
    const calculateLeaderboard = () => {
      const attempts = db.getAttempts();
      const participants = db.getParticipants();

      if (activeTab === 'weekly') {
        if (!selectedSessionId) return;

        const sessionAttempts = attempts.filter(a => a.session_id === selectedSessionId && a.status === 'submitted');
        const list = sessionAttempts.map(att => {
          const p = participants.find(item => item.id === att.participant_id);
          return {
            name: p?.full_name || 'অজানা প্রতিযোগী',
            institution: p?.institution || 'শিক্ষা প্রতিষ্ঠান',
            score: att.score || 0,
            percentage: att.percentage || <dyad-write path="src/pages/Leaderboard.tsx" description="Completing the Leaderboard Page with weekly and monthly tabs, search functionality, and real-time updates.">
"use client";

import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Calendar, Users, Search } from 'lucide-react';
import { db, WeeklySession, ExamAttempt, Participant } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly'>('weekly');
  const [sessions, setSessions] = useState<WeeklySession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadData = () => {
      const allSessions = db.getSessions();
      setSessions(allSessions);
      
      const active = allSessions.find(s => s.is_active) || allSessions[0];
      if (active && !selectedSessionId) {
        setSelectedSessionId(active.id);
      }
    };

    loadData();
    window.addEventListener('db-update', loadData);
    return () => window.removeEventListener('db-update', loadData);
  }, []);

  useEffect(() => {
    const calculateLeaderboard = () => {
      const attempts = db.getAttempts();
      const participants = db.getParticipants();

      if (activeTab === 'weekly') {
        if (!selectedSessionId) return;

        const sessionAttempts = attempts.filter(a => a.session_id === selectedSessionId && a.status === 'submitted');
        const list = sessionAttempts.map(att => {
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

        setLeaderboardData(sorted);
      } else {
        // Monthly Leaderboard (Sum of scores across all sessions)
        const participantScores: Record<string, { name: string; institution: string; totalScore: number; totalTime: number; attemptsCount: number }> = {};

        attempts.filter(a => a.status === 'submitted').forEach(att => {
          const p = participants.find(item => item.id === att.participant_id);
          if (!p) return;

          const timeTaken = att.submitted_at && att.started_at 
            ? Math.round((new Date(att.submitted_at).getTime() - new Date(att.started_at).getTime()) / 1000)
            : 9999;

          if (!participantScores[p.id]) {
            participantScores[p.id] = {
              name: p.full_name,
              institution: p.institution || 'শিক্ষা প্রতিষ্ঠান',
              totalScore: 0,
              totalTime: 0,
              attemptsCount: 0
            };
          }

          participantScores[p.id].totalScore += att.score || 0;
          participantScores[p.id].totalTime += timeTaken;
          participantScores[p.id].attemptsCount += 1;
        });

        const list = Object.values(participantScores);
        const sorted = list.sort((a, b) => {
          if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
          return a.totalTime - b.totalTime;
        });

        setLeaderboardData(sorted.map(item => ({
          name: item.name,
          institution: item.institution,
          score: item.totalScore,
          timeTaken: item.totalTime,
          attemptsCount: item.attemptsCount
        })));
      }
    };

    calculateLeaderboard();
  }, [activeTab, selectedSessionId]);

  const formatBengaliNumber = (num: number) => {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  const filteredLeaderboard = leaderboardData.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.institution.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        
        {/* Header Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-[#f2c14e] mb-2">
            <Trophy className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-[#0e7c3f] font-serif">লাইভ লিডারবোর্ড</h2>
          <p className="text-gray-500 text-sm">রিয়েল-টাইম আপডেটকৃত প্রতিযোগিতার ফলাফল</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center">
          <div className="bg-emerald-50 p-1.5 rounded-2xl border border-emerald-100 flex gap-2">
            <button
              onClick={() => setActiveTab('weekly')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'weekly'
                  ? 'bg-[#0e7c3f] text-white shadow-md'
                  : 'text-emerald-800 hover:bg-emerald-100/50'
              }`}
            >
              সাপ্তাহিক লিডারবোর্ড
            </button>
            <button
              onClick={() => setActiveTab('monthly')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'monthly'
                  ? 'bg-[#0e7c3f] text-white shadow-md'
                  : 'text-emerald-800 hover:bg-emerald-100/50'
              }`}
            >
              মাসব্যাপী লিডারবোর্ড
            </button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-emerald-100 flex flex-col md:flex-row gap-4 justify-between items-center">
          {activeTab === 'weekly' && (
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Calendar className="w-5 h-5 text-[#0e7c3f] shrink-0" />
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full md:w-64 px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm font-semibold text-gray-700"
              >
                {sessions.map(s => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
          )}

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নাম বা শিক্ষা প্রতিষ্ঠান খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
        </div>

        {/* Top 3 Podium Highlights */}
        {filteredLeaderboard.length > 0 && !searchQuery && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-8">
            
            {/* 2nd Place */}
            {filteredLeaderboard[1] && (
              <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 text-center space-y-4 order-2 md:order-1 md:h-80 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gray-300"></div>
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gray-100 text-gray-500 mx-auto">
                  <Medal className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">{filteredLeaderboard[1].name}</h4>
                  <p className="text-xs text-gray-500">{filteredLeaderboard[1].institution}</p>
                </div>
                <div className="pt-2 border-t border-gray-50">
                  <p className="text-xs text-gray-400">প্রাপ্ত নম্বর</p>
                  <p className="text-xl font-extrabold text-gray-700">{formatBengaliNumber(filteredLeaderboard[1].score)}</p>
                  <p className="text-[10px] text-gray-400 mt-1">সময়: {formatBengaliNumber(filteredLeaderboard[1].timeTaken)} সেকেন্ড</p>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {filteredLeaderboard[0] && (
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-8 shadow-xl border-2 border-[#f2c14e] text-center space-y-4 order-1 md:order-2 md:h-96 flex flex-col justify-center relative overflow-hidden transform md:-translate-y-4">
                <div className="absolute top-0 left-0 w-full h-2 bg-[#f2c14e]"></div>
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-100 text-[#f2c14e] mx-auto animate-bounce">
                  <Trophy className="w-12 h-12" />
                </div>
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#f2c14e]/20 text-[#0e7c3f] text-xs font-bold mb-2">১ম স্থান</span>
                  <h4 className="font-bold text-gray-900 text-xl">{filteredLeaderboard[0].name}</h4>
                  <p className="text-xs text-gray-600">{filteredLeaderboard[0].institution}</p>
                </div>
                <div className="pt-2 border-t border-yellow-200/60">
                  <p className="text-xs text-amber-700 font-semibold">প্রাপ্ত নম্বর</p>
                  <p className="text-3xl font-black text-[#0e7c3f]">{formatBengaliNumber(filteredLeaderboard[0].score)}</p>
                  <p className="text-xs text-amber-700 mt-1">সময়: {formatBengaliNumber(filteredLeaderboard[0].timeTaken)} সেকেন্ড</p>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {filteredLeaderboard[2] && (
              <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 text-center space-y-4 order-3 md:h-80 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-600"></div>
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-50 text-amber-700 mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">{filteredLeaderboard[2].name}</h4>
                  <p className="text-xs text-gray-500">{filteredLeaderboard[2].institution}</p>
                </div>
                <div className="pt-2 border-t border-gray-50">
                  <p className="text-xs text-gray-400">প্রাপ্ত নম্বর</p>
                  <p className="text-xl font-extrabold text-amber-700">{formatBengaliNumber(filteredLeaderboard[2].score)}</p>
                  <p className="text-[10px] text-gray-400 mt-1">সময়: {formatBengaliNumber(filteredLeaderboard[2].timeTaken)} সেকেন্ড</p>
                </div>
              </div>
            )}

          </div>
        )}

        {/* Leaderboard Table */}
        <div className="bg-white rounded-3xl shadow-xl border border-emerald-100 overflow-hidden">
          {filteredLeaderboard.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-emerald-50/50 border-b border-emerald-100 text-emerald-900 text-sm">
                    <th className="py-4 px-6 font-bold text-center w-20">স্থান</th>
                    <th className="py-4 px-6 font-bold">নাম</th>
                    <th className="py-4 px-6 font-bold">শিক্ষা প্রতিষ্ঠান</th>
                    <th className="py-4 px-6 font-bold text-center">প্রাপ্ত নম্বর</th>
                    <th className="py-4 px-6 font-bold text-center">সময়</th>
                    {activeTab === 'monthly' && <th className="py-4 px-6 font-bold text-center">অংশগ্রহণ</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredLeaderboard.map((item, index) => (
                    <tr key={index} className="hover:bg-emerald-50/20 transition-colors">
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                          index === 0 ? 'bg-[#f2c14e] text-[#0e7c3f]' :
                          index === 1 ? 'bg-gray-200 text-gray-800' :
                          index === 2 ? 'bg-amber-100 text-amber-800' :
                          'bg-gray-50 text-gray-600'
                        }`}>
                          {formatBengaliNumber(index + 1)}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-gray-800">{item.name}</td>
                      <td className="py-4 px-6 text-gray-600 text-sm">{item.institution}</td>
                      <td className="py-4 px-6 text-center font-bold text-[#0e7c3f]">{formatBengaliNumber(item.score)}</td>
                      <td className="py-4 px-6 text-center text-gray-500 text-sm">{formatBengaliNumber(item.timeTaken)} সেকেন্ড</td>
                      {activeTab === 'monthly' && (
                        <td className="py-4 px-6 text-center text-gray-500 text-sm font-semibold">
                          {formatBengaliNumber(item.attemptsCount)}টি সপ্তাহ
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500 space-y-2">
              <Users className="w-12 h-12 text-gray-300 mx-auto" />
              <p>কোনো প্রতিযোগীর তথ্য পাওয়া যায়নি।</p>
            </div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default Leaderboard;