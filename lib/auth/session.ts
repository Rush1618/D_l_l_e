import { cookies } from 'next/headers'
import { adminAuth, adminDb } from './firebaseAdmin'

export type AppUserRole = 'student' | 'committee' | 'staff' | 'superadmin'

export type AppSession = {
  uid: string
  email: string
  role: AppUserRole
  status: 'pending' | 'approved' | 'rejected'
}

const SESSION_COOKIE_NAME = 'session'

export async function setSessionCookie(idToken: string) {
  const expiresIn = 1000 * 60 * 60 * 24 * 5 // 5 days
  const sessionCookie = await adminAuth().createSessionCookie(idToken, { expiresIn })
  cookies().set(SESSION_COOKIE_NAME, sessionCookie, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: expiresIn / 1000,
  })
}

export async function clearSessionCookie() {
  cookies().delete(SESSION_COOKIE_NAME)
}

export async function getCurrentUserSession(): Promise<AppSession | null> {
  const cookieStore = cookies()
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!sessionCookie) return null

  try {
    const decoded = await adminAuth().verifySessionCookie(sessionCookie, true)
    const uid = decoded.uid
    const userDoc = await adminDb().collection('users').doc(uid).get()
    const data = userDoc.data() as any
    if (!data) return null
    return {
      uid,
      email: data.email,
      role: data.role,
      status: data.status,
    }
  } catch (err) {
    return null
  }
}


