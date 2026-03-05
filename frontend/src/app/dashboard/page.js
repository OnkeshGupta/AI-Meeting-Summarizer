// src/app/dashboard/page.js
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { meetingsAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDistanceToNow } from 'date-fns';

const StatusBadge = ({ status }) => {
  const map = {
    completed: { label: 'Completed', class: 'badge-completed' },
    processing: { label: 'Processing...', class: 'badge-processing' },
    failed: { label: 'Failed', class: 'badge-failed' },
    pending: { label: 'Pending', class: 'badge-pending' },
  };
  const s = map[status] || map.pending;
  return <span className={s.class}>{s.label}</span>;
};

const SkeletonCard = () => (
  <div className="card p-5 space-y-3">
    <div className="skeleton h-5 w-3/4 rounded-lg" />
    <div className="skeleton h-4 w-1/2 rounded-lg" />
    <div className="skeleton h-4 w-1/4 rounded-lg" />
  </div>
);

export default function DashboardPage() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [deletingId, setDeletingId] = useState(null);
  const { user } = useAuth();
  const router = useRouter();

  const fetchMeetings = useCallback(async (searchQuery = '', page = 1) => {
    setLoading(true);
    try {
      const res = await meetingsAPI.getAll({ search: searchQuery, page, limit: 9 });
      setMeetings(res.data.data.meetings);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      fetchMeetings(searchInput, 1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, fetchMeetings]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!confirm('Delete this meeting?')) return;
    
    setDeletingId(id);
    try {
      await meetingsAPI.delete(id);
      toast.success('Meeting deleted');
      fetchMeetings(search);
    } catch {
      toast.error('Failed to delete meeting');
    } finally {
      setDeletingId(null);
    }
  };

  const completedCount = meetings.filter(m => m.status === 'completed').length;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1">
            Good {getTimeGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-ink-300">
            {pagination.total > 0 
              ? `You have ${pagination.total} meeting${pagination.total !== 1 ? 's' : ''} recorded`
              : 'No meetings yet — upload your first transcript'}
          </p>
        </div>
        <Link href="/dashboard/meetings/new" className="btn-primary">
          + New Meeting
        </Link>
      </div>

      {/* Stats row */}
      {pagination.total > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Meetings', value: pagination.total, icon: '📋' },
            { label: 'Summarized', value: completedCount, icon: '✅' },
            { label: 'Action Items Captured', value: meetings.reduce((acc, m) => acc + (m.actionItems?.length || 0), 0), icon: '🎯' },
          ].map(stat => (
            <div key={stat.label} className="card p-5 flex items-center gap-4">
              <span className="text-2xl">{stat.icon}</span>
              <div>
                <p className="text-2xl font-display font-bold">{stat.value}</p>
                <p className="text-ink-300 text-sm">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search bar */}
      <div className="relative mb-6">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 text-lg">🔍</span>
        <input
          type="text"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Search meetings by title or content..."
          className="input-field pl-11"
        />
        {searchInput && (
          <button
            onClick={() => { setSearchInput(''); setSearch(''); fetchMeetings(''); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 hover:text-white text-lg"
          >
            ×
          </button>
        )}
      </div>

      {/* Meetings grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : meetings.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">🎙️</div>
          <h3 className="font-display font-bold text-xl mb-2">
            {search ? 'No meetings found' : 'No meetings yet'}
          </h3>
          <p className="text-ink-300 mb-6">
            {search ? `No results for "${search}"` : 'Upload your first meeting transcript to get started'}
          </p>
          {!search && (
            <Link href="/dashboard/meetings/new" className="btn-primary inline-block">
              Upload first meeting
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {meetings.map(meeting => (
              <Link
                key={meeting._id}
                href={`/dashboard/meetings/${meeting._id}`}
                className="card p-5 hover:border-acid/30 transition-all duration-200 group cursor-pointer block"
              >
                <div className="flex items-start justify-between mb-3 gap-2">
                  <h3 className="font-semibold text-base group-hover:text-acid transition-colors line-clamp-2 flex-1">
                    {meeting.title}
                  </h3>
                  <button
                    onClick={e => handleDelete(meeting._id, e)}
                    disabled={deletingId === meeting._id}
                    className="text-ink-500 hover:text-red-400 transition-colors flex-shrink-0 text-lg leading-none"
                    title="Delete meeting"
                  >
                    {deletingId === meeting._id ? '...' : '×'}
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <StatusBadge status={meeting.status} />
                  {meeting.inputType && (
                    <span className="text-xs text-ink-400 capitalize">{meeting.inputType}</span>
                  )}
                </div>

                {meeting.summary && (
                  <p className="text-ink-300 text-sm line-clamp-2 mb-3 leading-relaxed">
                    {meeting.summary}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-ink-400 pt-3 border-t border-ink-700">
                  <span>{formatDistanceToNow(new Date(meeting.createdAt), { addSuffix: true })}</span>
                  {meeting.actionItems?.length > 0 && (
                    <span className="text-acid">{meeting.actionItems.length} action{meeting.actionItems.length !== 1 ? 's' : ''}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => fetchMeetings(search, i + 1)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all
                    ${pagination.page === i + 1 
                      ? 'bg-acid text-ink-950' 
                      : 'bg-ink-700 text-ink-300 hover:bg-ink-600'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}