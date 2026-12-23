'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bookmark,
  Navigation,
  Newspaper,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import Post from './Post';
import {
  COMMUNITIES,
  FEED_POSTS,
  readSavedPostIdsSnapshot,
  subscribeSavedPosts,
  type SidebarTab,
} from '@/data/posts';

const TAB_META: Record<
  Exclude<SidebarTab, 'feed'>,
  { title: string; description: string; icon: typeof Users }
> = {
  following: {
    title: 'Followed People',
    description: 'Latest updates from people you follow on HopeNet.',
    icon: Users,
  },
  groups: {
    title: 'Groups & Communities',
    description: 'Posts from React Devs, UI/UX Designers, and your circles.',
    icon: Navigation,
  },
  news: {
    title: 'News',
    description: 'Curated tech and community news updates.',
    icon: Newspaper,
  },
  saved: {
    title: 'Saved Items',
    description: 'Posts you bookmarked to revisit anytime.',
    icon: Bookmark,
  },
  trending: {
    title: 'Trending',
    description: 'Most liked posts across HopeNet right now.',
    icon: TrendingUp,
  },
};

export default function Feed() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q')?.trim() ?? '';
  const normalizedQuery = query.toLowerCase();
  const communitySlug = searchParams.get('community');
  const rawTab = searchParams.get('tab') as SidebarTab | null;
  const activeCommunity = COMMUNITIES.find((c) => c.slug === communitySlug) ?? null;
  const activeTab: SidebarTab = activeCommunity
    ? 'feed'
    : rawTab && rawTab in TAB_META
    ? rawTab
    : 'feed';

  const savedIdsJson = useSyncExternalStore(
    subscribeSavedPosts,
    readSavedPostIdsSnapshot,
    () => '[]'
  );
  const savedIds: string[] = JSON.parse(savedIdsJson);

  let posts = [...FEED_POSTS];

  if (activeCommunity) {
    posts = posts.filter((post) => post.communitySlug === activeCommunity.slug);
  } else if (activeTab === 'following') {
    posts = posts.filter((post) => post.followedAuthor);
  } else if (activeTab === 'groups') {
    posts = posts.filter((post) => post.category === 'community');
  } else if (activeTab === 'news') {
    posts = posts.filter((post) => post.category === 'news');
  } else if (activeTab === 'saved') {
    posts = posts.filter((post) => savedIds.includes(post.id));
  } else if (activeTab === 'trending') {
    posts = posts.sort((a, b) => b.likes - a.likes);
  }

  if (normalizedQuery) {
    posts = posts.filter(
      (post) =>
        post.author.toLowerCase().includes(normalizedQuery) ||
        post.role.toLowerCase().includes(normalizedQuery) ||
        post.content.toLowerCase().includes(normalizedQuery)
    );
  }

  const getBadge = (postId: string): string | undefined => {
    const post = FEED_POSTS.find((p) => p.id === postId);
    if (!post) return undefined;
    if (post.category === 'news') return 'News';
    if (post.communitySlug) {
      return COMMUNITIES.find((c) => c.slug === post.communitySlug)?.name;
    }
    return undefined;
  };

  const tabInfo = activeTab !== 'feed' ? TAB_META[activeTab] : null;
  const TabIcon = tabInfo?.icon;

  return (
    <main className="flex-1 max-w-2xl mx-auto w-full px-0 sm:px-4 lg:px-8 py-4 lg:py-6">
      {/* Section Header for Community or Sidebar Tab */}
      {activeCommunity && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0 ${activeCommunity.badgeClass}`}
            >
              {activeCommunity.initial}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-gray-900">
                  {activeCommunity.name}
                </h1>
                <span className="text-xs text-gray-400 font-medium">
                  {activeCommunity.members}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {activeCommunity.description}
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-brand-blue hover:underline flex-shrink-0"
          >
            All posts
          </Link>
        </div>
      )}

      {tabInfo && TabIcon && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center flex-shrink-0">
              <TabIcon className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-gray-900">{tabInfo.title}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{tabInfo.description}</p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-brand-blue hover:underline flex-shrink-0"
          >
            All posts
          </Link>
        </div>
      )}

      {/* Community cards when viewing Groups */}
      {activeTab === 'groups' && !activeCommunity && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {COMMUNITIES.map((community) => (
            <Link
              key={community.slug}
              href={`/?community=${community.slug}`}
              className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-brand-blue/30 transition-all flex items-start gap-3"
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base flex-shrink-0 ${community.badgeClass}`}
              >
                {community.initial}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-gray-900">
                  {community.name}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{community.members}</p>
                <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">
                  {community.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Post composer stub */}
      {activeTab === 'feed' && !activeCommunity && !query && (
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
      )}

      {/* Search filter banner */}
      {query && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-brand-blue/20 bg-brand-blue/5 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 text-gray-700 min-w-0">
            <Search className="w-4 h-4 text-brand-blue flex-shrink-0" />
            <span className="truncate">
              Showing {posts.length} {posts.length === 1 ? 'post' : 'posts'} for{' '}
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

      {/* Post list */}
      <div className="flex flex-col">
        {posts.length > 0 ? (
          posts.map((post) => (
            <Post
              key={post.id}
              id={post.id}
              author={post.author}
              role={post.role}
              initial={post.initial}
              time={post.time}
              content={post.content}
              likes={post.likes}
              comments={post.comments}
              badge={getBadge(post.id)}
            />
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center shadow-sm">
            {activeTab === 'saved' ? (
              <>
                <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center mx-auto mb-3">
                  <Bookmark className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  No saved items yet
                </p>
                <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                  Click the <strong>Save</strong> button on any post in the feed to keep it here.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-900">
                  {query
                    ? `No posts match “${query}”`
                    : 'No posts available in this section yet.'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {query
                    ? 'Try searching for React, TechCorp, Elena, or Accessibility.'
                    : 'Switch back to the main feed to explore all posts.'}
                </p>
              </>
            )}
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
