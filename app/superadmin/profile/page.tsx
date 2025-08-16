import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import Link from 'next/link'

export default async function SuperadminProfile() {
  const usersSnap = await adminDb().collection('users').get()
  const activitiesSnap = await adminDb().collection('activities').get()
  const logsSnap = await adminDb().collection('clockLogs').get()

  const totalUsers = usersSnap.size
  const totalActivities = activitiesSnap.size
  const totalHours = usersSnap.docs.reduce((sum, d) => sum + ((d.data() as any)?.totalHours ?? 0), 0)
  const totalLogs = logsSnap.size

  return (
    <RoleGate roles={["superadmin"]}>
      <div className="mx-auto max-w-3xl p-4 space-y-4">
        <Link href="/superadmin" className="underline">Back</Link>
        <h2 className="text-xl font-semibold">Analytics</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="border rounded p-4"><div className="text-sm text-gray-600">Users</div><div className="text-2xl font-semibold">{totalUsers}</div></div>
          <div className="border rounded p-4"><div className="text-sm text-gray-600">Activities</div><div className="text-2xl font-semibold">{totalActivities}</div></div>
          <div className="border rounded p-4"><div className="text-sm text-gray-600">Logs</div><div className="text-2xl font-semibold">{totalLogs}</div></div>
          <div className="border rounded p-4"><div className="text-sm text-gray-600">Total Hours</div><div className="text-2xl font-semibold">{totalHours}</div></div>
        </div>
      </div>
    </RoleGate>
  )
}


