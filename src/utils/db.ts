"use client";

import { supabase } from '@/lib/supabase';

export interface SiteSettings {
  siteNameBn: string;
  siteNameEn: string;
  bkashNumber: string;
  adminEmail: string;
  adminWhatsapp: string;
  entryFee: number;
  logoUrl: string;
  heroTitleBn: string;
  heroTitleEn: string;
  heroSubtitleBn: string;
  heroSubtitleEn: string;
  aboutTextBn: string;
  aboutTextEn: string;
  super_admin_email: string;
}

export interface WeeklySession {
  id: string;
  week_number: number;
  title: string;
  subject: string;
  entry_fee: number;
  questions_per_attempt: number;
  duration_minutes: number;
  start_at: string;
  end_at: string;
  top_winners_count: number;
  is_active: boolean;
}

export interface Question {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  category: string;
  created_at: string;
}

export interface SubmittedQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  category: string;
  submitted_by_name?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface Participant {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  institution: string;
  created_at: string;
}

export interface Payment {
  id: string;
  participant_id: string;
  session_id: string;
  transaction_id: string;
  payment_method: string;
  amount: number;
  status: 'pending' | 'confirmed' | 'rejected';
  access_code: string | null;
  code_used: boolean;
  created_at: string;
}

export interface ExamAttempt {
  id: string;
  participant_id: string;
  session_id: string;
  payment_id: string;
  assigned_question_ids: string[];
  answers: Record<string, string>;
  started_at: string;
  submitted_at: string | null;
  status: 'not_started' | 'ongoing' | 'submitted';
  score: number | null;
  correct_count: number | null;
  wrong_count: number | null;
  percentage: number | null;
  created_at: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  type: 'winner' | 'general';
  created_at: string;
}

export interface NotificationLog {
  id: string;
  recipient: string;
  type: 'email' | 'whatsapp' | 'realtime';
  status: 'sent' | 'failed';
  message: string;
  created_at: string;
}

export interface RealtimeNotification {
  id: string;
  title: string;
  message: string;
  type: 'question' | 'payment' | 'participant';
  targetTab: 'submitted_questions' | 'payments';
  is_read: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'admin' | 'editor';
  invited_by: string;
  status: 'active' | 'pending';
  created_at: string;
}

// Memory caches
let cachedParticipants: Participant[] = [];
let cachedPayments: Payment[] = [];
let cachedSubmittedQuestions: SubmittedQuestion[] = [];

// Safe LocalStorage Accessors
const safeGetItem = (key: string): string | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem(key);
    }
  } catch (e) {
    console.warn("LocalStorage getItem failed safely:", e);
  }
  return null;
};

const safeSetItem = (key: string, value: string): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, value);
    }
  } catch (e) {
    console.warn("LocalStorage setItem failed safely:", e);
  }
};

// Generate valid UUID for Supabase
const generateUUID = (): string => {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch (e) {}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Default Settings
const DEFAULT_SETTINGS: SiteSettings = {
  siteNameBn: "যুল-ইয়ামিন ছাত্রকল্যাণ পরিষদ",
  siteNameEn: "Jul-Yamin Chattrakollan Porishad",
  bkashNumber: "01784-569231",
  adminEmail: "admin@julyamin.org",
  adminWhatsapp: "8801784569231",
  entryFee: 20,
  logoUrl: "/logo.jpeg",
  heroTitleBn: "রবিউল আওয়াল মাসব্যাপী সাপ্তাহিক কুইজ প্রতিযোগিতা",
  heroTitleEn: "Rabiul Awal Month-long Weekly Quiz Competition",
  heroSubtitleBn: "১২ই রবিউল আওয়াল জশনে জুলুস ঈদে মিলাদুন্নবী (সা.) উপলক্ষে বিশেষ আয়োজন",
  heroSubtitleEn: "Special arrangement on the occasion of 12th Rabiul Awal Jasne Julus Eid-e-Miladunnabi (SAW)",
  aboutTextBn: "যুল-ইয়ামিন ছাত্রকল্যাণ পরিষদের উদ্যোগে পবিত্র রবিউল আওয়াল মাসব্যাপী সাপ্তাহিক কুইজ প্রতিযোগিতায় আপনাকে স্বাগতম। ইসলামের ইতিহাস, প্রিয় নবী হযরত মুহাম্মদ (সা.) এর সীরাত এবং দ্বীনি ইলম অর্জনের এই মহতী উদ্যোগে অংশ নিন এবং জিতে নিন আকর্ষণীয় পুরস্কার।",
  aboutTextEn: "Welcome to the weekly quiz competition organized by Jul-Yamin Chattrakollan Porishad on the occasion of the holy month of Rabiul Awal. Participate in this noble initiative to acquire knowledge of Islamic history, the Seerah of our beloved Prophet Muhammad (SAW), and win attractive prizes.",
  super_admin_email: "786sihan2006@gmail.com"
};

const DEFAULT_ADMIN_USERS: AdminUser[] = [
  {
    id: "admin-1",
    email: "786sihan2006@gmail.com",
    full_name: "Super Admin",
    role: "super_admin",
    invited_by: "system",
    status: "active",
    created_at: new Date().toISOString()
  }
];

const DEFAULT_SESSIONS: WeeklySession[] = [
  {
    id: "session-1",
    week_number: 1,
    title: "১ম সপ্তাহ - প্রিয় নবীর (সা.) মক্কী জীবন ও সীরাত",
    subject: "সীরাত",
    entry_fee: 20,
    questions_per_attempt: 10,
    duration_minutes: 10,
    start_at: new Date().toISOString(),
    end_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    top_winners_count: 5,
    is_active: true
  }
];

// Helper to initialize database
const initDB = () => {
  if (typeof window === 'undefined') return;
  
  if (!safeGetItem('site_settings')) {
    safeSetItem('site_settings', JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!safeGetItem('weekly_sessions')) {
    safeSetItem('weekly_sessions', JSON.stringify(DEFAULT_SESSIONS));
  }
  if (!safeGetItem('questions')) {
    safeSetItem('questions', JSON.stringify([]));
  }
  if (!safeGetItem('admin_users')) {
    safeSetItem('admin_users', JSON.stringify(DEFAULT_ADMIN_USERS));
  }
  if (!safeGetItem('realtime_notifications')) {
    safeSetItem('realtime_notifications', JSON.stringify([]));
  }
};

initDB();

export const db = {
  // Settings
  getSettings: (): SiteSettings => {
    initDB();
    const settingsStr = safeGetItem('site_settings');
    if (!settingsStr) return DEFAULT_SETTINGS;
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(settingsStr) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  updateSettings: (settings: Partial<SiteSettings>) => {
    const current = db.getSettings();
    const updated = { ...current, ...settings };
    safeSetItem('site_settings', JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return updated;
  },

  // Admin Users
  getAdminUsers: (): AdminUser[] => {
    initDB();
    const usersStr = safeGetItem('admin_users');
    if (!usersStr) return DEFAULT_ADMIN_USERS;
    try {
      return JSON.parse(usersStr) || DEFAULT_ADMIN_USERS;
    } catch {
      return DEFAULT_ADMIN_USERS;
    }
  },

  // Realtime Notifications
  getRealtimeNotifications: (): RealtimeNotification[] => {
    initDB();
    const notifStr = safeGetItem('realtime_notifications');
    if (!notifStr) return [];
    try {
      return JSON.parse(notifStr) || [];
    } catch {
      return [];
    }
  },
  addRealtimeNotification: (notif: Omit<RealtimeNotification, 'id' | 'is_read' | 'created_at'>): RealtimeNotification => {
    const notifications = db.getRealtimeNotifications();
    const newNotif: RealtimeNotification = {
      ...notif,
      id: generateUUID(),
      is_read: false,
      created_at: new Date().toISOString()
    };
    notifications.unshift(newNotif);
    safeSetItem('realtime_notifications', JSON.stringify(notifications));
    
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('new-realtime-notification', { detail: newNotif }));
      window.dispatchEvent(new Event('db-update'));
    }
    return newNotif;
  },
  markRealtimeNotificationAsRead: (id: string) => {
    const notifications = db.getRealtimeNotifications();
    const index = notifications.findIndex(n => n.id === id);
    if (index > -1) {
      notifications[index].is_read = true;
      safeSetItem('realtime_notifications', JSON.stringify(notifications));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('db-update'));
      }
    }
  },
  markAllNotificationsAsRead: () => {
    const notifications = db.getRealtimeNotifications().map(n => ({ ...n, is_read: true }));
    safeSetItem('realtime_notifications', JSON.stringify(notifications));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
  },
  clearRealtimeNotifications: () => {
    safeSetItem('realtime_notifications', JSON.stringify([]));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
  },

  // Sessions
  getSessions: (): WeeklySession[] => {
    initDB();
    const sessionsStr = safeGetItem('weekly_sessions');
    if (!sessionsStr) return DEFAULT_SESSIONS;
    try {
      return JSON.parse(sessionsStr) || DEFAULT_SESSIONS;
    } catch {
      return DEFAULT_SESSIONS;
    }
  },
  getActiveSession: (): WeeklySession | undefined => {
    return db.getSessions().find(s => s.is_active);
  },

  // Questions
  getQuestions: (): Question[] => {
    initDB();
    const questionsStr = safeGetItem('questions');
    if (!questionsStr) return [];
    try {
      return JSON.parse(questionsStr) || [];
    } catch {
      return [];
    }
  },
  saveQuestion: (question: Question) => {
    const questions = db.getQuestions();
    const index = questions.findIndex(q => q.id === question.id);
    if (index > -1) {
      questions[index] = question;
    } else {
      questions.push(question);
    }
    safeSetItem('questions', JSON.stringify(questions));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return question;
  },

  // Submitted Questions
  getSubmittedQuestions: (): SubmittedQuestion[] => {
    return cachedSubmittedQuestions || [];
  },
  fetchSubmittedQuestions: async (): Promise<SubmittedQuestion[]> => {
    if (!supabase) return cachedSubmittedQuestions || [];
    try {
      const { data, error } = await supabase
        .from('submitted_questions')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        cachedSubmittedQuestions = data as SubmittedQuestion[];
        return cachedSubmittedQuestions;
      }
    } catch (e) {
      console.error("Supabase fetchSubmittedQuestions exception:", e);
    }
    return cachedSubmittedQuestions || [];
  },

  createSubmittedQuestion: async (data: Omit<SubmittedQuestion, 'id' | 'status' | 'created_at'>): Promise<SubmittedQuestion> => {
    const newUUID = generateUUID();
    const createdAt = new Date().toISOString();

    const newQuestion: SubmittedQuestion = {
      ...data,
      id: newUUID,
      status: 'pending',
      created_at: createdAt
    };

    if (supabase) {
      try {
        const payload = {
          id: newUUID,
          question_text: data.question_text,
          option_a: data.option_a,
          option_b: data.option_b,
          option_c: data.option_c,
          option_d: data.option_d,
          correct_option: data.correct_option,
          category: data.category || 'সাধারণ',
          submitted_by_name: data.submitted_by_name || null,
          status: 'pending',
          created_at: createdAt
        };

        const { error } = await supabase.from('submitted_questions').insert([payload]);
        if (error) {
          console.error("Supabase createSubmittedQuestion error:", error.message);
        }
      } catch (e) {
        console.error("Supabase createSubmittedQuestion exception:", e);
      }
    }

    cachedSubmittedQuestions.unshift(newQuestion);
    db.addRealtimeNotification({
      title: "নতুন প্রশ্ন সাবমিট হয়েছে",
      message: `${data.submitted_by_name || 'একজন প্রতিযোগী'} একটি প্রশ্ন পাঠিয়েছেন।`,
      type: "question",
      targetTab: "submitted_questions"
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return newQuestion;
  },

  updateSubmittedQuestionStatus: async (id: string, status: 'approved' | 'rejected'): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase.from('submitted_questions').update({ status }).eq('id', id);
        if (error) {
          console.error("Supabase updateSubmittedQuestionStatus error:", error.message);
        }
      } catch (e) {
        console.error("Supabase update exception:", e);
      }
    }

    const index = cachedSubmittedQuestions.findIndex(q => q.id === id);
    if (index > -1) {
      cachedSubmittedQuestions[index].status = status;
      if (status === 'approved') {
        const sq = cachedSubmittedQuestions[index];
        const mainQ: Question = {
          id: generateUUID(),
          question_text: sq.question_text,
          option_a: sq.option_a,
          option_b: sq.option_b,
          option_c: sq.option_c,
          option_d: sq.option_d,
          correct_option: sq.correct_option,
          category: sq.category || 'সাধারণ',
          created_at: new Date().toISOString()
        };
        db.saveQuestion(mainQ);
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
  },

  // Participants
  getParticipants: (): Participant[] => {
    return cachedParticipants || [];
  },
  fetchParticipants: async (): Promise<Participant[]> => {
    if (!supabase) return cachedParticipants || [];
    try {
      const { data, error } = await supabase
        .from('participants')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        cachedParticipants = data as Participant[];
        return cachedParticipants;
      }
    } catch (e) {
      console.error("Supabase fetchParticipants exception:", e);
    }
    return cachedParticipants || [];
  },

  findOrCreateParticipant: async (data: Omit<Participant, 'id' | 'created_at'>): Promise<Participant> => {
    const newUUID = generateUUID();
    const createdAt = new Date().toISOString();

    const newParticipant: Participant = {
      ...data,
      id: newUUID,
      created_at: createdAt
    };

    if (supabase) {
      try {
        const { data: dbExisting } = await supabase
          .from('participants')
          .select('*')
          .or(`email.eq.${data.email.toLowerCase().trim()},phone.eq.${data.phone.trim()}`)
          .limit(1);

        if (dbExisting && dbExisting.length > 0) {
          return dbExisting[0] as Participant;
        }

        const payload = {
          id: newUUID,
          full_name: data.full_name,
          email: data.email.toLowerCase().trim(),
          phone: data.phone.trim(),
          institution: data.institution || '',
          created_at: createdAt
        };

        const { error } = await supabase.from('participants').insert([payload]);
        if (error) {
          console.error("Supabase participant insert error:", error.message);
        }
      } catch (e) {
        console.error("Supabase participant exception:", e);
      }
    }

    cachedParticipants.unshift(newParticipant);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return newParticipant;
  },

  // Payments
  getPayments: (): Payment[] => {
    return cachedPayments || [];
  },
  fetchPayments: async (): Promise<Payment[]> => {
    if (!supabase) return cachedPayments || [];
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        cachedPayments = data as Payment[];
        return cachedPayments;
      }
    } catch (e) {
      console.error("Supabase fetchPayments exception:", e);
    }
    return cachedPayments || [];
  },

  createPayment: async (data: Omit<Payment, 'id' | 'status' | 'access_code' | 'code_used' | 'created_at'>): Promise<Payment> => {
    const newUUID = generateUUID();
    const createdAt = new Date().toISOString();

    const newPayment: Payment = {
      ...data,
      id: newUUID,
      status: 'pending',
      access_code: null,
      code_used: false,
      created_at: createdAt
    };

    if (supabase) {
      try {
        const payload = {
          id: newUUID,
          participant_id: data.participant_id,
          session_id: data.session_id,
          transaction_id: data.transaction_id.toUpperCase().trim(),
          payment_method: data.payment_method || 'bkash',
          amount: data.amount,
          status: 'pending',
          access_code: null,
          code_used: false,
          created_at: createdAt
        };

        const { error } = await supabase.from('payments').insert([payload]);
        if (error) {
          console.error("Supabase createPayment error:", error.message);
        }
      } catch (e) {
        console.error("Supabase createPayment exception:", e);
      }
    }

    cachedPayments.unshift(newPayment);
    db.addRealtimeNotification({
      title: "নতুন পেমেন্ট আবেদন এসেছে",
      message: `নতুন পেমেন্ট তথ্য জমা পড়েছে। (TrxID: ${data.transaction_id})`,
      type: "payment",
      targetTab: "payments"
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return newPayment;
  },

  verifyPayment: async (paymentId: string, status: 'confirmed' | 'rejected'): Promise<void> => {
    let access_code: string | null = null;
    if (status === 'confirmed') {
      access_code = 'JY-' + Math.floor(1000 + Math.random() * 9000);
    }

    if (supabase) {
      try {
        const { error } = await supabase
          .from('payments')
          .update({ status, access_code })
          .eq('id', paymentId);

        if (error) {
          console.error("Supabase verifyPayment error:", error.message);
        }
      } catch (e) {
        console.error("Supabase verifyPayment update exception:", e);
      }
    }

    const index = cachedPayments.findIndex(p => p.id === paymentId);
    if (index > -1) {
      cachedPayments[index].status = status;
      cachedPayments[index].access_code = access_code;
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
  },

  // Exam Attempts
  getAttempts: (): ExamAttempt[] => {
    initDB();
    const attemptsStr = safeGetItem('exam_attempts');
    if (!attemptsStr) return [];
    try {
      return JSON.parse(attemptsStr) || [];
    } catch {
      return [];
    }
  },
  createAttempt: (participantId: string, sessionId: string, paymentId: string): ExamAttempt => {
    const attempts = db.getAttempts();
    const allQuestions = db.getQuestions();
    const session = db.getSessions().find(s => s.id === sessionId);
    const limit = session?.questions_per_attempt || 10;

    let pool = allQuestions;
    if (session?.subject) {
      const subjectFiltered = allQuestions.filter(q => q.category.trim().toLowerCase() === session.subject.trim().toLowerCase());
      if (subjectFiltered.length >= limit) {
        pool = subjectFiltered;
      }
    }

    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedIds = shuffled.slice(0, limit).map(q => q.id);

    const newAttempt: ExamAttempt = {
      id: generateUUID(),
      participant_id: participantId,
      session_id: sessionId,
      payment_id: paymentId,
      assigned_question_ids: selectedIds,
      answers: {},
      started_at: new Date().toISOString(),
      submitted_at: null,
      status: 'ongoing',
      score: null,
      correct_count: null,
      wrong_count: null,
      percentage: null,
      created_at: new Date().toISOString()
    };

    attempts.push(newAttempt);
    safeSetItem('exam_attempts', JSON.stringify(attempts));

    const payIndex = cachedPayments.findIndex(p => p.id === paymentId);
    if (payIndex > -1) {
      cachedPayments[payIndex].code_used = true;
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return newAttempt;
  },
  saveAttemptProgress: (attemptId: string, answers: Record<string, string>) => {
    const attempts = db.getAttempts();
    const index = attempts.findIndex(a => a.id === attemptId);
    if (index === -1) return;

    attempts[index].answers = answers;
    safeSetItem('exam_attempts', JSON.stringify(attempts));
  },
  submitAttempt: (attemptId: string, answers: Record<string, string>): ExamAttempt | null => {
    const attempts = db.getAttempts();
    const index = attempts.findIndex(a => a.id === attemptId);
    if (index === -1) return null;

    const attempt = attempts[index];
    attempt.answers = answers;
    attempt.submitted_at = new Date().toISOString();
    attempt.status = 'submitted';

    const questions = db.getQuestions();
    let correct = 0;

    attempt.assigned_question_ids.forEach(qId => {
      const q = questions.find(item => item.id === qId);
      if (q) {
        const userAnswer = answers[qId];
        if (userAnswer === q.correct_option) {
          correct++;
        }
      }
    });

    const total = attempt.assigned_question_ids.length;
    attempt.correct_count = correct;
    attempt.wrong_count = total - correct;
    attempt.score = correct * 10;
    attempt.percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    attempts[index] = attempt;
    safeSetItem('exam_attempts', JSON.stringify(attempts));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('db-update'));
    }
    return attempt;
  },

  // Notices
  getNotices: (): Notice[] => {
    initDB();
    const noticesStr = safeGetItem('notices');
    if (!noticesStr) return [];
    try {
      return JSON.parse(noticesStr) || [];
    } catch {
      return [];
    }
  },

  // Notification Logs
  getNotificationLogs: (): NotificationLog[] => {
    initDB();
    const logsStr = safeGetItem('notification_logs');
    if (!logsStr) return [];
    try {
      return JSON.parse(logsStr) || [];
    } catch {
      return [];
    }
  }
};