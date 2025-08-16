import { Header } from '@/components/Header'
import { RoleGate } from '@/components/RoleGate'
import Link from 'next/link'

export default async function StudentHome() {
  return (
    <RoleGate roles={["student"]}>
      <Header />
      <main className="mx-auto max-w-6xl p-4">
        <h1 className="text-2xl font-semibold mb-4">Student Dashboard</h1>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <Link className="border p-4 rounded" href="/student/clock">Clock In/Out</Link>
          <Link className="border p-4 rounded" href="/student/history">History</Link>
          <Link className="border p-4 rounded" href="/student/profile">Profile</Link>
        </div>
      </main>
    </RoleGate>
  )
}


