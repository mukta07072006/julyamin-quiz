"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Key, Play, AlertCircle, CheckCircle2, Clock, XCircle, RefreshCw } from 'lucide-react';
import { db, Participant, Payment, WeeklySession } from '@/utils/db';
import { supabase } from '@/lib/supabase';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const Status = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      showError("অনুগ্রহ করে ইমেইল বা মোবাইল নম্বর লিখুন।");
      return;
    }

    setIsLoading(true);
    const query = searchQuery.trim().toLowerCase();
    const sessions = db.getSessions();

    try {
      let matchedParticipants: Participant[] = [];
      let matchedPayments: Payment[] = [];

      if (supabase) {
        // Query Supabase live database directly
        const { data: pData } = await supabase
          .from('participants')
          .select('*')
          .or(`email.eq.${query},phone.eq.${query}`);

        if (pData && pData.length > 0) {
          matchedParticipants = pData as Participant[];
          const participantIds = matchedParticipants.map(p => p.id);

          const { data: payData } = await supabase
            .from('payments')
            .select('*')
            .in('participant_id', participantIds)
            .order('created_at', { ascending: false });

          if (payData) {
            matchedPayments = payData as Payment[];
          }
        }
      }

      if (matchedParticipants.length === 0) {
        setResults([]);
        setSearched(true);
        setIsLoading(false);
        showError("কোনো প্রতিযোগী পাওয়া যায়নি।");
        return;
      }

      const matchedResults: any[] = [];
      matchedParticipants.forEach(p => {
        const pPayments = matchedPayments.filter(pay => pay.participant_id === p.id);
        pPayments.forEach(pay => {
          const session = sessions.find(s => s.id === pay.session_id);
          matchedResults.push({
            participant: p,
            payment: pay,
            session: session
          });
        });
      });

      matchedResults.sort((a, b) => new Date(b.payment.created_at).getTime() - new Date(a.payment.created_at).getTime());

      setResults(matchedResults);
      setSearched(true);
      showSuccess("তথ্য খুঁজে পাওয়া গেছে!");
    } catch (err) {
      console.error("Status check query error:", err);
      showError("তথ্য অনুসন্ধান করতে সমস্যা হয়েছে।");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartQuiz = (accessCode: string) => {
    navigate(`/quiz?code=${accessCode}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      <main className="flex-grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 space-y-8">
          
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif">পেমেন্ট ও এক্সেস কোড স্ট্যাটাস</h2>
            <p className="text-gray-500 text-sm">আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর দিয়ে এক্সেস কোড সংগ্রহ করুন</p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নিবন্ধিত ইমেইল বা মোবাইল নম্বর লিখুন"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3.5 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>খোঁজা হচ্ছে...</span>
                </>
              ) : (
                <span>অনুসন্ধান করুন</span>
              )}
            </button>
          </form>

          {/* Results Section */}
          {searched && (
            <div className="space-y-6 pt-6 border-t border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">অনুসন্ধানের ফলাফল:</h3>

              {results.length > 0 ? (
                <div className="space-y-4">
                  {results.map((item, index) => {
                    const { participant, payment, session } = item;
                    return (
                      <div key={index} className="p-6 rounded-2xl border border-gray-100 bg-gray-50/50 space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-100">
                          <div>
                            <p className="font-bold text-gray-800">{participant.full_name}</p>
                            <p className="text-xs text-gray-500">{session?.title || 'কুইজ সেশন'}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {payment.status === 'confirmed' && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                পেমেন্ট নিশ্চিত
                              </span>
                            )}
                            {payment.status === 'pending' && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                ভেরিফিকেশন পেন্ডিং
                              </span>
                            )}
                            {payment.status === 'rejected' && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold">
                                <XCircle className="w-3.5 h-3.5" />
                                পেমেন্ট বাতিল
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                          <p><span className="font-semibold">মোবাইল:</span> {participant.phone}</p>
                          <p><span className="font-semibold">ট্রানজেকশন আইডি:</span> <span className="uppercase font-mono font-bold text-gray-800">{payment.transaction_id}</span></p>
                        </div>

                        {/* Access Code & Action */}
                        {payment.status === 'confirmed' && (
                          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-emerald-100 rounded-lg text-[#0e7c3f]">
                                <Key className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs text-emerald-700 font-semibold">আপনার এক্সেস কোড</p>
                                <p className="text-lg font-mono font-bold text-emerald-900 tracking-wider">
                                  {payment.code_used ? '••••••' : payment.access_code}
                                </p>
                              </div>
                            </div>

                            {payment.code_used ? (
                              <span className="text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                                কোডটি ইতিমধ্যে ব্যবহৃত হয়েছে
                              </span>
                            ) : (
                              <button
                                onClick={() => handleStartQuiz(payment.access_code)}
                                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md flex items-center justify-center gap-1.5 text-sm"
                              >
                                <Play className="w-4 h-4 fill-current" />
                                <span>কুইজ শুরু করুন</span>
                              </button>
                            )}
                          </div>
                        )}

                        {payment.status === 'pending' && (
                          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-2.5 text-amber-800 text-xs">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">
                              আপনার পেমেন্ট তথ্য যাচাই করা হচ্ছে। সাধারণত ১০-৩০ মিনিটের মধ্যে পেমেন্ট নিশ্চিত করা হয়। অনুগ্রহ করে কিছুক্ষণ পর আবার চেক করুন।
                            </p>
                          </div>
                        )}

                        {payment.status === 'rejected' && (
                          <div className="p-4 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2.5 text-red-800 text-xs">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">
                              আপনার প্রদানকৃত ট্রানজেকশন আইডিটি সঠিক ছিল না। অনুগ্রহ করে সঠিক ট্রানজেকশন আইডি দিয়ে আবার নিবন্ধন করুন অথবা হেল্পলাইনে যোগাযোগ করুন।
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 space-y-2">
                  <AlertCircle className="w-12 h-12 text-gray-300 mx-auto" />
                  <p>এই ইমেইল বা মোবাইল নম্বরে কোনো নিবন্ধনের তথ্য পাওয়া যায়নি।</p>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Status;