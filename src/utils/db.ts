"use client";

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
  subject: string; // e.g. "সীরাত", "ফিকহ", "হাদিস"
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
  correct_option: string; // 'A' | 'B' | 'C' | 'D'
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
  type: 'email' | 'whatsapp';
  status: 'sent' | 'failed';
  message: string;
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
  },
  {
    id: "session-2",
    week_number: 2,
    title: "২য় সপ্তাহ - প্রিয় নবীর (সা.) মাদানী জীবন ও হিজরত",
    subject: "সীরাত",
    entry_fee: 20,
    questions_per_attempt: 10,
    duration_minutes: 10,
    start_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    end_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    top_winners_count: 5,
    is_active: false
  }
];

const DEFAULT_QUESTIONS: Question[] = [
  {
    id: "q-1",
    question_text: "মহানবী হযরত মুহাম্মদ (সা.) কত খ্রিষ্টাব্দে জন্মগ্রহণ করেন?",
    option_a: "৫৭০ খ্রিষ্টাব্দে",
    option_b: "৫৭১ খ্রিষ্টাব্দে",
    option_c: "৫৭২ খ্রিষ্টাব্দে",
    option_d: "৫৭৫ খ্রিষ্টাব্দে",
    correct_option: "A",
    category: "সীরাত",
    created_at: new Date().toISOString()
  },
  {
    id: "q-2",
    question_text: "মহানবী (সা.)-এর মাতার নাম কী ছিল?",
    option_a: "হযরত হালিমা (রা.)",
    option_b: "হযরত আমিনা (রা.)",
    option_c: "হযরত ফাতিমা (রা.)",
    option_d: "হযরত খাদিজা (রা.)",
    correct_option: "B",
    category: "সীরাত",
    created_at: new Date().toISOString()
  },
  {
    id: "q-3",
    question_text: "মহানবী (সা.) কত বছর বয়সে নবুয়ত লাভ করেন?",
    option_a: "২৫ বছর",
    option_b: "৩০ বছর",
    option_c: "৪০ বছর",
    option_d: "৪৫ বছর",
    correct_option: "C",
    category: "সীরাত",
    created_at: new Date().toISOString()
  },
  {
    id: "q-4",
    question_text: "সর্বপ্রথম ইসলাম গ্রহণকারী নারীর নাম কী?",
    option_a: "হযরত আয়েশা (রা.)",
    option_b: "হযরত খাদিজাতুল কুবরা (রা.)",
    option_c: "হযরত ফাতিমা (রা.)",
    option_d: "হযরত সুমাইয়া (রা.)",
    correct_option: "B",
    category: "ইতিহাস",
    created_at: new Date().toISOString()
  },
  {
    id: "q-5",
    question_text: "পবিত্র কুরআনের প্রথম কোন সূরাটি নাজিল হয়?",
    option_a: "সূরা আল-ফাতিহা",
    option_b: "সূরা আল-ইখলাস",
    option_c: "সূরা আল-আলাক (প্রথম ৫ আয়াত)",
    option_d: "সূরা আল-বাকারাহ",
    correct_option: "C",
    category: "কুরআন",
    created_at: new Date().toISOString()
  },
  {
    id: "q-6",
    question_text: "মহানবী (সা.) মক্কা থেকে মদিনায় হিজরত করেন কত সালে?",
    option_a: "৬২২ খ্রিষ্টাব্দে",
    option_b: "৬২০ খ্রিষ্টাব্দে",
    option_c: "৬২৫ খ্রিষ্টাব্দে",
    option_d: "৬৩০ খ্রিষ্টাব্দে",
    correct_option: "A",
    category: "ইতিহাস",
    created_at: new Date().toISOString()
  },
  {
    id: "q-7",
    question_text: "ইসলামের প্রথম যুদ্ধ কোনটি ছিল?",
    option_a: "ওহুদের যুদ্ধ",
    option_b: "খন্দকের যুদ্ধ",
    option_c: "বদরের যুদ্ধ",
    option_d: "খায়বারের যুদ্ধ",
    correct_option: "C",
    category: "ইতিহাস",
    created_at: new Date().toISOString()
  },
  {
    id: "q-8",
    question_text: "মহানবী (সা.)-এর দুধমাতার নাম কী ছিল?",
    option_a: "হযরত আমিনা",
    option_b: "হযরত হালিমা সাদিয়া",
    option_c: "হযরত সুয়াইবা",
    option_d: "হযরত উম্মে আয়মন",
    correct_option: "B",
    category: "সীরাত",
    created_at: new Date().toISOString()
  },
  {
    id: "q-9",
    question_text: "মদিনার পূর্ব নাম কী ছিল?",
    option_a: "ইয়াসরিব",
    option_b: "তায়েফ",
    option_c: "খায়বার",
    option_d: "হাবশা",
    correct_option: "A",
    category: "ইতিহাস",
    created_at: new Date().toISOString()
  },
  {
    id: "q-10",
    question_text: "মহানবী (সা.) কোন বংশে জন্মগ্রহণ করেন?",
    option_a: "হাশেমী কুরাইশ বংশ",
    option_b: "উমাইয়্যা বংশ",
    option_c: "খাজরাজ বংশ",
    option_d: "আউস বংশ",
    correct_option: "A",
    category: "সীরাত",
    created_at: new Date().toISOString()
  }
];

const DEFAULT_SUBMITTED_QUESTIONS: SubmittedQuestion[] = [
  {
    id: "sq-1",
    question_text: "পবিত্র কুরআনে মোট কতটি পারা রয়েছে?",
    option_a: "২৫ টি",
    option_b: "৩০ টি",
    option_c: "৩৫ টি",
    option_d: "৪০ টি",
    correct_option: "B",
    category: "কুরআন",
    submitted_by_name: "মোহাম্মদ রাফসান",
    status: "pending",
    created_at: new Date().toISOString()
  }
];

const DEFAULT_PARTICIPANTS: Participant[] = [
  { id: "p-1", full_name: "আব্দুল্লাহ আল মামুন", email: "mamun@gmail.com", phone: "01711111111", institution: "ঢাকা বিশ্ববিদ্যালয়", created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "p-2", full_name: "সাজিদুর রহমান", email: "sajid@gmail.com", phone: "01822222222", institution: "চট্টগ্রাম কলেজ", created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
];

const DEFAULT_PAYMENTS: Payment[] = [
  { id: "pay-1", participant_id: "p-1", session_id: "session-1", transaction_id: "BKASH12345", payment_method: "bkash", amount: 20, status: "confirmed", access_code: "JY-9821", code_used: true, created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "pay-2", participant_id: "p-2", session_id: "session-1", transaction_id: "BKASH54321", payment_method: "bkash", amount: 20, status: "confirmed", access_code: "JY-4512", code_used: true, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
];

const DEFAULT_ATTEMPTS: ExamAttempt[] = [
  {
    id: "att-1",
    participant_id: "p-1",
    session_id: "session-1",
    payment_id: "pay-1",
    assigned_question_ids: ["q-1", "q-2", "q-3", "q-4", "q-5", "q-6", "q-7", "q-8", "q-9", "q-10"],
    answers: { "q-1": "A", "q-2": "B", "q-3": "C", "q-4": "B", "q-5": "C", "q-6": "A", "q-7": "C", "q-8": "B", "q-9": "A", "q-10": "A" },
    started_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    submitted_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 8 * 60 * 1000).toISOString(),
    status: "submitted",
    score: 100,
    correct_count: 10,
    wrong_count: 0,
    percentage: 100,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_NOTICES: Notice[] = [
  {
    id: "notice-1",
    title: "১ম সপ্তাহের কুইজ প্রতিযোগিতার ফলাফল ঘোষণা!",
    content: "আলহামদুলিল্লাহ, ১ম সপ্তাহের কুইজ প্রতিযোগিতায় অংশগ্রহণকারী সকল প্রতিযোগীদের আন্তরিক মোবারকবাদ। সর্বোচ্চ নম্বর ও দ্রুততম সময়ের ভিত্তিতে ১ম সপ্তাহের সেরা ৫ জন বিজয়ী নির্বাচন করা হয়েছে। বিজয়ীদের সাথে শীঘ্রই যোগাযোগ করা হবে।",
    type: "winner",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_LOGS: NotificationLog[] = [
  {
    id: "log-1",
    recipient: "admin@julyamin.org",
    type: "email",
    status: "sent",
    message: "New payment notification sent for Abdullah Al Mamun (TrxID: BKASH12345)",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Helper to initialize database
const initDB = () => {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem('site_settings')) {
    localStorage.setItem('site_settings', JSON.stringify(DEFAULT_SETTINGS));
  } else {
    const current = JSON.parse(localStorage.getItem('site_settings') || '{}');
    if (!current.logoUrl || current.logoUrl === "") {
      current.logoUrl = "/logo.jpeg";
    }
    if (!current.super_admin_email) {
      current.super_admin_email = "786sihan2006@gmail.com";
    }
    localStorage.setItem('site_settings', JSON.stringify(current));
  }
  if (!localStorage.getItem('weekly_sessions')) {
    localStorage.setItem('weekly_sessions', JSON.stringify(DEFAULT_SESSIONS));
  } else {
    // Ensure all sessions have a subject field
    const currentSessions = JSON.parse(localStorage.getItem('weekly_sessions') || '[]');
    let updated = false;
    currentSessions.forEach((s: any) => {
      if (!s.subject) {
        s.subject = "সীরাত";
        updated = true;
      }
    });
    if (updated) {
      localStorage.setItem('weekly_sessions', JSON.stringify(currentSessions));
    }
  }
  if (!localStorage.getItem('questions')) {
    localStorage.setItem('questions', JSON.stringify(DEFAULT_QUESTIONS));
  }
  if (!localStorage.getItem('submitted_questions')) {
    localStorage.setItem('submitted_questions', JSON.stringify(DEFAULT_SUBMITTED_QUESTIONS));
  }
  if (!localStorage.getItem('participants')) {
    localStorage.setItem('participants', JSON.stringify(DEFAULT_PARTICIPANTS));
  }
  if (!localStorage.getItem('payments')) {
    localStorage.setItem('payments', JSON.stringify(DEFAULT_PAYMENTS));
  }
  if (!localStorage.getItem('exam_attempts')) {
    localStorage.setItem('exam_attempts', JSON.stringify(DEFAULT_ATTEMPTS));
  }
  if (!localStorage.getItem('notices')) {
    localStorage.setItem('notices', JSON.stringify(DEFAULT_NOTICES));
  }
  if (!localStorage.getItem('notification_logs')) {
    localStorage.setItem('notification_logs', JSON.stringify(DEFAULT_LOGS));
  }
  if (!localStorage.getItem('admin_users')) {
    localStorage.setItem('admin_users', JSON.stringify(DEFAULT_ADMIN_USERS));
  }
};

// Initialize immediately
initDB();

// Database API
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
  deleteAdminUser: (id: string) => {
    const users = db.getAdminUsers().filter(u => u.id !== id);
    localStorage.setItem('admin_users', JSON.stringify(users));
    window.dispatchEvent(new Event('db-update'));
  },
  inviteAdminUser: (email: string, role: 'admin' | 'editor', invitedBy: string): AdminUser => {
    const users = db.getAdminUsers();
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error("এই ইমেইলটি ইতিমধ্যে আমন্ত্রিত বা সক্রিয় আছে।");
    }

    const newUser: AdminUser = {
      id: 'admin-' + Math.random().toString(36).substr(2, 9),
      email: email.toLowerCase(),
      full_name: "পেন্ডিং ইউজার",
      role,
      invited_by: invitedBy,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('admin_users', JSON.stringify(users));
    window.dispatchEvent(new Event('db-update'));
    return newUser;
  },

  // Sessions
  getSessions: (): WeeklySession[] => {
    initDB();
    return JSON.parse(localStorage.getItem('weekly_sessions') || '[]');
  },
  getActiveSession: (): WeeklySession | undefined => {
    return db.getSessions().find(s => s.is_active);
  },
  saveSession: (session: WeeklySession) => {
    const sessions = db.getSessions();
    const index = sessions.findIndex(s => s.id === session.id);
    if (index > -1) {
      sessions[index] = session;
    } else {
      sessions.push(session);
    }
    localStorage.setItem('weekly_sessions', JSON.stringify(sessions));
    window.dispatchEvent(new Event('db-update'));
    return session;
  },
  deleteSession: (id: string) => {
    const sessions = db.getSessions().filter(s => s.id !== id);
    localStorage.setItem('weekly_sessions', JSON.stringify(sessions));
    window.dispatchEvent(new Event('db-update'));
  },
  bulkCreateSessions: (startDateStr: string, totalWeeks: number = 52, defaultSubject: string = "সীরাত"): WeeklySession[] => {
    const existingSessions = db.getSessions();
    const startDate = new Date(startDateStr);
    const newSessions: WeeklySession[] = [];

    const subjectsList = ["সীরাত", "কুরআন", "হাদিস", "ফিকহ", "ইসলামী ইতিহাস"];

    for (let i = 0; i < totalWeeks; i++) {
      const weekNum = existingSessions.length + i + 1;
      const start = new Date(startDate.getTime() + i * 7 * 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
      const subject = subjectsList[i % subjectsList.length] || defaultSubject;

      const session: WeeklySession = {
        id: 'session-' + Math.random().toString(36).substr(2, 9),
        week_number: weekNum,
        title: `${weekNum}তম সপ্তাহ - বিষয়: ${subject}`,
        subject: subject,
        entry_fee: 20,
        questions_per_attempt: 10,
        duration_minutes: 10,
        start_at: start.toISOString(),
        end_at: end.toISOString(),
        top_winners_count: 5,
        is_active: i === 0 && existingSessions.length === 0
      };
      newSessions.push(session);
    }

    const updatedSessions = [...existingSessions, ...newSessions];
    localStorage.setItem('weekly_sessions', JSON.stringify(updatedSessions));
    window.dispatchEvent(new Event('db-update'));
    return newSessions;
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
  deleteQuestion: (id: string) => {
    const questions = db.getQuestions().filter(q => q.id !== id);
    localStorage.setItem('questions', JSON.stringify(questions));
    window.dispatchEvent(new Event('db-update'));
  },
  deleteMultipleQuestions: (ids: string[]) => {
    const questions = db.getQuestions().filter(q => !ids.includes(q.id));
    localStorage.setItem('questions', JSON.stringify(questions));
    window.dispatchEvent(new Event('db-update'));
  },
  deleteAllQuestions: () => {
    localStorage.setItem('questions', JSON.stringify([]));
    window.dispatchEvent(new Event('db-update'));
  },

  // Public Question Submissions
  getSubmittedQuestions: (): SubmittedQuestion[] => {
    initDB();
    return JSON.parse(localStorage.getItem('submitted_questions') || '[]');
  },
  createSubmittedQuestion: (data: Omit<SubmittedQuestion, 'id' | 'status' | 'created_at'>): SubmittedQuestion => {
    const list = db.getSubmittedQuestions();
    const newQuestion: SubmittedQuestion = {
      ...data,
      id: 'sq-' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    list.push(newQuestion);
    localStorage.setItem('submitted_questions', JSON.stringify(list));
    window.dispatchEvent(new Event('db-update'));
    return newQuestion;
  },
  updateSubmittedQuestionStatus: (id: string, status: 'approved' | 'rejected'): SubmittedQuestion | null => {
    const list = db.getSubmittedQuestions();
    const index = list.findIndex(q => q.id === id);
    if (index === -1) return null;

    list[index].status = status;
    localStorage.setItem('submitted_questions', JSON.stringify(list));

    // If approved, add to main questions table
    if (status === 'approved') {
      const sq = list[index];
      const mainQ: Question = {
        id: 'q-' + Math.random().toString(36).substr(2, 9),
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
  findOrCreateParticipant: (data: Omit<Participant, 'id' | 'created_at'>): Participant => {
    const participants = db.getParticipants();
    const existing = participants.find(p => p.email.toLowerCase() === data.email.toLowerCase() || p.phone === data.phone);
    
    if (existing) {
      return existing;
    }

    const newParticipant: Participant = {
      ...data,
      id: 'p-' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    participants.push(newParticipant);
    localStorage.setItem('participants', JSON.stringify(participants));
    window.dispatchEvent(new Event('db-update'));
    return newParticipant;
  },

  // Payments (All payments returned without any user/phone restrictions)
  getPayments: (): Payment[] => {
    initDB();
    return JSON.parse(localStorage.getItem('payments') || '[]');
  },
  createPayment: (data: Omit<Payment, 'id' | 'status' | 'access_code' | 'code_used' | 'created_at'>): Payment => {
    const payments = db.getPayments();
    const newPayment: Payment = {
      ...data,
      id: 'pay-' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      access_code: null,
      code_used: false,
      created_at: new Date().toISOString()
    };
    payments.push(newPayment);
    localStorage.setItem('payments', JSON.stringify(payments));

    // Trigger simulated Edge Function for Email Notification
    const settings = db.getSettings();
    const participant = db.getParticipants().find(p => p.id === data.participant_id);
    const session = db.getSessions().find(s => s.id === data.session_id);

    if (participant && settings.adminEmail) {
      const logMessage = `New payment notification email sent to ${settings.adminEmail} for ${participant.full_name} (TrxID: ${data.transaction_id}, Amount: ${data.amount} TK, Session: ${session?.title || 'Weekly Quiz'})`;
      db.createNotificationLog({
        recipient: settings.adminEmail,
        type: 'email',
        status: 'sent',
        message: logMessage
      });
    }

    window.dispatchEvent(new Event('db-update'));
    return newPayment;
  },
  verifyPayment: (paymentId: string, status: 'confirmed' | 'rejected'): Payment | null => {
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

    // Filter questions by session subject if available
    let pool = allQuestions;
    if (session?.subject) {
      const subjectFiltered = allQuestions.filter(q => q.category.trim().toLowerCase() === session.subject.trim().toLowerCase());
      if (subjectFiltered.length >= limit) {
        pool = subjectFiltered;
      }
    }

    // Randomly select questions
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedIds = shuffled.slice(0, limit).map(q => q.id);

    const newAttempt: ExamAttempt = {
      id: 'att-' + Math.random().toString(36).substr(2, 9),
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

    // Mark payment code as used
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

    // Calculate score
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
  saveNotice: (notice: Notice) => {
    const notices = db.getNotices();
    const index = notices.findIndex(n => n.id === notice.id);
    if (index > -1) {
      notices[index] = notice;
    } else {
      notices.push(notice);
    }
    localStorage.setItem('notices', JSON.stringify(notices));
    window.dispatchEvent(new Event('db-update'));
    return notice;
  },
  deleteNotice: (id: string) => {
    const notices = db.getNotices().filter(n => n.id !== id);
    localStorage.setItem('notices', JSON.stringify(notices));
    window.dispatchEvent(new Event('db-update'));
  },

  // Notification Logs
  getNotificationLogs: (): NotificationLog[] => {
    initDB();
    return JSON.parse(localStorage.getItem('notification_logs') || '[]');
  },
  createNotificationLog: (log: Omit<NotificationLog, 'id' | 'created_at'>): NotificationLog => {
    const logs = db.getNotificationLogs();
    const newLog: NotificationLog = {
      ...log,
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    logs.push(newLog);
    localStorage.setItem('notification_logs', JSON.stringify(logs));
    window.dispatchEvent(new Event('db-update'));
    return newLog;
  }
};