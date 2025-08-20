// app/crear/page.tsx
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

type NumOrEmpty = number | ''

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
const ColorChips = ({
  value,setValue,label,withCustom=false
}:{
  value:string,setValue:(v:string)=>void,label:string,withCustom?:boolean
})=>{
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
    'Mangas',
    'Presupuesto'
  ] as const
  const [step,setStep] = useState<number>(0)
  const next = ()=> setStep(s=>Math.min(s+1, steps.length-1))
  const prev = ()=> setStep(s=>Math.max(s-1, 0))

  // ----- Encabezado -----
  const [club, setClub] = useState(''); const [telefono, setTelefono] = useState('')
  const [direccion, setDireccion] = useState(''); const [fecha, setFecha] = useState('')
  const [nombreApellido, setNombreApellido] = useState(''); const [dni, setDni] = useState(''); const [email, setEmail] = useState('')

  // ----- MEDIAS -----
  const [mCantidad, setMCantidad] = useState<NumOrEmpty>(''); const [mTalle, setMTalle] = useState('')
  const [mColor, setMColor] = useState(''); const [mCana, setMCana] = useState('Negro'); const [mPuno, setMPuno] = useState('Negro')
  const [mDelantero, setMDelantero] = useState(''); const [mTrasero, setMTrasero] = useState(''); const [mNota, setMNota] = useState('')

  // ----- PANTOS -----
  const [pCantidad, setPCantidad] = useState<NumOrEmpty>(''); const [pTalle, setPTalle] = useState('')
  const [pColor, setPColor] = useState(''); const [pCana, setPCana] = useState('Negro'); const [pPuno, setPPuno] = useState('Negro')
  const [pDelantero, setPDelantero] = useState(''); const [pTrasero, setPTrasero] = useState(''); const [pNota, setPNota] = useState('')

  // ----- MANGAS -----
  const [gCantidad, setGCantidad] = useState<NumOrEmpty>(''); const [gTalle, setGTalle] = useState('')
  const [gColor, setGColor] = useState(''); const [gCana, setGCana] = useState('Negro'); const [gPuno, setGPuno] = useState('Negro')
  const [gDelantero, setGDelantero] = useState(''); const [gTrasero, setGTrasero] = useState(''); const [gNota, setGNota] = useState('')

  // ----- Archivos -----
  const [escudoUrl, setEscudoUrl] = useState<string>(''); const [subiendoEscudo, setSubiendoEscudo] = useState(false)
  const [disenoUrl, setDisenoUrl] = useState<string>(''); const [subiendoDiseno, setSubiendoDiseno] = useState(false)

  // Tabs para subir / galería (escudo y diseño)
  const [escudoTab, setEscudoTab] = useState<'upload'|'gallery'>('upload')
  const [disenoTab, setDisenoTab] = useState<'upload'|'gallery'>('upload')

  const [ok, setOk] = useState(false); const [err, setErr] = useState<string>('')

  // ====== PRECIOS FIJOS ======
  const money = (n:number) => n.toLocaleString('es-AR', { style:'currency', currency:'ARS' })
  const PRECIO_MEDIA = 1800, PRECIO_PANTO = 2200, PRECIO_MANGA = 1500

  const cantM = Number(mCantidad || 0), cantP = Number(pCantidad || 0), cantG = Number(gCantidad || 0)
  const subM = cantM * PRECIO_MEDIA, subP = cantP * PRECIO_PANTO, subG = cantG * PRECIO_MANGA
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

  // Hidratar si existe borrador
  useEffect(() => {
    const raw = sessionStorage.getItem('pedidoDraft')
    if (!raw) return
    try {
      const d = JSON.parse(raw); const enc = d.encabezado||{}
      setClub(enc.club||''); setTelefono(enc.telefono||''); setDireccion(enc.direccion||''); setFecha(enc.fecha||'')
      setNombreApellido(enc.nombreApellido||enc.nombre_apellido||''); setDni(enc.dni||''); setEmail(enc.email||'')
      const m = d.medias||{}; setMCantidad(m.cantidad||''); setMTalle(m.talle||''); setMColor(m.color||'')
      setMCana(m.especificaciones?.cana||'Negro'); setMPuno(m.especificaciones?.puno||'Negro')
      setMDelantero(m.especificaciones?.delantero||''); setMTrasero(m.especificaciones?.trasero||''); setMNota(m.nota||'')
      const p = d.pantos||{}; setPCantidad(p.cantidad||''); setPTalle(p.talle||''); setPColor(p.color||'')
      setPCana(p.especificaciones?.cana||'Negro'); setPPuno(p.especificaciones?.puno||'Negro')
      setPDelantero(p.especificaciones?.delantero||''); setPTrasero(p.especificaciones?.trasero||''); setPNota(p.nota||'')
      const g = d.mangas||{}; setGCantidad(g.cantidad||''); setGTalle(g.talle||''); setGColor(g.color||'')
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
      medias:{ cantidad:mCantidad, talle:mTalle, color:mColor, especificaciones:{cana:mCana,puno:mPuno,delantero:mDelantero,trasero:mTrasero}, nota:mNota },
      pantos:{ cantidad:pCantidad, talle:pTalle, color:pColor, especificaciones:{cana:pCana,puno:pPuno,delantero:pDelantero,trasero:pTrasero}, nota:pNota },
      mangas:{ cantidad:gCantidad, talle:gTalle, color:gColor, especificaciones:{cana:gCana,puno:gPuno,delantero:gDelantero,trasero:gTrasero}, note:gNota },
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
    if (step===2) return (mCantidad||0)>=0
    if (step===3) return (pCantidad||0)>=0
    if (step===4) return (gCantidad||0)>=0
    return true
  },[step,club,fecha,mCantidad,pCantidad,gCantidad])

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
              <div><Label>Cantidad</Label><div><Counter value={mCantidad} onChange={setMCantidad} /></div></div>
              <div><Label>Talle</Label><Input value={mTalle} onChange={e=>setMTalle(e.target.value)} placeholder="Adulto / 36-40" /></div>
              <div><Label>Color base</Label><Input value={mColor} onChange={e=>setMColor(e.target.value)} placeholder="Negro con rojo" /></div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <ColorChips label="Caña" value={mCana} setValue={setMCana} withCustom />
                <ColorChips label="Puño" value={mPuno} setValue={setMPuno} withCustom />
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Delantero</Label><Input value={mDelantero} onChange={e=>setMDelantero(e.target.value)} /></div>
                  <div><Label>Trasero</Label><Input value={mTrasero} onChange={e=>setMTrasero(e.target.value)} /></div>
                </div>
              </div>
              <div><Label>Anotación</Label><Area value={mNota} onChange={e=>setMNota(e.target.value)} placeholder="Detalles extra del diseño" /></div>
            </div>
          </Box>
        )}

        {/* PASO 4: Pantos */}
        {step===3 && (
          <Box title="PANTOS">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div><Label>Cantidad</Label><div><Counter value={pCantidad} onChange={setPCantidad} /></div></div>
              <div><Label>Talle</Label><Input value={pTalle} onChange={e=>setPTalle(e.target.value)} /></div>
              <div><Label>Color base</Label><Input value={pColor} onChange={e=>setPColor(e.target.value)} /></div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <ColorChips label="Caña" value={pCana} setValue={setPCana} withCustom />
                <ColorChips label="Puño" value={pPuno} setValue={setPPuno} withCustom />
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Delantero</Label><Input value={pDelantero} onChange={e=>setPDelantero(e.target.value)} /></div>
                  <div><Label>Trasero</Label><Input value={pTrasero} onChange={e=>setPTrasero(e.target.value)} /></div>
                </div>
              </div>
              <div><Label>Anotación</Label><Area value={pNota} onChange={e=>setPNota(e.target.value)} /></div>
            </div>
          </Box>
        )}

        {/* PASO 5: Mangas */}
        {step===4 && (
          <Box title="MANGAS">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div><Label>Cantidad</Label><div><Counter value={gCantidad} onChange={setGCantidad} /></div></div>
              <div><Label>Talle</Label><Input value={gTalle} onChange={e=>setGTalle(e.target.value)} /></div>
              <div><Label>Color base</Label><Input value={gColor} onChange={e=>setGColor(e.target.value)} /></div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <ColorChips label="Caña" value={gCana} setValue={setGCana} withCustom />
                <ColorChips label="Puño" value={gPuno} setValue={setGPuno} withCustom />
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Delantero</Label><Input value={gDelantero} onChange={e=>setGDelantero(e.target.value)} /></div>
                  <div><Label>Trasero</Label><Input value={gTrasero} onChange={e=>setGTrasero(e.target.value)} /></div>
                </div>
              </div>
              <div><Label>Anotación</Label><Area value={gNota} onChange={e=>setGNota(e.target.value)} /></div>
            </div>
          </Box>
        )}

        {/* PASO 6: Presupuesto */}
        {step===5 && (
          <Box title="PRESUPUESTO">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label>Precio unitario MEDIAS</Label>
                <Input type="number" value={1800} readOnly disabled />
                <p className="text-xs text-gray-500 mt-1">
                  Subtotal: <b>{money(subM)}</b> ({cantM} u)
                </p>
              </div>
              <div>
                <Label>Precio unitario PANTOS</Label>
                <Input type="number" value={2200} readOnly disabled />
                <p className="text-xs text-gray-500 mt-1">
                  Subtotal: <b>{money(subP)}</b> ({cantP} u)
                </p>
              </div>
              <div>
                <Label>Precio unitario MANGAS</Label>
                <Input type="number" value={1500} readOnly disabled />
                <p className="text-xs text-gray-500 mt-1">
                  Subtotal: <b>{money(subG)}</b> ({cantG} u)
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border px-4 py-3">
                <div className="text-xs text-gray-600">Total del pedido</div>
                <div className="text-xl font-extrabold">{money(totalPresupuesto)}</div>
              </div>
              <div className="rounded-xl border px-4 py-3">
                <div className="text-xs text-gray-600">Seña (50%)</div>
                <div className="text-xl font-extrabold">{money(senaAuto)}</div>
              </div>
              <div className="rounded-xl border px-4 py-3">
                <div className="text-xs text-gray-600">Restante</div>
                <div className="text-xl font-extrabold">{money(restante)}</div>
              </div>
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
