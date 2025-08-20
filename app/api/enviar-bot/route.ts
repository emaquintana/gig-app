import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { numero, mensaje, mediaUrl, extraMediaUrl } = await req.json()

  try {
    // Tu bot debe estar corriendo en http://localhost:3001 (index.js)
    const r = await fetch('http://localhost:3001/enviar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ numero, mensaje, mediaUrl, extraMediaUrl })
    })
    if (!r.ok) throw new Error('Bot no respondió OK')
    return NextResponse.json({ ok: true })
  } catch (e:any) {
    return NextResponse.json({ ok: false, error: e.message || 'No se pudo contactar al bot' }, { status: 500 })
  }
}
