
import React, { useState } from 'react';
import { Lock, History, Calculator, CheckCircle2, ChevronRight, FileText } from 'lucide-react';
import { Sale, CashClose } from '../types';

interface CashCloseViewProps {
  sales: Sale[];
  cashCloses: CashClose[];
  setCashCloses: React.Dispatch<React.SetStateAction<CashClose[]>>;
}

const CashCloseView: React.FC<CashCloseViewProps> = ({ sales, cashCloses, setCashCloses }) => {
  const [notes, setNotes] = useState('');
  
  // Get sales of TODAY only for the pending close
  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.date.startsWith(today));
  
  const cashTotal = todaySales.filter(s => s.paymentMethod === 'cash').reduce((acc, s) => acc + s.total, 0);
  const cardTotal = todaySales.filter(s => s.paymentMethod === 'card').reduce((acc, s) => acc + s.total, 0);
  const transferTotal = todaySales.filter(s => s.paymentMethod === 'transfer').reduce((acc, s) => acc + s.total, 0);
  const grandTotal = cashTotal + cardTotal + transferTotal;

  const performClose = () => {
    if (todaySales.length === 0) {
      alert('No hay ventas hoy para realizar el cierre.');
      return;
    }

    const alreadyClosed = cashCloses.some(c => c.date === today);
    if (alreadyClosed && !confirm('Ya existe un cierre para el día de hoy. ¿Deseas sobreescribirlo?')) {
      return;
    }

    const newClose: CashClose = {
      id: crypto.randomUUID(),
      date: today,
      totalSales: grandTotal,
      salesCount: todaySales.length,
      cashTotal,
      cardTotal,
      transferTotal,
      notes
    };

    setCashCloses(prev => {
      const filtered = prev.filter(c => c.date !== today);
      return [...filtered, newClose];
    });
    setNotes('');
    alert('¡Cierre de caja realizado exitosamente!');
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Current Close Form */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Calculator size={24} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800">Cierre del Día</h3>
          </div>
          
          <p className="text-slate-500 text-sm">Resumen de transacciones para hoy: {new Date().toLocaleDateString()}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
              <p className="text-[10px] font-bold text-green-600 uppercase mb-1">Efectivo</p>
              <p className="text-xl font-bold text-green-700">${cashTotal}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
              <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">Tarjeta</p>
              <p className="text-xl font-bold text-blue-700">${cardTotal}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
              <p className="text-[10px] font-bold text-orange-600 uppercase mb-1">Transferencia</p>
              <p className="text-xl font-bold text-orange-700">${transferTotal}</p>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-600 font-medium">Total de Ventas</span>
              <span className="text-3xl font-black text-slate-900">${grandTotal}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Cantidad de operaciones</span>
              <span className="font-bold text-slate-700">{todaySales.length} ventas</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Notas de Cierre</label>
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Observaciones sobre faltantes, ingresos extra, etc..."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-500 h-24"
            />
          </div>

          <button 
            onClick={performClose}
            className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2"
          >
            <Lock size={20} /> Realizar Cierre de Caja
          </button>
        </div>

        {/* History of Closes */}
        <div className="space-y-6">
          <h4 className="font-bold text-slate-800 flex items-center gap-2 px-2">
            <History size={20} className="text-slate-400" />
            Cierres Anteriores
          </h4>
          
          <div className="space-y-4">
            {cashCloses.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400">
                Aún no hay cierres registrados.
              </div>
            ) : cashCloses.slice().reverse().map(close => (
              <div key={close.id} className="bg-white p-5 rounded-3xl border border-slate-200 flex items-center gap-4 hover:border-indigo-200 transition-colors cursor-pointer group">
                <div className="bg-slate-100 p-3 rounded-2xl text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <FileText size={24} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800">{new Date(close.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-xs text-slate-500">{close.salesCount} ventas realizadas</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-indigo-600">${close.totalSales}</p>
                  <span className="text-[10px] font-bold uppercase bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Completado</span>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashCloseView;
