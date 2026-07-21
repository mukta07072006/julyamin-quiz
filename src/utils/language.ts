"use client";

export type Language = 'bn' | 'en';

export const getLanguage = (): Language => {
  if (typeof window === 'undefined') return 'bn';
  return (localStorage.getItem('app_language') as Language) || 'bn';
};

export const setLanguage = (lang: Language) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('app_language', lang);
  window.dispatchEvent(new Event('language-change'));
};