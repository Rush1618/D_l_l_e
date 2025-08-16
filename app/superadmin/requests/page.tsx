import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import Link from 'next/link'

export default async function SuperadminRequests() {
  const pendingUsersSnap = await adminDb().collection('users').where('status', '==', 'pending').get()
  const rejectedUsersSnap = await adminDb().collection('users').where('status', '==', 'rejected').get()
  const pending = pendingUsersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))
  const rejected = rejectedUsersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  async function setStatus(id: string, status: 'approved' | 'rejected' | 'pending') {
    'use server'
    await adminDb().collection('users').doc(id).update({ status })
  }

  return (
    <RoleGate roles={["superadmin"]}>
      <div className="mx-auto max-w-4xl p-4 space-y-6">
        <Link href="/superadmin" className="underline">Back</Link>
        <div>
          <h2 className="text-xl font-semibold">Pending Signups</h2>
          <div className="mt-2 space-y-3">
            {pending.map((u) => (
              <div key={u.id} className="border rounded p-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{u.email}</div>
                  <div className="text-sm text-gray-600">role: {u.role}</div>
                </div>
                <div className="flex gap-2">
                  <form action={setStatus.bind(null, u.id, 'approved')}><button>Approve</button></form>
                  <form action={setStatus.bind(null, u.id, 'rejected')}><button className="bg-red-600">Reject</button></form>
                </div>
              </div>
            ))}
            {!pending.length && <div className="text-sm text-gray-600">No pending signups</div>}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Rejected Accounts</h2>
          <div className="mt-2 space-y-3">
            {rejected.map((u) => (
              <div key={u.id} className="border rounded p-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{u.email}</div>
                  <div className="text-sm text-gray-600">role: {u.role}</div>
                </div>
                <form action={setStatus.bind(null, u.id, 'approved')}><button>Override to Approved</button></form>
              </div>
            ))}
            {!rejected.length && <div className="text-sm text-gray-600">No rejected accounts</div>}
          </div>
        </div>
      </div>
    </RoleGate>
  )
}


