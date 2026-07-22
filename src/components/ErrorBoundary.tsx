"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-emerald-50/50 p-6 text-center">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 max-w-md w-full space-y-4">
            <h2 className="text-2xl font-bold text-emerald-900 font-serif">কিছু সমস্যা হয়েছে</h2>
            <p className="text-gray-600 text-sm">
              সাময়িক কোনো ত্রুটি ঘটেছে। অনুগ্রহ করে পেজটি রিফ্রেশ করুন।
            </p>
            {this.state.error && (
              <p className="text-xs font-mono bg-red-50 text-red-600 p-3 rounded-xl break-all text-left">
                {this.state.error.toString()}
              </p>
            )}
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 rounded-2xl bg-[#0e7c3f] text-[#ffffff] font-bold hover:bg-[#0e7c3f]/90 transition-colors shadow-md"
            >
              পেজ রিফ্রেশ করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;