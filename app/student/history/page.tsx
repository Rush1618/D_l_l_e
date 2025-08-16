"use client"
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore'
import { clientAuth, clientDb } from '@/lib/auth/firebaseClient'
import { onAuthStateChanged } from 'firebase/auth'
import { useEffect, useState } from 'react'
import Link from 'next/link'

type Log = {
  id: string
  activityId: string
  clockIn: any
  clockOut: any
  status: string
  finalHours: number | null
}

export default function HistoryPage() {
  const [uid, setUid] = useState<string | null>(null)
  const [logs, setLogs] = useState<Log[]>([])

  useEffect(() => {
    const unsub = onAuthStateChanged(clientAuth(), (u) => setUid(u?.uid || null))
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!uid) return
    ;(async () => {
      const q = query(
        collection(clientDb(), 'clockLogs'),
        where('userId', '==', uid),
        orderBy('clockIn', 'desc')
      )
      const snap = await getDocs(q)
      setLogs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
    })()
  }, [uid])

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-4">
      <Link href="/student" className="underline">Back</Link>
      <h2 className="text-xl font-semibold">History</h2>
      <div className="space-y-2">
        {logs.map((l) => (
          <div key={l.id} className="border rounded p-3">
            <div className="text-sm">Activity: {l.activityId}</div>
            <div className="text-sm">Status: {l.status}</div>
            <div className="text-sm">Hours: {l.finalHours ?? '-'}</div>
          </div>
        ))}
      </div>
    </div>
  )
}


