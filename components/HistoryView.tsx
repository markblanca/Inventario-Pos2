
import React from 'react';
import { FileText, Calendar, User, DollarSign } from 'lucide-react';
import { Sale } from '../types';

interface HistoryViewProps {
  sales: Sale[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ sales }) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h3 className="text-xl font-bold text-slate-800">Historial de Ventas</h3>
        <span className="text-sm text-slate-500">{sales.length} transacciones registradas</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <th className="px-6 py-4">ID Factura</th>
              <th className="px-6 py-4">Fecha</th>
              <th className="px-6 py-4">Cliente</th>
              <th className="px-6 py-4">Items</th>
              <th className="px-6 py-4">Método</th>
              <th className="px-6 py-4 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.slice().reverse().map(sale => (
              <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm font-semibold text-slate-700">{sale.id}</td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {new Date(sale.date).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                  {sale.customerName || 'Venta de Mostrador'}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  <span className="bg-slate-100 px-2 py-1 rounded text-[10px] font-bold">
                    {sale.items.reduce((acc, i) => acc + i.quantity, 0)} items
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                    sale.paymentMethod === 'cash' ? 'bg-green-100 text-green-700' : 
                    sale.paymentMethod === 'card' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {sale.paymentMethod === 'cash' ? 'Efectivo' : sale.paymentMethod === 'card' ? 'Tarjeta' : 'Transf.'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm font-bold text-slate-900">${sale.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryView;
