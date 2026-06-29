import { useState } from 'react'
import { authService } from '@/services/authService'

type Mode = 'signin' | 'signup' | 'forgot'

interface SignInPageProps {
  onSuccess: () => void
}

export function SignInPage({ onSuccess }: SignInPageProps) {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function reset(nextMode: Mode) {
    setMode(nextMode)
    setError('')
    setInfo('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)
    try {
      if (mode === 'forgot') {
        await authService.resetPassword(email)
        setInfo('Reset email sent! Check your inbox (and spam folder).')
        return
      }
      if (mode === 'signin') {
        await authService.signIn(email, password)
      } else {
        await authService.signUp(email, password)
      }
      onSuccess()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      if (
        msg.includes('user-not-found') ||
        msg.includes('wrong-password') ||
        msg.includes('invalid-credential')
      ) {
        setError('Email or password is incorrect.')
      } else if (msg.includes('email-already-in-use')) {
        setError('Email already registered. Please sign in.')
      } else if (msg.includes('weak-password')) {
        setError('Password must be at least 6 characters.')
      } else if (msg.includes('invalid-email')) {
        setError('Invalid email address.')
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex w-popup min-h-popup flex-col items-center justify-center gap-5 p-8">
      <div className="text-center">
        <div className="text-4xl mb-2">⭐</div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Link Later</h1>
        <p className="mt-1 text-sm text-gray-500">Save now. Read later. Stay organized.</p>

        {/* Value props */}
        <div className="mt-4 flex flex-col gap-2 text-left">
          <div className="flex items-start gap-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 px-3 py-2">
            <span className="text-base leading-none mt-0.5">🔄</span>
            <div>
              <p className="text-xs font-medium text-gray-800 dark:text-gray-100">
                Sync across all devices
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Links saved on your phone appear instantly on your laptop and vice versa.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 px-3 py-2">
            <span className="text-base leading-none mt-0.5">☁️</span>
            <div>
              <p className="text-xs font-medium text-gray-800 dark:text-gray-100">
                Never lose a link
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Your reading list is stored securely in the cloud — always safe, always accessible.
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />

        {mode !== 'forgot' && (
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 pr-9 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        )}

        {error && <p className="text-xs text-red-500">{error}</p>}
        {info && <p className="text-xs text-green-600 dark:text-green-400">{info}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Sign in'
              : mode === 'signup'
                ? 'Create account'
                : 'Send reset email'}
        </button>
      </form>

      <div className="flex flex-col items-center gap-1.5 text-xs text-gray-500">
        {mode === 'signin' && (
          <>
            <p>
              Don't have an account?{' '}
              <button
                onClick={() => reset('signup')}
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                Sign up
              </button>
            </p>
            <button
              onClick={() => reset('forgot')}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              Forgot password?
            </button>
          </>
        )}
        {mode === 'signup' && (
          <p>
            Already have an account?{' '}
            <button
              onClick={() => reset('signin')}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              Sign in
            </button>
          </p>
        )}
        {mode === 'forgot' && (
          <p>
            Back to{' '}
            <button
              onClick={() => reset('signin')}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              Sign in
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
