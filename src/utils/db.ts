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

// Generate valid UUID for Supabase
const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Default Mock Data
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
  
  if (!localStorage.getItem('site_settings')) {
    localStorage.setItem('site_settings', JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem('weekly_sessions')) {
    localStorage.setItem('weekly_sessions', JSON.stringify(DEFAULT_SESSIONS));
  }
  if (!localStorage.getItem('questions')) {
    localStorage.setItem('questions', JSON.stringify([]));
  }
  if (!localStorage.getItem('submitted_questions')) {
    localStorage.setItem('submitted_questions', JSON.stringify([]));
  }
  if (!localStorage.getItem('participants')) {
    localStorage.setItem('participants', JSON.stringify([]));
  }
  if (!localStorage.getItem('payments')) {
    localStorage.setItem('payments', JSON.stringify([]));
  }
  if (!localStorage.getItem('admin_users')) {
    localStorage.setItem('admin_users', JSON.stringify(DEFAULT_ADMIN_USERS));
  }
  if (!localStorage.getItem('realtime_notifications')) {
    localStorage.setItem('realtime_notifications', JSON.stringify([]));
  }
};

initDB();

export const db = {
  // Settings
  getSettings: (): SiteSettings => {
    initDB();
    return JSON.parse(localStorage.getItem('site_settings') || '{}');
  },
  updateSettings: (settings: Partial<SiteSettings>) => {
    const current = db.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem('site_settings', JSON.stringify(updated));
    window.dispatchEvent(new Event('db-update'));
    return updated;
  },

  // Admin Users
  getAdminUsers: (): AdminUser[] => {
    initDB();
    return JSON.parse(localStorage.getItem('admin_users') || '[]');
  },
  saveAdminUser: (user: AdminUser) => {
    const users = db.getAdminUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) {
      users[index] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem('admin_users', JSON.stringify(users));
    window.dispatchEvent(new Event('db-update'));
    return user;
  },

  // Realtime Notifications
  getRealtimeNotifications: (): RealtimeNotification[] => {
    initDB();
    return JSON.parse(localStorage.getItem('realtime_notifications') || '[]');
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
    localStorage.setItem('realtime_notifications', JSON.stringify(notifications));
    
    window.dispatchEvent(new CustomEvent('new-realtime-notification', { detail: newNotif }));
    window.dispatchEvent(new Event('db-update'));
    return newNotif;
  },
  markRealtimeNotificationAsRead: (id: string) => {
    const notifications = db.getRealtimeNotifications();
    const index = notifications.findIndex(n => n.id === id);
    if (index > -1) {
      notifications[index].is_read = true;
      localStorage.setItem('realtime_notifications', JSON.stringify(notifications));
      window.dispatchEvent(new Event('db-update'));
    }
  },
  markAllNotificationsAsRead: () => {
    const notifications = db.getRealtimeNotifications().map(n => ({ ...n, is_read: true }));
    localStorage.setItem('realtime_notifications', JSON.stringify(notifications));
    window.dispatchEvent(new Event('db-update'));
  },
  clearRealtimeNotifications: () => {
    localStorage.setItem('realtime_notifications', JSON.stringify([]));
    window.dispatchEvent(new Event('db-update'));
  },

  // Sessions
  getSessions: (): WeeklySession[] => {
    initDB();
    return JSON.parse(localStorage.getItem('weekly_sessions') || '[]');
  },
  getActiveSession: (): WeeklySession | undefined => {
    return db.getSessions().find(s => s.is_active);
  },

  // Questions
  getQuestions: (): Question[] => {
    initDB();
    return JSON.parse(localStorage.getItem('questions') || '[]');
  },
  saveQuestion: (question: Question) => {
    const questions = db.getQuestions();
    const index = questions.findIndex(q => q.id === question.id);
    if (index > -1) {
      questions[index] = question;
    } else {
      questions.push(question);
    }
    localStorage.setItem('questions', JSON.stringify(questions));
    window.dispatchEvent(new Event('db-update'));
    return question;
  },

  // Public Question Submissions
  getSubmittedQuestions: (): SubmittedQuestion[] => {
    initDB();
    return JSON.parse(localStorage.getItem('submitted_questions') || '[]');
  },
  fetchSubmittedQuestions: async (): Promise<SubmittedQuestion[]> => {
    initDB();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('submitted_questions')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          localStorage.setItem('submitted_questions', JSON.stringify(data));
          return data as SubmittedQuestion[];
        }
        if (error) {
          console.error("Supabase fetchSubmittedQuestions error:", error.message);
        }
      } catch (e) {
        console.error("Supabase fetchSubmittedQuestions exception:", e);
      }
    }
    return db.getSubmittedQuestions();
  },
  createSubmittedQuestion: async (data: Omit<SubmittedQuestion, 'id' | 'status' | 'created_at'>): Promise<SubmittedQuestion> => {
    const list = db.getSubmittedQuestions();
    const newUUID = generateUUID();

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
          status: 'pending'
        };

        const { data: inserted, error } = await supabase
          .from('submitted_questions')
          .insert([payload])
          .select()
          .single();

        if (!error && inserted) {
          const q = inserted as SubmittedQuestion;
          list.unshift(q);
          localStorage.setItem('submitted_questions', JSON.stringify(list));

          db.addRealtimeNotification({
            title: "নতুন প্রশ্ন সাবমিট হয়েছে",
            message: `${data.submitted_by_name || 'একজন প্রতিযোগী'} একটি প্রশ্ন পাঠিয়েছেন।`,
            type: "question",
            targetTab: "submitted_questions"
          });

          window.dispatchEvent(new Event('db-update'));
          return q;
        } else if (error) {
          console.error("Supabase createSubmittedQuestion error:", error.message);
        }
      } catch (e) {
        console.error("Supabase createSubmittedQuestion exception:", e);
      }
    }

    // Local Fallback
    const newQuestion: SubmittedQuestion = {
      ...data,
      id: newUUID,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    list.unshift(newQuestion);
    localStorage.setItem('submitted_questions', JSON.stringify(list));

    db.addRealtimeNotification({
      title: "নতুন প্রশ্ন সাবমিট হয়েছে",
      message: `${data.submitted_by_name || 'একজন প্রতিযোগী'} একটি প্রশ্ন পাঠিয়েছেন।`,
      type: "question",
      targetTab: "submitted_questions"
    });

    window.dispatchEvent(new Event('db-update'));
    return newQuestion;
  },
  updateSubmittedQuestionStatus: async (id: string, status: 'approved' | 'rejected'): Promise<SubmittedQuestion | null> => {
    const list = db.getSubmittedQuestions();
    const index = list.findIndex(q => q.id === id);
    if (index === -1) return null;

    list[index].status = status;
    localStorage.setItem('submitted_questions', JSON.stringify(list));

    if (supabase) {
      try {
        await supabase.from('submitted_questions').update({ status }).eq('id', id);
      } catch (e) {
        console.error("Supabase update exception:", e);
      }
    }

    if (status === 'approved') {
      const sq = list[index];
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

    window.dispatchEvent(new Event('db-update'));
    return list[index];
  },

  // Participants
  getParticipants: (): Participant[] => {
    initDB();
    return JSON.parse(localStorage.getItem('participants') || '[]');
  },
  fetchParticipants: async (): Promise<Participant[]> => {
    initDB();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('participants')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          localStorage.setItem('participants', JSON.stringify(data));
          return data as Participant[];
        }
        if (error) {
          console.error("Supabase fetchParticipants error:", error.message);
        }
      } catch (e) {
        console.error("Supabase fetchParticipants exception:", e);
      }
    }
    return db.getParticipants();
  },
  findOrCreateParticipant: async (data: Omit<Participant, 'id' | 'created_at'>): Promise<Participant> => {
    const participants = db.getParticipants();
    const existingLocal = participants.find(
      p => p.email.toLowerCase().trim() === data.email.toLowerCase().trim() || p.phone.trim() === data.phone.trim()
    );

    if (supabase) {
      try {
        const { data: dbExisting } = await supabase
          .from('participants')
          .select('*')
          .or(`email.eq.${data.email.toLowerCase().trim()},phone.eq.${data.phone.trim()}`)
          .limit(1);

        if (dbExisting && dbExisting.length > 0) {
          const found = dbExisting[0] as Participant;
          if (!participants.some(p => p.id === found.id)) {
            participants.unshift(found);
            localStorage.setItem('participants', JSON.stringify(participants));
          }
          return found;
        }

        const newUUID = generateUUID();
        const payload = {
          id: newUUID,
          full_name: data.full_name,
          email: data.email.toLowerCase().trim(),
          phone: data.phone.trim(),
          institution: data.institution || ''
        };

        const { data: inserted, error } = await supabase
          .from('participants')
          .insert([payload])
          .select()
          .single();

        if (!error && inserted) {
          const p = inserted as Participant;
          participants.unshift(p);
          localStorage.setItem('participants', JSON.stringify(participants));
          window.dispatchEvent(new Event('db-update'));
          return p;
        } else if (error) {
          console.error("Supabase participant insert error:", error.message);
        }
      } catch (e) {
        console.error("Supabase participant exception:", e);
      }
    }

    if (existingLocal) return existingLocal;

    // Local fallback
    const newParticipant: Participant = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString()
    };

    participants.unshift(newParticipant);
    localStorage.setItem('participants', JSON.stringify(participants));
    window.dispatchEvent(new Event('db-update'));
    return newParticipant;
  },

  // Payments
  getPayments: (): Payment[] => {
    initDB();
    return JSON.parse(localStorage.getItem('payments') || '[]');
  },
  fetchPayments: async (): Promise<Payment[]> => {
    initDB();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('payments')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          localStorage.setItem('payments', JSON.stringify(data));
          return data as Payment[];
        }
        if (error) {
          console.error("Supabase fetchPayments error:", error.message);
        }
      } catch (e) {
        console.error("Supabase fetchPayments exception:", e);
      }
    }
    return db.getPayments();
  },
  createPayment: async (data: Omit<Payment, 'id' | 'status' | 'access_code' | 'code_used' | 'created_at'>): Promise<Payment> => {
    const payments = db.getPayments();
    const newUUID = generateUUID();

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
          code_used: false
        };

        const { data: inserted, error } = await supabase
          .from('payments')
          .insert([payload])
          .select()
          .single();

        if (!error && inserted) {
          const pay = inserted as Payment;
          payments.unshift(pay);
          localStorage.setItem('payments', JSON.stringify(payments));

          db.addRealtimeNotification({
            title: "নতুন পেমেন্ট আবেদন এসেছে",
            message: `নতুন পেমেন্ট তথ্য জমা পড়েছে। (TrxID: ${pay.transaction_id})`,
            type: "payment",
            targetTab: "payments"
          });

          window.dispatchEvent(new Event('db-update'));
          return pay;
        } else if (error) {
          console.error("Supabase createPayment error:", error.message);
        }
      } catch (e) {
        console.error("Supabase createPayment exception:", e);
      }
    }

    // Local Fallback
    const newPayment: Payment = {
      ...data,
      id: newUUID,
      status: 'pending',
      access_code: null,
      code_used: false,
      created_at: new Date().toISOString()
    };

    payments.unshift(newPayment);
    localStorage.setItem('payments', JSON.stringify(payments));

    db.addRealtimeNotification({
      title: "নতুন পেমেন্ট আবেদন এসেছে",
      message: `নতুন পেমেন্ট তথ্য জমা পড়েছে। (TrxID: ${data.transaction_id})`,
      type: "payment",
      targetTab: "payments"
    });

    window.dispatchEvent(new Event('db-update'));
    return newPayment;
  },
  verifyPayment: async (paymentId: string, status: 'confirmed' | 'rejected'): Promise<Payment | null> => {
    const payments = db.getPayments();
    const index = payments.findIndex(p => p.id === paymentId);
    if (index === -1) return null;

    const payment = payments[index];
    payment.status = status;
    if (status === 'confirmed') {
      payment.access_code = 'JY-' + Math.floor(1000 + Math.random() * 9000);
    } else {
      payment.access_code = null;
    }

    if (supabase) {
      try {
        await supabase
          .from('payments')
          .update({ status: payment.status, access_code: payment.access_code })
          .eq('id', paymentId);
      } catch (e) {
        console.error("Supabase verifyPayment update exception:", e);
      }
    }

    payments[index] = payment;
    localStorage.setItem('payments', JSON.stringify(payments));
    window.dispatchEvent(new Event('db-update'));
    return payment;
  },

  // Exam Attempts
  getAttempts: (): ExamAttempt[] => {
    initDB();
    return JSON.parse(localStorage.getItem('exam_attempts') || '[]');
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
    localStorage.setItem('exam_attempts', JSON.stringify(attempts));

    const payments = db.getPayments();
    const payIndex = payments.findIndex(p => p.id === paymentId);
    if (payIndex > -1) {
      payments[payIndex].code_used = true;
      localStorage.setItem('payments', JSON.stringify(payments));
    }

    window.dispatchEvent(new Event('db-update'));
    return newAttempt;
  },
  saveAttemptProgress: (attemptId: string, answers: Record<string, string>) => {
    const attempts = db.getAttempts();
    const index = attempts.findIndex(a => a.id === attemptId);
    if (index === -1) return;

    attempts[index].answers = answers;
    localStorage.setItem('exam_attempts', JSON.stringify(attempts));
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
    localStorage.setItem('exam_attempts', JSON.stringify(attempts));
    window.dispatchEvent(new Event('db-update'));
    return attempt;
  },

  // Notices
  getNotices: (): Notice[] => {
    initDB();
    return JSON.parse(localStorage.getItem('notices') || '[]');
  },

  // Notification Logs
  getNotificationLogs: (): NotificationLog[] => {
    initDB();
    return JSON.parse(localStorage.getItem('notification_logs') || '[]');
  }
};