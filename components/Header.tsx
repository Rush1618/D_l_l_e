"use client"
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  async function logout() {
    await fetch('/api/auth/session', { method: 'DELETE' })
    window.location.href = '/login'
  }
  return (
    <header className="border-b bg-white sticky top-0 z-20">
      <div className="mx-auto max-w-6xl p-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.jpeg" alt="DLLE" width={32} height={32} className="rounded" />
            <span className="font-semibold">DLLE Attendance</span>
          </Link>
          <div className="hidden sm:flex items-center gap-3">
            {pathname !== '/login' && <button onClick={logout}>Logout</button>}
          </div>
          <button className="sm:hidden" onClick={() => setOpen((v) => !v)}>
            <span className="i">≡</span>
          </button>
        </div>
        {open && (
          <div className="sm:hidden mt-3">
            {pathname !== '/login' && <button onClick={logout}>Logout</button>}
          </div>
        )}
      </div>
    </header>
  )
}


