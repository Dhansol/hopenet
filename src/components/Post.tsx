'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal, UserPlus } from 'lucide-react';

interface PostProps {
  author: string;
  role: string;
  initial: string;
  time: string;
  content: string;
  likes: number;
  comments: Array<{ author: string; text: string; initial: string }>;
}

export default function Post({ author, role, initial, time, content, likes: initialLikes, comments: initialComments }: PostProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [connected, setConnected] = useState(false);

  const handleLike = () => {
    setLikes(prev => isLiked ? prev - 1 : prev + 1);
    setIsLiked(!isLiked);
  };

  return (
    <article className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm mb-6 transition-all hover:shadow-md">
      {/* Post Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-blue to-cyan-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
            {initial}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 group cursor-pointer hover:text-brand-blue transition-colors">
              {author}
            </h3>
            <p className="text-sm text-gray-500">{role}</p>
            <p className="text-xs text-gray-400 mt-0.5">{time}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!connected && (
            <button
              onClick={() => setConnected(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-pink/10 text-brand-pink text-sm font-medium hover:bg-brand-pink hover:text-white transition-all shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              Connect
            </button>
          )}
          {connected && (
            <span className="px-3 py-1.5 text-sm font-medium text-gray-400 border border-gray-200 rounded-full">
              Pending
            </span>
          )}
          <button className="text-gray-400 hover:text-gray-600 p-1">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-gray-800 leading-relaxed whitespace-pre-line">{content}</p>
      </div>

      {/* Post Stats */}
      <div className="flex items-center gap-4 py-3 border-y border-gray-100 text-gray-500 text-sm">
        <span className="flex items-center gap-1.5">
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-brand-pink text-brand-pink' : ''}`} />
          {likes} Likes
        </span>
        <span className="flex items-center gap-1.5 cursor-pointer hover:text-brand-blue transition-colors" onClick={() => setShowComments(!showComments)}>
          <MessageCircle className="w-4 h-4" />
          {initialComments.length} Comments
        </span>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-3">
        <button
          onClick={handleLike}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl transition-all font-medium ${isLiked ? 'text-brand-pink bg-brand-pink/5 hover:bg-brand-pink/10' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-brand-pink' : ''}`} />
          {isLiked ? 'Liked' : 'Like'}
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium"
        >
          <MessageCircle className="w-5 h-5" />
          Comment
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium">
          <Share2 className="w-5 h-5" />
          Share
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
                <p className="font-semibold text-sm text-gray-900">{comment.author}</p>
                <p className="text-sm text-gray-700 mt-1">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
