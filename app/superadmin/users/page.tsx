import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import Link from 'next/link'

export default async function UsersAdmin() {
  const usersSnap = await adminDb().collection('users').get()
  const users = usersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  async function setStatus(id: string, status: 'approved' | 'rejected' | 'pending') {
    'use server'
    await adminDb().collection('users').doc(id).update({ status })
  }

  async function setRole(id: string, role: 'student' | 'committee' | 'staff' | 'superadmin') {
    'use server'
    await adminDb().collection('users').doc(id).update({ role })
  }

  return (
    <RoleGate roles={["superadmin"]}>
      <div className="mx-auto max-w-5xl p-4 space-y-4">
        <Link href="/superadmin" className="underline">Back</Link>
        <h2 className="text-xl font-semibold">All Users</h2>
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u.id} className="border rounded p-3 flex items-center justify-between">
              <div className="space-y-1">
                <div className="font-medium">{u.email}</div>
                <div className="text-sm text-gray-600">role: {u.role} | status: {u.status} | hours: {u.totalHours ?? 0}</div>
              </div>
              <div className="flex gap-2">
                <form action={setStatus.bind(null, u.id, 'approved')}><button>Approve</button></form>
                <form action={setStatus.bind(null, u.id, 'rejected')}><button className="bg-red-600">Reject</button></form>
                <form action={setRole.bind(null, u.id, 'student')}><button className="bg-gray-700">Student</button></form>
                <form action={setRole.bind(null, u.id, 'committee')}><button className="bg-gray-700">Committee</button></form>
                <form action={setRole.bind(null, u.id, 'staff')}><button className="bg-gray-700">Staff</button></form>
                <form action={setRole.bind(null, u.id, 'superadmin')}><button className="bg-gray-700">Superadmin</button></form>
              </div>
            </div>
          ))}
        </div>
      </div>
    </RoleGate>
  )
}


