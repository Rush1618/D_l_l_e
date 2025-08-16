"use client"
import { useEffect, useState } from 'react'
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { clientDb } from '@/lib/auth/firebaseClient'
import Link from 'next/link'

type Activity = { id: string; name: string; hours: number }

export default function CommitteeActivities() {
  const [name, setName] = useState('')
  const [hours, setHours] = useState(1)
  const [rows, setRows] = useState<Activity[]>([])

  useEffect(() => {
    ;(async () => {
      const snap = await getDocs(collection(clientDb(), 'activities'))
      setRows(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
    })()
  }, [])

  async function createActivity() {
    if (!name) return
    const docRef = await addDoc(collection(clientDb(), 'activities'), { name, hours, createdAt: serverTimestamp() })
    setRows((r) => [{ id: docRef.id, name, hours }, ...r])
    setName('')
    setHours(1)
  }

  return (
    <div className="mx-auto max-w-3xl p-4 space-y-4">
      <Link href="/committee" className="underline">Back</Link>
      <h2 className="text-xl font-semibold">Activities</h2>
      <div className="flex gap-2">
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="number" min={1} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
        <button onClick={createActivity}>Add</button>
      </div>
      <div className="space-y-2">
        {rows.map((a) => (
          <div key={a.id} className="border rounded p-3 flex items-center justify-between">
            <div>{a.name}</div>
            <div className="text-sm text-gray-600">{a.hours} hours</div>
          </div>
        ))}
      </div>
    </div>
  )
}


