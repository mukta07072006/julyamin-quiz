"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Award, CheckCircle2, XCircle, Trophy, ArrowRight, RefreshCw } from 'lucide-react';
import { db, ExamAttempt, Participant, WeeklySession } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Result = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const attemptId = searchParams.get('attemptId') || '';

  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [session, setSession] = useState<WeeklySession | null>(null);
  const [rank, setRank] = useState<number | null>(null);

  useEffect(() => {
    if (!attemptId) return;

    const loadResult = async () => {
      const attempts = db.getAttempts();
      const att = attempts.find(a => a.id === attemptId);
      if (!att) return;

      setAttempt(att);

      const participants = await db.fetchParticipants();
      const p = participants.find(item => item.id === att.participant_id);
      if (p) setParticipant(p);

      const s = db.getSessions().find(item => item.id === att.session_id);
      if (s) setSession(s);

      // Calculate Rank
      const sessionAttempts = attempts.filter(a => a.session_id === att.session_id && a.status === 'submitted');
      const sorted = sessionAttempts.sort((a, b) => {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
        const timeA = a.submitted_at && a.started_at ? new Date(a.submitted_at).getTime() - new Date(a.started_at).getTime() : 999999;
        const timeB = b.submitted_at && b.started_at ? new Date(b.submitted_at).getTime() - new Date(b.started_at).getTime() : 999999;
        return timeA - timeB;
      });

      const currentRank = sorted.findIndex(a => a.id === attemptId) + 1;
      setRank(currentRank);
    };

    loadResult();
  }, [attemptId]);

  const formatBengaliNumber = (num: number) => {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  if (!attempt) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-16">
          <div className="text-center space-y-4">
            <p className="text-gray-500">ফলাফল লোড করা হচ্ছে...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      <main className="flex-grow max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 text-center space-y-8 relative overflow-hidden">
          
          {/* Decorative Background */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-50 rounded-full -z-10 blur-2xl opacity-60"></div>

          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 text-[#f2c14e] mb-2">
              <Trophy className="w-12 h-12" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif">কুইজের ফলাফল</h2>
            <p className="text-gray-500 text-sm">{session?.title}</p>
          </div>

          {/* Score Summary Card */}
          <div className="bg-gradient-to-br from-[#0e7c3f] to-[#0a5c2e] text-white rounded-2xl p-6 shadow-lg space-y-4">
            <p className="text-emerald-200 text-sm font-semibold">অভিনন্দন, {participant?.full_name}!</p>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="space-y-1">
                <span className="block text-xs text-emerald-200">প্রাপ্ত নম্বর</span>
                <span className="block text-2xl font-bold text-[#f2c14e]">{formatBengaliNumber(attempt.score || 0)}</span>
              </div>
              <div className="space-y-1 border-x border-emerald-700/50">
                <span className="block text-xs text-emerald-200">শতকরা হার</span>
                <span className="block text-2xl font-bold text-white">{formatBengaliNumber(attempt.percentage || 0)}%</span>
              </div>
              <div className="space-y-1">
                <span className="block text-xs text-emerald-200">বর্তমান র‍্যাঙ্ক</span>
                <span className="block text-2xl font-bold text-[#f2c14e]"># {formatBengaliNumber(rank || 0)}</span>
              </div>
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#0e7c3f]" />
              <div className="text-left">
                <p className="text-xs text-gray-500">সঠিক উত্তর</p>
                <p className="font-bold text-gray-800">{formatBengaliNumber(attempt.correct_count || 0)}টি</p>
              </div>
            </div>
            <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-center gap-3">
              <XCircle className="w-8 h-8 text-[#d62828]" />
              <div className="text-left">
                <p className="text-xs text-gray-500">ভুল/অনুপস্থিত</p>
                <p className="font-bold text-gray-800">{formatBengaliNumber(attempt.wrong_count || 0)}টি</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-gray-100">
            <Link
              to="/leaderboard"
              className="px-6 py-3.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <span>লিডারবোর্ড দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>আবার অংশ নিন</span>
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Result;