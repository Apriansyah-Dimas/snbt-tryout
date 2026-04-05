'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { GraduationCap, Lock, User, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  const error = searchParams.get('error');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');

    try {
      const result = await signIn('credentials', {
        username,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setLoginError('Username atau password salah');
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (error) {
      setLoginError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] as const }}
      className="w-full max-w-md"
    >
      {/* Logo Section */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-soft group-hover:shadow-medium transition-shadow duration-250" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
        </Link>
        <h2 className="mt-6 text-3xl font-bold text-neutral-900">
          Selamat Datang
        </h2>
        <p className="mt-2 text-neutral-600">
          Masuk ke akun SNBT Tryout-mu
        </p>
      </div>

      {/* Login Card */}
      <div className="bg-white rounded-2xl shadow-large border border-neutral-200 p-8">
        {/* Error Alert */}
        {(error || loginError) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">
              {loginError || 'Terjadi kesalahan saat masuk. Silakan coba lagi.'}
            </p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Input
              label="Username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              leftIcon={<User className="w-5 h-5" />}
              placeholder="Masukkan username"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-5 h-5" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                }
                placeholder="Masukkan password"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Sedang Masuk...' : 'Masuk'}
          </Button>
        </form>

        {/* Info Box */}
        <div className="mt-6 p-4 rounded-xl bg-primary-50 border border-primary-100">
          <p className="text-sm text-primary-700 text-center">
            <span className="font-semibold">Belum punya akun?</span>
            <br />
            Hubungi admin untuk membuat akun baru.
          </p>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-neutral-500 hover:text-primary-600 transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>

      {/* Help Text */}
      <p className="mt-8 text-center text-sm text-neutral-500">
        Demo Account: <span className="font-medium text-neutral-700">admin</span> / <span className="font-medium text-neutral-700">admin123</span>
      </p>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #f8faf9 50%, #d1fae5 100%)' }}>
      <Suspense fallback={
        <div className="w-full max-w-md text-center">
          <div className="animate-pulse">
            <div className="w-14 h-14 rounded-2xl bg-neutral-200 mx-auto mb-8" />
            <div className="h-8 bg-neutral-200 rounded w-48 mx-auto mb-4" />
            <div className="h-4 bg-neutral-200 rounded w-64 mx-auto" />
          </div>
        </div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}
