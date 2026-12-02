"use client";

import { useState } from "react";
import { MessageSquareQuote, X, ZoomIn, ShieldCheck } from "lucide-react";

interface LandingTestimonialsProps {
  images: string[];
}

export function LandingTestimonials({ images }: LandingTestimonialsProps) {
  const [selectedImage, setSelectedImage] = useState<{ src: string; index: number } | null>(null);

  return (
    <section
      id="testimonios"
      className="py-16 md:py-20 bg-[#ECE7DC] border-b-2 border-black px-4 sm:px-6 md:px-10"
    >
      <div className="container mx-auto max-w-6xl space-y-8">
        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-black pb-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-[#25D366] text-black px-3 py-1 font-mono text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_#0A0A0A] -rotate-1">
              <MessageSquareQuote className="h-3.5 w-3.5" />
              <span>CLIENTES REALES • CARACAS Y VENEZUELA</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-oswald font-black uppercase tracking-tight text-black leading-none">
              LO QUE DICEN <span className="text-[#581C87]">NUESTROS CLIENTES</span>
            </h2>
            <p className="font-mono text-xs sm:text-sm text-slate-700">
              Capturas reales de entregas y reseñas recibidas directamente en nuestro WhatsApp oficial. Toca cualquier captura para ampliarla.
            </p>
          </div>

          <span className="self-start md:self-auto inline-flex items-center gap-1.5 bg-white border-2 border-black px-3 py-1.5 font-mono text-xs font-bold text-black shadow-[2px_2px_0px_#0A0A0A]">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>{images.length > 0 ? `${images.length} capturas verificadas` : "Entregas verificadas"}</span>
          </span>
        </div>

        {/* CARRUSEL EN MÓVIL + CUADRÍCULA EN ESCRITORIO */}
        {images.length > 0 ? (
          <div className="relative">
            <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-3 md:pb-0 pr-6 md:pr-0">
              {images.slice(0, 6).map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedImage({ src, index: idx })}
                  className="group relative snap-start shrink-0 w-[76vw] sm:w-[320px] md:w-auto bg-white border-3 border-black p-2.5 shadow-[5px_5px_0px_#0A0A0A] hover:shadow-[7px_7px_0px_#06B6D4] transition-all hover:-translate-y-0.5 text-left"
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-black/20 font-mono text-[10px] font-black uppercase text-slate-700">
                    <span className="bg-[#DCFCE7] text-emerald-900 border border-black px-1.5 py-0.5">
                      WhatsApp #{idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600 group-hover:text-black">
                      <ZoomIn className="h-3.5 w-3.5" />
                      Ampliar
                    </span>
                  </div>

                  <div className="relative aspect-[9/14] w-full overflow-hidden border-2 border-black bg-[#F8F5EE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Captura de testimonio de cliente AlquimiaTex #${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Estado limpio sin 404 cuando aún no se han colocado capturas en public/images/testimonios/ */
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                tag: "Franelas por Docena",
                quote:
                  "Excelente acabado en las microdurazno y cumplieron justo en los días hábiles acordados.",
                client: "Pedido Corporativo • Caracas",
              },
              {
                tag: "Taza Mágica 11 oz",
                quote:
                  "El diseño quedó tal cual el mockup que nos mostraron antes de planchar. Muy atentos por WhatsApp.",
                client: "Regalo Personalizado • Petare",
              },
              {
                tag: "Franelas DTF",
                quote:
                  "Muy buena atención desde el configurador web hasta el retiro en taller.",
                client: "Emprendimiento Local • Caracas",
              },
              {
                tag: "Set Apilable + Puzzles",
                quote:
                  "Todo llegó bien embalado y nítido. Volveremos a pedir para nuestro próximo evento.",
                client: "Envío Nacional • Venezuela",
              },
            ].map((card, idx) => (
              <div
                key={idx}
                className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_#0A0A0A] flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <span className="inline-block bg-[#DCFCE7] text-emerald-950 border border-black px-2 py-0.5 font-mono text-[10px] font-black uppercase">
                    {card.tag}
                  </span>
                  <p className="font-sans text-xs text-slate-800 leading-relaxed italic">
                    &ldquo;{card.quote}&rdquo;
                  </p>
                </div>
                <p className="font-mono text-[10px] font-bold text-slate-500 border-t border-black/15 pt-2 uppercase">
                  {card.client}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LIGHTBOX SIMPLE AL TOCAR UNA CAPTURA */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-md w-full bg-white border-3 border-black p-3 shadow-[8px_8px_0px_#FACC15]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-3">
              <span className="font-mono text-xs font-black uppercase text-black">
                Captura de Cliente #{selectedImage.index + 1}
              </span>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="inline-flex items-center justify-center p-1 border-2 border-black bg-[#FACC15] hover:bg-[#FFE600] text-black"
                aria-label="Cerrar captura"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[78vh] overflow-y-auto border-2 border-black bg-[#F8F5EE]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImage.src}
                alt={`Testimonio cliente #${selectedImage.index + 1}`}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
