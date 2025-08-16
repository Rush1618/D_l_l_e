import { RoleGate } from '@/components/RoleGate'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import Link from 'next/link'

function toCsv(rows: any[]): string {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const lines = [headers.join(',')]
  for (const row of rows) {
    lines.push(headers.map((h) => JSON.stringify(row[h] ?? '')).join(','))
  }
  return lines.join('\n')
}

export default async function ExportPage() {
  const usersSnap = await adminDb().collection('users').get()
  const users = usersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  return (
    <RoleGate roles={["superadmin"]}>
      <div className="mx-auto max-w-4xl p-4 space-y-4">
        <Link href="/superadmin" className="underline">Back</Link>
        <h2 className="text-xl font-semibold">Export</h2>
        <div className="space-y-2">
          <a
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded"
            href="/api/export/users"
          >Download Users Excel</a>
          <a
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded"
            href="/api/export/logs"
          >Download Logs Excel</a>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold mt-4">Individual PDF</h3>
          <div className="space-y-2">
            {users.map((u) => (
              <a key={u.id} className="underline block" href={`/api/export/user/${u.id}`}>Download {u.email} PDF</a>
            ))}
          </div>
        </div>
      </div>
    </RoleGate>
  )
}


