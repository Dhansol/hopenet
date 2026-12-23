export type SidebarTab =
  | 'feed'
  | 'following'
  | 'groups'
  | 'news'
  | 'saved'
  | 'trending';

export interface CommentItem {
  author: string;
  initial: string;
  text: string;
}

export interface FeedPost {
  id: string;
  author: string;
  role: string;
  initial: string;
  time: string;
  content: string;
  likes: number;
  comments: CommentItem[];
  category: 'update' | 'community' | 'news';
  communitySlug?: 'react-devs' | 'ui-ux-designers';
  followedAuthor?: boolean;
}

export interface CommunityInfo {
  slug: 'react-devs' | 'ui-ux-designers';
  name: string;
  initial: string;
  badgeClass: string;
  members: string;
  description: string;
}

export const COMMUNITIES: CommunityInfo[] = [
  {
    slug: 'react-devs',
    name: 'React Devs',
    initial: 'R',
    badgeClass: 'bg-purple-100 text-purple-600',
    members: '1.4k members',
    description: 'Discussions on React 19, Next.js App Router, compilers, and frontend performance.',
  },
  {
    slug: 'ui-ux-designers',
    name: 'UI/UX Designers',
    initial: 'U',
    badgeClass: 'bg-green-100 text-green-600',
    members: '920 members',
    description: 'Sharing interface critiques, typography notes, and accessibility-first design systems.',
  },
];

export const FEED_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    author: 'David Chen',
    role: 'Senior Software Engineer at TechCorp',
    initial: 'D',
    time: '2 hours ago',
    content:
      'Just launched our new React compiler internally! The performance gains are absolutely incredible. Seeing up to 40% reduction in initial load times across our major dashboards. 🚀\n\nWho else is experimenting with advanced compiler features?',
    likes: 124,
    comments: [
      {
        author: 'Jane Smith',
        initial: 'J',
        text: 'That’s amazing! Did you run into any issues migrating legacy class components?',
      },
      {
        author: 'Mike Ross',
        initial: 'M',
        text: 'Would love to read a blog post about this. Please write one!',
      },
    ],
    category: 'community',
    communitySlug: 'react-devs',
    followedAuthor: true,
  },
  {
    id: 'post-2',
    author: 'Elena Rodriguez',
    role: 'UX/UI Designer | Accessibility Advocate',
    initial: 'E',
    time: '5 hours ago',
    content:
      'Accessibility is not an afterthought, it is the foundation of good design. Today I shared a thread on why contrast ratios matter more than aesthetic minimalism. Let us build for everyone. 🌍💙',
    likes: 89,
    comments: [
      {
        author: 'Sam Wilson',
        initial: 'S',
        text: 'Totally agree. Too many modern sites fail basic contrast tests.',
      },
    ],
    category: 'community',
    communitySlug: 'ui-ux-designers',
    followedAuthor: true,
  },
  {
    id: 'post-3',
    author: 'HopeNet Newsroom',
    role: 'Official Platform Updates & Tech News',
    initial: 'H',
    time: '6 hours ago',
    content:
      'Weekly Digest: Open-source web frameworks are seeing record adoption in community platforms, with Server Components and accessible component primitives leading developer surveys this quarter.',
    likes: 215,
    comments: [
      {
        author: 'Alex Rivera',
        initial: 'A',
        text: 'Great summary! Love seeing accessibility highlighted at the top.',
      },
    ],
    category: 'news',
    followedAuthor: false,
  },
  {
    id: 'post-4',
    author: 'Sarah Jenkins',
    role: 'Frontend Engineer',
    initial: 'S',
    time: '9 hours ago',
    content:
      'Tip for React Devs: before reaching for extra state libraries, check how far URL search params + Server Components can take your filtering UI. Bookmarkable, shareable, and easy to reason about.',
    likes: 156,
    comments: [
      {
        author: 'David Chen',
        initial: 'D',
        text: 'URL-driven state is underrated. Works great for feeds and search too!',
      },
    ],
    category: 'community',
    communitySlug: 'react-devs',
    followedAuthor: true,
  },
  {
    id: 'post-5',
    author: 'Alex Rivera',
    role: 'Product Designer',
    initial: 'A',
    time: '1 day ago',
    content:
      'Redesigned our onboarding card to ask only for name, age, and email on signup. Drop-off fell significantly once we removed unnecessary form friction.',
    likes: 98,
    comments: [],
    category: 'community',
    communitySlug: 'ui-ux-designers',
    followedAuthor: false,
  },
  {
    id: 'post-6',
    author: 'Global Tech Brief',
    role: 'Daily Engineering & Community News',
    initial: 'G',
    time: '1 day ago',
    content:
      'News: Universities and local nonprofits are partnering to offer free mentorship circles for early-career developers and designers focusing on real-world portfolio projects.',
    likes: 182,
    comments: [
      {
        author: 'Dr. Emily Chen',
        initial: 'E',
        text: 'Mentorship circles make a huge difference for first-time builders.',
      },
    ],
    category: 'news',
    followedAuthor: false,
  },
];

export const SAVED_POSTS_KEY = 'hopenet_saved_posts';
export const SAVED_POSTS_EVENT = 'hopenet-saved-posts-updated';

export function readSavedPostIdsSnapshot(): string {
  try {
    const raw = window.localStorage.getItem(SAVED_POSTS_KEY);
    if (!raw) return '[]';
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? JSON.stringify(parsed) : '[]';
  } catch {
    return '[]';
  }
}

export function subscribeSavedPosts(callback: () => void): () => void {
  const handle = () => callback();
  window.addEventListener('storage', handle);
  window.addEventListener(SAVED_POSTS_EVENT, handle);
  return () => {
    window.removeEventListener('storage', handle);
    window.removeEventListener(SAVED_POSTS_EVENT, handle);
  };
}

export function toggleSavedPostId(postId: string): void {
  try {
    const current: string[] = JSON.parse(readSavedPostIdsSnapshot());
    const exists = current.includes(postId);
    const next = exists
      ? current.filter((id) => id !== postId)
      : [...current, postId];
    window.localStorage.setItem(SAVED_POSTS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SAVED_POSTS_EVENT));
  } catch {
    // ignore storage errors
  }
}
