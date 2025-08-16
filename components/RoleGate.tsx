import { AppUserRole, getCurrentUserSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'

export async function RoleGate({ roles, children }: { roles: AppUserRole[]; children: React.ReactNode }) {
  const session = await getCurrentUserSession()
  if (!session) redirect('/login')
  if (session.status !== 'approved') redirect('/login')
  if (!roles.includes(session.role)) redirect('/')
  return <>{children}</>
}


