import React, { useState } from 'react';
import { ThumbsUp, MessageSquare, Send, Calendar, ArrowUpRight, Flame } from 'lucide-react';
import { Complaint, Comment } from '../types';
import ProgressPhotosCarousel from './ProgressPhotosCarousel';

interface ForumSectionProps {
  complaints: Complaint[];
  selectedComplaintId: string | null;
  onUpvoteComplaint: (id: string) => Promise<void>;
  onAddComment: (complaintId: string, author: string, role: string, text: string) => Promise<void>;
  onSelectComplaint: (id: string) => void;
}

export default function ForumSection({
  complaints,
  selectedComplaintId,
  onUpvoteComplaint,
  onAddComment,
  onSelectComplaint
}: ForumSectionProps) {
  const [userName, setUserName] = useState('');
  const [commentRole, setCommentRole] = useState<'citizen' | 'official' | 'contractor'>('citizen');
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Find currently selected complaint, fallback to the first one with activities if null
  const activeComplaint = complaints.find(c => c.id === selectedComplaintId) || complaints[0];

  const handleUpvote = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await onUpvoteComplaint(id);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !activeComplaint) return;
    
    setIsSubmittingComment(true);
    try {
      const author = userName.trim() || 'Anonymous';
      await onAddComment(activeComplaint.id, author, commentRole, commentText.trim());
      setCommentText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4" id="community-forum-workspace">
      
      {/* Title banner */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl">
            <ThumbsUp className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">Citizen Forum & Upvotes</h3>
            <p className="text-xs text-slate-500 font-medium">Verify civic action upvotes escalation index</p>
          </div>
        </div>
      </div>

      {activeComplaint ? (
        <div className="space-y-4">
          {/* Complaint spotlight row summary */}
          <div className="p-3 border border-stone-200/90 rounded-xl bg-stone-50/40 relative">
            <div className="flex justify-between items-start gap-1">
              <span className="font-extrabold text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-mono">
                Spotlight Node: {activeComplaint.id}
              </span>
              
              {/* Upvote score button */}
              <button
                onClick={(e) => handleUpvote(e, activeComplaint.id)}
                className="px-2.5 py-1 text-xs font-bold rounded-full bg-rose-100 hover:bg-rose-200 text-rose-800 transition-colors flex items-center gap-1 cursor-pointer"
                id="spotlight-upvote-btn"
              >
                <ThumbsUp className="h-3 w-3 fill-rose-600 stroke-[3] text-rose-800" />
                <span>Upvote ({activeComplaint.upvotes})</span>
              </button>
            </div>
            
            <h4 className="font-bold text-xs text-stone-900 mt-2 line-clamp-1">{activeComplaint.title}</h4>
            <p className="text-[11px] text-stone-500 font-mono mb-1.5">{activeComplaint.location.address}</p>
            <p className="text-xs text-stone-600 leading-relaxed mb-3">{activeComplaint.description}</p>
            
            {/* Multi-photo progress stages Carousel component */}
            <div className="my-3.5">
              <ProgressPhotosCarousel complaint={activeComplaint} />
            </div>
            
            {/* Status indicators */}
            <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-mono text-stone-500 pt-1 border-t border-stone-200/50">
              <span className="font-semibold bg-stone-150 px-1.5 py-0.5 rounded text-stone-700 uppercase">
                {activeComplaint.damageType.replace('_', ' ')}
              </span>
              <span className={`px-1.5 py-0.5 rounded font-bold ${
                activeComplaint.priority === 'high' ? 'bg-red-50 text-red-700' : 'bg-stone-100 text-stone-700'
              }`}>
                Priority: {activeComplaint.priority}
              </span>
              <span className="text-stone-400">
                Created: {new Date(activeComplaint.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Comments list thread */}
          <div className="space-y-3">
            <h5 className="text-[10px] font-extrabold text-stone-400 tracking-wider uppercase flex items-center gap-1">
              <MessageSquare className="h-4 w-4 text-stone-500" />
              Complaint Activity Thread ({activeComplaint.comments.length})
            </h5>

            <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1" id="comments-scroller">
              {activeComplaint.comments.length === 0 ? (
                <p className="text-center py-4 text-xs text-stone-400 italic">No community comments yet. Start the circular debate below!</p>
              ) : (
                activeComplaint.comments.map((comm) => {
                  let roleColor = 'text-stone-500 bg-stone-100';
                  if (comm.role === 'official') roleColor = 'text-indigo-800 bg-indigo-50 border border-indigo-150';
                  else if (comm.role === 'contractor') roleColor = 'text-amber-800 bg-amber-50 border border-amber-150';

                  return (
                    <div key={comm.id} className="p-3 rounded-lg border border-stone-100 bg-stone-50/50 space-y-1 text-xs">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-stone-800">{comm.userName}</span>
                          <span className={`px-1.5 py-0.2 rounded font-bold text-[9px] uppercase ${roleColor}`}>
                            {comm.role}
                          </span>
                        </div>
                        <span className="text-stone-400">
                          {new Date(comm.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-stone-700 leading-relaxed font-sans">{comm.text}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Comment submission form */}
          <form onSubmit={handleSubmitComment} className="space-y-3 border-t border-stone-100 pt-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-stone-500">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Officer Ryan or Aisha"
                  className="w-full border border-stone-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-red-500 text-stone-800 text-xs bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-stone-500">Affiliated Role</label>
                <select
                  value={commentRole}
                  onChange={(e) => setCommentRole(e.target.value as any)}
                  className="w-full border border-stone-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-red-500 text-stone-800 text-xs bg-stone-50"
                >
                  <option value="citizen">Citizen Representative</option>
                  <option value="official">Municipal Inspector</option>
                  <option value="contractor">Deployed Roadwork Contractor</option>
                </select>
              </div>
            </div>

            <div className="space-y-1 relative">
              <label className="block text-[10px] font-bold text-stone-500">Write Discussion Comment</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ask for updates, confirm repair verification safety..."
                  className="flex-1 border border-stone-200 rounded-lg px-3 py-1.5 outline-none focus:border-red-500 text-stone-800 text-xs bg-stone-50"
                  id="forum-msg-input"
                />
                <button
                  type="submit"
                  disabled={isSubmittingComment}
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-rose-600/10 active:scale-98 cursor-pointer shrink-0"
                >
                  Post Notes
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <p className="text-xs text-stone-500 italic text-center py-8">Select a reported complaint on the map to join discussions.</p>
      )}

      {/* High-priority Community trending list block */}
      <div className="border-t border-stone-100 pt-3 space-y-2">
        <h5 className="text-[10px] font-extrabold text-stone-400 tracking-wider uppercase flex items-center gap-1">
          <Flame className="h-3.5 w-3.5 text-orange-500" />
          Active Community Escalations
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {complaints.slice(0, 4).map(c => (
            <div
              key={c.id}
              onClick={() => onSelectComplaint(c.id)}
              className={`p-2 border rounded-lg hover:border-rose-400 transition-all flex justify-between items-center cursor-pointer ${
                c.id === activeComplaint?.id ? 'border-rose-500 bg-rose-50/10' : 'border-stone-100 bg-stone-50/30'
              }`}
            >
              <div className="truncate max-w-[140px] space-y-0.5">
                <h6 className="font-bold text-stone-800 truncate line-clamp-1">{c.title}</h6>
                <p className="text-[9px] font-mono text-stone-400">{c.location.address}</p>
              </div>
              <button
                onClick={(e) => handleUpvote(e, c.id)}
                className="shrink-0 flex items-center gap-1 hover:scale-105 active:scale-95 text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-[10px] font-bold font-mono border border-rose-100"
              >
                ▲ {c.upvotes}
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
