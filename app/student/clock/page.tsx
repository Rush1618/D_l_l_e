"use client"
import { useEffect, useState } from 'react'
import { collection, getDocs, addDoc, serverTimestamp, query, where, getDocs as getDocsFs, updateDoc, doc as docFs } from 'firebase/firestore'
import { clientDb, clientAuth } from '@/lib/auth/firebaseClient'
import { onAuthStateChanged } from 'firebase/auth'
import Link from 'next/link'

type Activity = { id: string; name: string; hours: number }

export default function ClockPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [activityId, setActivityId] = useState('')
  const [loading, setLoading] = useState(false)
  const [uid, setUid] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(clientAuth(), (u) => setUid(u?.uid || null))
    return () => unsub()
  }, [])

  useEffect(() => {
    ;(async () => {
      const snap = await getDocs(collection(clientDb(), 'activities'))
      setActivities(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
    })()
  }, [])

  async function clockIn() {
    if (!uid || !activityId) return
    setLoading(true)
    setMsg(null)
    try {
      await addDoc(collection(clientDb(), 'clockLogs'), {
        userId: uid,
        activityId,
        clockIn: serverTimestamp(),
        clockOut: null,
        status: 'pending',
        approvedBy: null,
        finalHours: null,
      })
      setMsg('Clock-in request submitted')
    } finally {
      setLoading(false)
    }
  }

  async function clockOut() {
    if (!uid) return
    setLoading(true)
    setMsg(null)
    try {
      const q = query(
        collection(clientDb(), 'clockLogs'),
        where('userId', '==', uid),
        where('clockOut', '==', null)
      )
      const snap = await getDocsFs(q)
      if (snap.empty) {
        setMsg('No active session found')
      } else {
        const openLog = snap.docs[0]
        await updateDoc(docFs(clientDb(), 'clockLogs', openLog.id), { clockOut: serverTimestamp() })
        setMsg('Clock-out recorded')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-4">
      <Link href="/student" className="underline">Back</Link>
      <h2 className="text-xl font-semibold">Clock In</h2>
      <select value={activityId} onChange={(e) => setActivityId(e.target.value)}>
        <option value="">Select activity</option>
        {activities.map((a) => (
          <option key={a.id} value={a.id}>{a.name}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <button disabled={loading || !activityId} onClick={clockIn}>Clock In</button>
        <button disabled={loading} className="bg-gray-700" onClick={clockOut}>Clock Out</button>
      </div>
      {msg && <p className="text-green-700">{msg}</p>}
    </div>
  )
}


