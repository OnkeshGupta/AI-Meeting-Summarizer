// src/app/dashboard/meetings/[id]/page.js
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { meetingsAPI } from '@/lib/api';
import { formatDistanceToNow, format } from 'date-fns';

const PRIORITY_COLORS = {
  high: 'text-red-400 bg-red-400/10 border-red-400/30',
  medium: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  low: 'text-acid bg-acid/10 border-acid/30',
};

const SectionCard = ({ title, icon, children, className = '' }) => (
  <div className={`card p-6 ${className}`}>
    <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
      <span>{icon}</span>
      {title}
    </h2>
    {children}
  </div>
);

const SkeletonSummary = () => (
  <div className="space-y-4">
    <div className="card p-6 space-y-3">
      <div className="skeleton h-6 w-1/3 rounded" />
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-5/6 rounded" />
      <div className="skeleton h-4 w-4/5 rounded" />
    </div>
    <div className="grid grid-cols-2 gap-4">
      {[...Array(2)].map((_, i) => (
        <div key={i} className="card p-6 space-y-3">
          <div className="skeleton h-5 w-1/3 rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/4 rounded" />
        </div>
      ))}
    </div>
  </div>
);

export default function MeetingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const pollRef = useRef(null);

  const fetchMeeting = useCallback(async () => {
    try {
      const res = await meetingsAPI.getById(id);
      const m = res.data.data.meeting;
      setMeeting(m);
      return m;
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('Meeting not found');
        router.push('/dashboard');
      }
      throw error;
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  // Poll while processing
  useEffect(() => {
    fetchMeeting().then(m => {
      if (m?.status === 'processing' || m?.status === 'pending') {
        // Poll every 3 seconds until done
        pollRef.current = setInterval(async () => {
          try {
            const updated = await fetchMeeting();
            if (updated.status !== 'processing' && updated.status !== 'pending') {
              clearInterval(pollRef.current);
              if (updated.status === 'completed') {
                toast.success('✨ AI summary ready!');
              } else if (updated.status === 'failed') {
                toast.error('AI processing failed');
              }
            }
          } catch {
            clearInterval(pollRef.current);
          }
        }, 3000);
      }
    }).catch(() => {});

    return () => clearInterval(pollRef.current);
  }, [fetchMeeting]);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await meetingsAPI.retry(id);
      toast.success('Retrying AI processing...');
      setMeeting(prev => ({ ...prev, status: 'processing', errorMessage: null }));
      
      // Restart polling
      pollRef.current = setInterval(async () => {
        const updated = await fetchMeeting();
        if (updated.status !== 'processing') {
          clearInterval(pollRef.current);
          if (updated.status === 'completed') toast.success('✨ Summary ready!');
        }
      }, 3000);
    } catch {
      toast.error('Failed to retry processing');
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-1/2 rounded mb-2" />
        <div className="skeleton h-4 w-1/4 rounded mb-8" />
        <SkeletonSummary />
      </div>
    );
  }

  if (!meeting) return null;

  const isProcessing = meeting.status === 'processing' || meeting.status === 'pending';

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-ink-400 text-sm mb-4">
          <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-white truncate max-w-sm">{meeting.title}</span>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="font-display font-bold text-3xl mb-2">{meeting.title}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <StatusChip status={meeting.status} />
              <span className="text-ink-400 text-sm">
                {format(new Date(meeting.createdAt), 'MMM d, yyyy')} · {formatDistanceToNow(new Date(meeting.createdAt), { addSuffix: true })}
              </span>
              {meeting.inputType && (
                <span className="text-ink-400 text-sm capitalize">{meeting.inputType}</span>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            {meeting.status === 'failed' && (
              <button
                onClick={handleRetry}
                disabled={retrying}
                className="btn-secondary text-sm py-2"
              >
                {retrying ? 'Retrying...' : '↺ Retry AI'}
              </button>
            )}
            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className="btn-secondary text-sm py-2"
            >
              {showTranscript ? 'Hide' : 'View'} transcript
            </button>
          </div>
        </div>
      </div>

      {/* Processing state */}
      {isProcessing && (
        <div className="card p-8 text-center mb-6 border-amber-400/20">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-amber-400 font-medium">AI is analyzing your meeting...</span>
          </div>
          <p className="text-ink-300 text-sm">
            GPT-4o is reading your transcript and generating insights. This usually takes 10–30 seconds.
          </p>
          <div className="flex justify-center gap-1 mt-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"
                   style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </div>
      )}

      {/* Failed state */}
      {meeting.status === 'failed' && (
        <div className="card p-6 mb-6 border-red-500/20 bg-red-500/5">
          <div className="flex items-start gap-3">
            <span className="text-red-400 text-xl">⚠️</span>
            <div>
              <h3 className="font-medium text-red-400 mb-1">AI processing failed</h3>
              <p className="text-ink-300 text-sm">
                {meeting.errorMessage || 'An error occurred during processing.'}
              </p>
              <button onClick={handleRetry} disabled={retrying}
                className="btn-secondary text-sm py-2 mt-3">
                {retrying ? 'Retrying...' : '↺ Try again'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI-generated content */}
      {meeting.status === 'completed' && (
        <div className="space-y-5">
          {/* Summary */}
          <SectionCard title="Executive Summary" icon="📋">
            <p className="text-ink-200 leading-relaxed">{meeting.summary}</p>
          </SectionCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Key Points */}
            {meeting.keyPoints?.length > 0 && (
              <SectionCard title="Key Discussion Points" icon="💡">
                <ul className="space-y-2">
                  {meeting.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-ink-200">
                      <span className="w-5 h-5 bg-ink-700 rounded text-center text-xs flex items-center justify-center text-acid flex-shrink-0 mt-0.5 font-mono">
                        {i + 1}
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {/* Decisions */}
            {meeting.decisions?.length > 0 && (
              <SectionCard title="Key Decisions" icon="🎯">
                <ul className="space-y-2">
                  {meeting.decisions.map((decision, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-ink-200">
                      <span className="text-acid mt-0.5">→</span>
                      {decision}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}
          </div>

          {/* Action Items */}
          {meeting.actionItems?.length > 0 && (
            <SectionCard title={`Action Items (${meeting.actionItems.length})`} icon="✅">
              <div className="space-y-3">
                {meeting.actionItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-ink-900 rounded-xl">
                    <div className="w-6 h-6 rounded border-2 border-ink-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">{item.task}</p>
                      {item.assignee && item.assignee !== 'Unassigned' && (
                        <p className="text-xs text-ink-400 mt-0.5">→ {item.assignee}</p>
                      )}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full border capitalize flex-shrink-0 ${PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.medium}`}>
                      {item.priority}
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      )}

      {/* Transcript (collapsible) */}
      {showTranscript && (
        <div className="mt-5">
          <SectionCard title="Original Transcript" icon="📄">
            <pre className="text-ink-300 text-sm leading-relaxed whitespace-pre-wrap font-mono 
                            max-h-96 overflow-y-auto bg-ink-900 rounded-xl p-4">
              {meeting.transcript}
            </pre>
          </SectionCard>
        </div>
      )}
    </div>
  );
}

const StatusChip = ({ status }) => {
  const map = {
    completed: { icon: '✓', label: 'Completed', class: 'badge-completed' },
    processing: { icon: '⟳', label: 'Processing', class: 'badge-processing' },
    failed: { icon: '✗', label: 'Failed', class: 'badge-failed' },
    pending: { icon: '○', label: 'Pending', class: 'badge-pending' },
  };
  const s = map[status] || map.pending;
  return <span className={s.class}>{s.icon} {s.label}</span>;
};