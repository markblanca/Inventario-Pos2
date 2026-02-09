
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, Package, Wrench, ShoppingCart, History, Lock, Menu,
  Sparkles, Download, Database, QrCode, RefreshCw, Wifi, WifiOff,
  CloudLightning, FileCode, CheckCircle2
} from 'lucide-react';
import { Product, Service, Sale, View, ItemType, CashClose } from './types';
import Inventory from './components/Inventory';
import Services from './components/Services';
import POS from './components/POS';
import HistoryView from './components/HistoryView';
import Dashboard from './components/Dashboard';
import CashCloseView from './components/CashCloseView';
import SyncModal from './components/SyncModal';
import ExportProject from './components/ExportProject';
import { supabase, syncData } from './services/supabase';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isLoading, setIsLoading] = useState(true);
  
  // Capturar Sync ID desde URL o LocalStorage
  const [syncId, setSyncId] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlId = urlParams.get('sync_id');
    if (urlId) {
      localStorage.setItem('markblanca_sync_id', urlId);
      return urlId;
    }
    const saved = localStorage.getItem('markblanca_sync_id');
    if (saved) return saved;
    const newId = 'mb_' + Math.random().toString(36).substring(2, 8);
    localStorage.setItem('markblanca_sync_id', newId);
    return newId;
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [cashCloses, setCashCloses] = useState<CashClose[]>([]);

  // Función para cargar datos frescos
  const fetchAllData = useCallback(async () => {
    if (!isOnline) return;
    try {
      const [dbProducts, dbServices, dbSales, dbCloses] = await Promise.all([
        syncData.getProducts(syncId),
        syncData.getServices(syncId),
        syncData.getSales(syncId),
        syncData.getCashCloses(syncId)
      ]);
      setProducts(dbProducts);
      setServices(dbServices);
      setSales(dbSales);
      setCashCloses(dbCloses);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [syncId, isOnline]);

  // Efecto Inicial de Carga y Suscripción Realtime
  useEffect(() => {
    fetchAllData();

    // Configurar canales de tiempo real para cada tabla
    const channel = supabase.channel(`mb_sync_${syncId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products', filter: `sync_id=eq.${syncId}` }, () => fetchAllData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services', filter: `sync_id=eq.${syncId}` }, () => fetchAllData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sales', filter: `sync_id=eq.${syncId}` }, () => fetchAllData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cash_closes', filter: `sync_id=eq.${syncId}` }, () => fetchAllData())
      .subscribe();

    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, [syncId, isOnline, fetchAllData]);

  // Persistencia Local como Backup (Offline)
  useEffect(() => {
    if (products.length > 0) localStorage.setItem(`mb_products_${syncId}`, JSON.stringify(products));
    if (services.length > 0) localStorage.setItem(`mb_services_${syncId}`, JSON.stringify(services));
    if (sales.length > 0) localStorage.setItem(`mb_sales_${syncId}`, JSON.stringify(sales));
    if (cashCloses.length > 0) localStorage.setItem(`mb_closes_${syncId}`, JSON.stringify(cashCloses));
  }, [products, services, sales, cashCloses, syncId]);

  const addSale = async (sale: Sale) => {
    // Actualización optimista local
    const updatedSales = [...sales, sale];
    setSales(updatedSales);
    
    if (isOnline) {
      try {
        await syncData.insertSale(sale, syncId);
        // El stock se actualizará automáticamente vía Realtime al llamar a upsertProduct
        for (const item of sale.items) {
          if (item.type === ItemType.PRODUCT) {
            const prod = products.find(p => p.id === item.itemId);
            if (prod) {
              await syncData.upsertProduct({ ...prod, stock: prod.stock - item.quantity }, syncId);
            }
          }
        }
      } catch (e) {
        console.error("Error al procesar venta en nube:", e);
      }
    }
  };

  const wrapSetProducts = async (val: any) => {
    const next = typeof val === 'function' ? val(products) : val;
    setProducts(next);
    if (isOnline) {
      // Upsert solo los nuevos o cambiados sería ideal, aquí simplificamos
      for (const p of next) await syncData.upsertProduct(p, syncId);
    }
  };

  const wrapSetServices = async (val: any) => {
    const next = typeof val === 'function' ? val(services) : val;
    setServices(next);
    if (isOnline) {
      for (const s of next) await syncData.upsertService(s, syncId);
    }
  };

  const wrapSetCashCloses = async (val: any) => {
    const next = typeof val === 'function' ? val(cashCloses) : val;
    setCashCloses(next);
    if (isOnline) {
      for (const c of next) await syncData.upsertCashClose(c, syncId);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'pos', label: 'Ventas', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventario', icon: Package },
    { id: 'services', label: 'Servicios', icon: Wrench },
    { id: 'history', label: 'Historial', icon: History },
    { id: 'cashclose', label: 'Cierre de Caja', icon: Lock },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden relative">
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-8">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-2.5 rounded-2xl text-white shadow-lg">
                <Sparkles size={24} />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tighter text-slate-900 leading-none">MARKBLANCA</h1>
                <p className="text-[9px] text-indigo-600 font-bold uppercase tracking-widest mt-1">Negocio ID: {syncId}</p>
              </div>
            </div>
          </div>
          
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button 
                key={item.id} 
                onClick={() => { setView(item.id as View); setIsSidebarOpen(false); }} 
                className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all ${view === item.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <item.icon size={20} />
                <span className="text-sm uppercase tracking-widest font-black">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-8 border-t border-slate-100 space-y-3">
             <button onClick={() => setIsSyncModalOpen(true)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest border border-indigo-100">
               <CloudLightning size={16} /> Enlazar Equipos
             </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-600 bg-slate-100 p-2 rounded-xl" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-3">
               <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${isOnline ? 'bg-green-50 border border-green-100' : 'bg-red-50 border border-red-100'}`}>
                  <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'} ${isOnline && 'animate-pulse'}`}></div>
                  <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest">{isOnline ? 'Conectado' : 'Sin Internet'}</span>
               </div>
               {isLoading && (
                 <div className="flex items-center gap-2 text-indigo-600">
                   <RefreshCw size={14} className="animate-spin" />
                   <span className="text-[10px] font-black uppercase">Sincronizando Nube...</span>
                 </div>
               )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-10">
          <div className="max-w-7xl mx-auto">
            {view === 'dashboard' && <Dashboard sales={sales} products={products} />}
            {view === 'inventory' && <Inventory products={products} setProducts={wrapSetProducts} />}
            {view === 'services' && <Services services={services} setServices={wrapSetServices} />}
            {view === 'pos' && <POS products={products} services={services} onSaleComplete={addSale} />}
            {view === 'history' && <HistoryView sales={sales} />}
            {view === 'cashclose' && <CashCloseView sales={sales} cashCloses={cashCloses} setCashCloses={wrapSetCashCloses} />}
          </div>
        </div>
      </main>

      {isSyncModalOpen && <SyncModal onClose={() => setIsSyncModalOpen(false)} syncId={syncId} onIdUpdate={(id) => { setSyncId(id); fetchAllData(); }} />}
      {isExportModalOpen && <ExportProject onClose={() => setIsExportModalOpen(false)} />}
    </div>
  );
};

export default App;
