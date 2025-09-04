// app/crear/page.tsx
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

/** ---------- Tipos ---------- */
type NumOrEmpty = number | ''
type TalleKey = '0'|'1'|'2'|'3'

type CantidadesPorTalle = Record<TalleKey, number>
const TALLES: { key: TalleKey; label: string }[] = [
  { key: '0', label: 'TALLE 0 (4-6 años)' },
  { key: '1', label: 'TALLE 1 (7-9 años)' },
  { key: '2', label: 'TALLE 2 (10-15 juvenil)' },
  { key: '3', label: 'TALLE 3 (adulto)' },
]

/** ---------- UI HELPERS ---------- */
const Label = ({children}:{children:any}) => (
  <label className="text-xs font-medium text-gray-600">{children}</label>
)
const Input = (props:any) => (
  <input {...props} className="w-full rounded-xl border border-gray-200 bg-white/90 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent" />
)
const Area  = (props:any) => (
  <textarea {...props} className="w-full h-28 rounded-xl border border-gray-200 bg-white/90 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent" />
)
const Box = ({title,children}:{title:string,children:any}) => (
  <div className="rounded-2xl border border-gray-100 bg-white/80 p-5 shadow-lg">
    <div className="mb-4 flex items-center gap-2">
      <div className="h-5 w-1.5 rounded bg-purple-500" />
      <h2 className="text-sm font-bold tracking-wide text-gray-800">{title}</h2>
    </div>
    {children}
  </div>
)
const Counter = ({value,onChange}:{value:NumOrEmpty,onChange:(n:NumOrEmpty)=>void}) => (
  <div className="inline-flex items-center rounded-xl border border-gray-200">
    <button type="button" className="px-3 py-2 text-sm" onClick={()=>onChange(Math.max(0, Number(value||0)-1) as NumOrEmpty)}>−</button>
    <input className="w-16 border-x border-gray-200 px-2 py-2 text-center text-sm outline-none"
      value={value as any}
      onChange={e=>onChange(e.target.value===''?'':Number(e.target.value))}/>
    <button type="button" className="px-3 py-2 text-sm" onClick={()=>onChange((Number(value||0)+1) as NumOrEmpty)}>＋</button>
  </div>
)
const ColorChip = ({name,selected,onClick}:{name:string,selected:boolean,onClick:()=>void}) => (
  <button
    type="button"
    className={`rounded-full px-3 py-1 text-xs border shadow-sm mr-2 mb-2 ${selected ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-700 border-gray-200 hover:border-purple-300'}`}
    onClick={onClick}
    title={name}
  >
    {name}
  </button>
)
const ColorChips = ({ value,setValue,label,withCustom=false }:{ value:string,setValue:(v:string)=>void,label:string,withCustom?:boolean })=>{
  const options = ['Negro','Blanco','Rojo','Azul','Verde','Amarillo','Gris','Bordo']
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2">
        {options.map(opt=>(
          <ColorChip key={opt} name={opt} selected={value===opt} onClick={()=>setValue(opt)} />
        ))}
        {withCustom && (
          <span className="inline-flex items-center gap-2 align-middle">
            <span className="text-xs text-gray-500 ml-1">Otro:</span>
            <input
              placeholder="Ej: violeta fluor"
              className="rounded-lg border border-gray-200 px-2 py-1 text-xs"
              value={value && !options.includes(value) ? value : ''}
              onChange={e=>setValue(e.target.value)}
            />
          </span>
        )}
      </div>
    </div>
  )
}

/** ---------- PAGE (WIZARD) ---------- */
export default function Crear() {
  const router = useRouter()

  // ----- PASOS -----
  const steps = [
    'Datos del club',
    'Escudo y diseño',
    'Medias',
    'Pantos',
    'Mangas'
  ] as const
  const [step,setStep] = useState<number>(0)
  const next = ()=> setStep(s=>Math.min(s+1, steps.length-1))
  const prev = ()=> setStep(s=>Math.max(s-1, 0))

  // ----- Encabezado -----
  const [club, setClub] = useState(''); const [telefono, setTelefono] = useState('')
  const [direccion, setDireccion] = useState(''); const [fecha, setFecha] = useState('')
  const [nombreApellido, setNombreApellido] = useState(''); const [dni, setDni] = useState(''); const [email, setEmail] = useState('')

  // ====== PRECIOS FIJOS ======
  const money = (n:number) => n.toLocaleString('es-AR', { style:'currency', currency:'ARS' })
  const PRECIO_MEDIA = 1800, PRECIO_PANTO = 2200, PRECIO_MANGA = 1500

  // ----- MEDIAS -----
  const [mColor, setMColor] = useState(''); const [mCana, setMCana] = useState('Negro'); const [mPuno, setMPuno] = useState('Negro')
  const [mDelantero, setMDelantero] = useState(''); const [mTrasero, setMTrasero] = useState(''); const [mNota, setMNota] = useState('')
  const [mCant, setMCant] = useState<CantidadesPorTalle>({ '0':0, '1':0, '2':0, '3':0 })

  // ----- PANTOS -----
  const [pColor, setPColor] = useState(''); const [pCana, setPCana] = useState('Negro'); const [pPuno, setPPuno] = useState('Negro')
  const [pDelantero, setPDelantero] = useState(''); const [pTrasero, setPTrasero] = useState(''); const [pNota, setPNota] = useState('')
  const [pCant, setPCant] = useState<CantidadesPorTalle>({ '0':0, '1':0, '2':0, '3':0 })

  // ----- MANGAS -----
  const [gColor, setGColor] = useState(''); const [gCana, setGCana] = useState('Negro'); const [gPuno, setGPuno] = useState('Negro')
  const [gDelantero, setGDelantero] = useState(''); const [gTrasero, setGTrasero] = useState(''); const [gNota, setGNota] = useState('')
  const [gCant, setGCant] = useState<CantidadesPorTalle>({ '0':0, '1':0, '2':0, '3':0 })

  // ----- Archivos -----
  const [escudoUrl, setEscudoUrl] = useState<string>(''); const [subiendoEscudo, setSubiendoEscudo] = useState(false)
  const [disenoUrl, setDisenoUrl] = useState<string>(''); const [subiendoDiseno, setSubiendoDiseno] = useState(false)

  // Tabs para subir / galería (escudo y diseño)
  const [escudoTab, setEscudoTab] = useState<'upload'|'gallery'>('upload')
  const [disenoTab, setDisenoTab] = useState<'upload'|'gallery'>('upload')

  const [ok, setOk] = useState(false); const [err, setErr] = useState<string>('')

  // Helpers
  const sum = (o: CantidadesPorTalle) => Object.values(o).reduce((a,b)=>a+Number(b||0),0)
  const subtotal = (o:CantidadesPorTalle, unit:number) => sum(o)*unit

  // Totales por producto
  const subM = subtotal(mCant, PRECIO_MEDIA)
  const subP = subtotal(pCant, PRECIO_PANTO)
  const subG = subtotal(gCant, PRECIO_MANGA)
  const totalPresupuesto = subM + subP + subG
  const senaAuto = Math.round(totalPresupuesto * 0.5)
  const restante = Math.max(0, totalPresupuesto - senaAuto)

  // Galería fija (poné tus imágenes en /public/disenos)
  const GALERIA_PRESET = [
    { name: 'Diseño 1', url: '/disenos/d1.png' },
    { name: 'Diseño 2', url: '/disenos/d2.png' },
    { name: 'Diseño 3', url: '/disenos/d3.png' },
    { name: 'Diseño 4', url: '/disenos/d4.png' },
  ]

  // Hidratar si existe borrador (compat con estructura previa)
  useEffect(() => {
    const raw = sessionStorage.getItem('pedidoDraft')
    if (!raw) return
    try {
      const d = JSON.parse(raw); const enc = d.encabezado||{}
      setClub(enc.club||''); setTelefono(enc.telefono||''); setDireccion(enc.direccion||''); setFecha(enc.fecha||'')
      setNombreApellido(enc.nombreApellido||enc.nombre_apellido||''); setDni(enc.dni||''); setEmail(enc.email||'')

      const m = d.medias||{}
      if (m.cantidades) setMCant(m.cantidades)
      else if (m.cantidad) { // migración rápida
        const n = Number(m.cantidad||0)
        setMCant({ '0':0,'1':0,'2':0,'3':n })
      }
      setMColor(m.color||'')
      setMCana(m.especificaciones?.cana||'Negro'); setMPuno(m.especificaciones?.puno||'Negro')
      setMDelantero(m.especificaciones?.delantero||''); setMTrasero(m.especificaciones?.trasero||''); setMNota(m.nota||'')

      const p = d.pantos||{}
      if (p.cantidades) setPCant(p.cantidades)
      else if (p.cantidad) { const n = Number(p.cantidad||0); setPCant({ '0':0,'1':0,'2':0,'3':n }) }
      setPColor(p.color||'')
      setPCana(p.especificaciones?.cana||'Negro'); setPPuno(p.especificaciones?.puno||'Negro')
      setPDelantero(p.especificaciones?.delantero||''); setPTrasero(p.especificaciones?.trasero||''); setPNota(p.nota||'')

      const g = d.mangas||{}
      if (g.cantidades) setGCant(g.cantidades)
      else if (g.cantidad) { const n = Number(g.cantidad||0); setGCant({ '0':0,'1':0,'2':0,'3':n }) }
      setGColor(g.color||'')
      setGCana(g.especificaciones?.cana||'Negro'); setGPuno(g.especificaciones?.puno||'Negro')
      setGDelantero(g.especificaciones?.delantero||''); setGTrasero(g.especificaciones?.trasero||''); setGNota(g.nota||'')

      setEscudoUrl(d.archivos?.escudo_url||''); setDisenoUrl(d.archivos?.diseno_url||'')
    } catch {}
  }, [])

  // Uploads
  const onEscudoChange = async (e:React.ChangeEvent<HTMLInputElement>)=>{
    const file = e.target.files?.[0]; if (!file) return
    try{
      setSubiendoEscudo(true)
      const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
      const filename = `escudo_${Date.now()}.${ext}`
      const { data, error } = await supabase.storage.from('escudos').upload(filename, file, {
        cacheControl: '3600', upsert: false, contentType: file.type
      })
      if (error) throw error
      const { data:pub } = supabase.storage.from('escudos').getPublicUrl(data.path)
      setEscudoUrl(pub.publicUrl)
    } catch { alert('No se pudo subir el escudo.') }
    finally { setSubiendoEscudo(false) }
  }
  const onDisenoChange = async (e:React.ChangeEvent<HTMLInputElement>)=>{
    const file = e.target.files?.[0]; if (!file) return
    try{
      setSubiendoDiseno(true)
      const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
      const filename = `diseno_${Date.now()}.${ext}`
      const { data, error } = await supabase.storage.from('disenos').upload(filename, file, {
        cacheControl: '3600', upsert: false, contentType: file.type
      })
      if (error) throw error
      const { data:pub } = supabase.storage.from('disenos').getPublicUrl(data.path)
      setDisenoUrl(pub.publicUrl)
    } catch { alert('No se pudo subir el diseño.') }
    finally { setSubiendoDiseno(false) }
  }

  // Guardar y pasar a /resumen
  const finalizar = ()=>{
    const payload = {
      encabezado:{ club, telefono, direccion, fecha, nombreApellido, dni, email },
      medias:{
        cantidades: mCant,
        color:mColor,
        especificaciones:{cana:mCana,puno:mPuno,delantero:mDelantero,trasero:mTrasero},
        nota:mNota
      },
      pantos:{
        cantidades: pCant,
        color:pColor,
        especificaciones:{cana:pCana,puno:pPuno,delantero:pDelantero,trasero:pTrasero},
        nota:pNota
      },
      mangas:{
        cantidades: gCant,
        color:gColor,
        especificaciones:{cana:gCana,puno:gPuno,delantero:gDelantero,trasero:gTrasero},
        nota:gNota
      },
      archivos:{ escudo_url: escudoUrl || null, diseno_url: disenoUrl || null },
      precios:{ media:PRECIO_MEDIA, panto:PRECIO_PANTO, manga:PRECIO_MANGA },
      totales:{ total: totalPresupuesto, sena: senaAuto, restante }
    }
    sessionStorage.setItem('pedidoDraft', JSON.stringify(payload))
    setOk(true)
    setTimeout(()=>{ setOk(false); router.push('/resumen') }, 400)
  }

  // Validaciones mínimas por paso
  const canNext = useMemo(()=>{
    if (step===0) return club.trim().length>0 && fecha.length>0
    return true
  },[step,club,fecha])

  const Progress = () => (
    <div className="mb-6">
      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
        <span>Paso {step+1} de {steps.length}</span>
        <span className="font-medium">{steps[step]}</span>
      </div>
      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-purple-600" style={{ width: `${((step+1)/steps.length)*100}%` }} />
      </div>
    </div>
  )

  // ---- Bloque reutilizable: Tabla de talles con subtotales ----
  const TablaTalles = ({
    titulo,
    unit,
    cantidades,
    setCantidades
  }:{
    titulo:string,
    unit:number,
    cantidades:CantidadesPorTalle,
    setCantidades:(updater:CantidadesPorTalle)=>void
  })=>{
    const setOne = (k:TalleKey, v:number)=> setCantidades({ ...cantidades, [k]: Math.max(0, v||0) })
    const totalU = sum(cantidades)
    return (
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700 flex items-center justify-between">
          <span>{titulo}</span>
          <span>Precio unitario: <b>{money(unit)}</b></span>
        </div>
        <div className="divide-y">
          {TALLES.map(t => (
            <div key={t.key} className="grid grid-cols-12 items-center px-4 py-3 text-sm">
              <div className="col-span-6"><span className="text-gray-700 text-xs">{t.label}</span></div>
              <div className="col-span-3 flex items-center gap-2">
                <Counter value={cantidades[t.key]} onChange={(n)=> setOne(t.key, Number(n||0))} />
              </div>
              <div className="col-span-3 text-right text-xs text-gray-600">
                Subtotal: <b>{money((cantidades[t.key]||0)*unit)}</b>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-gray-50 px-4 py-2 text-xs text-gray-700 flex items-center justify-between">
          <span>Total unidades: <b>{totalU}</b></span>
          <span>Total {titulo.toLowerCase()}: <b>{money(totalU*unit)}</b></span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">🧦 Planilla de pedido</h1>
          <p className="text-sm text-gray-500">Good Is Good — diseño tejido premium</p>
        </header>

        <Progress />

        {/* PASO 1: Datos */}
        {step===0 && (
          <Box title="DATOS DEL CLUB">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div><Label>Club</Label><Input value={club} onChange={e=>setClub(e.target.value)} placeholder="Ej: Club Atlético..." /></div>
              <div><Label>Teléfono responsable</Label><Input value={telefono} onChange={e=>setTelefono(e.target.value)} placeholder="+54 9 ..." /></div>
              <div><Label>Fecha de ingreso</Label><Input type="date" value={fecha} onChange={e=>setFecha(e.target.value)} /></div>
              <div><Label>Nombre y apellido</Label><Input value={nombreApellido} onChange={e=>setNombreApellido(e.target.value)} placeholder="Juan Pérez" /></div>
              <div><Label>DNI</Label><Input value={dni} onChange={e=>setDni(e.target.value)} placeholder="99.999.999" /></div>
              <div><Label>Mail</Label><Input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="correo@dominio.com" /></div>
              <div className="md:col-span-3"><Label>Dirección</Label><Input value={direccion} onChange={e=>setDireccion(e.target.value)} placeholder="Calle, número, ciudad" /></div>
            </div>
          </Box>
        )}

        {/* PASO 2: Archivos */}
        {step===1 && (
          <div className="grid gap-4 md:grid-cols-2">
            {/* ESCUDO con subir/galería */}
            <Box title="ESCUDO DEL CLIENTE">
              {/* Tabs */}
              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={()=>setEscudoTab('upload')}
                  className={`px-3 py-1.5 text-xs rounded-full border ${escudoTab==='upload'?'bg-purple-600 text-white border-purple-600':'bg-white text-gray-700 border-gray-200'}`}
                >
                  Subir archivo
                </button>
                <button
                  type="button"
                  onClick={()=>setEscudoTab('gallery')}
                  className={`px-3 py-1.5 text-xs rounded-full border ${escudoTab==='gallery'?'bg-purple-600 text-white border-purple-600':'bg-white text-gray-700 border-gray-200'}`}
                >
                  Elegir de galería
                </button>
                {escudoUrl && (
                  <button
                    type="button"
                    onClick={()=>setEscudoUrl('')}
                    className="ml-auto px-3 py-1.5 text-xs rounded-full border bg-white text-gray-700 hover:border-red-300"
                  >
                    Quitar selección
                  </button>
                )}
              </div>

              {/* Upload */}
              {escudoTab==='upload' && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <Label>Subir imagen (PNG/JPG)</Label>
                    <input type="file" accept="image/*" onChange={onEscudoChange}
                      className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"/>
                    {subiendoEscudo && <p className="text-xs text-gray-500 mt-2">Subiendo…</p>}
                    {escudoUrl && <p className="text-xs text-green-700 mt-2">✅ Escudo cargado</p>}
                  </div>
                  <div>
                    <Label>Vista rápida</Label>
                    <div className="mt-2 h-28 rounded-xl border border-dashed border-gray-300 flex items-center justify-center bg-white">
                      {escudoUrl ? <img src={escudoUrl} alt="Escudo" className="h-full object-contain p-2"/> : <span className="text-xs text-gray-400">Sin imagen</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Galería fija */}
              {escudoTab==='gallery' && (
                <div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {GALERIA_PRESET.map(item=>(
                      <button
                        key={item.name}
                        type="button"
                        onClick={()=>setEscudoUrl(item.url)}
                        className={`border rounded-xl p-2 hover:shadow-sm transition text-left ${escudoUrl===item.url ? 'border-purple-600 ring-2 ring-purple-200' : 'border-gray-200'}`}
                        title={item.name}
                      >
                        <img src={item.url} alt={item.name} className="h-28 w-full object-cover rounded-lg" />
                        <div className="mt-1 text-[11px] text-gray-600 truncate">{item.name}</div>
                        {escudoUrl===item.url && <div className="mt-1 text-[11px] font-semibold text-purple-700">Seleccionado</div>}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3">
                    <Label>Vista rápida</Label>
                    <div className="mt-2 h-28 rounded-xl border border-dashed border-gray-300 flex items-center justify-center bg-white">
                      {escudoUrl ? <img src={escudoUrl} alt="Escudo seleccionado" className="h-full object-contain p-2"/> : <span className="text-xs text-gray-400">Sin selección</span>}
                    </div>
                  </div>
                </div>
              )}
            </Box>

            {/* DISEÑO con subir/galería */}
            <Box title="REFERENCIA DE DISEÑO (PNG/JPG)">
              {/* Tabs */}
              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={()=>setDisenoTab('upload')}
                  className={`px-3 py-1.5 text-xs rounded-full border ${disenoTab==='upload'?'bg-purple-600 text-white border-purple-600':'bg-white text-gray-700 border-gray-200'}`}
                >
                  Subir archivo
                </button>
                <button
                  type="button"
                  onClick={()=>setDisenoTab('gallery')}
                  className={`px-3 py-1.5 text-xs rounded-full border ${disenoTab==='gallery'?'bg-purple-600 text-white border-purple-600':'bg-white text-gray-700 border-gray-200'}`}
                >
                  Elegir de galería
                </button>
                {disenoUrl && (
                  <button
                    type="button"
                    onClick={()=>setDisenoUrl('')}
                    className="ml-auto px-3 py-1.5 text-xs rounded-full border bg-white text-gray-700 hover:border-red-300"
                  >
                    Quitar selección
                  </button>
                )}
              </div>

              {/* Upload */}
              {disenoTab==='upload' && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <Label>Subir referencia</Label>
                    <input type="file" accept="image/*" onChange={onDisenoChange}
                      className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"/>
                    {subiendoDiseno && <p className="text-xs text-gray-500 mt-2">Subiendo…</p>}
                    {disenoUrl && <p className="text-xs text-green-700 mt-2">✅ Diseño cargado</p>}
                  </div>
                  <div>
                    <Label>Vista rápida</Label>
                    <div className="mt-2 h-28 rounded-xl border border-dashed border-gray-300 flex items-center justify-center bg-white">
                      {disenoUrl ? <img src={disenoUrl} alt="Diseño referencia" className="h-full object-contain p-2"/> : <span className="text-xs text-gray-400">Sin imagen</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Galería fija */}
              {disenoTab==='gallery' && (
                <div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {GALERIA_PRESET.map(item=>(
                      <button
                        key={item.name}
                        type="button"
                        onClick={()=>setDisenoUrl(item.url)}
                        className={`border rounded-xl p-2 hover:shadow-sm transition text-left ${disenoUrl===item.url ? 'border-purple-600 ring-2 ring-purple-200' : 'border-gray-200'}`}
                        title={item.name}
                      >
                        <img src={item.url} alt={item.name} className="h-28 w-full object-cover rounded-lg" />
                        <div className="mt-1 text-[11px] text-gray-600 truncate">{item.name}</div>
                        {disenoUrl===item.url && <div className="mt-1 text-[11px] font-semibold text-purple-700">Seleccionado</div>}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3">
                    <Label>Vista rápida</Label>
                    <div className="mt-2 h-28 rounded-xl border border-dashed border-gray-300 flex items-center justify-center bg-white">
                      {disenoUrl ? <img src={disenoUrl} alt="Diseño seleccionado" className="h-full object-contain p-2"/> : <span className="text-xs text-gray-400">Sin selección</span>}
                    </div>
                  </div>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-2">*Solo referencia para producción.</p>
            </Box>
          </div>
        )}

        {/* PASO 3: Medias */}
        {step===2 && (
          <Box title="MEDIAS">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div><Label>Color base</Label><Input value={mColor} onChange={e=>setMColor(e.target.value)} placeholder="Negro con rojo" /></div>
              <div><Label>Delantero</Label><Input value={mDelantero} onChange={e=>setMDelantero(e.target.value)} /></div>
              <div><Label>Trasero</Label><Input value={mTrasero} onChange={e=>setMTrasero(e.target.value)} /></div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <ColorChips label="Caña" value={mCana} setValue={setMCana} withCustom />
                <ColorChips label="Puño" value={mPuno} setValue={setMPuno} withCustom />
              </div>
              <div><Label>Anotación</Label><Area value={mNota} onChange={e=>setMNota(e.target.value)} placeholder="Detalles extra del diseño" /></div>
            </div>

            <div className="mt-4">
              <TablaTalles titulo="Medias" unit={PRECIO_MEDIA} cantidades={mCant} setCantidades={(c)=>setMCant(c)} />
            </div>
          </Box>
        )}

        {/* PASO 4: Pantos */}
        {step===3 && (
          <Box title="PANTORRILLERAS">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div><Label>Color base</Label><Input value={pColor} onChange={e=>setPColor(e.target.value)} /></div>
              <div><Label>Delantero</Label><Input value={pDelantero} onChange={e=>setPDelantero(e.target.value)} /></div>
              <div><Label>Trasero</Label><Input value={pTrasero} onChange={e=>setPTrasero(e.target.value)} /></div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <ColorChips label="Caña" value={pCana} setValue={setPCana} withCustom />
                <ColorChips label="Puño" value={pPuno} setValue={setPPuno} withCustom />
              </div>
              <div><Label>Anotación</Label><Area value={pNota} onChange={e=>setPNota(e.target.value)} /></div>
            </div>

            <div className="mt-4">
              <TablaTalles titulo="Pantos" unit={PRECIO_PANTO} cantidades={pCant} setCantidades={(c)=>setPCant(c)} />
            </div>
          </Box>
        )}

        {/* PASO 5: Mangas */}
        {step===4 && (
          <Box title="MANGAS">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div><Label>Color base</Label><Input value={gColor} onChange={e=>setGColor(e.target.value)} /></div>
              <div><Label>Delantero</Label><Input value={gDelantero} onChange={e=>setGDelantero(e.target.value)} /></div>
              <div><Label>Trasero</Label><Input value={gTrasero} onChange={e=>setGTrasero(e.target.value)} /></div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <ColorChips label="Caña" value={gCana} setValue={setGCana} withCustom />
                <ColorChips label="Puño" value={gPuno} setValue={setGPuno} withCustom />
              </div>
              <div><Label>Anotación</Label><Area value={gNota} onChange={e=>setGNota(e.target.value)} /></div>
            </div>

            <div className="mt-4">
              <TablaTalles titulo="Mangas" unit={PRECIO_MANGA} cantidades={gCant} setCantidades={(c)=>setGCant(c)} />
            </div>
          </Box>
        )}

        {/* NAVEGACIÓN */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={prev}
            disabled={step===0}
            className="rounded-2xl border px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
          >
            ← Anterior
          </button>

          <div className="flex items-center gap-3">
            {step < steps.length-1 ? (
              <button
                onClick={next}
                disabled={!canNext}
                className="rounded-2xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-purple-700 disabled:opacity-50"
              >
                Siguiente →
              </button>
            ) : (
              <button
                onClick={finalizar}
                className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-purple-600"
              >
                Finalizar y ver Resumen
              </button>
            )}
          </div>
        </div>

        {/* Estado */}
        <div className="mt-4">
          {ok && <div className="rounded-xl bg-green-50 px-4 py-3 text-green-700 shadow-sm">✅ Borrador listo. Pasando a resumen…</div>}
          {err && <div className="rounded-xl bg-red-50 px-4 py-3 text-red-700 shadow-sm">{err}</div>}
        </div>
      </div>
    </div>
  )
}
