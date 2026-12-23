import { Suspense } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import Feed from '@/components/Feed';
import Suggestions from '@/components/Suggestions';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-12">
      <Header />

      <div className="max-w-[1400px] mx-auto flex justify-center pt-6 px-4">
        {/* Left Area: Navigation */}
        <Sidebar />

        {/* Center Area: Feed */}
        <Suspense fallback={<main className="flex-1 max-w-2xl mx-auto w-full px-4 lg:px-8 py-6" />}>
          <Feed />
        </Suspense>

        {/* Right Area: Suggestions */}
        <Suggestions />
      </div>
    </div>
  );
}
