"use client";

import React, { useState } from 'react';
import { Send, CheckCircle2, Sparkles } from 'lucide-react';
import { db } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const ContributeQuestion = () => {
  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [category, setCategory] = useState('সীরাত');
  const [submittedByName, setSubmittedByName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!questionText.trim() || !optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
      showError("অনুগ্রহ করে প্রশ্ন এবং সকল অপশন পূরণ করুন।");
      return;
    }

    setIsSubmitting(true);
    try {
      await db.createSubmittedQuestion({
        question_text: questionText.trim(),
        option_a: optionA.trim(),
        option_b: optionB.trim(),
        option_c: optionC.trim(),
        option_d: optionD.trim(),
        correct_option: correctOption,
        category: category.trim() || 'সাধারণ',
        submitted_by_name: submittedByName.trim() || undefined
      });

      setSubmitted(true);
      showSuccess("ধন্যবাদ! আপনার প্রশ্নটি এডমিন রিভিউয়ের জন্য জমা হয়েছে।");
    } catch (err) {
      console.error("Error submitting question:", err);
      showError("প্রশ্ন জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setQuestionText('');
    setOptionA('');
    setOptionB('');
    setOptionC('');
    setOptionD('');
    setCorrectOption('A');
    setCategory('সীরাত');
    setSubmittedByName('');
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      <Header />

      <main className="flex-grow max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 space-y-6">
          
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-[#0e7c3f] mb-2">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0e7c3f] font-serif">প্রশ্ন পাঠান (Contribute Question)</h2>
            <p className="text-gray-500 text-sm">আমাদের কুইজ ব্যাংক সমৃদ্ধ করতে আপনার জানা প্রশ্নটি শেয়ার করুন</p>
          </div>

          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-[#0e7c3f]">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">প্রশ্নটি সফলভাবে জমা নেওয়া হয়েছে!</h3>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                এডমিন প্যানেলে যাচাইকরণের পর প্রশ্নটি কুইজ ব্যাংকে যুক্ত করা হবে। দ্বীনি জ্ঞান প্রসারে আপনার অংশগ্রহণের জন্য শুকরিয়া।
              </p>
              <button
                onClick={resetForm}
                className="px-6 py-3 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
              >
                আরেকটি প্রশ্ন পাঠান
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  প্রশ্নটি লিখুন <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="যেমন: মহানবী (সা.) কত সালে মক্কা থেকে মদিনায় হিজরত করেন?"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">অপশন A <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={optionA}
                    onChange={(e) => setOptionA(e.target.value)}
                    placeholder="অপশন A"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">অপশন B <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={optionB}
                    onChange={(e) => setOptionB(e.target.value)}
                    placeholder="অপশন B"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">অপশন C <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={optionC}
                    onChange={(e) => setOptionC(e.target.value)}
                    placeholder="অপশন C"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">অপশন D <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={optionD}
                    onChange={(e) => setOptionD(e.target.value)}
                    placeholder="অপশন D"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">সঠিক উত্তর কোনটা?</label>
                  <select
                    value={correctOption}
                    onChange={(e) => setCorrectOption(e.target.value as 'A' | 'B' | 'C' | 'D')}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm font-bold text-gray-700"
                  >
                    <option value="A">অপশন A</option>
                    <option value="B">অপশন B</option>
                    <option value="C">অপশন C</option>
                    <option value="D">অপশন D</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">বিষয় / ক্যাটাগরি</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm text-gray-700"
                  >
                    <option value="সীরাত">সীরাত</option>
                    <option value="কুরআন">কুরআন</option>
                    <option value="হাদিস">হাদিস</option>
                    <option value="ফিকহ">ফিকহ</option>
                    <option value="ইসলামী ইতিহাস">ইসলামী ইতিহাস</option>
                    <option value="সাধারণ">সাধারণ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">আপনার নাম (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={submittedByName}
                  onChange={(e) => setSubmittedByName(e.target.value)}
                  placeholder="যেমন: তানভীর আহমেদ"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
                <span>{isSubmitting ? 'প্রশ্ন জমা দেওয়া হচ্ছে...' : 'প্রশ্ন জমা দিন'}</span>
              </button>
            </form>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContributeQuestion;