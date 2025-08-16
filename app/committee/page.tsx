import { Header } from '@/components/Header'
import { RoleGate } from '@/components/RoleGate'
import Link from 'next/link'

export default async function CommitteeHome() {
  return (
    <RoleGate roles={["committee"]}>
      <Header />
      <main className="mx-auto max-w-6xl p-4">
        <h1 className="text-2xl font-semibold mb-4">Committee Dashboard</h1>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <Link className="border p-4 rounded" href="/committee/requests">Requests</Link>
          <Link className="border p-4 rounded" href="/committee/activities">Activities</Link>
          <Link className="border p-4 rounded" href="/committee/history">History</Link>
        </div>
      </main>
    </RoleGate>
  )
}


