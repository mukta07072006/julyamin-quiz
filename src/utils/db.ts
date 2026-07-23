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
  password: string;
  invited_by: string;
  status: 'active' | 'pending';
  created_at: string;
}

export interface UserPreference {
  id: string;
  session_id: string;
  language: 'bn' | 'en';
  updated_at: string;
}

export interface AdminSession {
  id: string;
  admin_id: string;
  session_id: string;
  login_time: string;
  expires_at: string;
  created_at: string;
}

// Memory caches (populated from Supabase)
let cachedSettings: SiteSettings | null = null;
let cachedSessions: WeeklySession[] = [];
let cachedQuestions: Question[] = [];
let cachedParticipants: Participant[] = [];
let cachedPayments: Payment[] = [];
let cachedSubmittedQuestions: SubmittedQuestion[] = [];
let cachedAttempts: ExamAttempt[] = [];
let cachedNotices: Notice[] = [];
let cachedAdminUsers: AdminUser[] = [];
let cachedRealtimeNotifications: RealtimeNotification[] = [];
let cachedNotificationLogs: NotificationLog[] = [];
let cachedUserPreferences: UserPreference[] = [];
let cachedAdminSessions: AdminSession[] = [];

const generateUUID = (): string => {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch { /* fallback below */ }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const dispatchUpdate = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('db-update'));
  }
};

const logSupabaseError = (context: string, error: { message: string } | null) => {
  if (error) console.error(`Supabase ${context}:`, error.message);
};

// --- Row mappers (DB snake_case → app types) ---

const mapSettings = (row: Record<string, unknown>): SiteSettings => ({
  siteNameBn: row.site_name_bn as string,
  siteNameEn: row.site_name_en as string,
  bkashNumber: row.bkash_number as string,
  adminEmail: row.admin_email as string,
  adminWhatsapp: row.admin_whatsapp as string,
  entryFee: row.entry_fee as number,
  logoUrl: row.logo_url as string,
  heroTitleBn: row.hero_title_bn as string,
  heroTitleEn: row.hero_title_en as string,
  heroSubtitleBn: row.hero_subtitle_bn as string,
  heroSubtitleEn: row.hero_subtitle_en as string,
  aboutTextBn: row.about_text_bn as string,
  aboutTextEn: row.about_text_en as string,
  super_admin_email: row.super_admin_email as string,
});

const settingsToRow = (settings: Partial<SiteSettings>): Record<string, unknown> => {
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (settings.siteNameBn !== undefined) row.site_name_bn = settings.siteNameBn;
  if (settings.siteNameEn !== undefined) row.site_name_en = settings.siteNameEn;
  if (settings.bkashNumber !== undefined) row.bkash_number = settings.bkashNumber;
  if (settings.adminEmail !== undefined) row.admin_email = settings.adminEmail;
  if (settings.adminWhatsapp !== undefined) row.admin_whatsapp = settings.adminWhatsapp;
  if (settings.entryFee !== undefined) row.entry_fee = settings.entryFee;
  if (settings.logoUrl !== undefined) row.logo_url = settings.logoUrl;
  if (settings.heroTitleBn !== undefined) row.hero_title_bn = settings.heroTitleBn;
  if (settings.heroTitleEn !== undefined) row.hero_title_en = settings.heroTitleEn;
  if (settings.heroSubtitleBn !== undefined) row.hero_subtitle_bn = settings.heroSubtitleBn;
  if (settings.heroSubtitleEn !== undefined) row.hero_subtitle_en = settings.heroSubtitleEn;
  if (settings.aboutTextBn !== undefined) row.about_text_bn = settings.aboutTextBn;
  if (settings.aboutTextEn !== undefined) row.about_text_en = settings.aboutTextEn;
  if (settings.super_admin_email !== undefined) row.super_admin_email = settings.super_admin_email;
  return row;
};

const mapAttempt = (row: Record<string, unknown>): ExamAttempt => ({
  id: row.id as string,
  participant_id: row.participant_id as string,
  session_id: row.session_id as string,
  payment_id: row.payment_id as string,
  assigned_question_ids: (row.assigned_question_ids as string[]) || [],
  answers: (row.answers as Record<string, string>) || {},
  started_at: row.started_at as string,
  submitted_at: (row.submitted_at as string) || null,
  status: row.status as ExamAttempt['status'],
  score: row.score as number | null,
  correct_count: row.correct_count as number | null,
  wrong_count: row.wrong_count as number | null,
  percentage: row.percentage as number | null,
  created_at: row.created_at as string,
});

const mapNotification = (row: Record<string, unknown>): RealtimeNotification => ({
  id: row.id as string,
  title: row.title as string,
  message: row.message as string,
  type: row.type as RealtimeNotification['type'],
  targetTab: row.target_tab as RealtimeNotification['targetTab'],
  is_read: row.is_read as boolean,
  created_at: row.created_at as string,
});

const DEFAULT_SETTINGS: SiteSettings = {
  siteNameBn: 'যুল-ইয়ামিন ছাত্রকল্যাণ পরিষদ',
  siteNameEn: 'Jul-Yamin Chattrakollan Porishad',
  bkashNumber: '01784-569231',
  adminEmail: 'admin@julyamin.org',
  adminWhatsapp: '8801784569231',
  entryFee: 20,
  logoUrl: '/logo.jpeg',
  heroTitleBn: 'রবিউল আওয়াল মাসব্যাপী সাপ্তাহিক কুইজ প্রতিযোগিতা',
  heroTitleEn: 'Rabiul Awal Month-long Weekly Quiz Competition',
  heroSubtitleBn: '১২ই রবিউল আওয়াল জশনে জুলুস ঈদে মিলাদুন্নবী (সা.) উপলক্ষে বিশেষ আয়োজন',
  heroSubtitleEn: 'Special arrangement on the occasion of 12th Rabiul Awal Jasne Julus Eid-e-Miladunnabi (SAW)',
  aboutTextBn: 'যুল-ইয়ামিন ছাত্রকল্যাণ পরিষদের উদ্যোগে পবিত্র রবিউল আওয়াল মাসব্যাপী সাপ্তাহিক কুইজ প্রতিযোগিতায় আপনাকে স্বাগতম।',
  aboutTextEn: 'Welcome to the weekly quiz competition organized by Jul-Yamin Chattrakollan Porishad.',
  super_admin_email: 'muktadir@gmail.com',
};

export const db = {
  // --- Settings ---
  getSettings: (): SiteSettings => cachedSettings || DEFAULT_SETTINGS,

  fetchSettings: async (): Promise<SiteSettings> => {
    if (!supabase) return DEFAULT_SETTINGS;
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
      if (!error && data) {
        cachedSettings = mapSettings(data);
        return cachedSettings;
      }
      logSupabaseError('fetchSettings', error);
    } catch (e) {
      console.error('Supabase fetchSettings exception:', e);
    }
    return cachedSettings || DEFAULT_SETTINGS;
  },

  updateSettings: async (settings: Partial<SiteSettings>): Promise<SiteSettings> => {
    const current = db.getSettings();
    const updated = { ...current, ...settings };
    cachedSettings = updated;

    if (supabase) {
      try {
        const { error } = await supabase
          .from('site_settings')
          .update(settingsToRow(settings))
          .eq('id', 'default');
        logSupabaseError('updateSettings', error);
      } catch (e) {
        console.error('Supabase updateSettings exception:', e);
      }
    }

    dispatchUpdate();
    return updated;
  },

  // --- Admin Users ---
  getAdminUsers: (): AdminUser[] => cachedAdminUsers,

  fetchAdminUsers: async (): Promise<AdminUser[]> => {
    if (!supabase) return cachedAdminUsers;
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id, email, full_name, role, invited_by, status, created_at')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedAdminUsers = data as AdminUser[];
        return cachedAdminUsers;
      }
      logSupabaseError('fetchAdminUsers', error);
    } catch (e) {
      console.error('Supabase fetchAdminUsers exception:', e);
    }
    return cachedAdminUsers;
  },

  createAdminUser: async (admin: Omit<AdminUser, 'id' | 'created_at'>): Promise<AdminUser> => {
    const newAdmin: AdminUser = {
      ...admin,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('admin_users').insert([{
          id: newAdmin.id,
          email: newAdmin.email,
          full_name: newAdmin.full_name,
          role: newAdmin.role,
          password: newAdmin.password,
          invited_by: newAdmin.invited_by,
          status: newAdmin.status,
          created_at: newAdmin.created_at,
        }]);
        logSupabaseError('createAdminUser', error);
      } catch (e) {
        console.error('Supabase createAdminUser exception:', e);
      }
    }

    cachedAdminUsers.unshift(newAdmin);
    dispatchUpdate();
    return newAdmin;
  },

  deleteAdminUser: async (adminId: string): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('admin_users')
          .delete()
          .eq('id', adminId);
        logSupabaseError('deleteAdminUser', error);
      } catch (e) {
        console.error('Supabase deleteAdminUser exception:', e);
      }
    }
    const index = cachedAdminUsers.findIndex(u => u.id === adminId);
    if (index > -1) cachedAdminUsers.splice(index, 1);
    dispatchUpdate();
  },

  verifyAdminLogin: async (email: string, password: string): Promise<AdminUser | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id, email, full_name, role, invited_by, status, created_at, password')
        .eq('email', email.trim().toLowerCase())
        .eq('status', 'active')
        .maybeSingle();
      if (error || !data) {
        logSupabaseError('verifyAdminLogin', error);
        return null;
      }
      if (data.password !== password) return null;
      const { password: _, ...user } = data;
      return user as AdminUser;
    } catch (e) {
      console.error('Supabase verifyAdminLogin exception:', e);
      return null;
    }
  },

  // --- Realtime Notifications ---
  getRealtimeNotifications: (): RealtimeNotification[] => cachedRealtimeNotifications,

  fetchRealtimeNotifications: async (): Promise<RealtimeNotification[]> => {
    if (!supabase) return cachedRealtimeNotifications;
    try {
      const { data, error } = await supabase
        .from('realtime_notifications')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedRealtimeNotifications = data.map(mapNotification);
        return cachedRealtimeNotifications;
      }
      logSupabaseError('fetchRealtimeNotifications', error);
    } catch (e) {
      console.error('Supabase fetchRealtimeNotifications exception:', e);
    }
    return cachedRealtimeNotifications;
  },

  addRealtimeNotification: async (
    notif: Omit<RealtimeNotification, 'id' | 'is_read' | 'created_at'>
  ): Promise<RealtimeNotification> => {
    const newNotif: RealtimeNotification = {
      ...notif,
      id: generateUUID(),
      is_read: false,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('realtime_notifications').insert([{
          id: newNotif.id,
          title: notif.title,
          message: notif.message,
          type: notif.type,
          target_tab: notif.targetTab,
          is_read: false,
          created_at: newNotif.created_at,
        }]);
        logSupabaseError('addRealtimeNotification', error);
      } catch (e) {
        console.error('Supabase addRealtimeNotification exception:', e);
      }
    }

    cachedRealtimeNotifications.unshift(newNotif);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('new-realtime-notification', { detail: newNotif }));
    }
    dispatchUpdate();
    return newNotif;
  },

  markRealtimeNotificationAsRead: async (id: string): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('realtime_notifications')
          .update({ is_read: true })
          .eq('id', id);
        logSupabaseError('markRealtimeNotificationAsRead', error);
      } catch (e) {
        console.error('Supabase markRealtimeNotificationAsRead exception:', e);
      }
    }
    const index = cachedRealtimeNotifications.findIndex(n => n.id === id);
    if (index > -1) cachedRealtimeNotifications[index].is_read = true;
    dispatchUpdate();
  },

  markAllNotificationsAsRead: async (): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('realtime_notifications')
          .update({ is_read: true })
          .eq('is_read', false);
        logSupabaseError('markAllNotificationsAsRead', error);
      } catch (e) {
        console.error('Supabase markAllNotificationsAsRead exception:', e);
      }
    }
    cachedRealtimeNotifications = cachedRealtimeNotifications.map(n => ({ ...n, is_read: true }));
    dispatchUpdate();
  },

  clearRealtimeNotifications: async (): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('realtime_notifications')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
        logSupabaseError('clearRealtimeNotifications', error);
      } catch (e) {
        console.error('Supabase clearRealtimeNotifications exception:', e);
      }
    }
    cachedRealtimeNotifications = [];
    dispatchUpdate();
  },

  // --- Sessions ---
  getSessions: (): WeeklySession[] => cachedSessions,

  fetchSessions: async (): Promise<WeeklySession[]> => {
    if (!supabase) return cachedSessions;
    try {
      const { data, error } = await supabase
        .from('weekly_sessions')
        .select('*')
        .order('week_number', { ascending: true });
      if (!error && data) {
        cachedSessions = data as WeeklySession[];
        return cachedSessions;
      }
      logSupabaseError('fetchSessions', error);
    } catch (e) {
      console.error('Supabase fetchSessions exception:', e);
    }
    return cachedSessions;
  },

  getActiveSession: (): WeeklySession | undefined =>
    cachedSessions.find(s => s.is_active),

  createSession: async (session: Omit<WeeklySession, 'id'>): Promise<WeeklySession> => {
    const newSession: WeeklySession = {
      ...session,
      id: generateUUID(),
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('weekly_sessions').insert([{
          id: newSession.id,
          week_number: newSession.week_number,
          title: newSession.title,
          subject: newSession.subject,
          entry_fee: newSession.entry_fee,
          questions_per_attempt: newSession.questions_per_attempt,
          duration_minutes: newSession.duration_minutes,
          start_at: newSession.start_at,
          end_at: newSession.end_at,
          top_winners_count: newSession.top_winners_count,
          is_active: newSession.is_active,
        }]);
        logSupabaseError('createSession', error);
      } catch (e) {
        console.error('Supabase createSession exception:', e);
      }
    }

    cachedSessions.unshift(newSession);
    dispatchUpdate();
    return newSession;
  },

  updateSession: async (sessionId: string, updates: Partial<WeeklySession>): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('weekly_sessions')
          .update(updates)
          .eq('id', sessionId);
        logSupabaseError('updateSession', error);
      } catch (e) {
        console.error('Supabase updateSession exception:', e);
      }
    }
    const index = cachedSessions.findIndex(s => s.id === sessionId);
    if (index > -1) {
      cachedSessions[index] = { ...cachedSessions[index], ...updates };
    }
    dispatchUpdate();
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('weekly_sessions')
          .delete()
          .eq('id', sessionId);
        logSupabaseError('deleteSession', error);
      } catch (e) {
        console.error('Supabase deleteSession exception:', e);
      }
    }
    const index = cachedSessions.findIndex(s => s.id === sessionId);
    if (index > -1) cachedSessions.splice(index, 1);
    dispatchUpdate();
  },

  // --- Questions ---
  getQuestions: (): Question[] => cachedQuestions,

  fetchQuestions: async (): Promise<Question[]> => {
    if (!supabase) return cachedQuestions;
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedQuestions = data as Question[];
        return cachedQuestions;
      }
      logSupabaseError('fetchQuestions', error);
    } catch (e) {
      console.error('Supabase fetchQuestions exception:', e);
    }
    return cachedQuestions;
  },

  createQuestion: async (question: Omit<Question, 'id' | 'created_at'>): Promise<Question> => {
    const newQuestion: Question = {
      ...question,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('questions').insert([{
          id: newQuestion.id,
          question_text: newQuestion.question_text,
          option_a: newQuestion.option_a,
          option_b: newQuestion.option_b,
          option_c: newQuestion.option_c,
          option_d: newQuestion.option_d,
          correct_option: newQuestion.correct_option,
          category: newQuestion.category,
          created_at: newQuestion.created_at,
        }]);
        logSupabaseError('createQuestion', error);
      } catch (e) {
        console.error('Supabase createQuestion exception:', e);
      }
    }

    cachedQuestions.unshift(newQuestion);
    dispatchUpdate();
    return newQuestion;
  },

  deleteQuestion: async (questionId: string): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('questions')
          .delete()
          .eq('id', questionId);
        logSupabaseError('deleteQuestion', error);
      } catch (e) {
        console.error('Supabase deleteQuestion exception:', e);
      }
    }
    const index = cachedQuestions.findIndex(q => q.id === questionId);
    if (index > -1) cachedQuestions.splice(index, 1);
    dispatchUpdate();
  },

  saveQuestion: async (question: Question): Promise<Question> => {
    if (supabase) {
      try {
        const { error } = await supabase.from('questions').upsert([{
          id: question.id,
          question_text: question.question_text,
          option_a: question.option_a,
          option_b: question.option_b,
          option_c: question.option_c,
          option_d: question.option_d,
          correct_option: question.correct_option,
          category: question.category,
          created_at: question.created_at,
        }]);
        logSupabaseError('saveQuestion', error);
      } catch (e) {
        console.error('Supabase saveQuestion exception:', e);
      }
    }

    const index = cachedQuestions.findIndex(q => q.id === question.id);
    if (index > -1) cachedQuestions[index] = question;
    else cachedQuestions.push(question);
    dispatchUpdate();
    return question;
  },

  // --- Submitted Questions ---
  getSubmittedQuestions: (): SubmittedQuestion[] => cachedSubmittedQuestions,

  fetchSubmittedQuestions: async (): Promise<SubmittedQuestion[]> => {
    if (!supabase) return cachedSubmittedQuestions;
    try {
      const { data, error } = await supabase
        .from('submitted_questions')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedSubmittedQuestions = data as SubmittedQuestion[];
        return cachedSubmittedQuestions;
      }
      logSupabaseError('fetchSubmittedQuestions', error);
    } catch (e) {
      console.error('Supabase fetchSubmittedQuestions exception:', e);
    }
    return cachedSubmittedQuestions;
  },

  createSubmittedQuestion: async (
    data: Omit<SubmittedQuestion, 'id' | 'status' | 'created_at'>
  ): Promise<SubmittedQuestion> => {
    const newUUID = generateUUID();
    const createdAt = new Date().toISOString();
    const newQuestion: SubmittedQuestion = {
      ...data,
      id: newUUID,
      status: 'pending',
      created_at: createdAt,
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('submitted_questions').insert([{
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
          created_at: createdAt,
        }]);
        if (error) throw new Error(error.message);
      } catch (e) {
        console.error('Supabase createSubmittedQuestion exception:', e);
        throw e;
      }
    }

    cachedSubmittedQuestions.unshift(newQuestion);
    await db.addRealtimeNotification({
      title: 'নতুন প্রশ্ন সাবমিট হয়েছে',
      message: `${data.submitted_by_name || 'একজন প্রতিযোগী'} একটি প্রশ্ন পাঠিয়েছেন।`,
      type: 'question',
      targetTab: 'submitted_questions',
    });
    dispatchUpdate();
    return newQuestion;
  },

  updateSubmittedQuestionStatus: async (
    id: string,
    status: 'approved' | 'rejected'
  ): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('submitted_questions')
          .update({ status })
          .eq('id', id);
        logSupabaseError('updateSubmittedQuestionStatus', error);
      } catch (e) {
        console.error('Supabase updateSubmittedQuestionStatus exception:', e);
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
          created_at: new Date().toISOString(),
        };
        await db.saveQuestion(mainQ);
      }
    }
    dispatchUpdate();
  },

  // --- Participants ---
  getParticipants: (): Participant[] => cachedParticipants,

  fetchParticipants: async (): Promise<Participant[]> => {
    if (!supabase) return cachedParticipants;
    try {
      const { data, error } = await supabase
        .from('participants')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedParticipants = data as Participant[];
        return cachedParticipants;
      }
      logSupabaseError('fetchParticipants', error);
    } catch (e) {
      console.error('Supabase fetchParticipants exception:', e);
    }
    return cachedParticipants;
  },

  findOrCreateParticipant: async (
    data: Omit<Participant, 'id' | 'created_at'>
  ): Promise<Participant> => {
    const email = data.email.toLowerCase().trim();
    const phone = data.phone.trim();

    if (supabase) {
      try {
        const { data: byEmail } = await supabase
          .from('participants')
          .select('*')
          .eq('email', email)
          .maybeSingle();
        if (byEmail) return byEmail as Participant;

        const { data: byPhone } = await supabase
          .from('participants')
          .select('*')
          .eq('phone', phone)
          .maybeSingle();
        if (byPhone) return byPhone as Participant;

        const newUUID = generateUUID();
        const createdAt = new Date().toISOString();
        const payload = {
          id: newUUID,
          full_name: data.full_name,
          email,
          phone,
          institution: data.institution || '',
          created_at: createdAt,
        };

        const { error } = await supabase.from('participants').insert([payload]);
        if (error) throw new Error(error.message);

        const newParticipant = payload as Participant;
        cachedParticipants.unshift(newParticipant);
        dispatchUpdate();
        return newParticipant;
      } catch (e) {
        console.error('Supabase findOrCreateParticipant exception:', e);
        throw e;
      }
    }

    const fallback: Participant = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };
    cachedParticipants.unshift(fallback);
    dispatchUpdate();
    return fallback;
  },

  // --- Payments ---
  getPayments: (): Payment[] => cachedPayments,

  fetchPayments: async (): Promise<Payment[]> => {
    if (!supabase) return cachedPayments;
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedPayments = data as Payment[];
        return cachedPayments;
      }
      logSupabaseError('fetchPayments', error);
    } catch (e) {
      console.error('Supabase fetchPayments exception:', e);
    }
    return cachedPayments;
  },

  findPaymentByAccessCode: async (code: string): Promise<Payment | null> => {
    if (!supabase) {
      return cachedPayments.find(
        p => p.access_code === code.trim() && p.status === 'confirmed'
      ) || null;
    }
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('access_code', code.trim())
        .eq('status', 'confirmed')
        .maybeSingle();
      if (!error && data) return data as Payment;
      logSupabaseError('findPaymentByAccessCode', error);
    } catch (e) {
      console.error('Supabase findPaymentByAccessCode exception:', e);
    }
    return null;
  },

  createPayment: async (
    data: Omit<Payment, 'id' | 'status' | 'access_code' | 'code_used' | 'created_at'>
  ): Promise<Payment> => {
    const newUUID = generateUUID();
    const createdAt = new Date().toISOString();
    const newPayment: Payment = {
      ...data,
      id: newUUID,
      status: 'pending',
      access_code: null,
      code_used: false,
      created_at: createdAt,
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('payments').insert([{
          id: newUUID,
          participant_id: data.participant_id,
          session_id: data.session_id,
          transaction_id: data.transaction_id.toUpperCase().trim(),
          payment_method: data.payment_method || 'bkash',
          amount: data.amount,
          status: 'pending',
          access_code: null,
          code_used: false,
          created_at: createdAt,
        }]);
        if (error) throw new Error(error.message);
      } catch (e) {
        console.error('Supabase createPayment exception:', e);
        throw e;
      }
    }

    cachedPayments.unshift(newPayment);
    await db.addRealtimeNotification({
      title: 'নতুন পেমেন্ট আবেদন এসেছে',
      message: `নতুন পেমেন্ট তথ্য জমা পড়েছে। (TrxID: ${data.transaction_id})`,
      type: 'payment',
      targetTab: 'payments',
    });
    dispatchUpdate();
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
        logSupabaseError('verifyPayment', error);
      } catch (e) {
        console.error('Supabase verifyPayment exception:', e);
      }
    }

    const index = cachedPayments.findIndex(p => p.id === paymentId);
    if (index > -1) {
      cachedPayments[index].status = status;
      cachedPayments[index].access_code = access_code;
    }
    dispatchUpdate();
  },

  markPaymentCodeUsed: async (paymentId: string): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('payments')
          .update({ code_used: true })
          .eq('id', paymentId);
        logSupabaseError('markPaymentCodeUsed', error);
      } catch (e) {
        console.error('Supabase markPaymentCodeUsed exception:', e);
      }
    }
    const index = cachedPayments.findIndex(p => p.id === paymentId);
    if (index > -1) cachedPayments[index].code_used = true;
  },

  // --- Exam Attempts ---
  getAttempts: (): ExamAttempt[] => cachedAttempts,

  fetchAttempts: async (): Promise<ExamAttempt[]> => {
    if (!supabase) return cachedAttempts;
    try {
      const { data, error } = await supabase
        .from('exam_attempts')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedAttempts = data.map(mapAttempt);
        return cachedAttempts;
      }
      logSupabaseError('fetchAttempts', error);
    } catch (e) {
      console.error('Supabase fetchAttempts exception:', e);
    }
    return cachedAttempts;
  },

  fetchAttemptById: async (attemptId: string): Promise<ExamAttempt | null> => {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('exam_attempts')
          .select('*')
          .eq('id', attemptId)
          .maybeSingle();
        if (!error && data) {
          const attempt = mapAttempt(data);
          const index = cachedAttempts.findIndex(a => a.id === attemptId);
          if (index > -1) cachedAttempts[index] = attempt;
          else cachedAttempts.push(attempt);
          return attempt;
        }
        logSupabaseError('fetchAttemptById', error);
      } catch (e) {
        console.error('Supabase fetchAttemptById exception:', e);
      }
    }
    return cachedAttempts.find(a => a.id === attemptId) || null;
  },

  createAttempt: async (
    participantId: string,
    sessionId: string,
    paymentId: string
  ): Promise<ExamAttempt> => {
    await db.fetchQuestions();
    await db.fetchSessions();

    const allQuestions = db.getQuestions();
    const session = db.getSessions().find(s => s.id === sessionId);
    const limit = session?.questions_per_attempt || 10;

    let pool = allQuestions;
    if (session?.subject) {
      const subjectFiltered = allQuestions.filter(
        q => q.category.trim().toLowerCase() === session.subject.trim().toLowerCase()
      );
      if (subjectFiltered.length >= limit) pool = subjectFiltered;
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
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('exam_attempts').insert([{
          id: newAttempt.id,
          participant_id: participantId,
          session_id: sessionId,
          payment_id: paymentId,
          assigned_question_ids: selectedIds,
          answers: {},
          started_at: newAttempt.started_at,
          submitted_at: null,
          status: 'ongoing',
          score: null,
          correct_count: null,
          wrong_count: null,
          percentage: null,
          created_at: newAttempt.created_at,
        }]);
        if (error) throw new Error(error.message);
      } catch (e) {
        console.error('Supabase createAttempt exception:', e);
        throw e;
      }
    }

    await db.markPaymentCodeUsed(paymentId);
    cachedAttempts.push(newAttempt);
    dispatchUpdate();
    return newAttempt;
  },

  saveAttemptProgress: async (
    attemptId: string,
    answers: Record<string, string>
  ): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('exam_attempts')
          .update({ answers })
          .eq('id', attemptId);
        logSupabaseError('saveAttemptProgress', error);
      } catch (e) {
        console.error('Supabase saveAttemptProgress exception:', e);
      }
    }
    const index = cachedAttempts.findIndex(a => a.id === attemptId);
    if (index > -1) cachedAttempts[index].answers = answers;
  },

  submitAttempt: async (
    attemptId: string,
    answers: Record<string, string>
  ): Promise<ExamAttempt | null> => {
    const index = cachedAttempts.findIndex(a => a.id === attemptId);
    if (index === -1) {
      const fetched = await db.fetchAttemptById(attemptId);
      if (!fetched) return null;
    }

    const attemptIndex = cachedAttempts.findIndex(a => a.id === attemptId);
    if (attemptIndex === -1) return null;

    const attempt = { ...cachedAttempts[attemptIndex] };
    attempt.answers = answers;
    attempt.submitted_at = new Date().toISOString();
    attempt.status = 'submitted';

    await db.fetchQuestions();
    const questions = db.getQuestions();
    let correct = 0;

    attempt.assigned_question_ids.forEach(qId => {
      const q = questions.find(item => item.id === qId);
      if (q && answers[qId] === q.correct_option) correct++;
    });

    const total = attempt.assigned_question_ids.length;
    attempt.correct_count = correct;
    attempt.wrong_count = total - correct;
    attempt.score = correct * 10;
    attempt.percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    if (supabase) {
      try {
        const { error } = await supabase
          .from('exam_attempts')
          .update({
            answers: attempt.answers,
            submitted_at: attempt.submitted_at,
            status: 'submitted',
            score: attempt.score,
            correct_count: attempt.correct_count,
            wrong_count: attempt.wrong_count,
            percentage: attempt.percentage,
          })
          .eq('id', attemptId);
        logSupabaseError('submitAttempt', error);
      } catch (e) {
        console.error('Supabase submitAttempt exception:', e);
      }
    }

    cachedAttempts[attemptIndex] = attempt;
    dispatchUpdate();
    return attempt;
  },

  // --- Notices ---
  getNotices: (): Notice[] => cachedNotices,

  fetchNotices: async (): Promise<Notice[]> => {
    if (!supabase) return cachedNotices;
    try {
      const { data, error } = await supabase
        .from('notices')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedNotices = data as Notice[];
        return cachedNotices;
      }
      logSupabaseError('fetchNotices', error);
    } catch (e) {
      console.error('Supabase fetchNotices exception:', e);
    }
    return cachedNotices;
  },

  // --- Notification Logs ---
  getNotificationLogs: (): NotificationLog[] => cachedNotificationLogs,

  fetchNotificationLogs: async (): Promise<NotificationLog[]> => {
    if (!supabase) return cachedNotificationLogs;
    try {
      const { data, error } = await supabase
        .from('notification_logs')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        cachedNotificationLogs = data as NotificationLog[];
        return cachedNotificationLogs;
      }
      logSupabaseError('fetchNotificationLogs', error);
    } catch (e) {
      console.error('Supabase fetchNotificationLogs exception:', e);
    }
    return cachedNotificationLogs;
  },

  // --- User Preferences ---
  getUserPreferences: (): UserPreference[] => cachedUserPreferences,

  fetchUserPreferences: async (sessionId: string): Promise<UserPreference | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();
      if (!error && data) {
        const pref = data as UserPreference;
        const index = cachedUserPreferences.findIndex(p => p.session_id === sessionId);
        if (index > -1) cachedUserPreferences[index] = pref;
        else cachedUserPreferences.push(pref);
        return pref;
      }
      logSupabaseError('fetchUserPreferences', error);
    } catch (e) {
      console.error('Supabase fetchUserPreferences exception:', e);
    }
    return null;
  },

  setUserLanguage: async (sessionId: string, language: 'bn' | 'en'): Promise<void> => {
    if (supabase) {
      try {
        const { data: existing } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('session_id', sessionId)
          .maybeSingle();

        if (existing) {
          const { error } = await supabase
            .from('user_preferences')
            .update({ language, updated_at: new Date().toISOString() })
            .eq('session_id', sessionId);
          logSupabaseError('setUserLanguage', error);
        } else {
          const { error } = await supabase
            .from('user_preferences')
            .insert([{
              id: generateUUID(),
              session_id: sessionId,
              language,
              updated_at: new Date().toISOString(),
            }]);
          logSupabaseError('setUserLanguage', error);
        }
      } catch (e) {
        console.error('Supabase setUserLanguage exception:', e);
      }
    }

    const index = cachedUserPreferences.findIndex(p => p.session_id === sessionId);
    if (index > -1) {
      cachedUserPreferences[index].language = language;
      cachedUserPreferences[index].updated_at = new Date().toISOString();
    } else {
      cachedUserPreferences.push({
        id: generateUUID(),
        session_id: sessionId,
        language,
        updated_at: new Date().toISOString(),
      });
    }
    dispatchUpdate();
  },

  // --- Admin Sessions ---
  getAdminSessions: (): AdminSession[] => cachedAdminSessions,

  fetchAdminSession: async (sessionId: string): Promise<AdminSession | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('admin_sessions')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();
      if (!error && data) {
        const session = data as AdminSession;
        const index = cachedAdminSessions.findIndex(s => s.session_id === sessionId);
        if (index > -1) cachedAdminSessions[index] = session;
        else cachedAdminSessions.push(session);
        return session;
      }
      logSupabaseError('fetchAdminSession', error);
    } catch (e) {
      console.error('Supabase fetchAdminSession exception:', e);
    }
    return null;
  },

  createAdminSession: async (adminId: string): Promise<AdminSession> => {
    const sessionId = 'admin_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const newSession: AdminSession = {
      id: generateUUID(),
      admin_id: adminId,
      session_id: sessionId,
      login_time: new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('admin_sessions').insert([{
          id: newSession.id,
          admin_id: adminId,
          session_id: sessionId,
          login_time: newSession.login_time,
          expires_at: newSession.expires_at,
          created_at: newSession.created_at,
        }]);
        logSupabaseError('createAdminSession', error);
      } catch (e) {
        console.error('Supabase createAdminSession exception:', e);
      }
    }

    cachedAdminSessions.push(newSession);
    return newSession;
  },

  deleteAdminSession: async (sessionId: string): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('admin_sessions')
          .delete()
          .eq('session_id', sessionId);
        logSupabaseError('deleteAdminSession', error);
      } catch (e) {
        console.error('Supabase deleteAdminSession exception:', e);
      }
    }
    const index = cachedAdminSessions.findIndex(s => s.session_id === sessionId);
    if (index > -1) cachedAdminSessions.splice(index, 1);
  },

  cleanupExpiredAdminSessions: async (): Promise<void> => {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('admin_sessions')
          .delete()
          .lt('expires_at', new Date().toISOString());
        logSupabaseError('cleanupExpiredAdminSessions', error);
      } catch (e) {
        console.error('Supabase cleanupExpiredAdminSessions exception:', e);
      }
    }
    cachedAdminSessions = cachedAdminSessions.filter(s => new Date(s.expires_at) > new Date());
  },
};
