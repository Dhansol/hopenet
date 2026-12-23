'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import Post from './Post';

const POSTS = [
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
  },
];

export default function Feed() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q')?.trim() ?? '';
  const normalizedQuery = query.toLowerCase();

  const filteredPosts = normalizedQuery
    ? POSTS.filter(
        (post) =>
          post.author.toLowerCase().includes(normalizedQuery) ||
          post.role.toLowerCase().includes(normalizedQuery) ||
          post.content.toLowerCase().includes(normalizedQuery)
      )
    : POSTS;

  return (
    <main className="flex-1 max-w-2xl mx-auto w-full px-4 lg:px-8 py-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 shadow-sm flex gap-4 items-center">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-blue to-blue-400 text-white flex items-center justify-center font-bold flex-shrink-0 cursor-pointer">
          U
        </div>
        <input
          type="text"
          placeholder="Start a post, share a hope..."
          className="bg-gray-50 border border-gray-200 rounded-full px-5 py-2.5 w-full text-sm focus:outline-none hover:bg-gray-100 transition-colors cursor-pointer"
          readOnly
        />
      </div>

      {query && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-brand-blue/20 bg-brand-blue/5 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 text-gray-700 min-w-0">
            <Search className="w-4 h-4 text-brand-blue flex-shrink-0" />
            <span className="truncate">
              Showing {filteredPosts.length}{' '}
              {filteredPosts.length === 1 ? 'post' : 'posts'} for{' '}
              <strong className="text-gray-900">&ldquo;{query}&rdquo;</strong>
            </span>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </Link>
        </div>
      )}

      <div className="flex flex-col">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => <Post key={post.id} {...post} />)
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center shadow-sm">
            <p className="text-sm font-medium text-gray-900">
              No posts match &ldquo;{query}&rdquo;
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Try searching for React, TechCorp, Elena, or Accessibility.
            </p>
            <Link
              href="/"
              className="inline-flex items-center mt-4 px-4 py-2 rounded-full bg-brand-blue text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
            >
              Show all posts
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
