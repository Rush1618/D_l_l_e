import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import { getCurrentUserSession } from '@/lib/auth/session'
import Link from 'next/link'

export default async function CommitteeProfile() {
  const session = await getCurrentUserSession()
  if (!session) return null
  const userDoc = await adminDb().collection('users').doc(session.uid).get()
  const data = userDoc.data() as any

  return (
    <RoleGate roles={["committee"]}>
      <div className="mx-auto max-w-2xl p-4 space-y-4">
        <Link href="/committee" className="underline">Back</Link>
        <h2 className="text-xl font-semibold">Profile</h2>
        <div className="border rounded p-4 space-y-2">
          <div>Email: {data?.email}</div>
          <div>Role: {data?.role}</div>
          <div>Phone: {data?.phone}</div>
        </div>
      </div>
    </RoleGate>
  )
}


