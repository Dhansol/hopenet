import type { Metadata } from 'next';
import Header from '@/components/Header';
import ProfileView from '@/components/ProfileView';

export const metadata: Metadata = {
  title: 'Profile | HopeNet',
  description: 'View and manage your HopeNet profile, posts, and details.',
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-12">
      <Header />
      <main className="max-w-5xl mx-auto px-4 pt-6">
        <ProfileView />
      </main>
    </div>
  );
}
