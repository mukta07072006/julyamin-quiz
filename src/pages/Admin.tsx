"use client";

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, BookOpen, ClipboardList, Settings, Award, LogOut, 
  Plus, Edit2, Trash2, Check, X, Upload, RefreshCw, Save, MessageSquare, Bell, Image as ImageIcon 
} from 'lucide-react';
import { db, SiteSettings, WeeklySession, Question, Participant, Payment, ExamAttempt, Notice, NotificationLog } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const Admin = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sessions' | 'questions' | 'payments' | 'winners' | 'branding' | 'logs'>('dashboard');

  // Data States
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [sessions, setSessions] = useState<WeeklySession[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [logs, setLogs] = useState<NotificationLog[]>([]);

  // Logo Upload Preview State
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Form States
  const [sessionForm, setSessionForm] = useState<Partial<WeeklySession>>({
    title: '', entry_fee: 20, questions_per_attempt: 10, duration_minutes: 10, top_winners_count: 5, is_active: false
  });
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);

  const [questionForm, setQuestionForm] = useState<Partial<Question>>({
    question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', category: 'সীরাত'
  });
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Load all data
  const loadAllData = () => {
    const currentSettings = db.getSettings();
    setSettings(currentSettings);
    setLogoPreview(currentSettings.logoUrl || null);
    setSessions(db.getSessions());
    setQuestions(db.getQuestions());
    setParticipants(db.getParticipants());
    setPayments(db.getPayments());
    setAttempts(db.getAttempts());
    setLogs(db.getNotificationLogs());
  };

  useEffect(() => {
    loadAllData();
    window.addEventListener('db-update', loadAllData);
    return () => window.removeEventListener('db-update', loadAllData);
  }, []);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === '123') {
      setIsLoggedIn(true);
      showSuccess("এডমিন লগইন সফল হয়েছে!");
    } else {
      showError("ভুল ইউজারনেম বা পাসওয়ার্ড!");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    showSuccess("লগআউট সফল হয়েছে।");
  };

  // Session Management
  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionForm.title) {
      showError("শিরোনাম আবশ্যক!");
      return;
    }

    const newSession: WeeklySession = {
      id: editingSessionId || 'session-' + Math.random().toString(36).substr(2, 9),
      week_number: sessionForm.week_number || (sessions.length + 1),
      title: sessionForm.title,
      entry_fee: Number(sessionForm.entry_fee) || 20,
      questions_per_attempt: Number(sessionForm.questions_per_attempt) || 10,
      duration_minutes: Number(sessionForm.duration_minutes) || 10,
      start_at: sessionForm.start_at || new Date().toISOString(),
      end_at: sessionForm.end_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      top_winners_count: Number(sessionForm.top_winners_count) || 5,
      is_active: sessionForm.is_active || false
    };

    // If activating this session, deactivate all others
    if (newSession.is_active) {
      sessions.forEach(s => {
        if (s.id !== newSession.id && s.is_active) {
          s.is_active = false;
          db.saveSession(s);
        }
      });
    }

    db.saveSession(newSession);
    setSessionForm({ title: '', entry_fee: 20, questions_per_attempt: 10, duration_minutes: 10, top_winners_count: 5, is_active: false });
    setEditingSessionId(null);
    showSuccess("সেশন সফলভাবে সংরক্ষিত হয়েছে!");
  };

  const handleEditSession = (s: WeeklySession) => {
    setSessionForm(s);
    setEditingSessionId(s.id);
  };

  const handleDeleteSession = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই সেশনটি ডিলিট করতে চান?")) {
      db.deleteSession(id);
      showSuccess("সেশন ডিলিট করা হয়েছে।");
    }
  };

  // Question Management
  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.question_text || !questionForm.option_a || !questionForm.option_b || !questionForm.option_c || !questionForm.option_d) {
      showError("সবগুলো ক্ষেত্র পূরণ করুন!");
      return;
    }

    // Check for duplicate question text
    const isDuplicate = questions.some(q => q.id !== editingQuestionId && q.question_text.trim() === questionForm.question_text?.trim());
    if (isDuplicate) {
      if (!window.confirm("এই প্রশ্নটি ইতিমধ্যে ডাটাবেজে আছে। আপনি কি তবুও এটি সংরক্ষণ করতে চান?")) {
        return;
      }
    }

    const newQuestion: Question = {
      id: editingQuestionId || 'q-' + Math.random().toString(36).substr(2, 9),
      question_text: questionForm.question_text,
      option_a: questionForm.option_a,
      option_b: questionForm.option_b,
      option_c: questionForm.option_c,
      option_d: questionForm.option_d,
      correct_option: questionForm.correct_option || 'A',
      category: questionForm.category || 'সীরাত',
      created_at: new Date().toISOString()
    };

    db.saveQuestion(newQuestion);
    setQuestionForm({ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', category: 'সীরাত' });
    setEditingQuestionId(null);
    showSuccess("প্রশ্ন সফলভাবে সংরক্ষিত হয়েছে!");
  };

  const handleEditQuestion = (q: Question) => {
    setQuestionForm(q);
    setEditingQuestionId(q.id);
  };

  const handleDeleteQuestion = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই প্রশ্নটি ডিলিট করতে চান?")) {
      db.deleteQuestion(id);
      showSuccess("প্রশ্ন ডিলিট করা হয়েছে।");
    }
  };

  // CSV Bulk Upload Simulation
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      let addedCount = 0;
      let duplicateCount = 0;

      // Skip header line
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Simple CSV parsing (comma separated)
        const columns = line.split(',');
        if (columns.length >= 6) {
          const questionText = columns[0].replace(/^"|"$/g, '').trim();
          const optA = columns[1].replace(/^"|"$/g, '').trim();
          const optB = columns[2].replace(/^"|"$/g, '').trim();
          const optC = columns[3].replace(/^"|"$/g, '').trim();
          const optD = columns[4].replace(/^"|"$/g, '').trim();
          const correctOpt = columns[5].replace(/^"|"$/g, '').trim().toUpperCase();
          const cat = columns[6] ? columns[6].replace(/^"|"$/g, '').trim() : 'সাধারণ';

          // Check duplicate
          const isDuplicate = questions.some(q => q.question_text.trim() === questionText);
          if (isDuplicate) {
            duplicateCount++;
            continue;
          }

          const newQ: Question = {
            id: 'q-' + Math.random().toString(36).substr(2, 9),
            question_text: questionText,
            option_a: optA,
            option_b: optB,
            option_c: optC,
            option_d: optD,
            correct_option: correctOpt,
            category: cat,
            created_at: new Date().toISOString()
          };

          db.saveQuestion(newQ);
          addedCount++;
        }
      }

      showSuccess(`সফলভাবে ${addedCount}টি প্রশ্ন আপলোড করা হয়েছে! ${duplicateCount}টি ডুপ্লিকেট প্রশ্ন বাদ দেওয়া হয়েছে।`);
    };
    reader.readAsText(file);
  };

  // Payment Verification
  const handleVerifyPayment = (id: string, status: 'confirmed' | 'rejected') => {
    const updated = db.verifyPayment(id, status);
    if (updated) {
      showSuccess(`পেমেন্ট সফলভাবে ${status === 'confirmed' ? 'নিশ্চিত' : 'বাতিল'} করা হয়েছে!`);
    }
  };

  // WhatsApp Notification Trigger
  const handleSendWhatsApp = (payment: Payment) => {
    const participant = participants.find(p => p.id === payment.participant_id);
    if (!participant) return;

    const statusText = payment.status === 'confirmed' ? 'নিশ্চিত (Confirmed)' : 'পেন্ডিং (Pending)';
    const message = `আসসালামু আলাইকুম, ${participant.full_name}!\nআপনার পেমেন্ট তথ্য যাচাই করা হয়েছে।\n\nট্রানজেকশন আইডি: ${payment.transaction_id}\nটাকার পরিমাণ: ${payment.amount} টাকা\nস্ট্যাটাস: ${statusText}\n\nধন্যবাদ,\nযুল-ইয়ামিন ছাত্রকল্যাণ পরিষদ।`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${settings.adminWhatsapp}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    
    db.createNotificationLog({
      recipient: settings.adminWhatsapp,
      type: 'whatsapp',
      status: 'sent',
      message: `WhatsApp notification triggered for ${participant.full_name} (TrxID: ${payment.transaction_id})`
    });
    showSuccess("WhatsApp মেসেজ টেমপ্লেট তৈরি করা হয়েছে!");
  };

  // Winner Calculation
  const [calculatedWinners, setCalculatedWinners] = useState<any[]>([]);
  const [selectedWinnerSessionId, setSelectedWinnerSessionId] = useState('');

  const handleCalculateWinners = () => {
    if (!selectedWinnerSessionId) {
      showError("অনুগ্রহ করে একটি সেশন সিলেক্ট করুন।");
      return;
    }

    const session = sessions.find(s => s.id === selectedWinnerSessionId);
    const limit = session?.top_winners_count || 5;

    const sessionAttempts = attempts.filter(a => a.session_id === selectedWinnerSessionId && a.status === 'submitted');
    const list = sessionAttempts.map(att => {
      const p = participants.find(item => item.id === att.participant_id);
      return {
        name: p?.full_name || 'অজানা প্রতিযোগী',
        phone: p?.phone || '',
        institution: p?.institution || 'শিক্ষা প্রতিষ্ঠান',
        score: att.score || 0,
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

    setCalculatedWinners(sorted.slice(0, limit));
    showSuccess(`সেরা ${limit} জন বিজয়ী সফলভাবে হিসাব করা হয়েছে!`);
  };

  const handleAnnounceWinners = () => {
    if (calculatedWinners.length === 0) {
      showError("প্রথমে বিজয়ী হিসাব করুন!");
      return;
    }

    const session = sessions.find(s => s.id === selectedWinnerSessionId);
    const title = `${session?.title} - বিজয়ী ঘোষণা!`;
    
    let content = `আলহামদুলিল্লাহ, ${session?.title} এর কুইজ প্রতিযোগিতার ফলাফল ঘোষণা করা হলো। সর্বোচ্চ নম্বর ও দ্রুততম সময়ের ভিত্তিতে নির্বাচিত সেরা বিজয়ীগণ হলেন:\n\n`;
    calculatedWinners.forEach((w, index) => {
      content += `${index + 1}. ${w.name} (${w.institution}) - প্রাপ্ত নম্বর: ${w.score}, সময়: ${w.timeTaken} সেকেন্ড\n`;
    });
    content += `\nবিজয়ীদের আন্তরিক মোবারকবাদ! পুরস্কারের জন্য আপনাদের সাথে শীঘ্রই যোগাযোগ করা হবে।`;

    const newNotice: Notice = {
      id: 'notice-' + Math.random().toString(36).substr(2, 9),
      title,
      content,
      type: 'winner',
      created_at: new Date().toISOString()
    };

    db.saveNotice(newNotice);
    showSuccess("বিজয়ীদের তালিকা নোটিশ বোর্ডে সফলভাবে প্রকাশ করা হয়েছে!");
  };

  // Logo File Selection & Preview
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setLogoPreview(base64String);
      setSettings(prev => ({ ...prev, logoUrl: base64String }));
    };
    reader.readAsDataURL(file);
  };

  // Branding Settings
  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings(settings);
    showSuccess("ব্র্যান্ডিং ও লোগো সেটিংস সফলভাবে আপডেট করা হয়েছে!");
  };

  // Dashboard Stats
  const totalParticipants = participants.length;
  const totalConfirmedPayments = payments.filter(p => p.status === 'confirmed').length;
  const totalRevenue = payments.filter(p => p.status === 'confirmed').reduce((sum, p) => sum + p.amount, 0);
  const activeSession = sessions.find(s => s.is_active);
  const thisWeekAttempts = activeSession ? attempts.filter(a => a.session_id === activeSession.id).length : 0;

  const formatBengaliNumber = (num: number) => {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 max-w-md w-full space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-[#0e7c3f] font-serif">এডমিন লগইন</h2>
              <p className="text-gray-500 text-sm">প্যানেলে প্রবেশ করতে সঠিক তথ্য দিন</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">ইউজারনেম</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="যেমন: admin"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg"
              >
                লগইন করুন
              </button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Admin Header */}
      <header className="bg-[#0e7c3f] text-white py-4 px-6 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg font-serif">এডমিন কন্ট্রোল প্যানেল</span>
          <span className="text-xs bg-emerald-800 px-2.5 py-1 rounded-full border border-emerald-700">সুপার এডমিন</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm font-semibold text-red-200 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>লগআউট</span>
        </button>
      </header>

      <div className="flex-grow flex flex-col md:flex-row">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-white border-r border-gray-200 p-4 space-y-1 shrink-0">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'dashboard' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>ড্যাশবোর্ড</span>
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'sessions' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>সাপ্তাহিক সেশন</span>
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'questions' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>প্রশ্ন ব্যাংক</span>
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'payments' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Check className="w-5 h-5" />
            <span>পেমেন্ট ভেরিফিকেশন</span>
          </button>
          <button
            onClick={() => setActiveTab('winners')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'winners' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>বিজয়ী ঘোষণা</span>
          </button>
          <button
            onClick={() => setActiveTab('branding')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'branding' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>ব্র্যান্ডিং ও সেটিংস</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'logs' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span>নোটিফিকেশন লগ</span>
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="flex-grow p-6 sm:p-8 max-w-5xl overflow-y-auto">
          
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">ড্যাশবোর্ড ওভারভিউ</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">মোট প্রতিযোগী</p>
                  <p className="text-3xl font-bold text-gray-800">{formatBengaliNumber(totalParticipants)} জন</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">নিশ্চিত পেমেন্ট</p>
                  <p className="text-3xl font-bold text-emerald-600">{formatBengaliNumber(totalConfirmedPayments)}টি</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">মোট আয়</p>
                  <p className="text-3xl font-bold text-[#0e7c3f]">{formatBengaliNumber(totalRevenue)} টাকা</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">চলমান সপ্তাহের অংশগ্রহণ</p>
                  <p className="text-3xl font-bold text-blue-600">{formatBengaliNumber(thisWeekAttempts)} বার</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <h4 className="font-bold text-gray-800">দ্রুত অ্যাকশন</h4>
                <div className="flex flex-wrap gap-3">
                  <button 
                    onClick={() => setActiveTab('payments')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-50 text-[#0e7c3f] font-bold text-sm hover:bg-emerald-100 transition-colors"
                  >
                    পেমেন্ট ভেরিফাই করুন
                  </button>
                  <button 
                    onClick={() => setActiveTab('questions')}
                    className="px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm hover:bg-blue-100 transition-colors"
                  >
                    নতুন প্রশ্ন যোগ করুন
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-800 font-serif">সাপ্তাহিক সেশন ম্যানেজমেন্ট</h3>
              </div>

              {/* Session Form */}
              <form onSubmit={handleSaveSession} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1">সেশন শিরোনাম</label>
                  <input
                    type="text"
                    required
                    value={sessionForm.title || ''}
                    onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                    placeholder="যেমন: ১ম সপ্তাহ - প্রিয় নবীর (সা.) মক্কী জীবন"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">এন্ট্রি ফি (টাকা)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.entry_fee || 20}
                    onChange={(e) => setSessionForm({ ...sessionForm, entry_fee: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">প্রশ্ন সংখ্যা (প্রতিবার)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.questions_per_attempt || 10}
                    onChange={(e) => setSessionForm({ ...sessionForm, questions_per_attempt: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">সময়কাল (মিনিট)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.duration_minutes || 10}
                    onChange={(e) => setSessionForm({ ...sessionForm, duration_minutes: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">বিজয়ী সংখ্যা (টপ)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.top_winners_count || 5}
                    onChange={(e) => setSessionForm({ ...sessionForm, top_winners_count: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={sessionForm.is_active || false}
                    onChange={(e) => setSessionForm({ ...sessionForm, is_active: e.target.checked })}
                    className="rounded border-gray-300 text-[#0e7c3f] focus:ring-[#0e7c3f]"
                  />
                  <label htmlFor="is_active" className="text-sm font-semibold text-gray-700">সেশনটি সরাসরি সক্রিয় করুন</label>
                </div>

                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  {editingSessionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSessionId(null);
                        setSessionForm({ title: '', entry_fee: 20, questions_per_attempt: 10, duration_minutes: 10, top_winners_count: 5, is_active: false });
                      }}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                    >
                      বাতিল
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingSessionId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
                  </button>
                </div>
              </form>

              {/* Sessions List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">শিরোনাম</th>
                      <th className="py-3 px-4 text-center">এন্ট্রি ফি</th>
                      <th className="py-3 px-4 text-center">প্রশ্ন সংখ্যা</th>
                      <th className="py-3 px-4 text-center">সময়</th>
                      <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {sessions.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-800">{s.title}</td>
                        <td className="py-3 px-4 text-center">{s.entry_fee} টাকা</td>
                        <td className="py-3 px-4 text-center">{s.questions_per_attempt}টি</td>
                        <td className="py-3 px-4 text-center">{s.duration_minutes} মিনিট</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            s.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {s.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => handleEditSession(s)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSession(s.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Questions Tab */}
          {activeTab === 'questions' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-serif">প্রশ্ন ব্যাংক ম্যানেজমেন্ট</h3>
                  <p className="text-xs text-gray-500 mt-1">মোট প্রশ্ন সংখ্যা: {formatBengaliNumber(questions.length)}টি</p>
                </div>

                {/* Bulk Upload */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <label className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm hover:bg-blue-100 transition-colors cursor-pointer w-full sm:w-auto justify-center">
                    <Upload className="w-4 h-4" />
                    <span>CSV বাল্ক আপলোড</span>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCSVUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Question Form */}
              <form onSubmit={handleSaveQuestion} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">প্রশ্ন টেক্সট</label>
                  <input
                    type="text"
                    required
                    value={questionForm.question_text || ''}
                    onChange={(e) => setQuestionForm({ ...questionForm, question_text: e.target.value })}
                    placeholder="যেমন: মহানবী (সা.) কত সালে জন্মগ্রহণ করেন?"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন A</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_a || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_a: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন B</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_b || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_b: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন C</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_c || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_c: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন D</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_d || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_d: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">সঠিক উত্তর</label>
                    <select
                      value={questionForm.correct_option || 'A'}
                      onChange={(e) => setQuestionForm({ ...questionForm, correct_option: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm font-semibold text-gray-700"
                    >
                      <option value="A">অপশন A</option>
                      <option value="B">অপশন B</option>
                      <option value="C">অপশন C</option>
                      <option value="D">অপশন D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">ক্যাটাগরি</label>
                    <input
                      type="text"
                      value={questionForm.category || 'সীরাত'}
                      onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuestionId(null);
                        setQuestionForm({ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', category: 'সীরাত' });
                      }}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                    >
                      বাতিল
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingQuestionId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
                  </button>
                </div>
              </form>

              {/* Questions List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">প্রশ্ন</th>
                      <th className="py-3 px-4 text-center">সঠিক উত্তর</th>
                      <th className="py-3 px-4 text-center">ক্যাটাগরি</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {questions.map(q => (
                      <tr key={q.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-800">{q.question_text}</td>
                        <td className="py-3 px-4 text-center font-bold text-[#0e7c3f]">{q.correct_option}</td>
                        <td className="py-3 px-4 text-center text-gray-500">{q.category}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => handleEditQuestion(q)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === 'payments' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">পেমেন্ট ভেরিফিকেশন</h3>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">প্রতিযোগী</th>
                      <th className="py-3 px-4">মোবাইল</th>
                      <th className="py-3 px-4">ট্রানজেকশন আইডি</th>
                      <th className="py-3 px-4 text-center">টাকা</th>
                      <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                      <th className="py-3 px-4 text-center">এক্সেস কোড</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {payments.map(p => {
                      const participant = participants.find(item => item.id === p.participant_id);
                      return (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-semibold text-gray-800">{participant?.full_name || 'অজানা'}</td>
                          <td className="py-3 px-4 text-gray-600">{participant?.phone || 'অজানা'}</td>
                          <td className="py-3 px-4 font-mono uppercase font-bold text-emerald-800">{p.transaction_id}</td>
                          <td className="py-3 px-4 text-center">{p.amount} টাকা</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              p.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                              p.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {p.status === 'confirmed' ? 'নিশ্চিত' : p.status === 'pending' ? 'পেন্ডিং' : 'বাতিল'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-gray-700">{p.access_code || '—'}</td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex justify-center gap-1.5">
                              {p.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleVerifyPayment(p.id, 'confirmed')}
                                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                                    title="নিশ্চিত করুন"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleVerifyPayment(p.id, 'rejected')}
                                    className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                                    title="বাতিল করুন"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleSendWhatsApp(p)}
                                className="p-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                                title="WhatsApp এ পাঠান"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Winners Tab */}
          {activeTab === 'winners' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">সাপ্তাহিক বিজয়ী ঘোষণা</h3>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-grow">
                  <label className="block text-xs font-bold text-gray-600 mb-1">সেশন সিলেক্ট করুন</label>
                  <select
                    value={selectedWinnerSessionId}
                    onChange={(e) => setSelectedWinnerSessionId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm font-semibold text-gray-700"
                  >
                    <option value="">সিলেক্ট করুন...</option>
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleCalculateWinners}
                  className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>বিজয়ী হিসাব করুন</span>
                </button>
              </div>

              {calculatedWinners.length > 0 && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-gray-800">হিসাবকৃত বিজয়ীদের তালিকা:</h4>
                    <button
                      onClick={handleAnnounceWinners}
                      className="px-5 py-2 rounded-xl bg-yellow-500 text-white font-bold text-sm hover:bg-yellow-600 transition-colors flex items-center gap-1.5"
                    >
                      <Award className="w-4 h-4" />
                      <span>নোটিশ বোর্ডে প্রকাশ করুন</span>
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                          <th className="py-3 px-4 text-center w-16">স্থান</th>
                          <th className="py-3 px-4">নাম</th>
                          <th className="py-3 px-4">শিক্ষা প্রতিষ্ঠান</th>
                          <th className="py-3 px-4 text-center">প্রাপ্ত নম্বর</th>
                          <th className="py-3 px-4 text-center">সময়</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 text-sm">
                        {calculatedWinners.map((w, index) => (
                          <tr key={index} className="hover:bg-gray-50/50">
                            <td className="py-3 px-4 text-center font-bold text-gray-700">{index + 1}</td>
                            <td className="py-3 px-4 font-semibold text-gray-800">{w.name}</td>
                            <td className="py-3 px-4 text-gray-600">{w.institution}</td>
                            <td className="py-3 px-4 text-center font-bold text-[#0e7c3f]">{w.score}</td>
                            <td className="py-3 px-4 text-center text-gray-500">{w.timeTaken} সেকেন্ড</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">ব্র্যান্ডিং ও লোগো সেটিংস</h3>

              <form onSubmit={handleSaveBranding} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                
                {/* Logo Upload Section with Live Preview */}
                <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-4">
                  <h4 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                    <ImageIcon className="w-5 h-5 text-[#0e7c3f]" />
                    <span>সংগঠনের অফিসিয়াল লোগো আপলোড</span>
                  </h4>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    {/* Logo Preview */}
                    <div className="shrink-0">
                      {logoPreview ? (
                        <img 
                          src={logoPreview} 
                          alt="Logo Preview" 
                          className="w-28 h-28 rounded-full object-cover border-4 border-[#f2c14e] bg-white shadow-md"
                        />
                      ) : (
                        <div className="w-28 h-28 rounded-full border-4 border-dashed border-gray-300 bg-gray-100 flex items-center justify-center text-gray-400">
                          <ImageIcon className="w-10 h-10" />
                        </div>
                      )}
                    </div>

                    {/* Upload Button */}
                    <div className="space-y-2 text-center sm:text-left">
                      <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors cursor-pointer shadow-md">
                        <Upload className="w-4 h-4" />
                        <span>নতুন লোগো সিলেক্ট করুন</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500">
                        PNG, JPG বা JPEG ফরম্যাটের ছবি আপলোড করুন। আপলোড করার সাথে সাথে উপরে প্রিভিউ দেখতে পাবেন।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">সংগঠনের নাম (বাংলা)</label>
                    <input
                      type="text"
                      required
                      value={settings.siteNameBn}
                      onChange={(e) => setSettings({ ...settings, siteNameBn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">সংগঠনের নাম (English)</label>
                    <input
                      type="text"
                      required
                      value={settings.siteNameEn}
                      onChange={(e) => setSettings({ ...settings, siteNameEn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">বিকাশ নম্বর (Send Money)</label>
                    <input
                      type="text"
                      required
                      value={settings.bkashNumber}
                      onChange={(e) => setSettings({ ...settings, bkashNumber: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">এডমিন ইমেইল (Notification)</label>
                    <input
                      type="email"
                      required
                      value={settings.adminEmail}
                      onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">এডমিন WhatsApp নম্বর</label>
                    <input
                      type="text"
                      required
                      value={settings.adminWhatsapp}
                      onChange={(e) => setSettings({ ...settings, adminWhatsapp: e.target.value })}
                      placeholder="যেমন: 88017XXXXXXXX"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">হিরো টাইটেল (বাংলা)</label>
                    <input
                      type="text"
                      required
                      value={settings.heroTitleBn}
                      onChange={(e) => setSettings({ ...settings, heroTitleBn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">হিরো টাইটেল (English)</label>
                    <input
                      type="text"
                      required
                      value={settings.heroTitleEn}
                      onChange={(e) => setSettings({ ...settings, heroTitleEn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border<dyad-write path="src/pages/Admin.tsx" description="Completing the Admin Panel component with full branding, logo upload, live preview, and settings management.">
"use client";

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, BookOpen, ClipboardList, Settings, Award, LogOut, 
  Plus, Edit2, Trash2, Check, X, Upload, RefreshCw, Save, MessageSquare, Bell, Image as ImageIcon 
} from 'lucide-react';
import { db, SiteSettings, WeeklySession, Question, Participant, Payment, ExamAttempt, Notice, NotificationLog } from '@/utils/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const Admin = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sessions' | 'questions' | 'payments' | 'winners' | 'branding' | 'logs'>('dashboard');

  // Data States
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [sessions, setSessions] = useState<WeeklySession[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [logs, setLogs] = useState<NotificationLog[]>([]);

  // Logo Upload Preview State
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Form States
  const [sessionForm, setSessionForm] = useState<Partial<WeeklySession>>({
    title: '', entry_fee: 20, questions_per_attempt: 10, duration_minutes: 10, top_winners_count: 5, is_active: false
  });
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);

  const [questionForm, setQuestionForm] = useState<Partial<Question>>({
    question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', category: 'সীরাত'
  });
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Load all data
  const loadAllData = () => {
    const currentSettings = db.getSettings();
    setSettings(currentSettings);
    setLogoPreview(currentSettings.logoUrl || null);
    setSessions(db.getSessions());
    setQuestions(db.getQuestions());
    setParticipants(db.getParticipants());
    setPayments(db.getPayments());
    setAttempts(db.getAttempts());
    setLogs(db.getNotificationLogs());
  };

  useEffect(() => {
    loadAllData();
    window.addEventListener('db-update', loadAllData);
    return () => window.removeEventListener('db-update', loadAllData);
  }, []);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === '123') {
      setIsLoggedIn(true);
      showSuccess("এডমিন লগইন সফল হয়েছে!");
    } else {
      showError("ভুল ইউজারনেম বা পাসওয়ার্ড!");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    showSuccess("লগআউট সফল হয়েছে।");
  };

  // Session Management
  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionForm.title) {
      showError("শিরোনাম আবশ্যক!");
      return;
    }

    const newSession: WeeklySession = {
      id: editingSessionId || 'session-' + Math.random().toString(36).substr(2, 9),
      week_number: sessionForm.week_number || (sessions.length + 1),
      title: sessionForm.title,
      entry_fee: Number(sessionForm.entry_fee) || 20,
      questions_per_attempt: Number(sessionForm.questions_per_attempt) || 10,
      duration_minutes: Number(sessionForm.duration_minutes) || 10,
      start_at: sessionForm.start_at || new Date().toISOString(),
      end_at: sessionForm.end_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      top_winners_count: Number(sessionForm.top_winners_count) || 5,
      is_active: sessionForm.is_active || false
    };

    // If activating this session, deactivate all others
    if (newSession.is_active) {
      sessions.forEach(s => {
        if (s.id !== newSession.id && s.is_active) {
          s.is_active = false;
          db.saveSession(s);
        }
      });
    }

    db.saveSession(newSession);
    setSessionForm({ title: '', entry_fee: 20, questions_per_attempt: 10, duration_minutes: 10, top_winners_count: 5, is_active: false });
    setEditingSessionId(null);
    showSuccess("সেশন সফলভাবে সংরক্ষিত হয়েছে!");
  };

  const handleEditSession = (s: WeeklySession) => {
    setSessionForm(s);
    setEditingSessionId(s.id);
  };

  const handleDeleteSession = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই সেশনটি ডিলিট করতে চান?")) {
      db.deleteSession(id);
      showSuccess("সেশন ডিলিট করা হয়েছে।");
    }
  };

  // Question Management
  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.question_text || !questionForm.option_a || !questionForm.option_b || !questionForm.option_c || !questionForm.option_d) {
      showError("সবগুলো ক্ষেত্র পূরণ করুন!");
      return;
    }

    // Check for duplicate question text
    const isDuplicate = questions.some(q => q.id !== editingQuestionId && q.question_text.trim() === questionForm.question_text?.trim());
    if (isDuplicate) {
      if (!window.confirm("এই প্রশ্নটি ইতিমধ্যে ডাটাবেজে আছে। আপনি কি তবুও এটি সংরক্ষণ করতে চান?")) {
        return;
      }
    }

    const newQuestion: Question = {
      id: editingQuestionId || 'q-' + Math.random().toString(36).substr(2, 9),
      question_text: questionForm.question_text,
      option_a: questionForm.option_a,
      option_b: questionForm.option_b,
      option_c: questionForm.option_c,
      option_d: questionForm.option_d,
      correct_option: questionForm.correct_option || 'A',
      category: questionForm.category || 'সীরাত',
      created_at: new Date().toISOString()
    };

    db.saveQuestion(newQuestion);
    setQuestionForm({ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', category: 'সীরাত' });
    setEditingQuestionId(null);
    showSuccess("প্রশ্ন সফলভাবে সংরক্ষিত হয়েছে!");
  };

  const handleEditQuestion = (q: Question) => {
    setQuestionForm(q);
    setEditingQuestionId(q.id);
  };

  const handleDeleteQuestion = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই প্রশ্নটি ডিলিট করতে চান?")) {
      db.deleteQuestion(id);
      showSuccess("প্রশ্ন ডিলিট করা হয়েছে।");
    }
  };

  // CSV Bulk Upload Simulation
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      let addedCount = 0;
      let duplicateCount = 0;

      // Skip header line
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Simple CSV parsing (comma separated)
        const columns = line.split(',');
        if (columns.length >= 6) {
          const questionText = columns[0].replace(/^"|"$/g, '').trim();
          const optA = columns[1].replace(/^"|"$/g, '').trim();
          const optB = columns[2].replace(/^"|"$/g, '').trim();
          const optC = columns[3].replace(/^"|"$/g, '').trim();
          const optD = columns[4].replace(/^"|"$/g, '').trim();
          const correctOpt = columns[5].replace(/^"|"$/g, '').trim().toUpperCase();
          const cat = columns[6] ? columns[6].replace(/^"|"$/g, '').trim() : 'সাধারণ';

          // Check duplicate
          const isDuplicate = questions.some(q => q.question_text.trim() === questionText);
          if (isDuplicate) {
            duplicateCount++;
            continue;
          }

          const newQ: Question = {
            id: 'q-' + Math.random().toString(36).substr(2, 9),
            question_text: questionText,
            option_a: optA,
            option_b: optB,
            option_c: optC,
            option_d: optD,
            correct_option: correctOpt,
            category: cat,
            created_at: new Date().toISOString()
          };

          db.saveQuestion(newQ);
          addedCount++;
        }
      }

      showSuccess(`সফলভাবে ${addedCount}টি প্রশ্ন আপলোড করা হয়েছে! ${duplicateCount}টি ডুপ্লিকেট প্রশ্ন বাদ দেওয়া হয়েছে।`);
    };
    reader.readAsText(file);
  };

  // Payment Verification
  const handleVerifyPayment = (id: string, status: 'confirmed' | 'rejected') => {
    const updated = db.verifyPayment(id, status);
    if (updated) {
      showSuccess(`পেমেন্ট সফলভাবে ${status === 'confirmed' ? 'নিশ্চিত' : 'বাতিল'} করা হয়েছে!`);
    }
  };

  // WhatsApp Notification Trigger
  const handleSendWhatsApp = (payment: Payment) => {
    const participant = participants.find(p => p.id === payment.participant_id);
    if (!participant) return;

    const statusText = payment.status === 'confirmed' ? 'নিশ্চিত (Confirmed)' : 'পেন্ডিং (Pending)';
    const message = `আসসালামু আলাইকুম, ${participant.full_name}!\nআপনার পেমেন্ট তথ্য যাচাই করা হয়েছে।\n\nট্রানজেকশন আইডি: ${payment.transaction_id}\nটাকার পরিমাণ: ${payment.amount} টাকা\nস্ট্যাটাস: ${statusText}\n\nধন্যবাদ,\nযুল-ইয়ামিন ছাত্রকল্যাণ পরিষদ।`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${settings.adminWhatsapp}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    
    db.createNotificationLog({
      recipient: settings.adminWhatsapp,
      type: 'whatsapp',
      status: 'sent',
      message: `WhatsApp notification triggered for ${participant.full_name} (TrxID: ${payment.transaction_id})`
    });
    showSuccess("WhatsApp মেসেজ টেমপ্লেট তৈরি করা হয়েছে!");
  };

  // Winner Calculation
  const [calculatedWinners, setCalculatedWinners] = useState<any[]>([]);
  const [selectedWinnerSessionId, setSelectedWinnerSessionId] = useState('');

  const handleCalculateWinners = () => {
    if (!selectedWinnerSessionId) {
      showError("অনুগ্রহ করে একটি সেশন সিলেক্ট করুন।");
      return;
    }

    const session = sessions.find(s => s.id === selectedWinnerSessionId);
    const limit = session?.top_winners_count || 5;

    const sessionAttempts = attempts.filter(a => a.session_id === selectedWinnerSessionId && a.status === 'submitted');
    const list = sessionAttempts.map(att => {
      const p = participants.find(item => item.id === att.participant_id);
      return {
        name: p?.full_name || 'অজানা প্রতিযোগী',
        phone: p?.phone || '',
        institution: p?.institution || 'শিক্ষা প্রতিষ্ঠান',
        score: att.score || 0,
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

    setCalculatedWinners(sorted.slice(0, limit));
    showSuccess(`সেরা ${limit} জন বিজয়ী সফলভাবে হিসাব করা হয়েছে!`);
  };

  const handleAnnounceWinners = () => {
    if (calculatedWinners.length === 0) {
      showError("প্রথমে বিজয়ী হিসাব করুন!");
      return;
    }

    const session = sessions.find(s => s.id === selectedWinnerSessionId);
    const title = `${session?.title} - বিজয়ী ঘোষণা!`;
    
    let content = `আলহামদুলিল্লাহ, ${session?.title} এর কুইজ প্রতিযোগিতার ফলাফল ঘোষণা করা হলো। সর্বোচ্চ নম্বর ও দ্রুততম সময়ের ভিত্তিতে নির্বাচিত সেরা বিজয়ীগণ হলেন:\n\n`;
    calculatedWinners.forEach((w, index) => {
      content += `${index + 1}. ${w.name} (${w.institution}) - প্রাপ্ত নম্বর: ${w.score}, সময়: ${w.timeTaken} সেকেন্ড\n`;
    });
    content += `\nবিজয়ীদের আন্তরিক মোবারকবাদ! পুরস্কারের জন্য আপনাদের সাথে শীঘ্রই যোগাযোগ করা হবে।`;

    const newNotice: Notice = {
      id: 'notice-' + Math.random().toString(36).substr(2, 9),
      title,
      content,
      type: 'winner',
      created_at: new Date().toISOString()
    };

    db.saveNotice(newNotice);
    showSuccess("বিজয়ীদের তালিকা নোটিশ বোর্ডে সফলভাবে প্রকাশ করা হয়েছে!");
  };

  // Logo File Selection & Preview
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setLogoPreview(base64String);
      setSettings(prev => ({ ...prev, logoUrl: base64String }));
    };
    reader.readAsDataURL(file);
  };

  // Branding Settings
  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings(settings);
    showSuccess("ব্র্যান্ডিং ও লোগো সেটিংস সফলভাবে আপডেট করা হয়েছে!");
  };

  // Dashboard Stats
  const totalParticipants = participants.length;
  const totalConfirmedPayments = payments.filter(p => p.status === 'confirmed').length;
  const totalRevenue = payments.filter(p => p.status === 'confirmed').reduce((sum, p) => sum + p.amount, 0);
  const activeSession = sessions.find(s => s.is_active);
  const thisWeekAttempts = activeSession ? attempts.filter(a => a.session_id === activeSession.id).length : 0;

  const formatBengaliNumber = (num: number) => {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 max-w-md w-full space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-[#0e7c3f] font-serif">এডমিন লগইন</h2>
              <p className="text-gray-500 text-sm">প্যানেলে প্রবেশ করতে সঠিক তথ্য দিন</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">ইউজারনেম</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="যেমন: admin"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg"
              >
                লগইন করুন
              </button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Admin Header */}
      <header className="bg-[#0e7c3f] text-white py-4 px-6 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg font-serif">এডমিন কন্ট্রোল প্যানেল</span>
          <span className="text-xs bg-emerald-800 px-2.5 py-1 rounded-full border border-emerald-700">সুপার এডমিন</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm font-semibold text-red-200 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>লগআউট</span>
        </button>
      </header>

      <div className="flex-grow flex flex-col md:flex-row">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-white border-r border-gray-200 p-4 space-y-1 shrink-0">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'dashboard' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>ড্যাশবোর্ড</span>
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'sessions' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>সাপ্তাহিক সেশন</span>
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'questions' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>প্রশ্ন ব্যাংক</span>
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'payments' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Check className="w-5 h-5" />
            <span>পেমেন্ট ভেরিফিকেশন</span>
          </button>
          <button
            onClick={() => setActiveTab('winners')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'winners' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>বিজয়ী ঘোষণা</span>
          </button>
          <button
            onClick={() => setActiveTab('branding')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'branding' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>ব্র্যান্ডিং ও সেটিংস</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'logs' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span>নোটিফিকেশন লগ</span>
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="flex-grow p-6 sm:p-8 max-w-5xl overflow-y-auto">
          
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">ড্যাশবোর্ড ওভারভিউ</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">মোট প্রতিযোগী</p>
                  <p className="text-3xl font-bold text-gray-800">{formatBengaliNumber(totalParticipants)} জন</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">নিশ্চিত পেমেন্ট</p>
                  <p className="text-3xl font-bold text-emerald-600">{formatBengaliNumber(totalConfirmedPayments)}টি</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">মোট আয়</p>
                  <p className="text-3xl font-bold text-[#0e7c3f]">{formatBengaliNumber(totalRevenue)} টাকা</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-semibold">চলমান সপ্তাহের অংশগ্রহণ</p>
                  <p className="text-3xl font-bold text-blue-600">{formatBengaliNumber(thisWeekAttempts)} বার</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <h4 className="font-bold text-gray-800">দ্রুত অ্যাকশন</h4>
                <div className="flex flex-wrap gap-3">
                  <button 
                    onClick={() => setActiveTab('payments')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-50 text-[#0e7c3f] font-bold text-sm hover:bg-emerald-100 transition-colors"
                  >
                    পেমেন্ট ভেরিফাই করুন
                  </button>
                  <button 
                    onClick={() => setActiveTab('questions')}
                    className="px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm hover:bg-blue-100 transition-colors"
                  >
                    নতুন প্রশ্ন যোগ করুন
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-800 font-serif">সাপ্তাহিক সেশন ম্যানেজমেন্ট</h3>
              </div>

              {/* Session Form */}
              <form onSubmit={handleSaveSession} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1">সেশন শিরোনাম</label>
                  <input
                    type="text"
                    required
                    value={sessionForm.title || ''}
                    onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                    placeholder="যেমন: ১ম সপ্তাহ - প্রিয় নবীর (সা.) মক্কী জীবন"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">এন্ট্রি ফি (টাকা)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.entry_fee || 20}
                    onChange={(e) => setSessionForm({ ...sessionForm, entry_fee: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">প্রশ্ন সংখ্যা (প্রতিবার)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.questions_per_attempt || 10}
                    onChange={(e) => setSessionForm({ ...sessionForm, questions_per_attempt: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">সময়কাল (মিনিট)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.duration_minutes || 10}
                    onChange={(e) => setSessionForm({ ...sessionForm, duration_minutes: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">বিজয়ী সংখ্যা (টপ)</label>
                  <input
                    type="number"
                    required
                    value={sessionForm.top_winners_count || 5}
                    onChange={(e) => setSessionForm({ ...sessionForm, top_winners_count: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={sessionForm.is_active || false}
                    onChange={(e) => setSessionForm({ ...sessionForm, is_active: e.target.checked })}
                    className="rounded border-gray-300 text-[#0e7c3f] focus:ring-[#0e7c3f]"
                  />
                  <label htmlFor="is_active" className="text-sm font-semibold text-gray-700">সেশনটি সরাসরি সক্রিয় করুন</label>
                </div>

                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  {editingSessionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSessionId(null);
                        setSessionForm({ title: '', entry_fee: 20, questions_per_attempt: 10, duration_minutes: 10, top_winners_count: 5, is_active: false });
                      }}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                    >
                      বাতিল
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingSessionId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
                  </button>
                </div>
              </form>

              {/* Sessions List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">শিরোনাম</th>
                      <th className="py-3 px-4 text-center">এন্ট্রি ফি</th>
                      <th className="py-3 px-4 text-center">প্রশ্ন সংখ্যা</th>
                      <th className="py-3 px-4 text-center">সময়</th>
                      <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {sessions.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-800">{s.title}</td>
                        <td className="py-3 px-4 text-center">{s.entry_fee} টাকা</td>
                        <td className="py-3 px-4 text-center">{s.questions_per_attempt}টি</td>
                        <td className="py-3 px-4 text-center">{s.duration_minutes} মিনিট</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            s.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {s.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => handleEditSession(s)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSession(s.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Questions Tab */}
          {activeTab === 'questions' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-serif">প্রশ্ন ব্যাংক ম্যানেজমেন্ট</h3>
                  <p className="text-xs text-gray-500 mt-1">মোট প্রশ্ন সংখ্যা: {formatBengaliNumber(questions.length)}টি</p>
                </div>

                {/* Bulk Upload */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <label className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm hover:bg-blue-100 transition-colors cursor-pointer w-full sm:w-auto justify-center">
                    <Upload className="w-4 h-4" />
                    <span>CSV বাল্ক আপলোড</span>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCSVUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Question Form */}
              <form onSubmit={handleSaveQuestion} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">প্রশ্ন টেক্সট</label>
                  <input
                    type="text"
                    required
                    value={questionForm.question_text || ''}
                    onChange={(e) => setQuestionForm({ ...questionForm, question_text: e.target.value })}
                    placeholder="যেমন: মহানবী (সা.) কত সালে জন্মগ্রহণ করেন?"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন A</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_a || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_a: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন B</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_b || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_b: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন C</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_c || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_c: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">অপশন D</label>
                    <input
                      type="text"
                      required
                      value={questionForm.option_d || ''}
                      onChange={(e) => setQuestionForm({ ...questionForm, option_d: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">সঠিক উত্তর</label>
                    <select
                      value={questionForm.correct_option || 'A'}
                      onChange={(e) => setQuestionForm({ ...questionForm, correct_option: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm font-semibold text-gray-700"
                    >
                      <option value="A">অপশন A</option>
                      <option value="B">অপশন B</option>
                      <option value="C">অপশন C</option>
                      <option value="D">অপশন D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">ক্যাটাগরি</label>
                    <input
                      type="text"
                      value={questionForm.category || 'সীরাত'}
                      onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuestionId(null);
                        setQuestionForm({ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', category: 'সীরাত' });
                      }}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                    >
                      বাতিল
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingQuestionId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
                  </button>
                </div>
              </form>

              {/* Questions List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">প্রশ্ন</th>
                      <th className="py-3 px-4 text-center">সঠিক উত্তর</th>
                      <th className="py-3 px-4 text-center">ক্যাটাগরি</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {questions.map(q => (
                      <tr key={q.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-800">{q.question_text}</td>
                        <td className="py-3 px-4 text-center font-bold text-[#0e7c3f]">{q.correct_option}</td>
                        <td className="py-3 px-4 text-center text-gray-500">{q.category}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => handleEditQuestion(q)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === 'payments' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">পেমেন্ট ভেরিফিকেশন</h3>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">প্রতিযোগী</th>
                      <th className="py-3 px-4">মোবাইল</th>
                      <th className="py-3 px-4">ট্রানজেকশন আইডি</th>
                      <th className="py-3 px-4 text-center">টাকা</th>
                      <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                      <th className="py-3 px-4 text-center">এক্সেস কোড</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {payments.map(p => {
                      const participant = participants.find(item => item.id === p.participant_id);
                      return (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-semibold text-gray-800">{participant?.full_name || 'অজানা'}</td>
                          <td className="py-3 px-4 text-gray-600">{participant?.phone || 'অজানা'}</td>
                          <td className="py-3 px-4 font-mono uppercase font-bold text-emerald-800">{p.transaction_id}</td>
                          <td className="py-3 px-4 text-center">{p.amount} টাকা</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              p.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                              p.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {p.status === 'confirmed' ? 'নিশ্চিত' : p.status === 'pending' ? 'পেন্ডিং' : 'বাতিল'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-gray-700">{p.access_code || '—'}</td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex justify-center gap-1.5">
                              {p.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleVerifyPayment(p.id, 'confirmed')}
                                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                                    title="নিশ্চিত করুন"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleVerifyPayment(p.id, 'rejected')}
                                    className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                                    title="বাতিল করুন"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleSendWhatsApp(p)}
                                className="p-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                                title="WhatsApp এ পাঠান"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Winners Tab */}
          {activeTab === 'winners' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">সাপ্তাহিক বিজয়ী ঘোষণা</h3>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-grow">
                  <label className="block text-xs font-bold text-gray-600 mb-1">সেশন সিলেক্ট করুন</label>
                  <select
                    value={selectedWinnerSessionId}
                    onChange={(e) => setSelectedWinnerSessionId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm font-semibold text-gray-700"
                  >
                    <option value="">সিলেক্ট করুন...</option>
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleCalculateWinners}
                  className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>বিজয়ী হিসাব করুন</span>
                </button>
              </div>

              {calculatedWinners.length > 0 && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-gray-800">হিসাবকৃত বিজয়ীদের তালিকা:</h4>
                    <button
                      onClick={handleAnnounceWinners}
                      className="px-5 py-2 rounded-xl bg-yellow-500 text-white font-bold text-sm hover:bg-yellow-600 transition-colors flex items-center gap-1.5"
                    >
                      <Award className="w-4 h-4" />
                      <span>নোটিশ বোর্ডে প্রকাশ করুন</span>
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                          <th className="py-3 px-4 text-center w-16">স্থান</th>
                          <th className="py-3 px-4">নাম</th>
                          <th className="py-3 px-4">শিক্ষা প্রতিষ্ঠান</th>
                          <th className="py-3 px-4 text-center">প্রাপ্ত নম্বর</th>
                          <th className="py-3 px-4 text-center">সময়</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 text-sm">
                        {calculatedWinners.map((w, index) => (
                          <tr key={index} className="hover:bg-gray-50/50">
                            <td className="py-3 px-4 text-center font-bold text-gray-700">{index + 1}</td>
                            <td className="py-3 px-4 font-semibold text-gray-800">{w.name}</td>
                            <td className="py-3 px-4 text-gray-600">{w.institution}</td>
                            <td className="py-3 px-4 text-center font-bold text-[#0e7c3f]">{w.score}</td>
                            <td className="py-3 px-4 text-center text-gray-500">{w.timeTaken} সেকেন্ড</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">ব্র্যান্ডিং ও লোগো সেটিংস</h3>

              <form onSubmit={handleSaveBranding} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                
                {/* Logo Upload Section with Live Preview */}
                <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-4">
                  <h4 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                    <ImageIcon className="w-5 h-5 text-[#0e7c3f]" />
                    <span>সংগঠনের অফিসিয়াল লোগো আপলোড</span>
                  </h4>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    {/* Logo Preview */}
                    <div className="shrink-0">
                      {logoPreview ? (
                        <img 
                          src={logoPreview} 
                          alt="Logo Preview" 
                          className="w-28 h-28 rounded-full object-cover border-4 border-[#f2c14e] bg-white shadow-md"
                        />
                      ) : (
                        <div className="w-28 h-28 rounded-full border-4 border-dashed border-gray-300 bg-gray-100 flex items-center justify-center text-gray-400">
                          <ImageIcon className="w-10 h-10" />
                        </div>
                      )}
                    </div>

                    {/* Upload Button */}
                    <div className="space-y-2 text-center sm:text-left">
                      <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors cursor-pointer shadow-md">
                        <Upload className="w-4 h-4" />
                        <span>নতুন লোগো সিলেক্ট করুন</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500">
                        PNG, JPG বা JPEG ফরম্যাটের ছবি আপলোড করুন। আপলোড করার সাথে সাথে উপরে প্রিভিউ দেখতে পাবেন।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">সংগঠনের নাম (বাংলা)</label>
                    <input
                      type="text"
                      required
                      value={settings.siteNameBn}
                      onChange={(e) => setSettings({ ...settings, siteNameBn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">সংগঠনের নাম (English)</label>
                    <input
                      type="text"
                      required
                      value={settings.siteNameEn}
                      onChange={(e) => setSettings({ ...settings, siteNameEn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">বিকাশ নম্বর (Send Money)</label>
                    <input
                      type="text"
                      required
                      value={settings.bkashNumber}
                      onChange={(e) => setSettings({ ...settings, bkashNumber: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">এডমিন ইমেইল (Notification)</label>
                    <input
                      type="email"
                      required
                      value={settings.adminEmail}
                      onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">এডমিন WhatsApp নম্বর</label>
                    <input
                      type="text"
                      required
                      value={settings.adminWhatsapp}
                      onChange={(e) => setSettings({ ...settings, adminWhatsapp: e.target.value })}
                      placeholder="যেমন: 88017XXXXXXXX"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">হিরো টাইটেল (বাংলা)</label>
                    <input
                      type="text"
                      required
                      value={settings.heroTitleBn}
                      onChange={(e) => setSettings({ ...settings, heroTitleBn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">হিরো টাইটেল (English)</label>
                    <input
                      type="text"
                      required
                      value={settings.heroTitleEn}
                      onChange={(e) => setSettings({ ...settings, heroTitleEn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">হিরো সাবটাইটেল (বাংলা)</label>
                    <input
                      type="text"
                      required
                      value={settings.heroSubtitleBn}
                      onChange={(e) => setSettings({ ...settings, heroSubtitleBn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">হিরো সাবটাইটেল (English)</label>
                    <input
                      type="text"
                      required
                      value={settings.heroSubtitleEn}
                      onChange={(e) => setSettings({ ...settings, heroSubtitleEn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">পরিচিতি টেক্সট (বাংলা)</label>
                    <textarea
                      required
                      rows={4}
                      value={settings.aboutTextBn}
                      onChange={(e) => setSettings({ ...settings, aboutTextBn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">পরিচিতি টেক্সট (English)</label>
                    <textarea
                      required
                      rows={4}
                      value={settings.aboutTextEn}
                      onChange={(e) => setSettings({ ...settings, aboutTextEn: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>সেটিংস সংরক্ষণ করুন</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notification Logs Tab */}
          {activeTab === 'logs' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">নোটিফিকেশন লগ / হিস্ট্রি</h3>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">প্রাপক</th>
                      <th className="py-3 px-4 text-center">টাইপ</th>
                      <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                      <th className="py-3 px-4">বার্তা</th>
                      <th className="py-3 px-4 text-center">সময়</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {logs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-800">{log.recipient}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold uppercase ${
                            log.type === 'email' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {log.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold uppercase ${
                            log.status === 'sent' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600 max-w-xs truncate" title={log.message}>{log.message}</td>
                        <td className="py-3 px-4 text-center text-gray-400 text-xs">{new Date(log.created_at).toLocaleString('bn-BD')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Admin;