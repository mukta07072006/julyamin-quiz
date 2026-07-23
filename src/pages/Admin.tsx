"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, BookOpen, ClipboardList, Settings, Award, LogOut, 
  Plus, Edit2, Trash2, Check, X, Upload, RefreshCw, Save, MessageSquare, Bell, Image as ImageIcon, ShieldAlert, UserPlus, Users, MessageSquarePlus, Filter, CheckSquare, Square, BellRing, CheckCheck, ExternalLink
} from 'lucide-react';
import { db, SiteSettings, WeeklySession, Question, Participant, Payment, ExamAttempt, Notice, NotificationLog, AdminUser, SubmittedQuestion, RealtimeNotification, AdminSession } from '@/utils/db';
import { supabase } from '@/lib/supabase';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { showSuccess, showError } from '@/utils/toast';

const Admin = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sessions' | 'questions' | 'submitted_questions' | 'payments' | 'winners' | 'branding' | 'admins' | 'logs'>('dashboard');

  // Realtime Notifications State
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifDropdownRef = useRef<HTMLDivElement>(null);

  // Data States
  const [settings, setSettings] = useState<SiteSettings>(db.getSettings());
  const [sessions, setSessions] = useState<WeeklySession[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [submittedQuestions, setSubmittedQuestions] = useState<SubmittedQuestion[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);

  // Add Question Form State
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'a',
    category: 'সাধারণ জ্ঞান',
  });

  // Branding Settings Form State
  const [brandingForm, setBrandingForm] = useState({
    logoUrl: '',
    heroTitleBn: '',
    heroTitleEn: '',
    heroSubtitleBn: '',
    heroSubtitleEn: '',
    aboutTextBn: '',
    aboutTextEn: '',
    super_admin_email: '',
  });

  // Admin Management Form State
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    email: '',
    full_name: '',
    role: 'admin' as 'super_admin' | 'admin' | 'editor',
    password: '',
  });

  // Session Management Form State
  const [showAddSession, setShowAddSession] = useState(false);
  const [newSession, setNewSession] = useState({
    week_number: 1,
    title: '',
    subject: '',
    entry_fee: 20,
    questions_per_attempt: 10,
    duration_minutes: 10,
    start_at: '',
    end_at: '',
    top_winners_count: 5,
    is_active: false,
  });

  // Logo Upload Preview State
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Direct Async Fetch from Supabase Database
  const loadAllData = async () => {
    try {
      const currentSettings = db.getSettings();
      setSettings(currentSettings);
      setLogoPreview(currentSettings.logoUrl || null);
      setBrandingForm({
        logoUrl: currentSettings.logoUrl || '',
        heroTitleBn: currentSettings.heroTitleBn || '',
        heroTitleEn: currentSettings.heroTitleEn || '',
        heroSubtitleBn: currentSettings.heroSubtitleBn || '',
        heroSubtitleEn: currentSettings.heroSubtitleEn || '',
        aboutTextBn: currentSettings.aboutTextBn || '',
        aboutTextEn: currentSettings.aboutTextEn || '',
        super_admin_email: currentSettings.super_admin_email || '',
      });
      setSessions(db.getSessions() || []);
      setAttempts(db.getAttempts() || []);
      setLogs(db.getNotificationLogs() || []);
      setNotifications(db.getRealtimeNotifications() || []);

      const [remoteQuestions, remoteAdminUsers, remoteSubmitted, remoteParticipants, remotePayments] = await Promise.all([
        db.fetchQuestions(),
        db.fetchAdminUsers(),
        db.fetchSubmittedQuestions(),
        db.fetchParticipants(),
        db.fetchPayments()
      ]);

      setQuestions(remoteQuestions || []);
      setAdminUsers(remoteAdminUsers || []);
      setSubmittedQuestions(remoteSubmitted || []);
      setParticipants(remoteParticipants || []);
      setPayments(remotePayments || []);
    } catch (err) {
      console.error("Failed to fetch live data from Supabase:", err);
    }
  };

  // Trigger Web Browser Notification
  const triggerWebNotification = (title: string, body: string) => {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification) {
        if (Notification.permission === 'granted') {
          new Notification(title, {
            body,
            icon: '/logo.jpeg'
          });
        }
      }
    } catch (e) {
      console.warn("Web notification failed safely:", e);
    }
  };

  useEffect(() => {
    // Session Persistence Check using Supabase
    const checkSavedSession = async () => {
      try {
        // Get admin session ID from cookie
        const getCookie = (name: string): string | null => {
          const value = `; ${document.cookie}`;
          const parts = value.split(`; ${name}=`);
          if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
          return null;
        };
        
        const adminSessionId = getCookie('admin_session_id');
        if (adminSessionId) {
          const session = await db.fetchAdminSession(adminSessionId);
          if (session && new Date(session.expires_at) > new Date()) {
            const adminUser = db.getAdminUsers().find(u => u.id === session.admin_id);
            if (adminUser) {
              setCurrentUser(adminUser);
              setIsLoggedIn(true);
            }
          } else {
            // Session expired, clean up
            await db.deleteAdminSession(adminSessionId);
            document.cookie = 'admin_session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
          }
        }
      } catch (err) {
        console.error("Failed to restore admin session:", err);
      } finally {
        setIsAuthChecking(false);
      }
    };

    checkSavedSession();
    loadAllData();

    // Request Browser Notification Permission on mount
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification) {
        if (Notification.permission === 'default' && typeof Notification.requestPermission === 'function') {
          Notification.requestPermission().catch(() => {});
        }
      }
    } catch (e) {}

    const handleDataUpdate = () => loadAllData();
    const handleNewNotif = (e: any) => {
      const newNotif = e.detail;
      if (newNotif) {
        triggerWebNotification(newNotif.title, newNotif.message);
      }
      loadAllData();
    };

    window.addEventListener('db-update', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);
    window.addEventListener('new-realtime-notification', handleNewNotif);

    // Setup Supabase Realtime Channels
    let channel: any = null;
    if (supabase) {
      try {
        channel = supabase
          .channel('admin-realtime-changes')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'submitted_questions' }, (payload) => {
            const newQ = payload.new;
            db.addRealtimeNotification({
              title: "নতুন প্রশ্ন সাবমিট হয়েছে",
              message: `${newQ?.submitted_by_name || 'একজন প্রতিযোগী'} একটি প্রশ্ন জমা দিয়েছেন।`,
              type: "question",
              targetTab: "submitted_questions"
            });
            loadAllData();
          })
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'payments' }, (payload) => {
            const newP = payload.new;
            db.addRealtimeNotification({
              title: "নতুন পেমেন্ট আবেদন এসেছে",
              message: `একটি নতুন পেমেন্ট সাবমিট হয়েছে। (TrxID: ${newP?.transaction_id || '—'})`,
              type: "payment",
              targetTab: "payments"
            });
            loadAllData();
          })
          .subscribe();
      } catch (err) {
        console.warn("Supabase Realtime subscription exception caught safely:", err);
      }
    }

    // Close Notification Dropdown on outside click
    const handleClickOutside = (event: MouseEvent) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('db-update', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
      window.removeEventListener('new-realtime-notification', handleNewNotif);
      document.removeEventListener('mousedown', handleClickOutside);
      if (supabase && channel) {
        try {
          supabase.removeChannel(channel);
        } catch (e) {}
      }
    };
  }, []);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const users = db.getAdminUsers();
    const matchedUser = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!matchedUser) {
      showError("আপনার এই ওয়েবসাইটে Admin Access নেই!");
      return;
    }

    if (matchedUser.status !== 'active') {
      showError("আপনার অ্যাকাউন্টটি এখনো সক্রিয় করা হয়নি বা পেন্ডিং আছে।");
      return;
    }

    if (password === '123') {
      setCurrentUser(matchedUser);
      setIsLoggedIn(true);
      
      // Create admin session in Supabase
      try {
        const session = await db.createAdminSession(matchedUser.id);
        // Store session ID in cookie
        const date = new Date();
        date.setTime(date.getTime() + (24 * 60 * 60 * 1000));
        document.cookie = `admin_session_id=${session.session_id}; expires=${date.toUTCString()}; path=/`;
      } catch (e) {
        console.error("Failed to create admin session:", e);
      }
      
      showSuccess(`স্বাগতম, ${matchedUser.full_name}! লগইন সফল হয়েছে।`);

      try {
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default' && typeof Notification.requestPermission === 'function') {
          Notification.requestPermission().catch(() => {});
        }
      } catch (e) {}
      loadAllData();
    } else {
      showError("ভুল পাসওয়ার্ড!");
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      // Get admin session ID from cookie
      const getCookie = (name: string): string | null => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
        return null;
      };
      
      const adminSessionId = getCookie('admin_session_id');
      if (adminSessionId) {
        await db.deleteAdminSession(adminSessionId);
        document.cookie = 'admin_session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      }
    } catch (e) {}
    setIsLoggedIn(false);
    setEmail('');
    setPassword('');
    setCurrentUser(null);
    showSuccess("লগআউট সফল হয়েছে।");
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.question_text.trim() || !newQuestion.option_a || !newQuestion.option_b || !newQuestion.option_c || !newQuestion.option_d) {
      showError("অনুগ্রহ করে সব ফিল্ড পূরণ করুন।");
      return;
    }

    try {
      await db.createQuestion(newQuestion);
      await loadAllData();
      setNewQuestion({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'a',
        category: 'সাধারণ জ্ঞান',
      });
      setShowAddQuestion(false);
      showSuccess("প্রশ্ন সফলভাবে যোগ করা হয়েছে!");
    } catch (err) {
      showError("প্রশ্ন যোগ করতে ব্যর্থ হয়েছে।");
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm("আপনি কি নিশ্চিত যে আপনি এই প্রশ্নটি মুছে ফেলতে চান?")) return;
    try {
      await db.deleteQuestion(questionId);
      await loadAllData();
      showSuccess("প্রশ্ন সফলভাবে মুছে ফেলা হয়েছে!");
    } catch (err) {
      showError("প্রশ্ন মুছে ফেলতে ব্যর্থ হয়েছে।");
    }
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await db.updateSettings({
        ...settings,
        logoUrl: brandingForm.logoUrl,
        heroTitleBn: brandingForm.heroTitleBn,
        heroTitleEn: brandingForm.heroTitleEn,
        heroSubtitleBn: brandingForm.heroSubtitleBn,
        heroSubtitleEn: brandingForm.heroSubtitleEn,
        aboutTextBn: brandingForm.aboutTextBn,
        aboutTextEn: brandingForm.aboutTextEn,
        super_admin_email: brandingForm.super_admin_email,
      });
      await loadAllData();
      showSuccess("ব্র্যান্ডিং সেটিংস সফলভাবে সংরক্ষিত হয়েছে!");
    } catch (err) {
      showError("ব্র্যান্ডিং সেটিংস সংরক্ষণ করতে ব্যর্থ হয়েছে।");
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.email || !newAdmin.full_name || !newAdmin.password) {
      showError("অনুগ্রহ করে সব ফিল্ড পূরণ করুন।");
      return;
    }

    try {
      await db.createAdminUser({
        email: newAdmin.email,
        full_name: newAdmin.full_name,
        role: newAdmin.role,
        password: newAdmin.password,
        invited_by: currentUser?.email || 'system',
        status: 'active',
      });
      await loadAllData();
      setNewAdmin({
        email: '',
        full_name: '',
        role: 'admin',
        password: '',
      });
      setShowAddAdmin(false);
      showSuccess("অ্যাডমিন সফলভাবে যোগ করা হয়েছে!");
    } catch (err) {
      showError("অ্যাডমিন যোগ করতে ব্যর্থ হয়েছে।");
    }
  };

  const handleDeleteAdmin = async (adminId: string) => {
    if (!confirm("আপনি কি নিশ্চিত যে আপনি এই অ্যাডমিনকে মুছে ফেলতে চান?")) return;
    try {
      await db.deleteAdminUser(adminId);
      await loadAllData();
      showSuccess("অ্যাডমিন সফলভাবে মুছে ফেলা হয়েছে!");
    } catch (err) {
      showError("অ্যাডমিন মুছে ফেলতে ব্যর্থ হয়েছে।");
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSession.title || !newSession.subject || !newSession.start_at || !newSession.end_at) {
      showError("অনুগ্রহ করে সব ফিল্ড পূরণ করুন।");
      return;
    }

    try {
      await db.createSession(newSession);
      await loadAllData();
      setNewSession({
        week_number: 1,
        title: '',
        subject: '',
        entry_fee: 20,
        questions_per_attempt: 10,
        duration_minutes: 10,
        start_at: '',
        end_at: '',
        top_winners_count: 5,
        is_active: false,
      });
      setShowAddSession(false);
      showSuccess("সেশন সফলভাবে যোগ করা হয়েছে!");
    } catch (err) {
      showError("সেশন যোগ করতে ব্যর্থ হয়েছে।");
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!confirm("আপনি কি নিশ্চিত যে আপনি এই সেশনটি মুছে ফেলতে চান?")) return;
    try {
      await db.deleteSession(sessionId);
      await loadAllData();
      showSuccess("সেশন সফলভাবে মুছে ফেলা হয়েছে!");
    } catch (err) {
      showError("সেশন মুছে ফেলতে ব্যর্থ হয়েছে।");
    }
  };

  const handleToggleSessionActive = async (sessionId: string, isActive: boolean) => {
    try {
      await db.updateSession(sessionId, { is_active: !isActive });
      await loadAllData();
      showSuccess("সেশন স্ট্যাটাস আপডেট করা হয়েছে!");
    } catch (err) {
      showError("সেশন স্ট্যাটাস আপডেট করতে ব্যর্থ হয়েছে।");
    }
  };

  const handleNotificationClick = (notif: RealtimeNotification) => {
    db.markRealtimeNotificationAsRead(notif.id);
    setActiveTab(notif.targetTab);
    setIsNotifOpen(false);
  };

  const unreadCount = (notifications || []).filter(n => !n.is_read).length;

  // Dashboard Stats
  const totalParticipants = (participants || []).length;
  const totalConfirmedPayments = (payments || []).filter(p => p.status === 'confirmed').length;
  const totalRevenue = (payments || []).filter(p => p.status === 'confirmed').reduce((sum, p) => sum + p.amount, 0);
  const pendingSubmittedCount = (submittedQuestions || []).filter(q => q.status === 'pending').length;

  const formatBengaliNumber = (num: number) => {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => banglaDigits[parseInt(d)] || d).join('');
  };

  // Auth checking loading screen
  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-emerald-50/50 flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-[#0e7c3f] animate-spin" />
        <p className="text-emerald-900 font-bold text-sm font-serif">এডমিন প্যানেল চেক করা হচ্ছে...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-emerald-50/30 flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 max-w-md w-full space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-[#0e7c3f] font-serif">এডমিন লগইন</h2>
              <p className="text-gray-500 text-sm">প্যানেলে প্রবেশ করতে আপনার নথিভুক্ত ইমেইল ও পাসওয়ার্ড লিখুন</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">ইমেইল ঠিকানা</label>
                <input
                  type="email"
                  required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="আপনার ইমেইল লিখুন"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#0e7c3f] text-[#ffffff] font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-lg"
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
      <header className="bg-[#0e7c3f] text-[#ffffff] py-4 px-6 flex justify-between items-center shadow-md relative z-40">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg font-serif">এডমিন কন্ট্রোল প্যানেল</span>
          <span className="text-xs bg-emerald-800 px-2.5 py-1 rounded-full border border-emerald-700 capitalize">
            {currentUser?.role === 'super_admin' ? 'সুপার এডমিন' : currentUser?.role}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => loadAllData()}
            className="p-2.5 rounded-full hover:bg-emerald-800 transition-colors flex items-center gap-1 text-xs font-bold"
            title="ডাটা রিফ্রেশ করুন"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">রিফ্রেশ</span>
          </button>

          {/* Bell Icon for Realtime Notifications */}
          <div className="relative" ref={notifDropdownRef}>
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2.5 rounded-full hover:bg-emerald-800 transition-colors relative focus:outline-none"
              title="নোটিফিকেশন"
            >
              <Bell className="w-5 h-5 text-white" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#0e7c3f] animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-gray-800 rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BellRing className="w-4 h-4 text-[#0e7c3f]" />
                    <h4 className="font-bold text-sm text-gray-800">রিয়েল-টাইম নোটিফিকেশন</h4>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => db.markAllNotificationsAsRead()}
                      className="text-xs text-[#0e7c3f] hover:underline font-semibold flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>সব পড়া হয়েছে</span>
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {(notifications || []).length > 0 ? (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-4 hover:bg-emerald-50/50 transition-colors cursor-pointer flex items-start gap-3 ${
                          !n.is_read ? 'bg-emerald-50/30 font-semibold' : ''
                        }`}
                      >
                        <div className={`p-2 rounded-full shrink-0 ${
                          n.type === 'question' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-[#0e7c3f]'
                        }`}>
                          {n.type === 'question' ? <MessageSquarePlus className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                        </div>
                        <div className="flex-grow space-y-1">
                          <div className="flex justify-between items-start">
                            <p className="text-xs font-bold text-gray-800">{n.title}</p>
                            <span className="text-[10px] text-gray-400">
                              {new Date(n.created_at).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 leading-snug">{n.message}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-400 text-xs">
                      কোনো নতুন নোটিফিকেশন নেই
                    </div>
                  )}
                </div>

                {(notifications || []).length > 0 && (
                  <div className="p-3 bg-gray-50 text-center border-t border-gray-100">
                    <button
                      onClick={() => db.clearRealtimeNotifications()}
                      className="text-xs text-red-600 hover:underline font-semibold flex items-center justify-center gap-1 mx-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>নোটিফিকেশন ক্লিয়ার করুন</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm font-semibold text-red-200 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট</span>
          </button>
        </div>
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
            onClick={() => setActiveTab('submitted_questions')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'submitted_questions' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <MessageSquarePlus className="w-5 h-5" />
              <span>জমা হওয়া প্রশ্ন</span>
            </div>
            {pendingSubmittedCount > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                {pendingSubmittedCount}
              </span>
            )}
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
          {currentUser?.role === 'super_admin' && (
            <button
              onClick={() => setActiveTab('admins')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'admins' ? 'bg-emerald-50 text-[#0e7c3f]' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>এডমিন ম্যানেজমেন্ট</span>
            </button>
          )}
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
        <main className="flex-grow p-4 sm:p-8 max-w-5xl overflow-y-auto">
          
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
                  <p className="text-xs text-gray-500 font-semibold">পেন্ডিং প্রশ্ন জমা</p>
                  <p className="text-3xl font-bold text-amber-600">{formatBengaliNumber(pendingSubmittedCount)}টি</p>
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
                    onClick={() => setActiveTab('submitted_questions')}
                    className="px-4 py-2.5 rounded-xl bg-amber-50 text-amber-800 font-bold text-sm hover:bg-amber-100 transition-colors"
                  >
                    জমা হওয়া প্রশ্ন রিভিউ করুন ({pendingSubmittedCount})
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
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-serif">সাপ্তাহিক সেশন ম্যানেজমেন্ট</h3>
                  <p className="text-sm text-gray-500">মোট সেশন: {sessions.length}টি</p>
                </div>
                <button
                  onClick={() => setShowAddSession(!showAddSession)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>নতুন সেশন যোগ করুন</span>
                </button>
              </div>

              {/* Add Session Form */}
              {showAddSession && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                  <h4 className="font-bold text-gray-800">নতুন সেশন যোগ করুন</h4>
                  <form onSubmit={handleAddSession} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">সপ্তাহ নম্বর</label>
                        <input
                          type="number"
                          value={newSession.week_number}
                          onChange={(e) => setNewSession({ ...newSession, week_number: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          min={1}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">শিরোনাম</label>
                        <input
                          type="text"
                          value={newSession.title}
                          onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="সেশনের শিরোনাম"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">বিষয়</label>
                        <input
                          type="text"
                          value={newSession.subject}
                          onChange={(e) => setNewSession({ ...newSession, subject: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="বিষয়"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">এন্ট্রি ফি (টাকা)</label>
                        <input
                          type="number"
                          value={newSession.entry_fee}
                          onChange={(e) => setNewSession({ ...newSession, entry_fee: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          min={0}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">প্রশ্ন সংখ্যা</label>
                        <input
                          type="number"
                          value={newSession.questions_per_attempt}
                          onChange={(e) => setNewSession({ ...newSession, questions_per_attempt: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          min={1}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">সময় (মিনিট)</label>
                        <input
                          type="number"
                          value={newSession.duration_minutes}
                          onChange={(e) => setNewSession({ ...newSession, duration_minutes: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          min={1}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">বিজয়ী সংখ্যা</label>
                        <input
                          type="number"
                          value={newSession.top_winners_count}
                          onChange={(e) => setNewSession({ ...newSession, top_winners_count: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          min={1}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">শুরুর সময়</label>
                        <input
                          type="datetime-local"
                          value={newSession.start_at}
                          onChange={(e) => setNewSession({ ...newSession, start_at: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">শেষের সময়</label>
                        <input
                          type="datetime-local"
                          value={newSession.end_at}
                          onChange={(e) => setNewSession({ ...newSession, end_at: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={newSession.is_active}
                        onChange={(e) => setNewSession({ ...newSession, is_active: e.target.checked })}
                        className="w-5 h-5 rounded border-gray-300 text-[#0e7c3f] focus:ring-[#0e7c3f]"
                      />
                      <label htmlFor="isActive" className="text-sm font-semibold text-gray-700">সক্রিয় সেশন হিসেবে সেট করুন</label>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                      >
                        যোগ করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddSession(false)}
                        className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
                      >
                        বাতিল
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Sessions Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                        <th className="py-3 px-4">সপ্তাহ</th>
                        <th className="py-3 px-4">শিরোনাম</th>
                        <th className="py-3 px-4">বিষয়</th>
                        <th className="py-3 px-4 text-center">ফি</th>
                        <th className="py-3 px-4 text-center">প্রশ্ন</th>
                        <th className="py-3 px-4 text-center">সময়</th>
                        <th className="py-3 px-4">শুরু</th>
                        <th className="py-3 px-4">শেষ</th>
                        <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                        <th className="py-3 px-4 text-center">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {sessions.map(session => (
                        <tr key={session.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-bold text-gray-800">সপ্তাহ {session.week_number}</td>
                          <td className="py-3 px-4 font-semibold text-gray-800">{session.title}</td>
                          <td className="py-3 px-4 text-gray-600">{session.subject}</td>
                          <td className="py-3 px-4 text-center font-bold text-gray-700">{session.entry_fee} টাকা</td>
                          <td className="py-3 px-4 text-center text-gray-600">{session.questions_per_attempt}</td>
                          <td className="py-3 px-4 text-center text-gray-600">{session.duration_minutes} মিনিট</td>
                          <td className="py-3 px-4 text-gray-500">{new Date(session.start_at).toLocaleString('bn-BD')}</td>
                          <td className="py-3 px-4 text-gray-500">{new Date(session.end_at).toLocaleString('bn-BD')}</td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleToggleSessionActive(session.id, session.is_active)}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                                session.is_active 
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {session.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleDeleteSession(session.id)}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Submitted Questions Tab */}
          {activeTab === 'submitted_questions' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">পাবলিক থেকে জমা হওয়া প্রশ্ন ({submittedQuestions.length})</h3>

              {/* Mobile Cards View (<640px) */}
              <div className="block sm:hidden space-y-4">
                {submittedQuestions.map(sq => (
                  <div key={sq.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <span className="bg-emerald-50 text-[#0e7c3f] px-2.5 py-1 rounded text-xs font-bold">{sq.category}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                        sq.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                        sq.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {sq.status}
                      </span>
                    </div>

                    <div>
                      <p className="font-bold text-gray-800 text-base leading-snug">{sq.question_text}</p>
                      <p className="text-xs text-gray-400 mt-1">প্রেরক: {sq.submitted_by_name || 'বেনামী'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-3 rounded-xl">
                      <p className={sq.correct_option === 'A' ? 'font-bold text-[#0e7c3f]' : 'text-gray-600'}>A: {sq.option_a}</p>
                      <p className={sq.correct_option === 'B' ? 'font-bold text-[#0e7c3f]' : 'text-gray-600'}>B: {sq.option_b}</p>
                      <p className={sq.correct_option === 'C' ? 'font-bold text-[#0e7c3f]' : 'text-gray-600'}>C: {sq.option_c}</p>
                      <p className={sq.correct_option === 'D' ? 'font-bold text-[#0e7c3f]' : 'text-gray-600'}>D: {sq.option_d}</p>
                    </div>

                    {sq.status === 'pending' && (
                      <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={async () => {
                            await db.updateSubmittedQuestionStatus(sq.id, 'approved');
                            await loadAllData();
                            showSuccess("প্রশ্নটি সফলভাবে অনুমোদিত হয়েছে!");
                          }}
                          className="flex-1 py-3 rounded-xl bg-[#0e7c3f] text-[#ffffff] font-bold text-sm hover:bg-[#0e7c3f]/90 transition-colors shadow-md flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-5 h-5" />
                          <span>অনুমোদন করুন</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Desktop Table View (>=640px) */}
              <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto relative">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                      <th className="py-3 px-4">প্রশ্ন</th>
                      <th className="py-3 px-4">অপশনসমূহ</th>
                      <th className="py-3 px-4 text-center">সঠিক</th>
                      <th className="py-3 px-4 text-center">বিষয়</th>
                      <th className="py-3 px-4">প্রেরক</th>
                      <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                      <th className="py-3 px-4 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {submittedQuestions.map(sq => (
                      <tr key={sq.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-semibold text-gray-800">{sq.question_text}</td>
                        <td className="py-3 px-4 text-xs text-gray-600 space-y-0.5">
                          <p>A: {sq.option_a}</p>
                          <p>B: {sq.option_b}</p>
                          <p>C: {sq.option_c}</p>
                          <p>D: {sq.option_d}</p>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-[#0e7c3f]">{sq.correct_option}</td>
                        <td className="py-3 px-4 text-center text-xs font-semibold">{sq.category}</td>
                        <td className="py-3 px-4 text-gray-500 text-xs">{sq.submitted_by_name || 'বেনামী'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                            sq.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                            sq.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {sq.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {sq.status === 'pending' && (
                            <div className="flex justify-center gap-1.5">
                              <button
                                onClick={async () => {
                                  await db.updateSubmittedQuestionStatus(sq.id, 'approved');
                                  await loadAllData();
                                  showSuccess("প্রশ্নটি অনুমোদিত হয়েছে!");
                                }}
                                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            </div>
                          )}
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
              <h3 className="text-xl font-bold text-gray-800 font-serif">পেমেন্ট ভেরিফিকেশন ({payments.length})</h3>

              <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto relative">
                <table className="w-full text-left border-collapse min-w-[700px]">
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
                      const participant = (participants || []).find(item => item.id === p.participant_id);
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
                            {p.status === 'pending' && (
                              <button
                                onClick={async () => {
                                  await db.verifyPayment(p.id, 'confirmed');
                                  await loadAllData();
                                  showSuccess("পেমেন্ট নিশ্চিত করা হয়েছে!");
                                }}
                                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Questions Tab */}
          {activeTab === 'questions' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-serif">প্রশ্ন ব্যাংক</h3>
                  <p className="text-sm text-gray-500">মোট প্রশ্ন সংখ্যা: {questions.length}টি</p>
                </div>
                <button
                  onClick={() => setShowAddQuestion(!showAddQuestion)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>নতুন প্রশ্ন যোগ করুন</span>
                </button>
              </div>

              {/* Add Question Form */}
              {showAddQuestion && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                  <h4 className="font-bold text-gray-800">নতুন প্রশ্ন যোগ করুন</h4>
                  <form onSubmit={handleAddQuestion} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">প্রশ্ন</label>
                      <textarea
                        value={newQuestion.question_text}
                        onChange={(e) => setNewQuestion({ ...newQuestion, question_text: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                        rows={3}
                        placeholder="প্রশ্ন লিখুন..."
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">অপশন A</label>
                        <input
                          type="text"
                          value={newQuestion.option_a}
                          onChange={(e) => setNewQuestion({ ...newQuestion, option_a: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="অপশন A"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">অপশন B</label>
                        <input
                          type="text"
                          value={newQuestion.option_b}
                          onChange={(e) => setNewQuestion({ ...newQuestion, option_b: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="অপশন B"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">অপশন C</label>
                        <input
                          type="text"
                          value={newQuestion.option_c}
                          onChange={(e) => setNewQuestion({ ...newQuestion, option_c: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="অপশন C"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">অপশন D</label>
                        <input
                          type="text"
                          value={newQuestion.option_d}
                          onChange={(e) => setNewQuestion({ ...newQuestion, option_d: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="অপশন D"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">সঠিক উত্তর</label>
                        <select
                          value={newQuestion.correct_option}
                          onChange={(e) => setNewQuestion({ ...newQuestion, correct_option: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                        >
                          <option value="a">অপশন A</option>
                          <option value="b">অপশন B</option>
                          <option value="c">অপশন C</option>
                          <option value="d">অপশন D</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">ক্যাটাগরি</label>
                        <input
                          type="text"
                          value={newQuestion.category}
                          onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="ক্যাটাগরি"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                      >
                        যোগ করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddQuestion(false)}
                        className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
                      >
                        বাতিল
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Questions List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                        <th className="py-3 px-4">প্রশ্ন</th>
                        <th className="py-3 px-4">ক্যাটাগরি</th>
                        <th className="py-3 px-4">সঠিক উত্তর</th>
                        <th className="py-3 px-4 text-center">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {questions.map(q => (
                        <tr key={q.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-gray-800 line-clamp-2">{q.question_text}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span className="bg-emerald-50 text-[#0e7c3f] px-2 py-1 rounded text-xs font-bold">{q.category}</span>
                          </td>
                          <td className="py-3 px-4 font-bold text-gray-700">{q.correct_option.toUpperCase()}</td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'winners' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">বিজয়ী ঘোষণা</h3>
              
              {/* Session Selector */}
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-gray-700">সেশন নির্বাচন করুন:</label>
                <select
                  value={sessions.find(s => s.is_active)?.id || sessions[0]?.id || ''}
                  className="px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                >
                  {sessions.map(s => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>

              {/* Winners Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                        <th className="py-3 px-4">অবস্থান</th>
                        <th className="py-3 px-4">নাম</th>
                        <th className="py-3 px-4">শিক্ষা প্রতিষ্ঠান</th>
                        <th className="py-3 px-4 text-center">প্রাপ্ত নম্বর</th>
                        <th className="py-3 px-4 text-center">সময়</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {(() => {
                        const activeSession = sessions.find(s => s.is_active) || sessions[0];
                        if (!activeSession) return <tr><td colSpan={5} className="py-8 text-center text-gray-500">কোনো সেশন পাওয়া যায়নি</td></tr>;
                        
                        const sessionAttempts = attempts.filter(a => a.session_id === activeSession.id && a.status === 'submitted');
                        const sorted = sessionAttempts.sort((a, b) => {
                          if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
                          const timeA = a.submitted_at && a.started_at ? new Date(a.submitted_at).getTime() - new Date(a.started_at).getTime() : 999999;
                          const timeB = b.submitted_at && b.started_at ? new Date(b.submitted_at).getTime() - new Date(b.started_at).getTime() : 999999;
                          return timeA - timeB;
                        });

                        return sorted.slice(0, 10).map((att, index) => {
                          const p = participants.find(item => item.id === att.participant_id);
                          const timeTaken = att.submitted_at && att.started_at 
                            ? Math.round((new Date(att.submitted_at).getTime() - new Date(att.started_at).getTime()) / 1000)
                            : 0;
                          return (
                            <tr key={att.id} className="hover:bg-gray-50/50">
                              <td className="py-3 px-4">
                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                                  index === 0 ? 'bg-[#f2c14e] text-[#0e7c3f]' :
                                  index === 1 ? 'bg-gray-200 text-gray-800' :
                                  index === 2 ? 'bg-amber-100 text-amber-800' :
                                  'bg-gray-50 text-gray-600'
                                }`}>
                                  {index + 1}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-semibold text-gray-800">{p?.full_name || 'অজানা'}</td>
                              <td className="py-3 px-4 text-gray-600">{p?.institution || 'শিক্ষা প্রতিষ্ঠান'}</td>
                              <td className="py-3 px-4 text-center font-bold text-[#0e7c3f]">{att.score || 0}</td>
                              <td className="py-3 px-4 text-center text-gray-500">{timeTaken} সেকেন্ড</td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'branding' && (
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-800 font-serif">ব্র্যান্ডিং ও সেটিংস</h3>
              
              <form onSubmit={handleSaveBranding} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                {/* Logo URL */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">লোগো URL</label>
                  <input
                    type="text"
                    value={brandingForm.logoUrl}
                    onChange={(e) => setBrandingForm({ ...brandingForm, logoUrl: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                    placeholder="https://example.com/logo.png"
                  />
                  {logoPreview && (
                    <div className="mt-3">
                      <img src={logoPreview} alt="Logo Preview" className="h-16 w-auto rounded-lg border border-gray-200" />
                    </div>
                  )}
                </div>

                {/* Hero Titles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">হিরো টাইটেল (বাংলা)</label>
                    <input
                      type="text"
                      value={brandingForm.heroTitleBn}
                      onChange={(e) => setBrandingForm({ ...brandingForm, heroTitleBn: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                      placeholder="বাংলা টাইটেল"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hero Title (English)</label>
                    <input
                      type="text"
                      value={brandingForm.heroTitleEn}
                      onChange={(e) => setBrandingForm({ ...brandingForm, heroTitleEn: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                      placeholder="English Title"
                    />
                  </div>
                </div>

                {/* Hero Subtitles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">হিরো সাবটাইটেল (বাংলা)</label>
                    <input
                      type="text"
                      value={brandingForm.heroSubtitleBn}
                      onChange={(e) => setBrandingForm({ ...brandingForm, heroSubtitleBn: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                      placeholder="বাংলা সাবটাইটেল"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hero Subtitle (English)</label>
                    <input
                      type="text"
                      value={brandingForm.heroSubtitleEn}
                      onChange={(e) => setBrandingForm({ ...brandingForm, heroSubtitleEn: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                      placeholder="English Subtitle"
                    />
                  </div>
                </div>

                {/* About Text */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">সম্পর্কে (বাংলা)</label>
                    <textarea
                      value={brandingForm.aboutTextBn}
                      onChange={(e) => setBrandingForm({ ...brandingForm, aboutTextBn: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                      rows={4}
                      placeholder="সাইট সম্পর্কে বিস্তারিত (বাংলা)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">About (English)</label>
                    <textarea
                      value={brandingForm.aboutTextEn}
                      onChange={(e) => setBrandingForm({ ...brandingForm, aboutTextEn: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                      rows={4}
                      placeholder="Site details (English)"
                    />
                  </div>
                </div>

                {/* Super Admin Email */}
                {/* <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">সুপার অ্যাডমিন ইমেইল</label>
                  <input
                    type="email"
                    value={brandingForm.super_admin_email}
                    onChange={(e) => setBrandingForm({ ...brandingForm, super_admin_email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                    placeholder="admin@example.com"
                  />
                </div> */}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'admins' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-serif">এডমিন ম্যানেজমেন্ট</h3>
                  <p className="text-sm text-gray-500">মোট অ্যাডমিন: {adminUsers.length}জন</p>
                </div>
                <button
                  onClick={() => setShowAddAdmin(!showAddAdmin)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>নতুন অ্যাডমিন যোগ করুন</span>
                </button>
              </div>

              {/* Add Admin Form */}
              {showAddAdmin && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                  <h4 className="font-bold text-gray-800">নতুন অ্যাডমিন যোগ করুন</h4>
                  <form onSubmit={handleAddAdmin} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">ইমেইল</label>
                        <input
                          type="email"
                          value={newAdmin.email}
                          onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="admin@example.com"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">নাম</label>
                        <input
                          type="text"
                          value={newAdmin.full_name}
                          onChange={(e) => setNewAdmin({ ...newAdmin, full_name: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="পুরো নাম"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">পাসওয়ার্ড</label>
                        <input
                          type="password"
                          value={newAdmin.password}
                          onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                          placeholder="পাসওয়ার্ড"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">ভূমিকা</label>
                        <select
                          value={newAdmin.role}
                          onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as 'super_admin' | 'admin' | 'editor' })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0e7c3f] focus:border-transparent outline-none transition-all"
                        >
                          <option value="admin">অ্যাডমিন</option>
                          <option value="editor">এডিটর</option>
                          <option value="super_admin">সুপার অ্যাডমিন</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#0e7c3f] text-white font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
                      >
                        যোগ করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddAdmin(false)}
                        className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
                      >
                        বাতিল
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Admins Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                        <th className="py-3 px-4">নাম</th>
                        <th className="py-3 px-4">ইমেইল</th>
                        <th className="py-3 px-4">ভূমিকা</th>
                        <th className="py-3 px-4">স্ট্যাটাস</th>
                        <th className="py-3 px-4">আমন্ত্রণকারী</th>
                        <th className="py-3 px-4 text-center">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {adminUsers.map(admin => (
                        <tr key={admin.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-semibold text-gray-800">{admin.full_name}</td>
                          <td className="py-3 px-4 text-gray-600">{admin.email}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              admin.role === 'super_admin' ? 'bg-purple-100 text-purple-800' :
                              admin.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {admin.role === 'super_admin' ? 'সুপার অ্যাডমিন' : admin.role === 'admin' ? 'অ্যাডমিন' : 'এডিটর'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              admin.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {admin.status === 'active' ? 'সক্রিয়' : 'পেন্ডিং'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{admin.invited_by}</td>
                          <td className="py-3 px-4 text-center">
                            {admin.id !== currentUser?.id && (
                              <button
                                onClick={() => handleDeleteAdmin(admin.id)}
                                className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-serif">নোটিফিকেশন লগ</h3>
                  <p className="text-sm text-gray-500">মোট লগ: {logs.length}টি</p>
                </div>
                <button
                  onClick={async () => {
                    await db.fetchNotificationLogs();
                    await loadAllData();
                    showSuccess("লগ রিফ্রেশ করা হয়েছে!");
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>রিফ্রেশ</span>
                </button>
              </div>

              {/* Logs Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-bold">
                        <th className="py-3 px-4">সময়</th>
                        <th className="py-3 px-4">টাইপ</th>
                        <th className="py-3 px-4">বার্তা</th>
                        <th className="py-3 px-4">প্রাপক</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {logs.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-gray-500">কোনো লগ পাওয়া যায়নি</td>
                        </tr>
                      ) : (
                        logs.map(log => (
                          <tr key={log.id} className="hover:bg-gray-50/50">
                            <td className="py-3 px-4 text-gray-500">
                              {new Date(log.created_at).toLocaleString('bn-BD')}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${
                                log.type === 'email' ? 'bg-blue-100 text-blue-800' :
                                log.type === 'whatsapp' ? 'bg-green-100 text-green-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {log.type === 'email' ? 'ইমেইল' : log.type === 'whatsapp' ? 'হোয়াটসঅ্যাপ' : 'রিয়েলটাইম'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-700">{log.message}</td>
                            <td className="py-3 px-4 text-gray-600">{log.recipient || '—'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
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