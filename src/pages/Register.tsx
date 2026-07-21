"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { db, SiteSettings, WeeklySession } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const Register = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [activeSession, setActiveSession] = useState<WeeklySession | undefined>(db.getActiveSession());
  
  // Form States
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Created/Found Participant & Payment
  const [participant, setParticipant] = useState<any>(null);

  useEffect(() => {
    setSettings(db.getSettings());
    setActiveSession(db.getActiveSession());
  }, []);

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      showError("অনুগ্রহ করে সব বাধ্যতামূলক ক্ষেত্র পূরণ করুন।");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      showError("অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }

    setIsSubmitting(true);
    try {
      const p = await db.findOrCreateParticipant({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        institution: institution.trim()
      });
      setParticipant(p);
      setStep(2);
      showSuccess("নিবন্ধন সফল হয়েছে! এবার পেমেন্ট সম্পন্ন করুন।");
    } catch (err) {
      showError("নিবন্ধন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      showError("অনুগ্রহ করে বিকাশ ট্রানজেকশন আইডি দিন।");
      return;
    }

    if (!participant) {
      showError("প্রতিযোগীর তথ্য পাওয়া যায়নি। অনুগ্রহ করে ১ম ধাপ পুনরায় পূরণ করুন।");
      setStep(1);
      return;
    }

    if (!activeSession) {
      showError("বর্তমানে কোনো সক্রিয় কুইজ সেশন নেই।");
      return;
    }

    setIsSubmitting(true);
    try {
      await db.createPayment({
        participant_id: participant.id,
        session_id: activeSession.id,
        transaction_id: transactionId.trim().toUpperCase(),
        payment_method: 'bkash',
        amount: activeSession.entry_fee
      });
      setStep(3);
      showSuccess("পেমেন্ট তথ্য জমা দেওয়া হয়েছে! এডমিন ভেরিফিকেশনের জন্য অপেক্ষা করুন।");
    } catch (err) {
      showError("পেমেন্ট তথ্য জমা দিতে সমস্যা হয়েছে।");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (num: number) => {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      <main className="flex-grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-10">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm transition-all ${
              step >= 1 ? 'bg-[#0e7c3f] text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              ১
            </div>
            <div className={`h-1 w-12 rounded transition-all ${step >= 2 ? 'bg-[#0e7c3f]' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm transition-all ${
              step >= 2 ? 'bg-[#0e7c3f]' : 'bg-gray-200'
            }`}>
              ২
            </div>
            <div className={`h-1 w-12 rounded transition-all ${step >= 3 ? 'bg-[#0e7c3f]' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm transition-all ${
              step >= 3 ? 'bg-[#0e7c3f]' : 'bg-gray-200'
            }`}>
              ৩
            </div>
          </div>
        </div>

        {/* Step 1: Registration Form */}
        {step === 1 && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif">প্রতিযোগী নিবন্ধন</h2>
              <p className="text-gray-500 text-sm">কুইজে অংশ নিতে আপনার সঠিক তথ্য দিয়ে ফর্মটি পূরণ করুন</p>
            </div>

            {activeSession ? (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                <div>
                  <p className="text-xs text-emerald-700 font-semibold">চলমান কুইজ সেশন</p>
                  <p className="font-bold text-gray-800 text-sm sm:text-base">{activeSession.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-700 font-semibold">এন্ট্রি ফি</p>
                  <p className="font-bold text-[#0e7c3f] text-sm sm:text-base">{formatTime(activeSession.entry_fee)} টাকা</p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-red-50 rounded-2xl border border-red-100 text-center text-red-700 flex items-center gap-2 justify-center">
                <AlertCircle className="w-5 h-5" />
                <p className="font-semibold">বর্তমানে কোনো কুইজ সেশন চালু নেই।</p>
              </div>
            )}

            <form onSubmit={handleRegistrationSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পূর্ণ নাম <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="যেমন: আব্দুল্লাহ আল মামুন"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ইমেইল ঠিকানা <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="যেমন: mamun@gmail.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">মোবাইল নম্বর <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="যেমন: 017XXXXXXXX"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">শিক্ষা প্রতিষ্ঠান / পেশা</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="যেমন: ঢাকা বিশ্ববিদ্যালয়"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={!activeSession || isSubmitting}
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{isSubmitting ? 'প্রসেস করা হচ্ছে...' : 'নিবন্ধন সম্পন্ন করুন'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Step 2: bKash Payment Instructions */}
        {step === 2 && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif">বিকাশ পেমেন্ট নির্দেশনা</h2>
              <p className="text-gray-500 text-sm">নিচের নির্দেশনা অনুসরণ করে পেমেন্ট সম্পন্ন করুন</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border border-pink-100 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-pink-800">বিকাশ নম্বর (Send Money):</span>
                <span className="text-lg font-bold text-pink-900">{settings.bkashNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-pink-800">টাকার পরিমাণ:</span>
                <span className="text-lg font-bold text-pink-900">{formatTime(activeSession?.entry_fee || 20)} টাকা</span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-gray-600">
              <p className="font-semibold text-gray-800">ধাপসমূহ:</p>
              <p>১. আপনার বিকাশ অ্যাপ অথবা *২৪৭# ডায়াল করে উপরে উল্লেখিত নম্বরে <span className="font-bold text-gray-800">Send Money</span> করুন।</p>
              <p>২. সফলভাবে টাকা পাঠানোর পর বিকাশ থেকে প্রাপ্ত <span className="font-bold text-gray-800">Transaction ID (TrxID)</span> টি কপি করুন।</p>
              <p>৩. নিচের বক্সে ট্রানজেকশন আইডিটি লিখে সাবমিট করুন।</p>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">বিকাশ ট্রানজেকশন আইডি (TrxID) <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="যেমন: 8N70XG65A"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all uppercase"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'পেমেন্ট জমা দেওয়া হচ্ছে...' : 'পেমেন্ট তথ্য জমা দিন'}</span>
                <ClipboardCheck className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 text-[#0e7c3f] mb-4">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif">আবেদন সফলভাবে জমা হয়েছে!</h2>
              <p className="text-gray-600">আপনার পেমেন্ট তথ্য এডমিন প্যানেলে যাচাইয়ের জন্য পাঠানো হয়েছে।</p>
            </div>

            <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100 max-w-md mx-auto text-left space-y-3">
              <p className="text-sm text-gray-700"><span className="font-bold">প্রতিযোগী:</span> {fullName}</p>
              <p className="text-sm text-gray-700"><span className="font-bold">মোবাইল:</span> {phone}</p>
              <p className="text-sm text-gray-700"><span className="font-bold">ট্রানজেকশন আইডি:</span> <span className="uppercase font-mono font-bold text-emerald-800">{transactionId}</span></p>
            </div>

            <div className="space-y-4 pt-4">
              <p className="text-sm text-gray-500">
                এডমিন পেমেন্ট নিশ্চিত করার পর আপনি একটি ইউনিক <span className="font-bold text-gray-700">এক্সেস কোড</span> পাবেন। স্ট্যাটাস চেক পেজে গিয়ে আপনার মোবাইল নম্বর দিয়ে এক্সেস কোডটি সংগ্রহ করতে পারবেন।
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => navigate('/status')}
                  className="px-6 py-3 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                >
                  স্ট্যাটাস চেক করুন
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
                >
                  হোম পেজে ফিরে যান
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default Register;