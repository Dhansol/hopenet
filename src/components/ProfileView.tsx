'use client';

import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bookmark,
  Calendar,
  Globe,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Post from './Post';

type ProfileTab = 'posts' | 'about' | 'saved';

interface ProfileData {
  name: string;
  headline: string;
  email: string;
  age: number | null;
  location: string;
  website: string;
  bio: string;
  joined: string;
  connections: number;
  communities: string[];
  interests: string[];
}

interface StoredSession {
  name?: string;
  email?: string;
}

interface StoredAccount {
  name?: string;
  email?: string;
  age?: number;
}

const DEMO_SESSION_KEY = 'hopenet_demo_session';
const DEMO_USERS_KEY = 'hopenet_demo_users';
const DEMO_PROFILE_KEY = 'hopenet_demo_profile';
const PROFILE_EVENT = 'hopenet-profile-updated';

const DEFAULT_PROFILE: ProfileData = {
  name: 'Demo User',
  headline: 'Community Builder & Software Enthusiast',
  email: 'demo@hopenet.app',
  age: 25,
  location: 'Bengaluru, India',
  website: 'https://hopenet.app',
  bio: 'Passionate about building meaningful communities, sharing practical ideas, and connecting with thoughtful people across technology and design.',
  joined: 'Joined March 2026',
  connections: 128,
  communities: ['React Devs', 'UI/UX Designers'],
  interests: ['Web Development', 'UI/UX', 'Accessibility', 'Open Source', 'Community'],
};

const SERVER_SNAPSHOT = JSON.stringify(DEFAULT_PROFILE);

function readStoredProfileSnapshot(): string {
  try {
    const rawSession = window.localStorage.getItem(DEMO_SESSION_KEY);
    const rawUsers = window.localStorage.getItem(DEMO_USERS_KEY);
    const rawProfile = window.localStorage.getItem(DEMO_PROFILE_KEY);

    const session: StoredSession | null = rawSession ? JSON.parse(rawSession) : null;
    const users: StoredAccount[] = rawUsers ? JSON.parse(rawUsers) : [];
    const custom: Partial<ProfileData> = rawProfile ? JSON.parse(rawProfile) : {};

    const matchedUser = session?.email
      ? users.find((u) => u.email?.toLowerCase() === session.email?.toLowerCase())
      : undefined;

    const merged: ProfileData = {
      ...DEFAULT_PROFILE,
      ...(matchedUser?.name ? { name: matchedUser.name } : {}),
      ...(matchedUser?.email ? { email: matchedUser.email } : {}),
      ...(typeof matchedUser?.age === 'number' ? { age: matchedUser.age } : {}),
      ...(session?.name ? { name: session.name } : {}),
      ...(session?.email ? { email: session.email } : {}),
      ...custom,
    };

    return JSON.stringify(merged);
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function subscribeToProfile(callback: () => void): () => void {
  const handleChange = () => callback();
  window.addEventListener('storage', handleChange);
  window.addEventListener(PROFILE_EVENT, handleChange);
  return () => {
    window.removeEventListener('storage', handleChange);
    window.removeEventListener(PROFILE_EVENT, handleChange);
  };
}

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'U';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export default function ProfileView() {
  const router = useRouter();
  const profileSnapshot = useSyncExternalStore(
    subscribeToProfile,
    readStoredProfileSnapshot,
    () => SERVER_SNAPSHOT
  );
  const storedProfile: ProfileData = JSON.parse(profileSnapshot);
  const [oauthUser, setOauthUser] = useState<{
    name: string;
    email: string;
    provider: 'google';
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: { name: string; email: string; provider: 'google' } | null } | null) => {
        if (active && data?.authenticated && data.user) {
          setOauthUser(data.user);
        }
      })
      .catch(() => {
        // ignore network errors when checking optional server session
      });
    return () => {
      active = false;
    };
  }, []);

  const profile: ProfileData = oauthUser
    ? { ...storedProfile, name: oauthUser.name, email: oauthUser.email }
    : storedProfile;

  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    headline: '',
    age: '',
    location: '',
    website: '',
    bio: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const userPosts = [
    {
      author: profile.name,
      role: profile.headline,
      initial: getInitials(profile.name).charAt(0),
      time: '1 day ago',
      content:
        'Excited to be part of HopeNet! Looking forward to sharing projects, learning from the community, and connecting with builders who care about thoughtful design.',
      likes: 42,
      comments: [
        {
          author: 'Sarah Jenkins',
          initial: 'S',
          text: 'Welcome aboard! Excited to follow your updates.',
        },
      ],
    },
    {
      author: profile.name,
      role: profile.headline,
      initial: getInitials(profile.name).charAt(0),
      time: '4 days ago',
      content:
        'Small reminder: clean spacing, clear typography, and accessible color contrast make any product feel twice as calm and reliable.',
      likes: 67,
      comments: [
        {
          author: 'Elena Rodriguez',
          initial: 'E',
          text: 'Couldn’t agree more. Simplicity always wins!',
        },
      ],
    },
  ];

  const openEditModal = () => {
    setFormState({
      name: profile.name,
      headline: profile.headline,
      age: profile.age !== null ? String(profile.age) : '',
      location: profile.location,
      website: profile.website,
      bio: profile.bio,
    });
    setFormError(null);
    setIsEditing(true);
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = formState.name.trim();
    if (trimmedName.length < 2) {
      setFormError('Please enter a name with at least 2 characters.');
      return;
    }

    let parsedAge: number | null = null;
    if (formState.age.trim()) {
      const n = Number(formState.age);
      if (!Number.isInteger(n) || n < 13 || n > 120) {
        setFormError('Please enter a valid age between 13 and 120.');
        return;
      }
      parsedAge = n;
    }

    const updated: Partial<ProfileData> = {
      name: trimmedName,
      headline: formState.headline.trim() || DEFAULT_PROFILE.headline,
      age: parsedAge,
      location: formState.location.trim(),
      website: formState.website.trim(),
      bio: formState.bio.trim(),
    };

    try {
      window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(PROFILE_EVENT));
      setIsEditing(false);
      setNotice('Profile updated.');
      window.setTimeout(() => setNotice(null), 3000);
    } catch {
      setFormError('Could not save changes to browser storage.');
    }
  };

    const handleSignOut = async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // ignore network errors during logout
      }
      try {
        window.localStorage.removeItem(DEMO_SESSION_KEY);
        window.localStorage.removeItem(DEMO_PROFILE_KEY);
        window.dispatchEvent(new Event(PROFILE_EVENT));
      } catch {
        // ignore storage errors
      }
      setOauthUser(null);
      router.push('/login');
    };

    return (
      <div className="space-y-6">
        {notice && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
          >
            {notice}
          </div>
        )}

        {/* Profile Hero Card */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Banner */}
          <div className="h-36 sm:h-48 bg-gradient-to-r from-brand-blue via-blue-600 to-indigo-700 relative">
            <div className="pointer-events-none absolute -top-16 right-12 w-56 h-56 rounded-full bg-brand-pink/35 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/4 w-48 h-48 rounded-full bg-cyan-400/20 blur-3xl" />
          </div>

          {/* Profile Info */}
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-4">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white bg-gradient-to-tr from-brand-blue to-cyan-500 text-white flex items-center justify-center font-bold text-3xl shadow-md">
                {getInitials(profile.name)}
              </div>

              <div className="flex items-center gap-2.5 sm:pb-1">
                <button
                  type="button"
                  onClick={openEditModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-blue text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <Pencil className="w-4 h-4" />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  {profile.name}
                </h1>
                {profile.age !== null && (
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue text-xs font-medium">
                    {profile.age} yrs
                  </span>
                )}
                {oauthUser && (
                  <span className="px-2.5 py-0.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-medium">
                    Google Account
                  </span>
                )}
              </div>
              <p className="text-gray-600 text-sm sm:text-base mt-1">
                {profile.headline}
              </p>
              {profile.bio && (
                <p className="text-gray-700 text-sm leading-relaxed mt-3 max-w-2xl">
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs sm:text-sm text-gray-500">
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    {profile.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  {profile.joined}
                </span>
                {profile.website && (
                  <a
                    href={
                      profile.website.startsWith('http')
                        ? profile.website
                        : `https://${profile.website}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-brand-blue hover:underline"
                  >
                    <Globe className="w-4 h-4" />
                    {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 border-t border-gray-100 mt-6 pt-5 max-w-md">
              <div>
                <p className="text-lg font-bold text-gray-900">{userPosts.length}</p>
                <p className="text-xs text-gray-500">Posts</p>
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{profile.connections}</p>
                <p className="text-xs text-gray-500">Connections</p>
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">
                  {profile.communities.length}
                </p>
                <p className="text-xs text-gray-500">Communities</p>
              </div>
            </div>
          </div>

          {/* Profile Tabs */}
          <div
            role="tablist"
            aria-label="Profile sections"
            className="flex border-t border-gray-100 px-6 gap-6"
          >
            {(
              [
                { id: 'posts', label: 'Posts' },
                { id: 'about', label: 'About' },
                { id: 'saved', label: 'Saved' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3.5 text-sm font-semibold border-b-2 transition-colors ${activeTab === tab.id
                    ? 'border-brand-blue text-brand-blue'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left/Main Column */}
          <div className="lg:col-span-2">
            {activeTab === 'posts' && (
              <div className="flex flex-col">
                {userPosts.map((post, idx) => (
                  <Post key={idx} {...post} />
                ))}
              </div>
            )}

            {activeTab === 'about' && (
              <section className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-semibold text-gray-900 mb-2">Bio</h2>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {profile.bio || 'No bio added yet.'}
                  </p>
                </div>

                <div className="border-t border-gray-100 pt-5">
                  <h2 className="text-base font-semibold text-gray-900 mb-4">
                    Details
                  </h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-start gap-3">
                      <UserRound className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <dt className="text-xs text-gray-400">Full Name</dt>
                        <dd className="text-gray-800 font-medium">{profile.name}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <dt className="text-xs text-gray-400">Email ID</dt>
                        <dd className="text-gray-800 font-medium">{profile.email}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Calendar className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <dt className="text-xs text-gray-400">Age</dt>
                        <dd className="text-gray-800 font-medium">
                          {profile.age !== null ? `${profile.age} years old` : 'Not set'}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <dt className="text-xs text-gray-400">Location</dt>
                        <dd className="text-gray-800 font-medium">
                          {profile.location || 'Not set'}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="border-t border-gray-100 pt-5">
                  <h2 className="text-base font-semibold text-gray-900 mb-3">
                    Interests
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((interest) => (
                      <span
                        key={interest}
                        className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'saved' && (
              <section className="bg-white rounded-2xl border border-gray-100 p-10 shadow-sm text-center">
                <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center mx-auto mb-3">
                  <Bookmark className="w-6 h-6" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">
                  No saved posts yet
                </h2>
                <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
                  Bookmark posts from the HopeNet feed to revisit them here anytime.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center mt-5 px-4 py-2 rounded-full bg-brand-blue text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Explore Feed
                </Link>
              </section>
            )}
          </div>

          {/* Right Summary Column */}
          <aside className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-brand-pink" />
                Your Communities
              </h2>
              <div className="space-y-3 text-sm text-gray-700">
                {profile.communities.map((community, idx) => (
                  <div
                    key={community}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${idx % 2 === 0
                          ? 'bg-purple-100 text-purple-600'
                          : 'bg-green-100 text-green-600'
                        }`}
                    >
                      {community.charAt(0)}
                    </span>
                    <span className="font-medium">{community}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 text-sm mb-3">
                Quick Details
              </h2>
              <div className="space-y-2.5 text-xs text-gray-600">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{profile.email}</span>
                </p>
                {profile.age !== null && (
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>Age: {profile.age}</span>
                  </p>
                )}
                {profile.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>{profile.location}</span>
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Edit Profile Modal */}
        {isEditing && (
          <div
            className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
          >
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2
                  id="edit-profile-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Edit Profile
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  aria-label="Close edit profile modal"
                  className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                {formError && (
                  <p
                    role="alert"
                    className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                  >
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="edit-name"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="edit-name"
                      type="text"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, name: e.target.value }))
                      }
                      className="w-full h-10 px-3.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-age"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Age
                    </label>
                    <input
                      id="edit-age"
                      type="number"
                      min={13}
                      max={120}
                      value={formState.age}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, age: e.target.value }))
                      }
                      className="w-full h-10 px-3.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-headline"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Headline / Role
                  </label>
                  <input
                    id="edit-headline"
                    type="text"
                    value={formState.headline}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, headline: e.target.value }))
                    }
                    className="w-full h-10 px-3.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="edit-location"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Location
                    </label>
                    <input
                      id="edit-location"
                      type="text"
                      value={formState.location}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="w-full h-10 px-3.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-website"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Website
                    </label>
                    <input
                      id="edit-website"
                      type="text"
                      value={formState.website}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, website: e.target.value }))
                      }
                      placeholder="https://..."
                      className="w-full h-10 px-3.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-bio"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Bio
                  </label>
                  <textarea
                    id="edit-bio"
                    rows={3}
                    value={formState.bio}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-brand-blue text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }
