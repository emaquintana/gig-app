// MODIFICACION ANDA 13 20

import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { title, amount } = await req.json()

    // URL base (usa prod si hay VERCEL_URL, sino localhost)
    const base =
      process.env.NEXT_PUBLIC_BASE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')

    const success = `${base}/resumen?paid=1`
    const failure = `${base}/resumen?paid=0`

    if (!process.env.MP_ACCESS_TOKEN) {
      return NextResponse.json({ ok: false, detail: 'Falta MP_ACCESS_TOKEN' }, { status: 500 })
    }

    const total = Number(amount || 0)
    if (!total || total <= 0) {
      return NextResponse.json({ ok: false, detail: 'Monto inválido' }, { status: 400 })
    }

    // Seña = 50% exacto (sin piso)
    const sena = Math.round(total * 0.5)

    const prefRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        items: [{ title: title || 'Seña', quantity: 1, currency_id: 'ARS', unit_price: sena }],
        back_urls: { success, failure, pending: success },
        // sin auto_return para evitar "invalid_auto_return"
        statement_descriptor: 'GOOD IS GOOD',
      }),
    })

    if (!prefRes.ok) {
      const t = await prefRes.text()
      console.error('[MP error]', t)
      return NextResponse.json({ ok: false, detail: t }, { status: 500 })
    }

    const pref = await prefRes.json()
    return NextResponse.json({
      ok: true,
      init_point: pref.init_point || pref.sandbox_init_point,
      preference_id: pref.id,
    })
  } catch (e: any) {
    console.error('crear-preferencia error', e)
    return NextResponse.json({ ok: false, detail: e?.message || 'Error' }, { status: 500 })
  }
}
