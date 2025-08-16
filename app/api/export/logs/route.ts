import { NextResponse } from 'next/server'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import XLSX from 'xlsx'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const logsSnap = await adminDb().collection('clockLogs').get()
  const rows = logsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))
  const sheet = XLSX.utils.json_to_sheet(rows)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Logs')
  const buf = XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }) as Buffer
  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="logs.xlsx"',
    },
  })
}


