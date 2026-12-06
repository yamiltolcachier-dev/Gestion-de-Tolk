import React from 'react';
import { DollarSign, MessageSquare, Edit3, Trash2, Receipt, Layers } from 'lucide-react';
import { Pedido, EstadoPedido } from '../types';
import {
  formatearPlata,
  obtenerBadgeEstado,
  formatearMes,
  normalizarNombreCliente,
} from '../utils/helpers';

interface OrderTableProps {
  pedidos: Pedido[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAllVisible?: (ids: string[], selected: boolean) => void;
  pedidosPorCliente: Record<string, Pedido[]>;
  onCambiarEstado: (id: string, nuevoEstado: EstadoPedido) => void;
  onCompletarPago: (id: string) => void;
  onCopiarWhatsApp: (p: Pedido) => void;
  onAbrirTicket: (p: Pedido) => void;
  onAbrirTicketUnificado: (pedidosCliente: Pedido[]) => void;
  onEditar: (p: Pedido) => void;
  onEliminar: (p: Pedido) => void;
  ocultarColumnaProveedor?: boolean;
}

export const OrderTable: React.FC<OrderTableProps> = ({
  pedidos,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllVisible,
  pedidosPorCliente,
  onCambiarEstado,
  onCompletarPago,
  onCopiarWhatsApp,
  onAbrirTicket,
  onAbrirTicketUnificado,
  onEditar,
  onEliminar,
  ocultarColumnaProveedor = false,
}) => {
  const visibleIds = pedidos.map((p) => p.id);
  const todosVisiblesSeleccionados =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0b0c0e]/90 border-b border-[#272c35] text-[11px] font-bold uppercase tracking-wider text-[#f3d06b]">
            <th className="py-3.5 pl-4 pr-2 w-10 text-center">
              {onToggleSelectAllVisible && (
                <input
                  type="checkbox"
                  checked={todosVisiblesSeleccionados}
                  onChange={(e) => onToggleSelectAllVisible(visibleIds, e.target.checked)}
                  title="Seleccionar / deseleccionar pedidos visibles"
                  aria-label="Seleccionar pedidos visibles"
                  className="w-4 h-4 rounded accent-[#d4af37] cursor-pointer align-middle"
                />
              )}
            </th>
            <th className="py-3.5 px-4">Cliente / Campaña</th>
            <th className="py-3.5 px-4">Artículo</th>
            <th className="py-3.5 px-3 text-center">Nro / Talle</th>
            <th className="py-3.5 px-3">Color</th>
            {!ocultarColumnaProveedor && <th className="py-3.5 px-4">Proveedor</th>}
            <th className="py-3.5 px-4 text-right">Precio Venta</th>
            <th className="py-3.5 px-4 text-right">Seña / Entrega</th>
            <th className="py-3.5 px-4 text-right">Precio Costo</th>
            <th className="py-3.5 px-4 text-right bg-[#08090b]/50">Balance</th>
            <th className="py-3.5 px-4 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#272c35]/70 text-sm">
          {pedidos.map((p) => {
            const venta = Number(p.precioVenta) || 0;
            const sena = Number(p.sena) || 0;
            const costo = Number(p.precioCosto) || 0;
            const ganancia = venta - costo;
            const saldoRestante = Math.max(0, venta - sena);
            const estaPagado = saldoRestante <= 0;
            const badge = obtenerBadgeEstado(p.estado);
            const estaSeleccionado = selectedIds.includes(p.id);
            const claveCliente = normalizarNombreCliente(p.cliente);
            const pedidosMismoCliente = claveCliente ? pedidosPorCliente[claveCliente] || [] : [];

            return (
              <tr
                key={p.id}
                className={`transition group ${
                  estaSeleccionado
                    ? 'bg-[#d4af37]/10 hover:bg-[#d4af37]/15'
                    : 'hover:bg-[#1c2026]/50'
                }`}
              >
                {/* Checkbox de selección manual */}
                <td className="py-3.5 pl-4 pr-2 align-top text-center">
                  <input
                    type="checkbox"
                    checked={estaSeleccionado}
                    onChange={() => onToggleSelect(p.id)}
                    aria-label={`Seleccionar pedido de ${p.cliente}`}
                    className="w-4 h-4 mt-0.5 rounded accent-[#d4af37] cursor-pointer"
                  />
                </td>

                {/* Cliente / Estado / Mes */}
                <td className="py-3.5 px-4 align-top">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-white text-sm">{p.cliente}</span>
                    {p.mesPedido && (
                      <span className="text-[10px] bg-[#d4af37]/10 text-[#f7e5a8] border border-[#d4af37]/25 px-1.5 py-0.5 rounded font-medium">
                        {formatearMes(p.mesPedido)}
                      </span>
                    )}
                  </div>
                  {p.notas && (
                    <div className="text-[11px] text-slate-400 mt-0.5 italic max-w-xs truncate">
                      {p.notas}
                    </div>
                  )}
                  <div className="mt-1.5">
                    <select
                      value={p.estado}
                      onChange={(e) => onCambiarEstado(p.id, e.target.value as EstadoPedido)}
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border cursor-pointer focus:outline-none bg-[#0b0c0e] ${badge.clase}`}
                    >
                      <option className="bg-[#14171c] text-amber-300" value="Pendiente de pedir">
                        🟡 Pendiente de pedir
                      </option>
                      <option className="bg-[#14171c] text-sky-300" value="Pedido al proveedor">
                        🔵 Pedido al proveedor
                      </option>
                      <option className="bg-[#14171c] text-purple-300" value="Listo para entregar">
                        🟣 Listo para entregar
                      </option>
                      <option className="bg-[#14171c] text-emerald-300" value="Entregado">
                        🟢 Entregado
                      </option>
                    </select>
                  </div>
                </td>

                {/* Artículo */}
                <td className="py-3.5 px-4 align-top font-medium text-slate-200">
                  {p.articulo}
                </td>

                {/* Número / Talle */}
                <td className="py-3.5 px-3 align-top text-center">
                  {p.numero ? (
                    <span className="inline-block bg-[#0b0c0e] text-[#f3d06b] font-bold text-xs px-2.5 py-0.5 rounded-lg border border-[#272c35]">
                      {p.numero}
                    </span>
                  ) : (
                    <span className="text-slate-600">-</span>
                  )}
                </td>

                {/* Color */}
                <td className="py-3.5 px-3 align-top text-slate-300 text-xs">
                  {p.color || <span className="text-slate-600">-</span>}
                </td>

                {/* Proveedor */}
                {!ocultarColumnaProveedor && (
                  <td className="py-3.5 px-4 align-top">
                    {p.proveedor ? (
                      <span className="text-xs font-semibold text-[#f7e5a8] bg-[#d4af37]/10 border border-[#d4af37]/25 px-2 py-0.5 rounded-md">
                        {p.proveedor}
                      </span>
                    ) : (
                      <span className="text-slate-500 text-xs italic">Sin asignar</span>
                    )}
                  </td>
                )}

                {/* Precio Venta */}
                <td className="py-3.5 px-4 align-top text-right font-bold text-white">
                  {formatearPlata(venta)}
                </td>

                {/* Seña / Entrega */}
                <td className="py-3.5 px-4 align-top text-right">
                  <div className="font-bold text-[#f3d06b]">{formatearPlata(sena)}</div>
                  {estaPagado ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded mt-0.5">
                      Pagado 100%
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-amber-400 block mt-0.5">
                      Falta: {formatearPlata(saldoRestante)}
                    </span>
                  )}
                </td>

                {/* Precio Costo */}
                <td className="py-3.5 px-4 align-top text-right font-medium text-slate-300">
                  {formatearPlata(costo)}
                </td>

                {/* Balance (Ganancia) */}
                <td className="py-3.5 px-4 align-top text-right bg-[#08090b]/40">
                  <span
                    className={`font-black text-sm ${
                      ganancia >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {ganancia >= 0 ? '+' : ''}
                    {formatearPlata(ganancia)}
                  </span>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold">
                    Ganancia
                  </span>
                </td>

                {/* Acciones */}
                <td className="py-3.5 px-4 align-top text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="flex items-center justify-center gap-1">
                      {!estaPagado && (
                        <button
                          type="button"
                          onClick={() => onCompletarPago(p.id)}
                          title="Completar pago (Saldar 100%)"
                          className="p-1.5 text-emerald-400 hover:bg-emerald-500/15 rounded-lg transition"
                        >
                          <DollarSign className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onAbrirTicket(p)}
                        title="Generar comprobante / Ticket individual"
                        className="px-2 py-1 text-[#f3d06b] bg-[#d4af37]/10 hover:bg-[#d4af37]/20 border border-[#d4af37]/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Ticket</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onCopiarWhatsApp(p)}
                        title="Copiar resumen para WhatsApp"
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-[#272c35] rounded-lg transition"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditar(p)}
                        title="Editar pedido"
                        className="p-1.5 text-[#d4af37] hover:bg-[#d4af37]/15 rounded-lg transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEliminar(p)}
                        title="Eliminar pedido"
                        className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {pedidosMismoCliente.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => onAbrirTicketUnificado(pedidosMismoCliente)}
                        title={`Generar ticket consolidado con los ${pedidosMismoCliente.length} pedidos de ${p.cliente}`}
                        className="w-full px-2.5 py-1 text-[#08090b] bg-gradient-to-r from-[#f3d06b] to-[#d4af37] hover:from-[#faeaad] hover:to-[#e5be49] rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 shadow-sm transition active:scale-95 whitespace-nowrap"
                      >
                        <Layers className="w-3 h-3 stroke-[2.5]" />
                        <span>Ticket Unificado ({pedidosMismoCliente.length} artículos)</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
