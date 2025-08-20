
import './globals.css'

export const metadata = {
  title: 'Good Is Good - Diseñá tu media',
  description: 'Elegí tu media personalizada y recibí tu diseño automático',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-black p-4">{children}</body>
    </html>
  )
}
