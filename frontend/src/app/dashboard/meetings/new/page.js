// src/app/dashboard/meetings/new/page.js
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { meetingsAPI } from '@/lib/api';

const INPUT_TYPES = [
  { id: 'paste', label: 'Paste transcript', icon: '📋', desc: 'Copy-paste from any source' },
  { id: 'manual', label: 'Type manually', icon: '✏️', desc: 'Write or dictate directly' },
  { id: 'upload', label: 'Upload text file', icon: '📂', desc: 'Upload a .txt file' },
];

export default function NewMeetingPage() {
  const [inputType, setInputType] = useState('paste');
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const fileRef = useRef(null);
  const router = useRouter();

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.includes('text') && !file.name.endsWith('.txt')) {
      toast.error('Please upload a .txt file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be smaller than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target.result;
      setTranscript(content);
      setCharCount(content.length);
      toast.success(`File loaded: ${file.name}`);
    };
    reader.onerror = () => toast.error('Failed to read file');
    reader.readAsText(file);
  };

  const handleTranscriptChange = (e) => {
    setTranscript(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a meeting title');
      return;
    }

    if (transcript.trim().length < 50) {
      toast.error('Transcript must be at least 50 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await meetingsAPI.create({
        title: title.trim(),
        transcript: transcript.trim(),
        inputType,
      });

      toast.success('Meeting created! AI is processing your transcript...');
      router.push(`/dashboard/meetings/${res.data.data.meeting._id}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create meeting';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-2">New Meeting</h1>
        <p className="text-ink-300">Add your meeting transcript and let AI handle the rest</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Meeting title */}
        <div>
          <label className="block text-sm font-medium text-ink-200 mb-2">
            Meeting title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Q4 Planning Meeting, Product Roadmap Review..."
            className="input-field"
            maxLength={200}
            required
          />
        </div>

        {/* Input type selector */}
        <div>
          <label className="block text-sm font-medium text-ink-200 mb-3">
            How are you adding the transcript?
          </label>
          <div className="grid grid-cols-3 gap-3">
            {INPUT_TYPES.map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  setInputType(type.id);
                  if (type.id !== 'upload') {
                    // Don't clear transcript when switching away from upload
                  }
                }}
                className={`p-4 rounded-xl border text-left transition-all
                  ${inputType === type.id
                    ? 'border-acid/50 bg-acid/5 text-white'
                    : 'border-ink-600 bg-ink-800 text-ink-300 hover:border-ink-400'
                  }`}
              >
                <div className="text-2xl mb-2">{type.icon}</div>
                <div className="text-sm font-medium">{type.label}</div>
                <div className="text-xs text-ink-400 mt-1">{type.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Transcript input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-ink-200">
              Meeting transcript <span className="text-red-400">*</span>
            </label>
            <span className={`text-xs ${charCount < 50 ? 'text-red-400' : 'text-ink-400'}`}>
              {charCount} chars {charCount < 50 ? `(need ${50 - charCount} more)` : '✓'}
            </span>
          </div>

          {inputType === 'upload' ? (
            <div>
              <div
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all
                  ${transcript 
                    ? 'border-acid/50 bg-acid/5' 
                    : 'border-ink-600 hover:border-ink-400'
                  }`}
              >
                {transcript ? (
                  <div>
                    <div className="text-3xl mb-2">✅</div>
                    <p className="text-acid font-medium">File loaded successfully</p>
                    <p className="text-ink-400 text-sm mt-1">{charCount.toLocaleString()} characters</p>
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); setTranscript(''); setCharCount(0); }}
                      className="text-red-400 text-xs mt-2 hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="text-3xl mb-2">📂</div>
                    <p className="text-ink-200 font-medium">Click to upload transcript</p>
                    <p className="text-ink-400 text-sm mt-1">.txt files, up to 5MB</p>
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,text/plain"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          ) : (
            <textarea
              value={transcript}
              onChange={handleTranscriptChange}
              placeholder={inputType === 'paste'
                ? 'Paste your meeting transcript here...\n\nExample:\nJohn: Let\'s start with the Q4 targets...\nSarah: We need to focus on customer retention...'
                : 'Start typing your meeting notes here...'
              }
              className="input-field min-h-64 resize-y font-mono text-sm leading-relaxed"
              rows={12}
            />
          )}
        </div>

        {/* AI processing note */}
        <div className="flex items-start gap-3 bg-acid/5 border border-acid/15 rounded-xl p-4">
          <span className="text-acid text-lg flex-shrink-0 mt-0.5">✨</span>
          <div>
            <p className="text-sm font-medium text-acid mb-1">AI processing begins immediately</p>
            <p className="text-xs text-ink-300 leading-relaxed">
              After submitting, GPT-4o will analyze your transcript and generate a summary, 
              key discussion points, action items, and important decisions. 
              This typically takes 10–30 seconds.
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={loading || !title || transcript.length < 50}
            className="btn-primary px-10"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-ink-950 border-t-transparent rounded-full animate-spin" />
                Creating & processing...
              </span>
            ) : (
              'Create & Summarize →'
            )}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}