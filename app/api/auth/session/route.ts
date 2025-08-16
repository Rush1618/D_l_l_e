import { NextRequest, NextResponse } from 'next/server'
import { setSessionCookie, clearSessionCookie } from '@/lib/auth/session'
import { adminAuth } from '@/lib/auth/firebaseAdmin'

export async function POST(req: NextRequest) {
  const { idToken } = await req.json()
  if (!idToken) return NextResponse.json({ error: 'Missing idToken' }, { status: 400 })
  await setSessionCookie(idToken)
  return NextResponse.json({ ok: true })
}

export async function DELETE() {
  await clearSessionCookie()
  return NextResponse.json({ ok: true })
}


