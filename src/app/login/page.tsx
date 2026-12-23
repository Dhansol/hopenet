import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Sparkles, Users } from 'lucide-react';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Sign in | HopeNet',
  description: 'Sign in or create your HopeNet account to connect with communities and professionals.',
};

const HIGHLIGHTS = [
  {
    icon: Users,
    title: 'Connect with purpose',
    description: 'Discover people, communities, institutions, and professionals in one place.',
  },
  {
    icon: Sparkles,
    title: 'Share updates & hopes',
    description: 'Start conversations, react to posts, and grow meaningful networks.',
  },
  {
    icon: ShieldCheck,
    title: 'Simple, minimal onboarding',
    description: 'Get started in seconds with just your name, age, email, or Google account.',
  },
];

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Minimal top bar */}
      <header className="w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="text-brand-blue font-bold text-2xl tracking-tight"
          >
            HopeNet
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-blue transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Feed
          </Link>
        </div>
      </header>

      {/* Main auth card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-5xl bg-white rounded-3xl border border-gray-100 shadow-lg overflow-hidden grid lg:grid-cols-2">
          {/* Left branding panel (desktop) */}
          <section className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-brand-blue via-blue-700 to-indigo-800 text-white relative overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand-pink/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm mb-6">
                Community &amp; Professional Network
              </span>
              <h1 className="text-3xl font-bold leading-tight tracking-tight mb-4">
                Welcome to HopeNet
              </h1>
              <p className="text-blue-100 text-sm leading-relaxed max-w-sm">
                Sign in to stay connected with your feed, or create a free account in less than a minute.
              </p>
            </div>

            <div className="relative z-10 space-y-5 mt-10">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-sm">{item.title}</h2>
                    <p className="text-xs text-blue-100 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right form panel */}
          <section className="p-6 sm:p-10 flex flex-col justify-center">
            <Suspense fallback={<div className="h-96 w-full max-w-md mx-auto" />}>
              <AuthForm />
            </Suspense>
          </section>
        </div>
      </main>
    </div>
  );
}
