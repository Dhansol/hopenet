import { Rss, Users, Navigation, Bookmark, Newspaper, TrendingUp } from 'lucide-react';

const MENU_ITEMS = [
  { icon: Rss, label: 'Feed', active: true },
  { icon: Users, label: 'Followed People' },
  { icon: Navigation, label: 'Groups' },
  { icon: Newspaper, label: 'News' },
  { icon: Bookmark, label: 'Saved Items' },
  { icon: TrendingUp, label: 'Trending' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block sticky top-[5rem] h-[calc(100vh-5rem)] overflow-y-auto">
      <div className="flex flex-col gap-2 p-4">
        {MENU_ITEMS.map((item, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group ${item.active
                ? 'bg-brand-blue/10 text-brand-blue font-semibold shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
          >
            <item.icon className={`w-5 h-5 ${item.active ? 'text-brand-blue' : 'text-gray-500 group-hover:text-brand-blue transition-colors'}`} />
            <span>{item.label}</span>
          </div>
        ))}

        <div className="mt-8 border-t border-gray-100 pt-6 px-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Your Communities</h3>
          <div className="flex flex-col gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-2 hover:text-brand-blue cursor-pointer transition-colors">
              <span className="w-6 h-6 rounded bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs">R</span>
              React Devs
            </div>
            <div className="flex items-center gap-2 hover:text-brand-blue cursor-pointer transition-colors">
              <span className="w-6 h-6 rounded bg-green-100 text-green-600 flex items-center justify-center font-bold text-xs">U</span>
              UI/UX Designers
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
