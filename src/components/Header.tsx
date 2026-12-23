'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Check,
  CheckCheck,
  ChevronLeft,
  Home,
  MessageSquare,
  Search,
  Send,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

type OpenMenu = 'network' | 'jobs' | 'messages' | 'notifications' | 'search' | null;

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Person' | 'Community' | 'Institution' | 'Professional';
  query: string;
  href?: string;
}

interface NotificationItem {
  id: string;
  text: string;
  time: string;
  read: boolean;
}

interface NetworkPerson {
  id: string;
  name: string;
  role: string;
  mutual: string;
  initial: string;
  color: string;
}

interface OpportunityItem {
  id: string;
  title: string;
  org: string;
  location: string;
  type: string;
}

interface MessageThread {
  id: string;
  name: string;
  initial: string;
  color: string;
  unread: boolean;
  messages: Array<{ id: string; from: 'them' | 'me'; text: string; time: string }>;
}

const DEMO_SESSION_KEY = 'hopenet_demo_session';
const DEMO_PROFILE_KEY = 'hopenet_demo_profile';
const PROFILE_EVENT = 'hopenet-profile-updated';

const SEARCH_INDEX: SearchItem[] = [
  { id: 's1', title: 'David Chen', subtitle: 'Senior Software Engineer at TechCorp', category: 'Person', query: 'David Chen' },
  { id: 's2', title: 'Elena Rodriguez', subtitle: 'UX/UI Designer | Accessibility Advocate', category: 'Professional', query: 'Elena Rodriguez' },
  { id: 's3', title: 'Sarah Jenkins', subtitle: 'Frontend Engineer', category: 'Person', query: 'Sarah Jenkins' },
  { id: 's4', title: 'Dr. Emily Chen', subtitle: 'AI Researcher', category: 'Professional', query: 'Emily Chen' },
  { id: 's5', title: 'React Devs', subtitle: 'Community · 1.4k members', category: 'Community', query: 'React' },
  { id: 's6', title: 'UI/UX Designers', subtitle: 'Community · 920 members', category: 'Community', query: 'Design' },
  { id: 's7', title: 'TechCorp Innovation Lab', subtitle: 'Institution · Engineering & Research', category: 'Institution', query: 'TechCorp' },
  { id: 's8', title: 'Accessibility First Guild', subtitle: 'Community · Inclusive Design', category: 'Community', query: 'Accessibility' },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', text: 'David Chen reacted to your post on clean typography.', time: '12m ago', read: false },
  { id: 'n2', text: 'Sarah Jenkins sent you a connection request.', time: '1h ago', read: false },
  { id: 'n3', text: 'React Devs posted a new discussion about React 19.', time: '3h ago', read: false },
  { id: 'n4', text: 'Elena Rodriguez commented on your accessibility note.', time: '1d ago', read: true },
];

const NETWORK_PEOPLE: NetworkPerson[] = [
  { id: 'p1', name: 'Sarah Jenkins', role: 'Frontend Engineer', mutual: '3 mutual connections', initial: 'S', color: 'bg-blue-100 text-blue-600' },
  { id: 'p2', name: 'Alex Rivera', role: 'Product Designer', mutual: '1 mutual connection', initial: 'A', color: 'bg-indigo-100 text-indigo-600' },
  { id: 'p3', name: 'Dr. Emily Chen', role: 'AI Researcher', mutual: 'Suggested for you', initial: 'E', color: 'bg-teal-100 text-teal-600' },
];

const OPPORTUNITIES: OpportunityItem[] = [
  { id: 'j1', title: 'Frontend Engineer (React / Next.js)', org: 'TechCorp', location: 'Remote · India', type: 'Full-time' },
  { id: 'j2', title: 'Product Designer — Accessibility', org: 'Inclusive Labs', location: 'Bengaluru', type: 'Hybrid' },
  { id: 'j3', title: 'Community Program Coordinator', org: 'HopeNet Foundation', location: 'Remote', type: 'Part-time' },
];

const INITIAL_THREADS: MessageThread[] = [
  {
    id: 'm1',
    name: 'David Chen',
    initial: 'D',
    color: 'bg-blue-100 text-blue-600',
    unread: true,
    messages: [
      { id: 'dm1', from: 'them', text: 'Hey! Have you tried the new React compiler yet?', time: '10:24 AM' },
      { id: 'dm2', from: 'me', text: 'Planning to test it on HopeNet this week.', time: '10:28 AM' },
      { id: 'dm3', from: 'them', text: 'Nice — let me know how the build times look!', time: '10:30 AM' },
    ],
  },
  {
    id: 'm2',
    name: 'Elena Rodriguez',
    initial: 'E',
    color: 'bg-pink-100 text-pink-600',
    unread: false,
    messages: [
      { id: 'em1', from: 'them', text: 'Loved your post on contrast ratios and calm UI.', time: 'Yesterday' },
    ],
  },
];

function readUserInitialSnapshot(): string {
  try {
    const rawProfile = window.localStorage.getItem(DEMO_PROFILE_KEY);
    const rawSession = window.localStorage.getItem(DEMO_SESSION_KEY);
    const profile: { name?: string } | null = rawProfile ? JSON.parse(rawProfile) : null;
    const session: { name?: string } | null = rawSession ? JSON.parse(rawSession) : null;
    const name = profile?.name?.trim() || session?.name?.trim() || 'User';
    return name.charAt(0).toUpperCase();
  } catch {
    return 'U';
  }
}

function subscribeUserInitial(callback: () => void): () => void {
  const handle = () => callback();
  window.addEventListener('storage', handle);
  window.addEventListener(PROFILE_EVENT, handle);
  return () => {
    window.removeEventListener('storage', handle);
    window.removeEventListener(PROFILE_EVENT, handle);
  };
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<HTMLElement>(null);

  const localInitial = useSyncExternalStore(
    subscribeUserInitial,
    readUserInitialSnapshot,
    () => 'U'
  );
  const [oauthInitial, setOauthInitial] = useState<string | null>(null);
  const userInitial = oauthInitial ?? localInitial;

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: { name?: string } | null } | null) => {
        if (active && data?.authenticated && data.user?.name?.trim()) {
          setOauthInitial(data.user.name.trim().charAt(0).toUpperCase());
        }
      })
      .catch(() => {
        // ignore network errors
      });
    return () => {
      active = false;
    };
  }, []);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [connectedIds, setConnectedIds] = useState<Record<string, boolean>>({});
  const [savedJobIds, setSavedJobIds] = useState<Record<string, boolean>>({});
  const [threads, setThreads] = useState<MessageThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [draftReply, setDraftReply] = useState('');

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const unreadThreads = useMemo(
    () => threads.filter((t) => t.unread).length,
    [threads]
  );

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 5);
    return SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId]
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleMenu = (menu: Exclude<OpenMenu, null | 'search'>) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
    if (menu !== 'messages') {
      setActiveThreadId(null);
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setOpenMenu(null);
    if (trimmed) {
      router.push(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/');
    }
  };

  const handleSelectSearchItem = (item: SearchItem) => {
    setSearchQuery(item.query);
    setOpenMenu(null);
    if (item.href) {
      router.push(item.href);
    } else {
      router.push(`/?q=${encodeURIComponent(item.query)}`);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (pathname === '/') {
      router.push('/');
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const toggleNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const toggleConnect = (id: string) => {
    setConnectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSaveJob = (id: string) => {
    setSavedJobIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openThread = (id: string) => {
    setActiveThreadId(id);
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: false } : t))
    );
  };

  const handleSendReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draftReply.trim();
    if (!text || !activeThreadId) return;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThreadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  from: 'me',
                  text,
                  time: 'Just now',
                },
              ],
            }
          : t
      )
    );
    setDraftReply('');
  };

  const iconButtonClass = (isActive: boolean) =>
    `p-2 rounded-full transition-colors relative ${
      isActive
        ? 'bg-brand-blue/10 text-brand-blue'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-md"
    >
      <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Logo Area */}
        <div className="flex items-center gap-2 text-brand-blue font-bold text-xl sm:text-2xl tracking-tight flex-shrink-0">
          <Link href="/" onClick={() => setOpenMenu(null)}>
            HopeNet
          </Link>
        </div>

        {/* Central Search Bar */}
        <div className="flex-1 max-w-2xl px-2 sm:px-6 lg:px-8 relative">
          <form onSubmit={handleSearchSubmit} className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-blue transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setOpenMenu('search')}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setOpenMenu('search');
              }}
              aria-label="Search people, communities, institutions, and professionals"
              placeholder="Search people, community, institutions, professional workers..."
              className="w-full h-10 pl-10 pr-9 rounded-full border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:bg-white focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all placeholder:text-gray-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200/70 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Search Suggestions Dropdown */}
          {openMenu === 'search' && (
            <div className="absolute left-2 right-2 sm:left-6 sm:right-6 lg:left-8 lg:right-8 top-12 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden z-50">
              <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>
                  {searchQuery.trim()
                    ? `Results for "${searchQuery.trim()}"`
                    : 'Quick search'}
                </span>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
                    }}
                    className="text-brand-blue font-medium hover:underline"
                  >
                    Filter feed
                  </button>
                )}
              </div>

              {filteredSearch.length === 0 ? (
                <p className="px-4 py-6 text-sm text-gray-500 text-center">
                  No matches found for &ldquo;{searchQuery.trim()}&rdquo;.
                </p>
              ) : (
                <ul className="max-h-72 overflow-y-auto py-1">
                  {filteredSearch.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSearchItem(item)}
                        className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center flex-shrink-0">
                            {item.category === 'Institution' ? (
                              <Building2 className="w-4 h-4" />
                            ) : item.category === 'Community' ? (
                              <Users className="w-4 h-4" />
                            ) : (
                              <Search className="w-4 h-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 flex-shrink-0">
                          {item.category}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <nav
          aria-label="Primary toolbar"
          className="flex items-center gap-1 sm:gap-2 flex-shrink-0 relative"
        >
          {/* Home */}
          <Link
            href="/"
            onClick={() => setOpenMenu(null)}
            aria-label="Home"
            title="Home"
            className={iconButtonClass(pathname === '/' && openMenu === null)}
          >
            <Home className="w-5 h-5" />
          </Link>

          {/* Network / Users */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('network')}
              aria-label="Network and people"
              aria-expanded={openMenu === 'network'}
              aria-haspopup="true"
              title="Network"
              className={iconButtonClass(openMenu === 'network')}
            >
              <Users className="w-5 h-5" />
            </button>

            {openMenu === 'network' && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-80 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="font-semibold text-sm text-gray-900">
                    People &amp; Network
                  </h2>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    aria-label="Close network menu"
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-full"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  {NETWORK_PEOPLE.map((person) => {
                    const isConnected = Boolean(connectedIds[person.id]);
                    return (
                      <div
                        key={person.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${person.color}`}
                          >
                            {person.initial}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {person.name}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {person.role}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              {person.mutual}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleConnect(person.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium flex-shrink-0 transition-colors ${
                            isConnected
                              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              : 'bg-brand-pink/10 text-brand-pink hover:bg-brand-pink hover:text-white'
                          }`}
                        >
                          {isConnected ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Pending
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              Connect
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Opportunities / Briefcase */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('jobs')}
              aria-label="Opportunities"
              aria-expanded={openMenu === 'jobs'}
              aria-haspopup="true"
              title="Opportunities"
              className={iconButtonClass(openMenu === 'jobs')}
            >
              <Briefcase className="w-5 h-5" />
            </button>

            {openMenu === 'jobs' && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-80 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="font-semibold text-sm text-gray-900">
                    Opportunities
                  </h2>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    aria-label="Close opportunities menu"
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-full"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  {OPPORTUNITIES.map((job) => {
                    const isSaved = Boolean(savedJobIds[job.id]);
                    return (
                      <div
                        key={job.id}
                        className="px-4 py-3 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {job.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {job.org} · {job.location}
                          </p>
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue text-[11px] font-medium">
                            {job.type}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaveJob(job.id)}
                          aria-label={isSaved ? 'Remove saved opportunity' : 'Save opportunity'}
                          className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${
                            isSaved
                              ? 'text-brand-blue bg-brand-blue/10'
                              : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${isSaved ? 'fill-brand-blue' : ''}`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('messages')}
              aria-label="Messages"
              aria-expanded={openMenu === 'messages'}
              aria-haspopup="true"
              title="Messages"
              className={iconButtonClass(openMenu === 'messages')}
            >
              <MessageSquare className="w-5 h-5" />
              {unreadThreads > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-blue rounded-full" />
              )}
            </button>

            {openMenu === 'messages' && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-80 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {activeThread && (
                      <button
                        type="button"
                        onClick={() => setActiveThreadId(null)}
                        aria-label="Back to message list"
                        className="p-1 -ml-1 text-gray-500 hover:text-gray-800 rounded-full hover:bg-gray-100"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}
                    <h2 className="font-semibold text-sm text-gray-900">
                      {activeThread ? activeThread.name : 'Messages'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    aria-label="Close messages menu"
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-full"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {!activeThread ? (
                  <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                    {threads.map((thread) => {
                      const lastMsg = thread.messages[thread.messages.length - 1];
                      return (
                        <button
                          key={thread.id}
                          type="button"
                          onClick={() => openThread(thread.id)}
                          className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${thread.color}`}
                          >
                            {thread.initial}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {thread.name}
                              </p>
                              <span className="text-[11px] text-gray-400 flex-shrink-0">
                                {lastMsg?.time}
                              </span>
                            </div>
                            <p
                              className={`text-xs truncate mt-0.5 ${
                                thread.unread
                                  ? 'text-gray-900 font-medium'
                                  : 'text-gray-500'
                              }`}
                            >
                              {lastMsg?.from === 'me' ? 'You: ' : ''}
                              {lastMsg?.text}
                            </p>
                          </div>
                          {thread.unread && (
                            <span className="w-2 h-2 rounded-full bg-brand-blue flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div className="p-3 space-y-2.5 max-h-60 overflow-y-auto bg-gray-50/70">
                      {activeThread.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            msg.from === 'me' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                              msg.from === 'me'
                                ? 'bg-brand-blue text-white rounded-br-sm'
                                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="text-[10px] text-gray-400 mt-0.5 px-1">
                            {msg.time}
                          </span>
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={handleSendReply}
                      className="p-2.5 border-t border-gray-100 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={draftReply}
                        onChange={(e) => setDraftReply(e.target.value)}
                        placeholder="Write a reply..."
                        className="flex-1 h-9 px-3 rounded-full bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:bg-white focus:border-brand-blue"
                      />
                      <button
                        type="submit"
                        disabled={!draftReply.trim()}
                        aria-label="Send message"
                        className="w-9 h-9 rounded-full bg-brand-blue text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('notifications')}
              aria-label={`Notifications${
                unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ''
              }`}
              aria-expanded={openMenu === 'notifications'}
              aria-haspopup="true"
              title="Notifications"
              className={iconButtonClass(openMenu === 'notifications')}
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-pink rounded-full" />
              )}
            </button>

            {openMenu === 'notifications' && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-80 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="font-semibold text-sm text-gray-900">
                    Notifications
                    {unreadNotifications > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 rounded-full bg-brand-pink/10 text-brand-pink text-[11px] font-semibold">
                        {unreadNotifications}
                      </span>
                    )}
                  </h2>
                  {unreadNotifications > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleNotificationRead(item.id)}
                      className={`w-full px-4 py-3 text-left flex items-start gap-3 hover:bg-gray-50 transition-colors ${
                        item.read ? 'bg-white' : 'bg-brand-blue/5'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          item.read ? 'bg-gray-200' : 'bg-brand-pink'
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-xs leading-relaxed ${
                            item.read
                              ? 'text-gray-600'
                              : 'text-gray-900 font-medium'
                          }`}
                        >
                          {item.text}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">
                          {item.time}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Avatar */}
          <Link
            href="/profile"
            onClick={() => setOpenMenu(null)}
            aria-label="Profile"
            title="Profile"
            className={`h-8 w-8 ml-1 bg-gradient-to-tr from-brand-blue to-blue-400 rounded-full text-white flex items-center justify-center font-semibold text-sm cursor-pointer shadow-sm shadow-brand-blue/20 hover:opacity-90 transition-all ${
              pathname === '/profile' ? 'ring-2 ring-brand-blue ring-offset-2' : ''
            }`}
          >
            {userInitial}
          </Link>
        </nav>
      </div>
    </header>
  );
}
