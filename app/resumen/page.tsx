'use client'
import React, { useEffect, useState } from 'react'
import Script from 'next/script'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

const money = (n:number)=>n.toLocaleString('es-AR',{style:'currency',currency:'ARS'})

// ---- Talles y helpers
type TalleKey = '0'|'1'|'2'|'3'
const TALLES: { key:TalleKey; label:string }[] = [
  { key:'0', label:'TALLE 0 (4-6 años)' },
  { key:'1', label:'TALLE 1 (7-9 años)' },
  { key:'2', label:'TALLE 2 (10-15 juvenil)' },
  { key:'3', label:'TALLE 3 (adulto)' },
]
const sum = (obj:Record<TalleKey,number>) => Object.values(obj||{}).reduce((a,b)=>a+Number(b||0),0)
const safeCant = (obj:any):Record<TalleKey,number> => ({
  '0': Number(obj?.['0']||0),
  '1': Number(obj?.['1']||0),
  '2': Number(obj?.['2']||0),
  '3': Number(obj?.['3']||0),
})

export default function Resumen(){
  const router = useRouter()

  const [draft,setDraft] = useState<any>(null)
  const [prefId,setPrefId] = useState<string>('')
  const [saving,setSaving] = useState(false)
  const [err,setErr] = useState('')

  // cargar borrador
  useEffect(()=>{
    const raw = sessionStorage.getItem('pedidoDraft')
    if (raw) try{ setDraft(JSON.parse(raw)) }catch{}
  },[])

  // Instanciar y abrir el modal cuando tengo prefId y SDK cargado
  useEffect(()=>{
    if (!prefId) return
    const anyWin = window as any
    if (!anyWin.MercadoPago) return
    const mp = new anyWin.MercadoPago(process.env.NEXT_PUBLIC_MP_PUBLIC_KEY, { locale:'es-AR' })
    mp.checkout({
      preference:{ id: prefId },
      render:{ container:'#wallet_container', label:'Pagar seña' }
    })
    // auto-abrir el modal
    setTimeout(()=>{
      const btn = document.querySelector('#wallet_container button') as HTMLButtonElement | null
      btn?.click()
    }, 120)
  },[prefId])

  if (!draft) return <div className="p-6 text-sm text-gray-600">No hay resumen. Volvé al formulario.</div>

  // desestructuro datos
  const enc = draft.encabezado||{}
  const m=draft.medias||{}, p=draft.pantos||{}, g=draft.mangas||{}
  const PRE_MEDIA = Number(draft?.precios?.media||0)
  const PRE_PANTO = Number(draft?.precios?.panto||0)
  const PRE_MANGA = Number(draft?.precios?.manga||0)

  // cantidades por talle (nuevo esquema)
  const mCant = safeCant(m?.cantidades)
  const pCant = safeCant(p?.cantidades)
  const gCant = safeCant(g?.cantidades)

  // subtotales
  const subM = sum(mCant)*PRE_MEDIA
  const subP = sum(pCant)*PRE_PANTO
  const subG = sum(gCant)*PRE_MANGA
  const total = Number(draft.totales?.total ?? (subM+subP+subG))
  const sena = Math.round(total*0.5)
  const restante = Math.max(0,total-sena)

  const guardarPedido = async ()=>{
    if (!draft) return
    try{
      setSaving(true); setErr('')

      // totales por prendas (sumo por talle)
      const totalPrendas =
        sum(safeCant(m?.cantidades)) +
        sum(safeCant(p?.cantidades)) +
        sum(safeCant(g?.cantidades))

      const detalle = {
        encabezado: enc,
        medias: m,
        pantos: p,
        mangas: g,
        escudo_url: draft.archivos?.escudo_url||null,
        diseno_url: draft.archivos?.diseno_url||null,
        presupuesto:{
          precio_media: PRE_MEDIA,
          precio_panto: PRE_PANTO,
          precio_manga: PRE_MANGA,
          total, sena, restante
        }
      }

      const prompt =
        `Planilla ${enc.club||''} (${enc.fecha||''}). Resp: ${enc.nombreApellido||enc.nombre_apellido||''} • DNI ${enc.dni||''} • ${enc.email||''}.`

      const { error } = await supabase.from('pedidos').insert([{
        tipo:'planilla',
        cantidad: totalPrendas,
        // para compat, si alguien completó 'talle' texto en el form viejo:
        talle: [m?.talle,p?.talle,g?.talle].filter(Boolean).join(' / '),
        color: [m?.color,p?.color,g?.color].filter(Boolean).join(' / '),
        frase: enc.club||'',
        prompt,
        total, sena, restante,
        detalle,
        escudo_url: detalle.escudo_url,
        diseno_url: detalle.diseno_url,
        diseno_generado: false
      }])
      if (error) throw error

      sessionStorage.removeItem('pedidoDraft')
      router.push('/')
    }catch{ setErr('No se pudo guardar el pedido.') }
    finally{ setSaving(false) }
  }

  const abrirPago = async ()=>{
    setErr('')
    sessionStorage.setItem('pedidoDraft', JSON.stringify(draft))
    try{
      const r = await fetch('/api/crear-preferencia',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ title:`Seña ${enc.club||''}`, amount: total })
      })
      const data = await r.json()
      if (!data?.preference_id) { setErr(data?.detail||'No se pudo iniciar el pago'); return }
      setPrefId(data.preference_id) // dispara modal
    }catch{ setErr('No se pudo iniciar el pago') }
  }

  // ---- UI auxiliar
  const TablaProducto = ({
    titulo, precio, cantidades,
  }:{
    titulo:string; precio:number; cantidades:Record<TalleKey,number>
  })=>{
    const totU = sum(cantidades)
    if (!totU) return null
    return (
      <div className="rounded-2xl border bg-white/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
          <h3 className="text-sm font-bold text-gray-800">{titulo}</h3>
          <div className="text-xs text-gray-600">Precio unitario: <b>{money(precio)}</b></div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-white text-left text-[12px] text-gray-500">
                <th className="px-4 py-2">Talle</th>
                <th className="px-4 py-2">Unidades</th>
                <th className="px-4 py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {TALLES.map(t => (
                <tr key={t.key}>
                  <td className="px-4 py-2 text-gray-700">{t.label}</td>
                  <td className="px-4 py-2">{cantidades[t.key]||0}</td>
                  <td className="px-4 py-2 text-right">{money((cantidades[t.key]||0)*precio)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-semibold">
                <td className="px-4 py-2">Total</td>
                <td className="px-4 py-2">{totU}</td>
                <td className="px-4 py-2 text-right">{money(totU*precio)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    )
  }

  return (
    <>
      <Script src="https://sdk.mercadopago.com/js/v2" strategy="afterInteractive" />

      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <h1 className="text-2xl font-bold mb-4">Resumen del pedido</h1>

          {/* Cliente */}
          <div className="rounded-xl border bg-white p-4 mb-4">
            <h3 className="text-sm font-bold mb-2">Cliente</h3>
            <div className="grid md:grid-cols-3 text-sm text-gray-700 gap-2">
              <div><b>Club:</b> {enc.club||'-'}</div>
              <div><b>Resp:</b> {enc.nombreApellido||enc.nombre_apellido||'-'} — <b>DNI:</b> {enc.dni||'-'}</div>
              <div><b>Mail:</b> {enc.email||'-'}</div>
              <div><b>Tel:</b> {enc.telefono||'-'}</div>
              <div className="md:col-span-2"><b>Dirección:</b> {enc.direccion||'-'}</div>
              <div><b>Fecha:</b> {enc.fecha||'-'}</div>
            </div>
          </div>

          {/* Productos por talles */}
          <div className="rounded-xl border bg-white p-4 mb-4">
            <h3 className="text-sm font-bold mb-3">Productos</h3>
            <div className="grid gap-4">
              <TablaProducto titulo="Medias" precio={PRE_MEDIA} cantidades={mCant} />
              <TablaProducto titulo="Pantorrilleras" precio={PRE_PANTO} cantidades={pCant} />
              <TablaProducto titulo="Mangas" precio={PRE_MANGA} cantidades={gCant} />
            </div>
          </div>

          {/* Archivos */}
          {(draft.archivos?.escudo_url || draft.archivos?.diseno_url) && (
            <div className="rounded-xl border bg-white p-4 mb-4">
              <h3 className="text-sm font-bold mb-3">Archivos</h3>
              <div className="grid md:grid-cols-2 gap-3">
                {draft.archivos?.escudo_url && (
                  <div className="rounded-lg border p-3">
                    <div className="font-semibold mb-2">Escudo</div>
                    <img src={draft.archivos.escudo_url} alt="Escudo" className="max-h-40 object-contain" />
                  </div>
                )}
                {draft.archivos?.diseno_url && (
                  <div className="rounded-lg border p-3">
                    <div className="font-semibold mb-2">Referencia de diseño</div>
                    <img src={draft.archivos.diseno_url} alt="Diseño" className="max-h-40 object-contain" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Totales */}
          <div className="rounded-2xl border p-4 bg-white mb-4">
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div><span className="text-gray-600">Total</span><div className="text-xl font-extrabold">{money(total)}</div></div>
              <div><span className="text-gray-600">Seña (50%)</span><div className="text-xl font-extrabold">{money(sena)}</div></div>
              <div><span className="text-gray-600">Restante</span><div className="text-xl font-extrabold">{money(restante)}</div></div>
            </div>
          </div>

          {/* Controles + contenedor del modal */}
          <div className="flex items-center justify-between">
            <button onClick={()=>router.push('/')} className="rounded-2xl border px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">
              Volver y editar
            </button>

            <div className="flex items-center gap-3">
              <div id="wallet_container" /> {/* Mercado Pago inyecta acá */}
              <button
                onClick={abrirPago}
                className="rounded-2xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-purple-700"
              >
                Pagar seña en esta página
              </button>
              <button
                onClick={guardarPedido}
                disabled={saving}
                className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-purple-600 disabled:opacity-60"
              >
                {saving ? 'Guardando…' : 'Guardar pedido'}
              </button>
            </div>
          </div>

          {err && <div className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-red-700">{err}</div>}
        </div>
      </div>
    </>
  )
}
