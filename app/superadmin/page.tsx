import { Header } from '@/components/Header'
import { RoleGate } from '@/components/RoleGate'
import Link from 'next/link'

export default async function SuperadminHome() {
  return (
    <RoleGate roles={["superadmin"]}>
      <Header />
      <main className="mx-auto max-w-6xl p-4">
        <h1 className="text-2xl font-semibold mb-4">Superadmin Dashboard</h1>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <Link className="border p-4 rounded" href="/superadmin/users">Users</Link>
          <Link className="border p-4 rounded" href="/superadmin/requests">Requests</Link>
          <Link className="border p-4 rounded" href="/superadmin/export">Export</Link>
        </div>
      </main>
    </RoleGate>
  )
}


