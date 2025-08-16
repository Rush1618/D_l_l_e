import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import { getCurrentUserSession } from '@/lib/auth/session'
import Link from 'next/link'

export default async function CommitteeRequests() {
  const pendingUsersSnap = await adminDb().collection('users').where('status', '==', 'pending').get()
  const users = pendingUsersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  const pendingLogsSnap = await adminDb().collection('clockLogs').where('status', '==', 'pending').get()
  const logs = pendingLogsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  async function ActionButtons({ id }: { id: string }) {
    async function approve() {
      'use server'
      await adminDb().collection('users').doc(id).update({ status: 'approved' })
    }
    async function reject() {
      'use server'
      await adminDb().collection('users').doc(id).update({ status: 'rejected' })
    }
    return (
      <form className="flex gap-2">
        <button formAction={approve}>Approve</button>
        <button className="bg-red-600" formAction={reject}>Reject</button>
      </form>
    )
  }

  async function LogButtons({ logId, userId, activityId }: { logId: string; userId: string; activityId: string }) {
    async function approveLog() {
      'use server'
      const session = await getCurrentUserSession()
      const activityDoc = await adminDb().collection('activities').doc(activityId).get()
      const hours = (activityDoc.data() as any)?.hours ?? 0
      await adminDb().collection('clockLogs').doc(logId).update({ status: 'approved', finalHours: hours, approvedBy: session?.uid ?? null })
      const userRef = adminDb().collection('users').doc(userId)
      const userSnap = await userRef.get()
      const prev = (userSnap.data() as any)?.totalHours ?? 0
      await userRef.update({ totalHours: prev + hours })
    }
    async function rejectLog() {
      'use server'
      await adminDb().collection('clockLogs').doc(logId).update({ status: 'rejected' })
    }
    return (
      <form className="flex gap-2">
        <button formAction={approveLog}>Approve</button>
        <button className="bg-red-600" formAction={rejectLog}>Reject</button>
      </form>
    )
  }

  return (
    <RoleGate roles={["committee"]}>
      <div className="mx-auto max-w-3xl p-4 space-y-6">
        <Link href="/committee" className="underline">Back</Link>
        <div>
          <h2 className="text-xl font-semibold">Pending Signups</h2>
          <div className="mt-2 space-y-3">
            {users.map((u) => (
              <div key={u.id} className="border rounded p-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{u.email}</div>
                  <div className="text-sm text-gray-600">role: {u.role} | class: {u.class}</div>
                </div>
                <ActionButtons id={u.id} />
              </div>
            ))}
            {!users.length && <div className="text-sm text-gray-600">No pending signups</div>}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Pending Activity Requests</h2>
          <div className="mt-2 space-y-3">
            {logs.map((l) => (
              <div key={l.id} className="border rounded p-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">user: {l.userId}</div>
                  <div className="text-sm text-gray-600">activity: {l.activityId}</div>
                </div>
                <LogButtons logId={l.id} userId={l.userId} activityId={l.activityId} />
              </div>
            ))}
            {!logs.length && <div className="text-sm text-gray-600">No pending activity requests</div>}
          </div>
        </div>
      </div>
    </RoleGate>
  )
}


