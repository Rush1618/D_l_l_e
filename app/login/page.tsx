"use client"
import { useState } from 'react'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { clientAuth, clientDb, clientStorage } from '@/lib/auth/firebaseClient'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'

export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'student' | 'committee' | 'staff' | 'superadmin'>('student')
  const [studentClass, setStudentClass] = useState('')
  const [phone, setPhone] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const toggleMode = () => setIsSignup((v) => !v)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(clientAuth(), email, password)
        await updateProfile(cred.user, { displayName: role })
        const uid = cred.user.uid
        let photoUrl: string | null = null
        if (photo) {
          const storageRef = ref(clientStorage(), `users/${uid}.jpg`)
          await uploadBytes(storageRef, photo)
          photoUrl = await getDownloadURL(storageRef)
        }

        await setDoc(doc(clientDb(), 'users', uid), {
          uid,
          email,
          role,
          class: studentClass || null,
          phone: phone || null,
          photoUrl,
          status: 'pending',
          totalHours: 0,
          createdAt: serverTimestamp(),
        })
        const idToken = await cred.user.getIdToken()
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        })
        window.location.href = '/'
      } else {
        const { user } = await signInWithEmailAndPassword(clientAuth(), email, password)
        const idToken = await user.getIdToken()
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        })
        window.location.href = '/'
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-6 space-y-4">
      <h1 className="text-2xl font-semibold">{isSignup ? 'Sign up' : 'Log in'}</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {isSignup && (
          <>
            <div>
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value as any)}>
                <option value="student">Student</option>
                <option value="committee">Committee</option>
                <option value="staff">Staff</option>
                <option value="superadmin">Superadmin</option>
              </select>
            </div>
            <div>
              <label>Photo</label>
              <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] || null)} />
            </div>
            <div>
              <label>Class</label>
              <input value={studentClass} onChange={(e) => setStudentClass(e.target.value)} placeholder="FYBSc IT" />
            </div>
            <div>
              <label>Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
            </div>
          </>
        )}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={loading} type="submit">{loading ? 'Please wait…' : (isSignup ? 'Create account' : 'Log in')}</button>
      </form>
      <button className="bg-gray-200 text-gray-800" onClick={toggleMode}>
        {isSignup ? 'Have an account? Log in' : "Don't have an account? Sign up"}
      </button>
    </div>
  )
}


