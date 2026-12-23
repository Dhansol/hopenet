'use client';

import { useState, useSyncExternalStore } from 'react';
import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Share2,
  UserPlus,
} from 'lucide-react';
import {
  readSavedPostIdsSnapshot,
  subscribeSavedPosts,
  toggleSavedPostId,
} from '@/data/posts';

interface PostProps {
  id?: string;
  author: string;
  role: string;
  initial: string;
  time: string;
  content: string;
  likes: number;
  comments: Array<{ author: string; text: string; initial: string }>;
  badge?: string;
}

export default function Post({
  id,
  author,
  role,
  initial,
  time,
  content,
  likes: initialLikes,
  comments: initialComments,
  badge,
}: PostProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [connected, setConnected] = useState(false);
  const [localSaved, setLocalSaved] = useState(false);

  const savedIdsJson = useSyncExternalStore(
    subscribeSavedPosts,
    readSavedPostIdsSnapshot,
    () => '[]'
  );
  const savedIds: string[] = JSON.parse(savedIdsJson);
  const isSaved = id ? savedIds.includes(id) : localSaved;

  const handleLike = () => {
    setLikes((prev) => (isLiked ? prev - 1 : prev + 1));
    setIsLiked(!isLiked);
  };

  const handleSave = () => {
    if (id) {
      toggleSavedPostId(id);
    } else {
      setLocalSaved((prev) => !prev);
    }
  };

  return (
    <article className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm mb-6 transition-all hover:shadow-md">
      {/* Post Header */}
      <div className="flex justify-between items-start gap-3 mb-4">
        <div className="flex gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-blue to-cyan-500 text-white flex items-center justify-center font-bold text-lg shadow-sm flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-gray-900 cursor-pointer hover:text-brand-blue transition-colors">
                {author}
              </h3>
              {badge && (
                <span className="px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue text-[11px] font-medium">
                  {badge}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 truncate">{role}</p>
            <p className="text-xs text-gray-400 mt-0.5">{time}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setConnected((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              connected
                ? 'text-gray-500 border border-gray-200 hover:bg-gray-50'
                : 'bg-brand-pink/10 text-brand-pink hover:bg-brand-pink hover:text-white shadow-sm'
            }`}
          >
            {!connected && <UserPlus className="w-4 h-4" />}
            {connected ? 'Pending' : 'Connect'}
          </button>
          <button
            type="button"
            aria-label="More options"
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-gray-800 leading-relaxed whitespace-pre-line">
          {content}
        </p>
      </div>

      {/* Post Stats */}
      <div className="flex items-center gap-4 py-3 border-y border-gray-100 text-gray-500 text-sm">
        <span className="flex items-center gap-1.5">
          <Heart
            className={`w-4 h-4 ${isLiked ? 'fill-brand-pink text-brand-pink' : ''}`}
          />
          {likes} Likes
        </span>
        <button
          type="button"
          className="flex items-center gap-1.5 hover:text-brand-blue transition-colors"
          onClick={() => setShowComments((prev) => !prev)}
        >
          <MessageCircle className="w-4 h-4" />
          {initialComments.length} Comments
        </button>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-3 gap-1">
        <button
          type="button"
          onClick={handleLike}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl transition-all font-medium text-sm ${
            isLiked
              ? 'text-brand-pink bg-brand-pink/5 hover:bg-brand-pink/10'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isLiked ? 'fill-brand-pink' : ''}`} />
          <span className="hidden sm:inline">{isLiked ? 'Liked' : 'Like'}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium text-sm"
        >
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Comment</span>
        </button>
        <button
          type="button"
          onClick={handleSave}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Remove from saved items' : 'Save post'}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl transition-all font-medium text-sm ${
            isSaved
              ? 'text-brand-blue bg-brand-blue/5 hover:bg-brand-blue/10'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 sm:w-5 sm:h-5 ${isSaved ? 'fill-brand-blue' : ''}`}
          />
          <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
        </button>
        <button
          type="button"
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium text-sm"
        >
          <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
              U
            </div>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Write a comment..."
                className="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
              />
            </div>
          </div>

          {initialComments.map((comment, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-1">
                {comment.initial}
              </div>
              <div className="bg-gray-50 rounded-2xl p-3 flex-1">
                <p className="font-semibold text-sm text-gray-900">
                  {comment.author}
                </p>
                <p className="text-sm text-gray-700 mt-1">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
