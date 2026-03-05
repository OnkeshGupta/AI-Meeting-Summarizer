// src/app/auth/register/page.js
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth } from '@/lib/auth';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to MeetMind.');
      router.push('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-8 animate-slide-up">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-2">Create your account</h1>
        <p className="text-ink-300">Start summarizing meetings with AI today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink-200 mb-2">
            Full name
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Alex Johnson"
            className="input-field"
            required
            autoComplete="name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-200 mb-2">
            Work email
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="alex@company.com"
            className="input-field"
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-200 mb-2">
            Password
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Min. 6 characters"
            className="input-field"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full mt-2"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-ink-950 border-t-transparent rounded-full animate-spin" />
              Creating account...
            </span>
          ) : (
            'Create free account'
          )}
        </button>
      </form>

      <p className="text-center text-ink-300 text-sm mt-6">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-acid hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}