
import React, { useState, useEffect } from 'react';
import { TrendingUp, Package, DollarSign, Activity, Sparkles, AlertTriangle, Globe, Database, Download, CloudLightning, ShieldCheck, Save, Server } from 'lucide-react';
import { Sale, Product } from '../types';
import { getBusinessInsights } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  sales: Sale[];
  products: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ sales, products }) => {
  const [insights, setInsights] = useState<{tips: string[]}>({ tips: [] });
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoadingInsights(true);
      const data = await getBusinessInsights(sales, products);
      setInsights(data);
      setLoadingInsights(false);
    };
    if (sales.length > 0) fetchInsights();
  }, [sales, products]);

  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);
  const totalSalesCount = sales.length;
  const lowStockCount = products.filter(p => p.stock < 5).length;
  
  const last7DaysData = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split('T')[0];
    const daySales = sales.filter(s => s.date.startsWith(dateStr));
    return {
      name: date.toLocaleDateString('es-ES', { weekday: 'short' }),
      total: daySales.reduce((acc, s) => acc + s.total, 0)
    };
  });

  const downloadBackup = () => {
    const data = {
      products,
      sales,
      date: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_markblanca_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
    a.click();
  };

  return (
    <div className="space-y-8">
      {/* SECCIÓN DE SEGURIDAD DE DATOS - SUPABASE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-indigo-50 shadow-sm flex items-center gap-6 group">
          <div className="bg-indigo-100 p-4 rounded-3xl text-indigo-600 group-hover:scale-110 transition-transform">
            <Server size={32} />
          </div>
          <div>
            <h4 className="text-xl font-black text-slate-800 tracking-tight leading-none mb-1 uppercase">Cloud Activo</h4>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base de datos Supabase conectada</p>
          </div>
        </div>

        <button 
          onClick={downloadBackup}
          className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl hover:bg-black transition-all flex items-center gap-6 group"
        >
          <div className="bg-white/20 p-4 rounded-3xl group-hover:rotate-12 transition-transform">
            <Save size={32} />
          </div>
          <div className="text-left">
            <h4 className="text-xl font-black tracking-tight leading-none mb-1 uppercase">Backup Manual</h4>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Descargar JSON de seguridad</p>
          </div>
        </button>
      </div>

      {/* Banner Informativo sobre Persistencia */}
      <div className="bg-indigo-600 p-6 rounded-[2rem] flex items-center gap-4 text-white shadow-lg shadow-indigo-100">
        <div className="bg-white/20 p-3 rounded-2xl">
          <ShieldCheck size={24} />
        </div>
        <p className="text-xs font-bold leading-relaxed uppercase tracking-tight">
          Seguridad Nivel Pro: Tus datos ahora están respaldados en la nube y son accesibles desde cualquier lugar.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Ventas Totales', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'bg-green-500' },
          { label: 'Transacciones', value: totalSalesCount, icon: Activity, color: 'bg-blue-500' },
          { label: 'Stock Bajo', value: lowStockCount, icon: AlertTriangle, color: 'bg-orange-500' },
          { label: 'Artículos', value: products.length, icon: Package, color: 'bg-purple-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-col items-center sm:items-start gap-3">
              <div className={`${stat.color} p-2.5 rounded-xl text-white shadow-lg`}>
                <stat.icon size={18} />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">{stat.label}</p>
                <p className="text-xl font-black text-slate-800 tracking-tighter">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2 mb-8">
            <TrendingUp size={18} className="text-indigo-600" /> Rendimiento
          </h4>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="total" fill="#4f46e5" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl flex flex-col justify-between">
           <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Sparkles size={24} className="text-indigo-400" />
                <h4 className="font-black text-xs uppercase tracking-widest">Sugerencias IA</h4>
              </div>
              <div className="space-y-3">
                {loadingInsights ? (
                  <div className="animate-pulse space-y-2">
                    <div className="h-10 bg-white/10 rounded-xl"></div>
                    <div className="h-10 bg-white/10 rounded-xl w-3/4"></div>
                  </div>
                ) : insights.tips.map((tip, i) => (
                  <div key={i} className="text-[10px] font-medium bg-white/5 border border-white/10 p-4 rounded-2xl leading-relaxed">
                    {tip}
                  </div>
                ))}
              </div>
           </div>
           <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Cloud Status: <span className="text-green-400 font-black">STABLE</span></p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
