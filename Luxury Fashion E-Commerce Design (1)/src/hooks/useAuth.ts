import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/authService'

export const authKeys = {
  me: ['auth', 'me'] as const,
}

/**
 * Fetch the currently authenticated user.
 * Returns `null` (not an error) when the user is not logged in —
 * the 401 interceptor in api.ts redirects to /login, so this
 * query will simply not resolve in that case.
 *
 * Use this in Header to show user state, protect routes, etc.
 */
export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: () => authService.getMe(),
    retry: false,
    staleTime: 1000 * 60 * 5,
    enabled: !!localStorage.getItem('token'),
  })
}

/** Sign up a new user. On success, stores the token and refetches /me. */
export function useSignup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      name,
      email,
      password,
    }: {
      name: string
      email: string
      password: string
    }) => authService.signup(name, email, password),
    onSuccess: (data) => {
      if (data?.token) localStorage.setItem('token', data.token)
      qc.invalidateQueries({ queryKey: authKeys.me })
    },
  })
}

/** Log in. On success, stores the token and refetches /me. */
export function useLogin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: (data) => {
      if (data?.token) localStorage.setItem('token', data.token)
      qc.invalidateQueries({ queryKey: authKeys.me })
    },
  })
}

/** Log out — clears the token and resets all cached queries. */
export function useLogout() {
  const qc = useQueryClient()
  return () => {
    localStorage.removeItem('token')
    qc.clear()
    window.location.href = '/login'
  }
}

/** Update the current user's profile (currently just `name`). */
export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => authService.updateProfile(name),
    onSuccess: (data) => {
      qc.setQueryData(authKeys.me, data)
    },
  })
}

/** Request a password reset email. Does not log the user in. */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
  })
}

/** Reset the password using the token from the emailed reset link. */
export function useResetPassword() {
  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      authService.resetPassword(token, password),
  })
}

/** Sign in / sign up via Google ID token. On success, stores the token and refetches /me. */
export function useGoogleAuth() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (credential: string) => authService.googleAuth(credential),
    onSuccess: (data) => {
      if (data?.token) localStorage.setItem('token', data.token)
      qc.invalidateQueries({ queryKey: authKeys.me })
    },
  })
}