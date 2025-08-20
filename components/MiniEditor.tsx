'use client'
import { useEffect, useRef, useState } from 'react'

export default function MiniEditor({
  escudoUrl,
  onExport,
  width = 600,
  height = 600
}: {
  escudoUrl?: string,
  onExport: (dataUrl: string) => void,
  width?: number,
  height?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [baseColor, setBaseColor] = useState('#111111')
  const [accent1, setAccent1] = useState('#d32f2f')
  const [accent2, setAccent2] = useState('#ffffff')
  const [pattern, setPattern] = useState<'lisos' | 'rayasH' | 'rayasV'>('lisos')
  const [text, setText] = useState('')
  const [textSize, setTextSize] = useState(42)
  const [textColor, setTextColor] = useState('#ffffff')

  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null)
  const [logoScale, setLogoScale] = useState(0.35)
  const [logoX, setLogoX] = useState(0.5)
  const [logoY, setLogoY] = useState(0.35)

  const [maskImg, setMaskImg] = useState<HTMLImageElement | null>(null)
  const [contourImg, setContourImg] = useState<HTMLImageElement | null>(null)
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    const b = new Image()
    b.src = '/media-base.png'
    b.onload = () => setBaseImg(b)

    const m = new Image()
    m.src = '/img/media-mask.png'
    m.onload = () => setMaskImg(m)

    const c = new Image()
    c.src = '/img/media-contour.png'
    c.onload = () => setContourImg(c)
  }, [])

  useEffect(() => {
    if (!escudoUrl) { setLogoImg(null); return }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = escudoUrl
    img.onload = () => setLogoImg(img)
  }, [escudoUrl])

  useEffect(() => {
    draw()
  }, [maskImg, contourImg, baseImg, baseColor, accent1, accent2, pattern, text, textSize, textColor, logoImg, logoScale, logoX, logoY])

  const draw = () => {
    const c = canvasRef.current
    if (!c || !maskImg) return
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, width, height)

    // Dibujar base
    if (baseImg) ctx.drawImage(baseImg, 0, 0, width, height)

    // Relleno de patrón sobre la máscara
    ctx.save()
    ctx.globalCompositeOperation = 'source-atop'
    if (pattern === 'rayasH') {
      for (let y = 0; y < height; y += 60) {
        ctx.fillStyle = accent1
        ctx.fillRect(0, y, width, 28)
      }
    } else if (pattern === 'rayasV') {
      for (let x = 0; x < width; x += 60) {
        ctx.fillStyle = accent2
        ctx.fillRect(x, 0, 28, height)
      }
    } else {
      ctx.fillStyle = baseColor
      ctx.fillRect(0, 0, width, height)
    }
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(maskImg, 0, 0, width, height)
    ctx.restore()

    // Contorno
    if (contourImg) {
      ctx.drawImage(contourImg, 0, 0, width, height)
    }

    // Texto
    if (text) {
      ctx.fillStyle = textColor
      ctx.font = `bold ${textSize}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, width / 2, height * 0.82)
    }

    // Escudo
    if (logoImg) {
      const w = width * logoScale
      const r = logoImg.width / logoImg.height || 1
      const h = w / r
      ctx.drawImage(logoImg, width * logoX - w / 2, height * logoY - h / 2, w, h)
    }

    // Líneas guía
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'
    ctx.lineWidth = 1
    for (let i = 1; i < 6; i++) {
      const x = (width / 6) * i
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
    for (let i = 1; i < 6; i++) {
      const y = (height / 6) * i
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
  }

  const handleExport = () => {
    const c = canvasRef.current
    if (!c) return
    onExport(c.toDataURL('image/png'))
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border p-3 bg-white">
        <canvas ref={canvasRef} width={width} height={height} className="w-full h-auto rounded-md border" />
      </div>
      <div className="rounded-xl border p-4 bg-white space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs">Base</label><input type="color" value={baseColor} onChange={e => setBaseColor(e.target.value)} className="w-full h-9" /></div>
          <div><label className="text-xs">Acento 1</label><input type="color" value={accent1} onChange={e => setAccent1(e.target.value)} className="w-full h-9" /></div>
          <div><label className="text-xs">Acento 2</label><input type="color" value={accent2} onChange={e => setAccent2(e.target.value)} className="w-full h-9" /></div>
          <div>
            <label className="text-xs">Patrón</label>
            <select value={pattern} onChange={e => setPattern(e.target.value as any)} className="w-full border rounded-md px-2 py-1">
              <option value="lisos">Lisos</option>
              <option value="rayasH">Rayas Horizontales</option>
              <option value="rayasV">Rayas Verticales</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs">Texto</label>
          <input value={text} onChange={e => setText(e.target.value)} className="w-full border rounded-md px-2 py-1" placeholder="Nombre / frase" />
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div><label className="text-xs">Tamaño</label><input type="range" min={18} max={72} value={textSize} onChange={e => setTextSize(Number(e.target.value))} className="w-full" /></div>
            <div><label className="text-xs">Color texto</label><input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} className="w-full h-9" /></div>
          </div>
        </div>

        <div>
          <label className="text-xs">Escudo (posición / escala)</label>
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div><span className="text-xs">X</span><input type="range" min={0} max={1} step={0.01} value={logoX} onChange={e => setLogoX(Number(e.target.value))} className="w-full" /></div>
            <div><span className="text-xs">Y</span><input type="range" min={0} max={1} step={0.01} value={logoY} onChange={e => setLogoY(Number(e.target.value))} className="w-full" /></div>
            <div className="col-span-2"><span className="text-xs">Escala</span><input type="range" min={0.1} max={0.8} step={0.01} value={logoScale} onChange={e => setLogoScale(Number(e.target.value))} className="w-full" /></div>
          </div>
        </div>

        <button onClick={handleExport} className="w-full rounded-lg bg-black text-white py-2 font-semibold">
          Exportar PNG
        </button>
      </div>
    </div>
  )
}
