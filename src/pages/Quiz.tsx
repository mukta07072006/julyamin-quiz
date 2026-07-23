"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, CheckCircle2, ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react';
import { db, WeeklySession, Question, ExamAttempt } from '@/utils/db';
import { getLanguage, getLanguageSync, setLanguage, Language } from '@/utils/language';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const Quiz = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const codeParam = searchParams.get('code') || '';

  // Access Code Verification
  const [accessCode, setAccessCode] = useState(codeParam);
  const [isVerified, setIsVerified] = useState(false);
  const [activeSession, setActiveSession] = useState<WeeklySession | undefined>(undefined);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [lang, setLang] = useState<Language>(getLanguageSync());
  
  // Quiz State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Load language preference from Supabase
    const loadLanguage = async () => {
      const savedLang = await getLanguage();
      setLang(savedLang);
    };
    loadLanguage();

    const handleLangChange = async () => {
      setLang(await getLanguage());
    };
    window.addEventListener('language-change', handleLangChange);
    return () => window.removeEventListener('language-change', handleLangChange);
  }, []);

  // Verify Access Code
  const handleVerifyCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!accessCode.trim()) {
      showError(lang === 'bn' ? "অনুগ্রহ করে এক্সেস কোডটি লিখুন।" : "Please enter the access code.");
      return;
    }

    const payments = db.getPayments();
    const payment = payments.find(p => p.access_code === accessCode.trim() && p.status === 'confirmed');

    if (!payment) {
      showError(lang === 'bn' ? "ভুল এক্সেস কোড! অনুগ্রহ করে সঠিক কোড দিন।" : "Invalid access code! Please enter a correct code.");
      return;
    }

    if (payment.code_used) {
      showError(lang === 'bn' ? "এই এক্সেস কোডটি ইতিমধ্যে ব্যবহার করা হয়েছে।" : "This access code has already been used.");
      return;
    }

    const session = db.getSessions().find(s => s.id === payment.session_id);
    if (!session || !session.is_active) {
      showError(lang === 'bn' ? "এই কোডের কুইজ সেশনটি বর্তমানে সক্রিয় নেই।" : "The quiz session for this code is not active.");
      return;
    }

    // Create Exam Attempt
    try {
      const newAttempt = await db.createAttempt(payment.participant_id, session.id, payment.id);
      const allQuestions = db.getQuestions();
      const assignedQuestions = newAttempt.assigned_question_ids
        .map(id => allQuestions.find(q => q.id === id))
        .filter(Boolean) as Question[];

      setAttempt(newAttempt);
      setActiveSession(session);
      setQuestions(assignedQuestions);
      setTimeLeft(session.duration_minutes * 60);
      setIsVerified(true);
      showSuccess(lang === 'bn' ? "কুইজ শুরু হয়েছে! শুভকামনা।" : "Quiz started! Good luck.");
    } catch (err) {
      showError(lang === 'bn' ? "কুইজ শুরু করতে সমস্যা হয়েছে।" : "Failed to start the quiz.");
    }
  };

  // Auto-verify if code is in URL
  useEffect(() => {
    if (codeParam) {
      handleVerifyCode();
    }
  }, [codeParam]);

  // Timer Countdown
  useEffect(() => {
    if (!isVerified || timeLeft <= 0) {
      if (isVerified && timeLeft === 0) {
        handleAutoSubmit();
      }
      return;
    }

    timerRef.current = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
      // Save progress periodically
      if (attempt) {
        db.saveAttemptProgress(attempt.id, answers);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isVerified, timeLeft]);

  const handleOptionSelect = (questionId: string, option: string) => {
    const updatedAnswers = { ...answers, [questionId]: option };
    setAnswers(updatedAnswers);
    if (attempt) {
      db.saveAttemptProgress(attempt.id, updatedAnswers);
    }
  };

  const handleAutoSubmit = () => {
    if (!attempt) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    
    db.submitAttempt(attempt.id, answers);
    showSuccess(lang === 'bn' ? "সময় শেষ! কুইজটি স্বয়ংক্রিয়ভাবে সাবমিট হয়েছে।" : "Time is up! The quiz has been automatically submitted.");
    navigate(`/result?attemptId=${attempt.id}`);
  };

  const handleSubmitQuiz = () => {
    if (!attempt) return;
    
    const unansweredCount = questions.length - Object.keys(answers).length;
    const confirmMsg = unansweredCount > 0 
      ? (lang === 'bn' ? `আপনি ${unansweredCount}টি প্রশ্নের উত্তর দেননি। আপনি কি নিশ্চিতভাবে সাবমিট করতে চান?` : `You have not answered ${unansweredCount} questions. Are you sure you want to submit?`)
      : (lang === 'bn' ? "আপনি কি নিশ্চিতভাবে কুইজটি সাবমিট করতে চান?" : "Are you sure you want to submit the quiz?");

    if (window.confirm(confirmMsg)) {
      if (timerRef.current) clearTimeout(timerRef.current);
      db.submitAttempt(attempt.id, answers);
      showSuccess(lang === 'bn' ? "কুইজ সফলভাবে সাবমিট হয়েছে!" : "Quiz submitted successfully!");
      navigate(`/result?attemptId=${attempt.id}`);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    
    if (lang === 'en') {
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const toBangla = (num: number) => num.toString().padStart(2, '0').split('').map(d => banglaDigits[parseInt(d)] || d).join('');
    
    return `${toBangla(mins)}:${toBangla(secs)}`;
  };

  const formatBengaliNumber = (num: number) => {
    if (lang === 'en') return num.toString();
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  if (!isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
        <Header />
        <main className="flex-grow max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-[#0e7c3f] mb-2">
                <HelpCircle className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-[#0e7c3f] font-serif">
                {lang === 'bn' ? 'কুইজে প্রবেশ করুন' : 'Enter Quiz'}
              </h2>
              <p className="text-gray-500 text-sm">
                {lang === 'bn' ? 'আপনার এক্সেস কোডটি দিয়ে কুইজ শুরু করুন' : 'Enter your access code to start the quiz'}
              </p>
            </div>

            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  {lang === 'bn' ? 'এক্সেস কোড' : 'Access Code'}
                </label>
                <input
                  type="text"
                  required
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="যেমন: JY-1234"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-center font-mono font-bold text-lg tracking-widest uppercase"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                <span>{lang === 'bn' ? 'কুইজ শুরু করুন' : 'Start Quiz'}</span>
              </button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progressPercentage = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
      {/* Sticky Quiz Header */}
      <header className="sticky top-0 z-50 bg-[#0e7c3f] text-white py-4 px-4 sm:px-6 lg:px-8 shadow-md border-b border-[#f2c14e]/30">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-bold text-sm sm:text-base font-serif">{activeSession?.title}</h1>
            <p className="text-xs text-emerald-200">
              {lang === 'bn' ? 'প্রশ্ন:' : 'Question:'} {formatBengaliNumber(currentQuestionIndex + 1)} / {formatBengaliNumber(questions.length)}
            </p>
          </div>

          {/* Timer */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm sm:text-base border ${
            timeLeft < 60 ? 'bg-red-600 border-red-400 text-white animate-pulse' : 'bg-emerald-900/60 border-[#f2c14e]/40 text-[#f2c14e]'
          }`}>
            <Clock className="w-4 h-4" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-100 h-2 rounded-full mb-8 overflow-hidden">
          <div 
            className="bg-[#f2c14e] h-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>

        {/* Question Card */}
        {currentQuestion && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-100 space-y-8">
            
            {/* Question Text */}
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-[#0e7c3f] text-xs font-bold">
                {lang === 'bn' ? 'প্রশ্ন' : 'Question'} {formatBengaliNumber(currentQuestionIndex + 1)}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 leading-relaxed">
                {currentQuestion.question_text}
              </h2>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 gap-3">
              {[
                { key: 'A', text: currentQuestion.option_a },
                { key: 'B', text: currentQuestion.option_b },
                { key: 'C', text: currentQuestion.option_c },
                { key: 'D', text: currentQuestion.option_d },
              ].map((opt) => {
                const isSelected = answers[currentQuestion.id] === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => handleOptionSelect(currentQuestion.id, opt.key)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                      isSelected 
                        ? 'bg-emerald-50 border-[#0e7c3f] text-[#0e7c3f] font-semibold shadow-md' 
                        : 'bg-white border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/10 text-gray-700'
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                      isSelected ? 'bg-[#0e7c3f] text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {opt.key}
                    </span>
                    <span className="text-sm sm:text-base">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-100">
              <button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors disabled:opacity-40 flex items-center gap-1.5 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === 'bn' ? 'পূর্ববর্তী' : 'Previous'}</span>
              </button>

              {currentQuestionIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  className="px-5 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md flex items-center gap-1.5 text-sm"
                >
                  <span>{lang === 'bn' ? 'পরবর্তী' : 'Next'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="px-6 py-2.5 rounded-xl bg-[#d62828] text-white font-bold hover:bg-[#d62828]/90 transition-colors shadow-md flex items-center gap-1.5 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'কুইজ সাবমিট করুন' : 'Submit Quiz'}</span>
                </button>
              )}
            </div>

          </div>
        )}

      </main>
      <Footer />
    </div>
  );
};

export default Quiz;