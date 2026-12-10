import React from 'react';
import {
  ShoppingBag,
  DollarSign,
  Clock,
  Package,
  TrendingUp,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { ResumenFinanciero } from '../types';
import { formatearPlata, formatearMes, desplazarMes } from '../utils/helpers';

interface DashboardStatsProps {
  stats: ResumenFinanciero;
  mesSeleccionado: string;
  mesActual: string;
  mesesOpciones: string[];
  onCambiarMes: (nuevoMes: string) => void;
  filtroListaMes: string;
  onToggleFiltroListaMes: () => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  stats,
  mesSeleccionado,
  mesActual,
  mesesOpciones,
  onCambiarMes,
  filtroListaMes,
  onToggleFiltroListaMes,
}) => {
  const esMesActual = mesSeleccionado === mesActual;
  const listaFiltradaPorEsteMes = filtroListaMes === mesSeleccionado;

  return (
    <section aria-label="Resumen Financiero Mensual" className="space-y-3">
      {/* Selector de Mes del Resumen + Filtro Rápido */}
      <div className="bg-[#14171c] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 border border-[#272c35]/90 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-8 h-8 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37] flex-shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
                Resumen de {formatearMes(mesSeleccionado)}
              </span>
              {esMesActual ? (
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Mes actual
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onCambiarMes(mesActual)}
                  className="text-[10px] font-bold uppercase tracking-wider bg-[#d4af37]/15 hover:bg-[#d4af37]/25 text-[#f3d06b] border border-[#d4af37]/30 px-2 py-0.5 rounded-full transition"
                >
                  Ir a mes actual
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              Totales calculados automáticamente por mes sin borrar otros períodos
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-between sm:justify-end">
          {/* Controles Mes Anterior / Desplegable / Mes Siguiente */}
          <div className="flex items-center bg-[#0b0c0e] border border-[#272c35] rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => onCambiarMes(desplazarMes(mesSeleccionado, -1))}
              title="Mes anterior"
              aria-label="Mes anterior"
              className="p-1.5 text-slate-300 hover:text-[#f3d06b] hover:bg-[#1c2026] rounded-lg transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <select
              value={mesSeleccionado}
              onChange={(e) => onCambiarMes(e.target.value)}
              aria-label="Seleccionar mes de resumen"
              className="bg-transparent text-xs sm:text-sm font-bold text-[#f3d06b] px-2 py-1 focus:outline-none cursor-pointer"
            >
              {mesesOpciones.map((m) => (
                <option key={m} value={m} className="bg-[#14171c] text-slate-100">
                  {formatearMes(m)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onCambiarMes(desplazarMes(mesSeleccionado, 1))}
              title="Mes siguiente"
              aria-label="Mes siguiente"
              className="p-1.5 text-slate-300 hover:text-[#f3d06b] hover:bg-[#1c2026] rounded-lg transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Filtro rápido opcional para sincronizar la lista inferior */}
          <button
            type="button"
            onClick={onToggleFiltroListaMes}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition active:scale-95 ${
              listaFiltradaPorEsteMes
                ? 'bg-[#d4af37]/20 text-[#f3d06b] border-[#d4af37]/50'
                : 'bg-[#0b0c0e] hover:bg-[#1c2026] text-slate-300 border-[#272c35]'
            }`}
            title={
              listaFiltradaPorEsteMes
                ? 'Mostrar pedidos de todos los meses'
                : `Filtrar la lista para ver solo ${formatearMes(mesSeleccionado)}`
            }
          >
            <Filter className="w-3 h-3 text-[#d4af37]" />
            <span>
              {listaFiltradaPorEsteMes ? 'Ver todos los meses' : 'Filtrar lista al mes'}
            </span>
          </button>
        </div>
      </div>

      {/* Tarjetas de Indicadores Mensuales */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
        {/* Total Ventas */}
        <div className="bg-[#14171c] rounded-2xl p-3.5 sm:p-5 border border-[#272c35]/80 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Total Ventas</span>
            <div className="p-1.5 sm:p-2 bg-[#1c2026] text-[#d4af37] rounded-xl border border-[#272c35]">
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-lg sm:text-2xl font-black text-white tracking-tight">
            {formatearPlata(stats.totalVentas)}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1 truncate">
            {stats.cantPedidos} {stats.cantPedidos === 1 ? 'pedido' : 'pedidos'}
          </p>
        </div>
      </div>

      {/* Total Señas / Entregado */}
      <div className="bg-[#14171c] rounded-2xl p-3.5 sm:p-5 border border-[#272c35]/80 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Señas / Cobrado</span>
          <div className="p-1.5 sm:p-2 bg-[#d4af37]/10 text-[#d4af37] rounded-xl border border-[#d4af37]/20">
            <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-lg sm:text-2xl font-black text-[#f3d06b] tracking-tight">
            {formatearPlata(stats.totalSenas)}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1 truncate">
            Dinero recibido
          </p>
        </div>
      </div>

      {/* Saldo a Cobrar */}
      <div className="bg-[#14171c] rounded-2xl p-3.5 sm:p-5 border border-[#272c35]/80 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Saldo a Cobrar</span>
          <div className="p-1.5 sm:p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-lg sm:text-2xl font-black text-amber-400 tracking-tight">
            {formatearPlata(stats.saldoPendiente)}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1 truncate">
            {stats.pedidosConSaldo} con saldo restante
          </p>
        </div>
      </div>

      {/* Costo Proveedores */}
      <div className="bg-[#14171c] rounded-2xl p-3.5 sm:p-5 border border-[#272c35]/80 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Costo Proveedor</span>
          <div className="p-1.5 sm:p-2 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-lg sm:text-2xl font-black text-slate-200 tracking-tight">
            {formatearPlata(stats.totalCosto)}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1 truncate">
            Inversión mercadería
          </p>
        </div>
      </div>

      {/* Balance / Ganancia Neta Card (Full width on mobile 2-col span) */}
      <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-[#14171c] via-[#101216] to-[#08090b] text-white rounded-2xl p-3.5 sm:p-5 border border-[#d4af37]/40 gold-border-glow flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#d4af37]">Balance Ganancia</span>
          <div className="p-1.5 sm:p-2 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/30">
            <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3 flex items-baseline justify-between lg:block">
          <p className={`text-xl sm:text-2xl font-black tracking-tight ${stats.gananciaTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {stats.gananciaTotal >= 0 ? '+' : ''}{formatearPlata(stats.gananciaTotal)}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1">
            Margen estimado: <strong className="text-slate-200 font-semibold">{stats.margen}%</strong>
          </p>
        </div>
      </div>
      </div>
    </section>
  );
};
