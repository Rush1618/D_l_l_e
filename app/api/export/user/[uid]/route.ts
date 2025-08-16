import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/auth/firebaseAdmin'
import PDFDocument from 'pdfkit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, { params }: { params: { uid: string } }) {
  const { uid } = params
  const userDoc = await adminDb().collection('users').doc(uid).get()
  const user = userDoc.data() as any
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const logsSnap = await adminDb().collection('clockLogs').where('userId', '==', uid).get()
  const logs = logsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))

  const doc = new PDFDocument({ margin: 40 })
  const chunks: Buffer[] = []
  doc.on('data', (c) => chunks.push(Buffer.isBuffer(c as any) ? (c as Buffer) : Buffer.from(c)))

  doc.fontSize(18).text('DLLE Attendance - Profile & History', { align: 'center' })
  doc.moveDown()
  doc.fontSize(12).text(`Email: ${user.email}`)
  doc.text(`Role: ${user.role}`)
  if (user.class) doc.text(`Class: ${user.class}`)
  if (user.phone) doc.text(`Phone: ${user.phone}`)
  doc.text(`Total Hours: ${user.totalHours ?? 0}`)
  doc.moveDown()
  doc.fontSize(14).text('Logs:')
  doc.moveDown(0.5)
  logs.forEach((l) => {
    doc.fontSize(10).text(`- Activity: ${l.activityId} | Status: ${l.status} | Hours: ${l.finalHours ?? ''}`)
  })

  const buffer: Buffer = await new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.end()
  })

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${user.email}-report.pdf"`,
    },
  })
}


