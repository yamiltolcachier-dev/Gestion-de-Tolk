import React, { useRef, useState, useMemo, useEffect } from 'react';
import { toPng, toBlob } from 'html-to-image';
import {
  X,
  Download,
  Phone,
  Calendar,
  User,
  ShoppingBag,
  Ruler,
  Palette,
  CheckCircle2,
  Clock,
  Receipt,
  Loader2,
  Share2,
} from 'lucide-react';
import { Pedido } from '../types';
import {
  formatearPlata,
  formatearNumeroTicket,
} from '../utils/helpers';

interface TicketModalProps {
  pedido: Pedido | null;
  numeroTicket: number;
  onCerrar: () => void;
  onMostrarToast: (msg: string, tipo?: 'success' | 'error') => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({
  pedido,
  numeroTicket,
  onCerrar,
  onMostrarToast,
}) => {
  const ticketRef = useRef<HTMLDivElement>(null);
  const preloadedBlobRef = useRef<Blob | null>(null);
  const [descargando, setDescargando] = useState(false);
  const [compartiendo, setCompartiendo] = useState(false);
  const [mostrarEnlaceWhatsApp, setMostrarEnlaceWhatsApp] = useState(false);

  const fechaEmision = useMemo(() => {
    if (!pedido) return '';
    const ahora = new Date();
    const fecha = ahora.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const hora = ahora.toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${fecha} • ${hora}`;
  }, [pedido]);

  const numeroTicketFormateado = formatearNumeroTicket(numeroTicket);
  const whatsappUrl = 'https://wa.me/';

  const generarBlobTicket = async (): Promise<{ blob: Blob; nombreArchivo: string }> => {
    if (!ticketRef.current) {
      throw new Error('Ticket no disponible');
    }

    const clienteLimpio = (pedido?.cliente || 'cliente')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 30);
    const fechaArchivo = new Date().toISOString().slice(0, 10);
    const nombreArchivo = `Ticket_${numeroTicketFormateado}_Tolk_Importados_${clienteLimpio}_${fechaArchivo}.png`;

    let blob: Blob | null = null;
    try {
      blob = await toBlob(ticketRef.current, {
        pixelRatio: 3,
        backgroundColor: '#0b0c0e',
      });
    } catch {
      blob = await toBlob(ticketRef.current, {
        pixelRatio: 3,
        skipFonts: true,
        backgroundColor: '#0b0c0e',
      });
    }

    if (!blob) {
      let dataUrl: string;
      try {
        dataUrl = await toPng(ticketRef.current, {
          pixelRatio: 3,
          backgroundColor: '#0b0c0e',
        });
      } catch {
        dataUrl = await toPng(ticketRef.current, {
          pixelRatio: 3,
          skipFonts: true,
          backgroundColor: '#0b0c0e',
        });
      }
      const res = await fetch(dataUrl);
      blob = await res.blob();
    }

    return { blob, nombreArchivo };
  };

  useEffect(() => {
    setMostrarEnlaceWhatsApp(false);
    preloadedBlobRef.current = null;
    if (!pedido) return;

    let cancelado = false;
    const timer = window.setTimeout(() => {
      if (!ticketRef.current || cancelado) return;
      toBlob(ticketRef.current, {
        pixelRatio: 3,
        backgroundColor: '#0b0c0e',
      })
        .catch(() =>
          ticketRef.current
            ? toBlob(ticketRef.current, {
                pixelRatio: 3,
                skipFonts: true,
                backgroundColor: '#0b0c0e',
              })
            : null
        )
        .then((blob) => {
          if (!cancelado && blob) {
            preloadedBlobRef.current = blob;
          }
        })
        .catch(() => {});
    }, 80);

    return () => {
      cancelado = true;
      window.clearTimeout(timer);
    };
  }, [pedido?.id, numeroTicket, fechaEmision]);

  if (!pedido) return null;

  const venta = Number(pedido.precioVenta) || 0;
  const sena = Number(pedido.sena) || 0;
  const saldoRestante = Math.max(0, venta - sena);
  const esPagoTotal = saldoRestante === 0;
  const tituloComprobante = esPagoTotal
    ? 'COMPROBANTE DE PAGO TOTAL'
    : 'COMPROBANTE DE SEÑA';

  const abrirWhatsApp = (url: string) => {
    const waLink = document.createElement('a');
    waLink.href = url;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    document.body.appendChild(waLink);
    waLink.click();
    document.body.removeChild(waLink);
  };

  const construirNombreArchivo = () => {
    const clienteLimpio = (pedido.cliente || 'cliente')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 30);
    const fechaArchivo = new Date().toISOString().slice(0, 10);
    return `Ticket_${numeroTicketFormateado}_Tolk_Importados_${clienteLimpio}_${fechaArchivo}.png`;
  };

  const generarImagenTicket = async (): Promise<{ dataUrl: string; nombreArchivo: string }> => {
    if (!ticketRef.current) {
      throw new Error('Ticket no disponible');
    }

    let dataUrl: string;
    try {
      dataUrl = await toPng(ticketRef.current, {
        pixelRatio: 3,
        backgroundColor: '#0b0c0e',
      });
    } catch {
      // Fallback if cross-origin webfont stylesheets block font embedding on mobile browsers
      dataUrl = await toPng(ticketRef.current, {
        pixelRatio: 3,
        skipFonts: true,
        backgroundColor: '#0b0c0e',
      });
    }

    return { dataUrl, nombreArchivo: construirNombreArchivo() };
  };

  const descargarArchivoDataUrl = (dataUrl: string, nombreArchivo: string) => {
    const link = document.createElement('a');
    link.download = nombreArchivo;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDescargarPNG = async () => {
    if (!ticketRef.current || descargando || compartiendo) return;
    setDescargando(true);
    try {
      const { dataUrl, nombreArchivo } = await generarImagenTicket();
      descargarArchivoDataUrl(dataUrl, nombreArchivo);
      onMostrarToast('Comprobante PNG descargado con éxito');
    } catch (err) {
      console.error('Error al generar imagen del ticket:', err);
      onMostrarToast('No se pudo descargar la imagen del comprobante', 'error');
    } finally {
      setDescargando(false);
    }
  };

  const handleCompartirPNG = async () => {
    if (!ticketRef.current || descargando || compartiendo) return;
    setCompartiendo(true);
    try {
      let blob = preloadedBlobRef.current;
      const nombreArchivo = construirNombreArchivo();

      if (!blob) {
        const generado = await generarBlobTicket();
        blob = generado.blob;
        preloadedBlobRef.current = blob;
      }

      const archivo = new File([blob], nombreArchivo, { type: 'image/png' });
      const esDispositivoTactilOMovil =
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints ?? 0) > 0;

      let compartidoConArchivo = false;

      if (
        esDispositivoTactilOMovil &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [archivo] })
      ) {
        try {
          await navigator.share({
            files: [archivo],
            title: `Comprobante N° ${numeroTicketFormateado} - Tolk Importados`,
          });
          compartidoConArchivo = true;
          onMostrarToast('Comprobante PNG compartido');
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === 'AbortError') {
            compartidoConArchivo = true;
            onMostrarToast('Envío cancelado');
          }
        }
      }

      if (!compartidoConArchivo) {
        if (
          typeof ClipboardItem !== 'undefined' &&
          navigator.clipboard &&
          typeof navigator.clipboard.write === 'function'
        ) {
          void navigator.clipboard
            .write([new ClipboardItem({ 'image/png': blob })])
            .catch(() => {});
        }

        setMostrarEnlaceWhatsApp(true);
        abrirWhatsApp(whatsappUrl);
        onMostrarToast('Imagen PNG copiada. Redirigiendo a WhatsApp para pegarla y enviarla...');
      }
    } catch (err) {
      console.error('Error al compartir imagen del ticket:', err);
      onMostrarToast('No se pudo preparar la imagen del comprobante', 'error');
    } finally {
      setCompartiendo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-xs transition-opacity"
        onClick={onCerrar}
      ></div>

      <div className="flex min-h-full items-center justify-center p-3 sm:p-5">
        <div className="relative w-full max-w-md rounded-3xl bg-[#14171c] border border-[#d4af37]/40 shadow-2xl overflow-hidden text-left">
          {/* Modal Top Control Bar */}
          <div className="bg-[#0b0c0e] px-5 py-3.5 flex items-center justify-between border-b border-[#272c35]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37]">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                  Vista Previa del Comprobante
                </h3>
                <p className="text-[11px] text-slate-400">
                  Listo para descargar o enviar al cliente
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar vista previa"
              className="text-slate-400 hover:text-[#d4af37] p-1.5 rounded-xl hover:bg-[#1c2026] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Preview Area */}
          <div className="p-4 sm:p-5 bg-[#0b0c0e]/90 max-h-[75vh] overflow-y-auto custom-scrollbar">
            {/* Capturable Digital Ticket Card */}
            <div
              ref={ticketRef}
              className="mx-auto w-full max-w-[360px] rounded-2xl overflow-hidden shadow-2xl border border-[#d4af37]/45 bg-[#fbfaf7] text-slate-900"
            >
              {/* 1. Luxury Obsidian Header */}
              <div
                className="relative px-5 pt-5 pb-4 text-white"
                style={{
                  background: 'linear-gradient(155deg, #0b0c0e 0%, #161920 65%, #0e1014 100%)',
                }}
              >
                {/* Top metallic gold hairline */}
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{
                    background: 'linear-gradient(90deg, #966909, #faeaad, #d4af37, #966909)',
                  }}
                ></div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Hexagonal TOL-K Logo */}
                    <div className="w-12 h-13 flex-shrink-0 flex items-center justify-center">
                      <svg
                        viewBox="0 0 120 132"
                        className="w-12 h-13"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <linearGradient id="ticketGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#faeaad" />
                            <stop offset="35%" stopColor="#e5be49" />
                            <stop offset="70%" stopColor="#c9961a" />
                            <stop offset="100%" stopColor="#f3d06b" />
                          </linearGradient>
                          <linearGradient id="ticketGoldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#fff0b8" />
                            <stop offset="50%" stopColor="#d4af37" />
                            <stop offset="100%" stopColor="#966909" />
                          </linearGradient>
                        </defs>
                        <polygon
                          points="60,5 113,35.5 113,96.5 60,127 7,96.5 7,35.5"
                          fill="#0b0c0e"
                          stroke="url(#ticketGoldStroke)"
                          strokeWidth="5.5"
                          strokeLinejoin="miter"
                        />
                        <polygon
                          points="60,12 106.5,39 106.5,93 60,120 13.5,93 13.5,39"
                          fill="none"
                          stroke="url(#ticketGoldGrad)"
                          strokeWidth="1"
                          opacity="0.5"
                        />
                        <rect x="27" y="42" width="66" height="4.2" rx="1" fill="url(#ticketGoldGrad)" />
                        <text
                          x="60"
                          y="75.5"
                          textAnchor="middle"
                          fill="url(#ticketGoldGrad)"
                          fontFamily="'Oswald', sans-serif"
                          fontWeight="700"
                          fontSize="27"
                          letterSpacing="1.2"
                        >
                          TOL-K
                        </text>
                        <rect x="27" y="85" width="66" height="4.2" rx="1" fill="url(#ticketGoldGrad)" />
                      </svg>
                    </div>

                    <div>
                      <h4
                        className="text-lg font-extrabold tracking-wide uppercase leading-none"
                        style={{ color: '#f3d06b' }}
                      >
                        Tolk Importados
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 mt-1.5 font-medium">
                        <Phone className="w-3 h-3 text-[#d4af37]" />
                        <span>3455405647</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="inline-flex flex-col items-end bg-[#d4af37]/15 border border-[#d4af37]/35 px-2.5 py-1 rounded-lg">
                      <span className="text-[8px] font-bold uppercase tracking-widest text-[#d4af37]/90 leading-none">
                        N° TICKET
                      </span>
                      <span className="text-xs font-black tracking-wider text-[#f3d06b] mt-0.5 leading-none">
                        {numeroTicketFormateado}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Emission Date & Dynamic Status Banner */}
                <div className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Calendar className="w-3 h-3 text-[#d4af37]" />
                      Fecha de emisión
                    </span>
                    <span className="font-semibold text-white">{fechaEmision}</span>
                  </div>

                  <div
                    className={`mt-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-2 text-center ${
                      esPagoTotal
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                    }`}
                  >
                    {esPagoTotal ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-300 flex-shrink-0" />
                    )}
                    <span className="text-xs font-black tracking-wider uppercase">
                      {tituloComprobante}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ticket Perforated Tear-Line Divider */}
              <div className="relative h-5 bg-[#fbfaf7] flex items-center">
                <div className="absolute -left-2.5 w-5 h-5 rounded-full bg-[#0b0c0e] border-r border-[#d4af37]/30"></div>
                <div className="w-full mx-4 border-t-2 border-dashed border-slate-300"></div>
                <div className="absolute -right-2.5 w-5 h-5 rounded-full bg-[#0b0c0e] border-l border-[#d4af37]/30"></div>
              </div>

              {/* 2. Clean Receipt Body */}
              <div className="px-5 pb-5 pt-1 space-y-4">
                {/* Customer & Item Details */}
                <div className="space-y-2.5">
                  <div className="bg-white rounded-xl p-3 border border-slate-200/90 shadow-2xs space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#b8860b]" />
                        Cliente
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 text-right">
                        {pedido.cliente}
                      </span>
                    </div>

                    <div className="border-t border-slate-100"></div>

                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 flex-shrink-0">
                        <ShoppingBag className="w-3.5 h-3.5 text-[#b8860b]" />
                        Artículo
                      </span>
                      <span className="text-xs font-bold text-slate-800 text-right leading-snug">
                        {pedido.articulo}
                      </span>
                    </div>

                    <div className="border-t border-slate-100"></div>

                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                          <Ruler className="w-3 h-3 text-[#b8860b]" />
                          Talle / N°
                        </span>
                        <span className="text-xs font-extrabold text-slate-800 block mt-0.5">
                          {pedido.numero || '—'}
                        </span>
                      </div>

                      <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                          <Palette className="w-3 h-3 text-[#b8860b]" />
                          Color
                        </span>
                        <span className="text-xs font-extrabold text-slate-800 block mt-0.5 truncate">
                          {pedido.color || '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Breakdown (Customer-facing ONLY: Venta, Seña/Abonado, Saldo) */}
                  <div className="bg-white rounded-xl p-3.5 border border-slate-200/90 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Precio Venta</span>
                      <span className="font-bold text-slate-900 text-sm">
                        {formatearPlata(venta)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Monto abonado / Seña</span>
                      <span className="font-bold text-[#966909] text-sm">
                        {formatearPlata(sena)}
                      </span>
                    </div>

                    <div className="border-t border-dashed border-slate-200 my-1"></div>

                    {/* Highlighted Remaining Balance */}
                    <div
                      className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between border ${
                        esPagoTotal
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-amber-50 border-amber-300'
                      }`}
                    >
                      <div>
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider block ${
                            esPagoTotal ? 'text-emerald-700' : 'text-amber-800'
                          }`}
                        >
                          Saldo restante
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {esPagoTotal ? 'Sin saldo pendiente' : 'A abonar al retirar / recibir'}
                        </span>
                      </div>
                      <span
                        className={`text-lg font-black tracking-tight ${
                          esPagoTotal ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {formatearPlata(saldoRestante)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Decorative Barcode & Thank-You Footer */}
                <div className="pt-2 border-t border-dashed border-slate-300 text-center space-y-2">
                  {/* Minimalist SVG receipt barcode */}
                  <div className="flex justify-center items-center gap-[2px] h-6 opacity-40">
                    {[2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2].map(
                      (w, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-900 h-full inline-block"
                          style={{ width: `${w}px` }}
                        />
                      )
                    )}
                  </div>
                  <p className="text-xs font-extrabold tracking-wide text-slate-800">
                    ¡Gracias por elegirnos!
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Tolk Importados • Tel. 3455405647
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Export Action Buttons */}
          <div className="p-4 sm:px-5 sm:py-4 bg-[#101216] border-t border-[#272c35] flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDescargarPNG}
                disabled={descargando || compartiendo}
                className="bg-gradient-to-r from-[#f3d06b] via-[#d4af37] to-[#b8860b] hover:from-[#fcebc2] hover:to-[#d4af37] disabled:opacity-60 text-[#08090b] font-extrabold px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#d4af37]/20 transition active:scale-95"
              >
                {descargando ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 stroke-[2.5]" />
                )}
                <span>{descargando ? 'Generando PNG...' : 'Descargar imagen (PNG)'}</span>
              </button>

              <button
                type="button"
                onClick={handleCompartirPNG}
                disabled={descargando || compartiendo}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-extrabold px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition active:scale-95"
              >
                {compartiendo ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Share2 className="w-4 h-4 stroke-[2.5]" />
                )}
                <span>{compartiendo ? 'Preparando envío...' : 'Compartir comprobante (PNG)'}</span>
              </button>
            </div>

            {mostrarEnlaceWhatsApp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-2 py-0.5 transition"
              >
                Imagen PNG lista — Si no se abrió automáticamente, tocá aquí para abrir WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
