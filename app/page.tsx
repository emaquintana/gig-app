// app/page.tsx
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-700 via-fuchsia-600 to-pink-500 text-white">
      {/* NAV */}
      <header className="mx-auto max-w-7xl px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-white/10 backdrop-blur ring-1 ring-white/20 flex items-center justify-center">
            {/* Logo placeholder */}
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-white">
              <path fill="currentColor" d="M5 3h14v4H5zM3 9h18v4H3zM6 15h12v6H6z" />
            </svg>
          </div>
          <span className="font-semibold tracking-wide">Good Is Good</span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-white/80">
          <a href="#beneficios" className="hover:text-white transition">Beneficios</a>
          <a href="#pasos" className="hover:text-white transition">¿Cómo funciona?</a>
          <a href="#redes" className="hover:text-white transition">Redes</a>
          <Link
            href="/crear"
            className="inline-flex items-center gap-2 bg-white text-violet-700 px-4 py-2 rounded-xl font-semibold shadow-lg hover:scale-[1.02] transition"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v10l4-4h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z"/>
            </svg>
            Crear pedido
          </Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="mx-auto max-w-7xl px-6 pt-6 pb-16">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight drop-shadow-sm">
              Diseñá tus <span className="text-yellow-300">medias</span> y accesorios
              <br />como un profesional
            </h1>
            <p className="mt-5 text-white/90 text-lg max-w-xl">
              Armá tu pedido en minutos: cargá escudo, elegí colores, talles y cantidades.
              Paga la seña online y recibí confirmación instantánea.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/crear"
                className="inline-flex items-center gap-3 bg-white text-violet-700 px-6 py-3 rounded-2xl font-semibold shadow-xl hover:scale-[1.02] transition"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <path fill="currentColor" d="M5 20h14v-2H5v2Zm0-4h14v-2H5v2Zm0-6v2h14V10H5Zm0-4v2h14V6H5Z"/>
                </svg>
                Comenzar ahora
              </Link>

              <a
                href="#beneficios"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-white/30 bg-white/10 backdrop-blur hover:bg-white/15 transition"
              >
                Ver beneficios
              </a>
            </div>

            {/* Badges */}
            <div className="mt-8 flex flex-wrap gap-4 text-sm text-white/90">
              <span className="inline-flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-xl">
                <svg viewBox="0 0 24 24" className="h-4 w-4"><path fill="currentColor" d="M12 2L2 7l10 5 10-5-10-5Zm0 7L2 14l10 5 10-5-10-5Z"/></svg>
                Calidad textil premium
              </span>
              <span className="inline-flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-xl">
                <svg viewBox="0 0 24 24" className="h-4 w-4"><path fill="currentColor" d="M12 8v8l5-4-5-4Z"/></svg>
                Seña online con Mercado Pago
              </span>
              <span className="inline-flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-xl">
                <svg viewBox="0 0 24 24" className="h-4 w-4"><path fill="currentColor" d="M12 1a11 11 0 1 0 0 22a11 11 0 0 0 0-22Z"/></svg>
                Soporte por WhatsApp
              </span>
            </div>
          </div>

          {/* Hero mock / imagen */}
          <div className="relative">
            <div className="rounded-[28px] bg-white/10 ring-1 ring-white/20 backdrop-blur p-4 shadow-2xl">
              <img
                src="/img/media-base.png"
                alt="Mock de producto"
                className="rounded-2xl w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-5 hidden md:block">
              <div className="px-4 py-2 rounded-xl bg-yellow-300 text-violet-800 font-semibold shadow-lg">
                Hecho en Argentina 🇦🇷
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section id="beneficios" className="mx-auto max-w-7xl px-6 pb-6">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              t: "Proceso simple",
              d: "Formulario claro y rápido. Guardás y retomás cuando quieras.",
              icon: (
                <path d="M3 6h18v2H3V6Zm0 5h18v2H3v-2Zm0 5h12v2H3v-2Z" />
              ),
            },
            {
              t: "Pago seguro",
              d: "Seña online con Mercado Pago. Confirmación automática.",
              icon: (
                <path d="M12 3L1 9l11 6l11-6L12 3Zm0 10.2L4.2 9L12 4.8L19.8 9L12 13.2Z" />
              ),
            },
            {
              t: "Atención personalizada",
              d: "Seguimiento por WhatsApp y envío de avances.",
              icon: (
                <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
              ),
            },
          ].map((card) => (
            <div
              key={card.t}
              className="rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur p-5 shadow-lg"
            >
              <div className="h-11 w-11 rounded-xl bg-white/15 flex items-center justify-center mb-3">
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-white">
                  {card.icon}
                </svg>
              </div>
              <h3 className="text-xl font-bold">{card.t}</h3>
              <p className="text-white/90 mt-1">{card.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PASOS */}
      <section id="pasos" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-2xl md:text-3xl font-extrabold mb-6">¿Cómo funciona?</h2>
        <div className="grid md:grid-cols-4 gap-5">
          {[
            { n: 1, t: "Cargá datos", d: "Club, responsable y contacto." },
            { n: 2, t: "Subí escudo", d: "Agregá referencia de diseño." },
            { n: 3, t: "Elegí cantidades", d: "Medias, pantos y mangas." },
            { n: 4, t: "Confirmá con seña", d: "Pagás seguro y listo." },
          ].map((p) => (
            <div
              key={p.n}
              className="rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur p-5 shadow-lg"
            >
              <div className="h-8 w-8 rounded-full bg-yellow-300 text-violet-800 font-black grid place-items-center">
                {p.n}
              </div>
              <h4 className="mt-3 font-bold">{p.t}</h4>
              <p className="text-white/90">{p.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Link
            href="/crear"
            className="inline-flex items-center gap-3 bg-black/70 text-white px-6 py-3 rounded-2xl font-semibold shadow-xl hover:bg-black/80 transition"
          >
            Empezar mi pedido
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path fill="currentColor" d="M12 4l1.41 1.41L8.83 10H20v2H8.83l4.58 4.59L12 18l-8-8l8-8Z"/>
            </svg>
          </Link>
        </div>
      </section>

      {/* REDES */}
      <section id="redes" className="mx-auto max-w-7xl px-6 pb-16">
        <div className="rounded-3xl bg-white/10 ring-1 ring-white/20 backdrop-blur p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-extrabold">Seguinos y escribinos</h3>
            <p className="text-white/90 mt-1">
              Mirá trabajos, avances y promos en nuestras redes.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/5491112345678"
              target="_blank"
              className="inline-flex items-center gap-2 bg-green-400 text-green-950 font-semibold px-4 py-2 rounded-xl shadow-lg hover:scale-[1.02] transition"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M20 3.5A10 10 0 0 0 3.6 17.7L3 21l3.4-.6A10 10 0 1 0 20 3.5Zm-8.1 15a8 8 0 0 1-4.1-1.1l-.3-.2l-2.4.4l.5-2.3l-.2-.4a8 8 0 1 1 6.5 3.6Zm4.4-5.9c-.2-.1-1.2-.6-1.4-.7c-.2-.1-.4-.1-.5.1s-.6.7-.7.9s-.3.2-.5.1s-1-.4-1.9-1.2c-.7-.6-1.2-1.4-1.3-1.6s0-.3.1-.5l.3-.3c.1-.1.1-.3.2-.4s0-.3 0-.4s-.5-1.2-.7-1.6c-.2-.5-.4-.4-.6-.4h-.5c-.1 0-.4.1-.7.3s-1 .9-1 2.1s1 2.5 1.1 2.7s2 3.1 4.9 4.3c.7.3 1.3.5 1.7.6c.7.2 1.3.2 1.8.1c.6-.1 1.2-.5 1.4-1s.2-.9.2-1s-.2-.1-.4-.2Z"/></svg>
              WhatsApp
            </a>
            <a
              href="https://instagram.com/"
              target="_blank"
              className="inline-flex items-center gap-2 bg-white text-pink-600 font-semibold px-4 py-2 rounded-xl shadow-lg hover:scale-[1.02] transition"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M7 2C4.2 2 2 4.2 2 7v10c0 2.8 2.2 5 5 5h10c2.8 0 5-2.2 5-5V7c0-2.8-2.2-5-5-5H7Zm0 2h10c1.7 0 3 1.3 3 3v10c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3V7c0-1.7 1.3-3 3-3Zm11 1a1 1 0 1 0 0 2a1 1 0 0 0 0-2ZM12 6a6 6 0 1 0 0 12a6 6 0 0 0 0-12Zm0 2a4 4 0 1 1 0 8a4 4 0 0 1 0-8Z"/></svg>
              Instagram
            </a>
            <a
              href="mailto:hola@goodisgood.com"
              className="inline-flex items-center gap-2 bg-white/15 text-white font-semibold px-4 py-2 rounded-xl ring-1 ring-white/30 hover:bg-white/20 transition"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M12 13L2 6h20L12 13Zm0 2l10-7v10H2V8l10 7Z"/></svg>
              Email
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/20">
        <div className="mx-auto max-w-7xl px-6 py-6 text-sm text-white/80 flex flex-col md:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Good Is Good — Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <a href="/politica-privacidad" className="hover:text-white transition">Privacidad</a>
            <a href="/terminos" className="hover:text-white transition">Términos</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
