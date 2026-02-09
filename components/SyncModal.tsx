
import React, { useState } from 'react';
import { X, Smartphone, QrCode, Copy, CheckCircle2, ArrowRight, CloudLightning, AlertTriangle, ExternalLink } from 'lucide-react';

interface SyncModalProps {
  onClose: () => void;
  syncId: string;
  onIdUpdate: (newId: string) => void;
}

const SyncModal: React.FC<SyncModalProps> = ({ onClose, syncId, onIdUpdate }) => {
  const [copied, setCopied] = useState(false);
  const [manualId, setManualId] = useState('');
  
  // URL de acceso directo con el ID incluido
  const syncUrl = `${window.location.origin}${window.location.pathname}?sync_id=${syncId}`;
  const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=400x400&chl=${encodeURIComponent(syncUrl)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(syncUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyIdOnly = () => {
    navigator.clipboard.writeText(syncId);
    alert('ID de Negocio copiado: ' + syncId);
  };

  const handleManualSync = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualId.trim()) {
      if (confirm('¿Cambiar al Negocio ID: ' + manualId + '?')) {
        onIdUpdate(manualId.trim());
        localStorage.setItem('markblanca_sync_id', manualId.trim());
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/98 backdrop-blur-xl z-[200] flex items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="bg-white sm:rounded-[48px] w-full max-w-lg min-h-screen sm:min-h-0 overflow-hidden shadow-2xl flex flex-col">
        
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg">
              <CloudLightning size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tighter text-slate-900 leading-none uppercase">Sincronizar</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Multidispositivo en Tiempo Real</p>
            </div>
          </div>
          <button onClick={onClose} className="bg-slate-200 p-3 rounded-2xl text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-8 flex-1 overflow-y-auto">
          
          <div className="space-y-4">
            <div className="bg-indigo-50 p-6 rounded-[32px] border-2 border-indigo-100 text-center group">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] block mb-2">ID DE ESTE NEGOCIO</span>
              <p className="text-4xl font-black text-indigo-700 tracking-tighter mb-4">{syncId}</p>
              <button 
                onClick={copyIdOnly}
                className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all"
              >
                Copiar ID
              </button>
            </div>

            <button 
              onClick={handleCopy}
              className={`w-full py-5 rounded-3xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${
                copied ? 'bg-green-500 text-white' : 'bg-slate-900 text-white hover:bg-black'
              } shadow-2xl shadow-indigo-100`}
            >
              {copied ? <CheckCircle2 size={20} /> : <Smartphone size={20} />}
              {copied ? '¡ENLACE COPIADO!' : 'COPIAR ENLACE DE ACCESO'}
            </button>
            <p className="text-[10px] text-center text-slate-400 font-bold px-4 leading-relaxed">
              Envía este enlace por WhatsApp a tu otro equipo para conectarlo automáticamente.
            </p>
          </div>

          <div className="flex items-center gap-4 text-slate-200">
            <div className="h-px flex-1 bg-current"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">O Escanea el Código</span>
            <div className="h-px flex-1 bg-current"></div>
          </div>

          <div className="w-full flex flex-col items-center">
            <div className="bg-white p-6 rounded-[48px] border-8 border-slate-50 shadow-inner inline-block">
              <img src={qrUrl} alt="Sync QR" className="w-48 h-48" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-6 text-center max-w-[200px] leading-relaxed">
              Escanea con tu celular para abrir el gestor con los mismos datos
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 space-y-4">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Conexión Manual</p>
             <form onSubmit={handleManualSync} className="flex gap-2">
                <input 
                    type="text" 
                    placeholder="Escribir ID del Negocio"
                    value={manualId}
                    onChange={e => setManualId(e.target.value)}
                    className="flex-1 px-5 py-4 rounded-2xl bg-white border border-slate-200 text-sm font-black focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                />
                <button type="submit" className="bg-indigo-600 text-white p-4 rounded-2xl">
                    <ArrowRight size={20} />
                </button>
            </form>
          </div>

        </div>
        
        <div className="p-8 bg-slate-900 text-center text-white">
            <p className="text-[10px] font-bold text-indigo-400">Tus datos ahora están en vivo en Supabase</p>
        </div>
      </div>
    </div>
  );
};

export default SyncModal;
