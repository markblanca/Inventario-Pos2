
import React from 'react';
import { X, Github, Cloud, Smartphone, Globe, ArrowRight, CheckCircle2, ExternalLink, Rocket, SmartphoneIcon, AlertCircle } from 'lucide-react';

interface OnlineGuideProps {
  onClose: () => void;
}

const OnlineGuide: React.FC<OnlineGuideProps> = ({ onClose }) => {
  // Detectar si estamos en producción (Vercel) o en el editor de Google/Localhost
  const isLive = window.location.hostname.includes('vercel.app') || 
                 (window.location.hostname !== 'localhost' && !window.location.hostname.includes('googleusercontent.com'));

  const steps = [
    {
      title: "1. Descargado",
      desc: "Archivos listos.",
      icon: CheckCircle2,
      color: "bg-green-500",
      done: true
    },
    {
      title: "2. En GitHub",
      desc: "Código seguro.",
      icon: CheckCircle2,
      color: "bg-green-500",
      done: true
    },
    {
      title: "3. En Vivo",
      desc: isLive ? "¡Ya estás online!" : "Pendiente de Vercel",
      icon: isLive ? CheckCircle2 : Rocket,
      color: isLive ? "bg-green-500" : "bg-indigo-600",
      active: true,
      done: isLive
    }
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[40px] w-full max-w-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 my-8">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg">
              <Cloud size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tighter text-slate-900 leading-none uppercase">Estado de Publicación</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                {isLive ? "¡Felicidades! Tu app está en la nube" : "Faltan pocos pasos para estar en vivo"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Línea de Progreso Dinámica */}
          <div className="flex justify-between items-center px-4 relative">
             <div className="absolute top-5 left-10 right-10 h-[2px] bg-slate-100 -z-0"></div>
             <div className={`absolute top-5 left-10 h-[2px] transition-all duration-1000 -z-0 ${isLive ? 'w-[calc(100%-80px)] bg-green-500' : 'w-[50%] bg-green-500'}`}></div>
            
            {steps.map((step, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 flex-1 relative z-10">
                <div className={`${step.color} w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-500 ${step.done ? 'scale-110' : 'animate-pulse'}`}>
                  <step.icon size={18} />
                </div>
                <span className={`text-[10px] font-black uppercase tracking-tighter ${step.done ? 'text-green-600' : 'text-slate-400'}`}>{step.title}</span>
              </div>
            ))}
          </div>

          {!isLive ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6">
                <div className="flex items-center gap-3 mb-4 text-amber-700">
                  <AlertCircle size={24} />
                  <h4 className="font-black uppercase text-xs tracking-widest">¿Por qué no está en verde?</h4>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed mb-4">
                  Para que el paso 3 se active, debes abrir la aplicación desde el enlace que te dio <b>Vercel</b> (ejemplo: <i>tu-negocio.vercel.app</i>).
                </p>
                <div className="bg-white/50 p-4 rounded-2xl text-xs space-y-2">
                   <p className="font-bold">Recordatorio importante:</p>
                   <p>Cada vez que te paso código nuevo, debes ir a GitHub, editar el archivo <b>App.tsx</b> y pegar el contenido nuevo.</p>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[32px] p-6 text-white shadow-xl">
                <h4 className="font-black uppercase text-xs tracking-widest mb-4 flex items-center gap-2 text-indigo-400">
                  <Github size={16} /> Ir a mi Código
                </h4>
                <p className="text-xs text-slate-300 mb-4">Pulsa el botón para ir a tu repositorio y pegar los últimos cambios que te he dado.</p>
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  className="w-full py-3 bg-white text-slate-900 font-black rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-100 transition-all"
                >
                  Abrir GitHub <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-3xl p-8 text-center space-y-4">
              <div className="bg-green-500 w-16 h-16 rounded-full flex items-center justify-center text-white mx-auto shadow-lg">
                <CheckCircle2 size={32} />
              </div>
              <h4 className="text-xl font-black text-green-800">¡SISTEMA EN LÍNEA!</h4>
              <p className="text-sm text-green-700 max-w-md mx-auto">
                Tu aplicación ya está configurada correctamente en la nube. Ahora puedes usar el código QR para conectar tus otros dispositivos.
              </p>
            </div>
          )}

          <button 
            onClick={onClose}
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3"
          >
            {isLive ? "¡Genial, a trabajar!" : "Entendido, voy a actualizar mi código"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnlineGuide;
