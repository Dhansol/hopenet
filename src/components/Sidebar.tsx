'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bookmark,
  Navigation,
  Newspaper,
  Rss,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  COMMUNITIES,
  FEED_POSTS,
  readSavedPostIdsSnapshot,
  subscribeSavedPosts,
  type SidebarTab,
} from '@/data/posts';

const MENU_ITEMS: Array<{
  id: SidebarTab;
  icon: typeof Rss;
  label: string;
  href: string;
}> = [
  { id: 'feed', icon: Rss, label: 'Feed', href: '/' },
  { id: 'following', icon: Users, label: 'Followed People', href: '/?tab=following' },
  { id: 'groups', icon: Navigation, label: 'Groups', href: '/?tab=groups' },
  { id: 'news', icon: Newspaper, label: 'News', href: '/?tab=news' },
  { id: 'saved', icon: Bookmark, label: 'Saved Items', href: '/?tab=saved' },
  { id: 'trending', icon: TrendingUp, label: 'Trending', href: '/?tab=trending' },
];

export default function Sidebar() {
  const searchParams = useSearchParams();
  const activeCommunity = searchParams.get('community');
  const rawTab = searchParams.get('tab') as SidebarTab | null;
  const activeTab: SidebarTab | null = activeCommunity
    ? null
    : MENU_ITEMS.some((item) => item.id === rawTab)
    ? rawTab
    : 'feed';

  const savedIdsJson = useSyncExternalStore(
    subscribeSavedPosts,
    readSavedPostIdsSnapshot,
    () => '[]'
  );
  const savedCount = (JSON.parse(savedIdsJson) as string[]).filter((id) =>
    FEED_POSTS.some((post) => post.id === id)
  ).length;

  return (
    <>
      {/* Mobile / Tablet horizontal nav */}
      <nav
        aria-label="Feed navigation"
        className="lg:hidden w-full overflow-x-auto pb-2 px-1 -mx-1"
      >
        <div className="flex items-center gap-2 min-w-max">
          {MENU_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-600 hover:text-brand-blue'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.id === 'saved' && savedCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-brand-blue/10 text-brand-blue'
                    }`}
                  >
                    {savedCount}
                  </span>
                )}
              </Link>
            );
          })}
          {COMMUNITIES.map((community) => {
            const isActive = activeCommunity === community.slug;
            return (
              <Link
                key={community.slug}
                href={`/?community=${community.slug}`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-600 hover:text-brand-blue'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center ${
                    isActive ? 'bg-white/20 text-white' : community.badgeClass
                  }`}
                >
                  {community.initial}
                </span>
                {community.name}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop sticky sidebar */}
      <aside className="w-64 flex-shrink-0 hidden lg:block sticky top-[5rem] h-[calc(100vh-5rem)] overflow-y-auto">
        <nav aria-label="Sidebar navigation" className="flex flex-col gap-1.5 p-4">
          {MENU_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-brand-blue/10 text-brand-blue font-semibold shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <item.icon
                    className={`w-5 h-5 flex-shrink-0 ${
                      isActive
                        ? 'text-brand-blue'
                        : 'text-gray-500 group-hover:text-brand-blue transition-colors'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'saved' && savedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue text-xs font-semibold flex-shrink-0">
                    {savedCount}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="mt-8 border-t border-gray-100 pt-6 px-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
              Your Communities
            </h3>
            <div className="flex flex-col gap-1.5 text-sm">
              {COMMUNITIES.map((community) => {
                const isActive = activeCommunity === community.slug;
                return (
                  <Link
                    key={community.slug}
                    href={`/?community=${community.slug}`}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors ${
                      isActive
                        ? 'bg-brand-blue/10 text-brand-blue font-semibold'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-brand-blue'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded flex items-center justify-center font-bold text-xs flex-shrink-0 ${community.badgeClass}`}
                    >
                      {community.initial}
                    </span>
                    <span className="truncate">{community.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}
