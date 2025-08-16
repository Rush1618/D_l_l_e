import { adminDb } from '@/lib/auth/firebaseAdmin'
import { getCurrentUserSession } from '@/lib/auth/session'
import Link from 'next/link'

export default async function StudentProfile() {
  const session = await getCurrentUserSession()
  if (!session) return null
  const userDoc = await adminDb().collection('users').doc(session.uid).get()
  const data = userDoc.data() as any
  const total = data?.totalHours || 0
  const progress = Math.min(100, Math.round((total / 120) * 100))
  const done = total >= 120

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-4">
      <Link href="/student" className="underline">Back</Link>
      <h2 className="text-xl font-semibold">Profile</h2>
      <div className="border rounded p-4 space-y-2">
        <div>Email: {data?.email}</div>
        <div>Class: {data?.class}</div>
        <div>Phone: {data?.phone}</div>
        <div>Total Hours: {total}</div>
        <div className="w-full bg-gray-200 rounded h-3">
          <div className={`h-3 rounded ${done ? 'bg-green-600' : 'bg-blue-600'}`} style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}


