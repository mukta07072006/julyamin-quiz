"use client";

import { db } from '@/utils/db';

export type Language = 'bn' | 'en';

// Generate or get session ID from cookie
const getSessionId = (): string => {
  if (typeof window === 'undefined') return 'default';
  
  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  };
  
  const setCookie = (name: string, value: string, days: number = 365): void => {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `; expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value}${expires}; path=/`;
  };
  
  let sessionId = getCookie('quiz_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    setCookie('quiz_session_id', sessionId);
  }
  
  return sessionId;
};

export const getLanguage = async (): Promise<Language> => {
  if (typeof window === 'undefined') return 'bn';
  
  const sessionId = getSessionId();
  const pref = await db.fetchUserPreferences(sessionId);
  return pref?.language || 'bn';
};

export const getLanguageSync = (): Language => {
  // Synchronous fallback for initial render
  if (typeof window === 'undefined') return 'bn';
  return 'bn'; // Default, will be updated by async fetch
};

export const setLanguage = async (lang: Language) => {
  if (typeof window === 'undefined') return;
  
  const sessionId = getSessionId();
  await db.setUserLanguage(sessionId, lang);
  window.dispatchEvent(new Event('language-change'));
};