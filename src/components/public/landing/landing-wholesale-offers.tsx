import Link from "next/link";
import { Check, ArrowRight, AlertTriangle, Ruler, Tag } from "lucide-react";
import {
  WHOLESALE_CATALOG_OFFERS,
  CATALOG_POLICIES,
  ORDER_PRICING_CONDITIONS,
  RETAIL_REFERENCE_PRICES,
  SHIRT_SIZE_CHART,
  IS_CHRISTMAS_SEASON,
} from "@/lib/constants";
import { ChristmasCornerStamp } from "./christmas-decor";

export function LandingWholesaleOffers() {
  return (
    <section id="ofertas" className="py-16 md:py-24 bg-[#F3EFE6] border-b-2 border-black px-4 sm:px-6 md:px-10">
      <div className="container mx-auto max-w-6xl space-y-12">
        {/* ENCABEZADO DE TARIFAS */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-block bg-[#FACC15] text-black px-3 py-1 font-mono text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_#0A0A0A] -rotate-1">
              ★ LISTA DE PRECIOS MAYORISTA
            </div>
            {IS_CHRISTMAS_SEASON && (
              <div className="inline-flex items-center gap-1.5 bg-[#15803D] text-white px-3 py-1 font-mono text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_#0A0A0A] rotate-1">
                <span>❄</span>
                <span>IDEAL REGALOS CORPORATIVOS</span>
              </div>
            )}
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-oswald font-black uppercase tracking-tight text-black leading-none">
            OFERTAS POR DOCENA <br className="hidden sm:inline" />
            <span className="text-[#F43F5E]">DEL CATÁLOGO OFICIAL</span>
          </h2>
          <p className="font-mono text-xs sm:text-sm text-slate-700">
            Ahorra a partir de 12 unidades en franelas (con hasta 2 estampados incluidos), tazas personalizadas, suéteres y demás artículos del catálogo.
          </p>
        </div>

        {/* LAS 3 TARJETAS BASE BRUTALISTAS */}
        <div className="grid gap-6 md:grid-cols-3">
          {WHOLESALE_CATALOG_OFFERS.map((offer, index) => {
            const isPopular = index === 0;
            return (
              <div
                key={offer.id}
                className={`relative flex flex-col justify-between bg-white border-3 border-black p-6 transition-all duration-300 ${
                  isPopular
                    ? "shadow-[8px_8px_0px_#F43F5E] -translate-y-1 bg-gradient-to-b from-[#FFFDF9] to-white"
                    : "shadow-[6px_6px_0px_#0A0A0A] hover:shadow-[8px_8px_0px_#06B6D4]"
                }`}
              >
                {/* STICKER POPULAR */}
                {isPopular && (
                  <div
                    className={`absolute -top-3.5 left-1/2 -translate-x-1/2 text-white px-3 py-1 font-oswald uppercase text-xs font-black border-2 border-black shadow-[2px_2px_0px_#0A0A0A] tracking-wider z-10 whitespace-nowrap ${
                      IS_CHRISTMAS_SEASON ? "bg-[#E11D48]" : "bg-[#F43F5E]"
                    }`}
                  >
                    {IS_CHRISTMAS_SEASON
                      ? "★ FAVORITA DE NAVIDAD EN CARACAS"
                      : "★ MÁS SOLICITADA EN CARACAS"}
                  </div>
                )}

                <div className="space-y-4">
                  {/* CABECERA DE TARJETA */}
                  <div className="flex items-center justify-between border-b border-black pb-2 text-[10px] font-mono font-bold">
                    <span className="bg-black text-[#FACC15] px-1.5 py-0.5 uppercase">
                      {offer.tag}
                    </span>
                    <ChristmasCornerStamp
                      variant={index % 2 === 0 ? "gift" : "flake"}
                      className="w-5 h-5"
                    />
                  </div>

                  <div>
                    <h3 className="text-2xl font-oswald font-black uppercase text-black">
                      {offer.name}
                    </h3>
                    <p className="text-xs font-sans text-slate-600 mt-1 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  {/* CAJA DE PRECIO GIGANTE */}
                  <div className="bg-[#F8F5EE] border-2 border-black p-4 text-center space-y-1 shadow-[3px_3px_0px_#0A0A0A]">
                    <div className="flex items-baseline justify-center gap-1 font-oswald">
                      <span className="text-5xl font-black text-black">${offer.unitPrice}</span>
                      <span className="text-xs font-mono font-bold text-slate-600 uppercase">c/u al mayor</span>
                    </div>
                    <p className="font-mono text-xs font-black text-[#581C87] border-t border-slate-300 pt-1">
                      DOCENA COMPLETA: ${offer.dozenPrice} USD
                    </p>
                  </div>

                  {/* CARACTERÍSTICAS INCLUIDAS */}
                  <div className="space-y-2 pt-1">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
                      Especificaciones:
                    </span>
                    <ul className="space-y-1.5 text-xs font-sans">
                      {offer.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-slate-800">
                          <Check className="h-4 w-4 shrink-0 text-emerald-600 font-black mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                      <li className="flex items-start gap-2 text-slate-800 font-medium">
                        <Check className="h-4 w-4 shrink-0 text-emerald-600 font-black mt-0.5" />
                        <span>Mockup digital previo sin costo</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* BOTÓN DE ACCIÓN */}
                <div className="pt-6">
                  <Link
                    href="/pedido"
                    className={`w-full py-3 px-4 font-oswald uppercase text-sm font-black border-2 border-black flex items-center justify-center gap-2 transition-all ${
                      isPopular
                        ? "bg-[#FACC15] hover:bg-[#FFE600] text-black shadow-[3px_3px_0px_#0A0A0A]"
                        : "bg-white hover:bg-black hover:text-white text-black shadow-[3px_3px_0px_#0A0A0A]"
                    }`}
                  >
                    <span>Pedir {offer.name.split(" ")[0]}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* BLOQUE MAYORISTA PARA TAZAS, SUÉTERES Y DEMÁS ARTÍCULOS */}
        <div className="bg-white border-3 border-black p-5 sm:p-6 shadow-[6px_6px_0px_#06B6D4] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 bg-[#06B6D4] text-black px-2.5 py-0.5 font-mono text-[10px] font-black uppercase border border-black">
              <span>★ AL MAYOR EN TODO EL CATÁLOGO</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-oswald font-black uppercase text-black">
              Tazas (Normal 11 oz, Mágicas y Apilables), Suéteres, Mousepads y Más por Docena
            </h3>
            <p className="text-xs sm:text-sm font-sans text-slate-700 max-w-2xl">
              ¿Necesitas 12 o más tazas corporativas, suéteres para tu equipo o combos promocionales? Aplica tarifa al mayor con{" "}
              <strong className="text-black">30% de anticipo y 70% contra entrega</strong> y mockup digital previo sin costo.
            </p>
          </div>
          <Link
            href="/pedido"
            className="shrink-0 inline-flex items-center gap-2 bg-[#FACC15] hover:bg-[#FFE600] text-black font-oswald uppercase text-sm font-black px-5 py-3 border-2 border-black shadow-[3px_3px_0px_#0A0A0A] transition-all hover:translate-x-0.5 hover:translate-y-0.5"
          >
            <span>Cotizar al Mayor</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* MODALIDADES DE PAGO (UNIDAD VS DOCENA) */}
        <div className="grid gap-6 md:grid-cols-2 pt-4">
          <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#0A0A0A] space-y-2">
            <div className="flex items-center justify-between font-mono">
              <span className="text-xs font-black uppercase text-black">
                {ORDER_PRICING_CONDITIONS.unidad.title}
              </span>
              <span className="bg-black text-white text-[10px] font-bold px-1.5 py-0.5">
                {ORDER_PRICING_CONDITIONS.unidad.badge}
              </span>
            </div>
            <p className="font-oswald text-base font-black text-[#581C87] uppercase">
              {ORDER_PRICING_CONDITIONS.unidad.condition}
            </p>
            <p className="font-sans text-xs text-slate-600">
              {ORDER_PRICING_CONDITIONS.unidad.description}
            </p>
          </div>

          <div className="bg-[#FFFDF9] border-2 border-black p-5 shadow-[4px_4px_0px_#FACC15] space-y-2">
            <div className="flex items-center justify-between font-mono">
              <span className="text-xs font-black uppercase text-black">
                {ORDER_PRICING_CONDITIONS.docena.title}
              </span>
              <span className="bg-[#FACC15] text-black text-[10px] font-bold px-1.5 py-0.5 border border-black">
                {ORDER_PRICING_CONDITIONS.docena.badge}
              </span>
            </div>
            <p className="font-oswald text-base font-black text-[#581C87] uppercase">
              {ORDER_PRICING_CONDITIONS.docena.condition}
            </p>
            <p className="font-sans text-xs text-slate-600">
              {ORDER_PRICING_CONDITIONS.docena.description}
            </p>
          </div>
        </div>

        {/* POLÍTICAS Y REGLAS OFICIALES EN CAJA TIPO ADVERTENCIA DE TALLER */}
        <div className="border-3 border-black bg-[#FACC15] p-5 sm:p-6 shadow-[6px_6px_0px_#0A0A0A] text-black space-y-3">
          <div className="flex items-center gap-2 font-oswald text-lg font-black uppercase tracking-wide">
            <AlertTriangle className="h-5 w-5 text-black shrink-0" />
            <span>Condiciones Oficiales, Envíos y Garantías AlquimiaTex</span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 font-mono text-xs text-black border-t-2 border-black pt-3">
            <p>
              <strong>• TIEMPO DE ENTREGA:</strong> 4 a 7 días hábiles a partir de la confirmación del anticipo (50% detal / 30% mayor) y aprobación final del diseño.
            </p>
            <p>
              <strong>• ESTAMPADOS INCLUIDOS:</strong> {CATALOG_POLICIES.printsIncluded}
            </p>
            <p>
              <strong>• ENVÍOS Y ENTREGAS:</strong> {CATALOG_POLICIES.shippingInfo}
            </p>
            <p>
              <strong>• EXCLUSIONES Y GARANTÍA:</strong> {CATALOG_POLICIES.volumeExclusions} {CATALOG_POLICIES.sizeGuarantee}
            </p>
          </div>
        </div>

        {/* PRECIOS REFERENCIALES AL DETAL + TABLA DE TALLAS EN CM */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* PRECIOS DE REFERENCIA AL DETAL */}
          <div className="bg-white border-3 border-black p-5 sm:p-6 shadow-[6px_6px_0px_#0A0A0A] space-y-4">
            <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2">
              <div className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-[#F43F5E]" />
                <h3 className="font-oswald text-xl font-black uppercase text-black">
                  Precios Referenciales al Detal
                </h3>
              </div>
              <span className="bg-black text-[#FACC15] font-mono text-[10px] font-bold px-2 py-0.5 uppercase">
                Desde 1 unidad
              </span>
            </div>

            <div className="space-y-2.5">
              {RETAIL_REFERENCE_PRICES.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 bg-[#F8F5EE] border-2 border-black px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-oswald text-sm font-black uppercase text-black">
                      {item.label}
                    </p>
                    <p className="font-mono text-[10px] text-slate-600">
                      {item.note}
                    </p>
                  </div>
                  <span className="shrink-0 bg-[#FACC15] border-2 border-black px-2.5 py-1 font-oswald text-base font-black text-black shadow-[2px_2px_0px_#0A0A0A]">
                    {item.priceText}
                  </span>
                </div>
              ))}
            </div>

            <p className="font-mono text-[11px] text-slate-600 leading-relaxed">
              * Montos referenciales sujetos a tipo de tela, técnica de estampado y cantidad de diseños. Configura tu pedido sin compromiso y recibe tu cotización final en WhatsApp.
            </p>
          </div>

          {/* TABLA DE TALLAS EN CENTÍMETROS */}
          <div className="bg-white border-3 border-black p-5 sm:p-6 shadow-[6px_6px_0px_#06B6D4] space-y-4">
            <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2">
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-[#0891B2]" />
                <h3 className="font-oswald text-xl font-black uppercase text-black">
                  Guía de Tallas (Centímetros)
                </h3>
              </div>
              <span className="bg-[#06B6D4] text-black font-mono text-[10px] font-black px-2 py-0.5 border border-black uppercase">
                Unisex Adulto
              </span>
            </div>

            <div className="overflow-x-auto border-2 border-black">
              <table className="w-full text-center font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-black text-[#FACC15] uppercase text-[11px]">
                    <th className="p-2.5 border-r border-white/20">Talla</th>
                    <th className="p-2.5 border-r border-white/20">Ancho (cm)</th>
                    <th className="p-2.5">Largo (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/15">
                  {SHIRT_SIZE_CHART.map((row) => (
                    <tr key={row.size} className="hover:bg-[#F8F5EE]">
                      <td className="p-2.5 font-oswald text-sm font-black text-black border-r border-black/15">
                        {row.size}
                      </td>
                      <td className="p-2.5 font-bold text-slate-800 border-r border-black/15">
                        {row.widthCm} cm
                      </td>
                      <td className="p-2.5 font-bold text-slate-800">
                        {row.lengthCm} cm
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="font-mono text-[11px] text-slate-700 bg-[#F8F5EE] border-l-4 border-[#0891B2] p-2.5 leading-relaxed">
              <strong>Cómo medir tu franela:</strong> Extiende una franela propia sobre una mesa; mide el <strong>Ancho</strong> de axila a axila y el <strong>Largo</strong> desde el hombro hasta el ruedo inferior (tolerancia ±1-2 cm).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
