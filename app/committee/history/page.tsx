import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import Link from 'next/link'

export default async function CommitteeHistory() {
  const logsSnap = await adminDb().collection('clockLogs').orderBy('clockIn', 'desc').limit(100).get()
  const logs = logsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  return (
    <RoleGate roles={["committee"]}>
      <div className="mx-auto max-w-4xl p-4 space-y-4">
        <Link href="/committee" className="underline">Back</Link>
        <h2 className="text-xl font-semibold">Recent Logs</h2>
        <div className="space-y-2">
          {logs.map((l) => (
            <div key={l.id} className="border rounded p-3 flex items-center justify-between">
              <div>
                <div className="text-sm">user: {l.userId}</div>
                <div className="text-sm">activity: {l.activityId}</div>
              </div>
              <div className="text-sm">{l.status} | hours: {l.finalHours ?? '-'}</div>
            </div>
          ))}
        </div>
      </div>
    </RoleGate>
  )
}


