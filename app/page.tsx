import { redirect } from 'next/navigation'
import { getCurrentUserSession } from '@/lib/auth/session'

export default async function HomePage() {
  const session = await getCurrentUserSession()
  if (!session) {
    redirect('/login')
  }

  const role = session.role
  if (role === 'student') redirect('/student/clock')
  if (role === 'committee') redirect('/committee/requests')
  if (role === 'staff') redirect('/staff/requests')
  if (role === 'superadmin') redirect('/superadmin/users')

  redirect('/login')
}


