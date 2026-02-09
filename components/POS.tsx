
import React, { useState } from 'react';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, Landmark, Printer, CheckCircle2, X, Download, Package, Wrench } from 'lucide-react';
import { Product, Service, SaleItem, ItemType, Sale } from '../types';

declare var html2pdf: any;

interface POSProps {
  products: Product[];
  services: Service[];
  onSaleComplete: (sale: Sale) => void;
}

const POS: React.FC<POSProps> = ({ products, services, onSaleComplete }) => {
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'products' | 'services'>('products');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash');
  const [customerName, setCustomerName] = useState('');
  const [showInvoice, setShowInvoice] = useState<Sale | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));
  const filteredServices = services.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase()));

  const addToCart = (item: Product | Service, type: ItemType, isCustomized = false) => {
    const unitPrice = type === ItemType.PRODUCT 
      ? (isCustomized ? (item as Product).customPrice : (item as Product).salePrice)
      : (item as Service).price;

    const existingIndex = cart.findIndex(ci => ci.itemId === item.id && ci.isCustomized === isCustomized);

    if (existingIndex > -1) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += 1;
      newCart[existingIndex].total = newCart[existingIndex].quantity * newCart[existingIndex].unitPrice;
      setCart(newCart);
    } else {
      setCart([...cart, {
        id: crypto.randomUUID(),
        itemId: item.id,
        name: item.name + (isCustomized ? ' (P)' : ''),
        type,
        quantity: 1,
        unitPrice,
        total: unitPrice,
        isCustomized
      }]);
    }
  };

  const updateQuantity = (id: string, newQty: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const qty = isNaN(newQty) || newQty < 1 ? 1 : newQty;
        return { ...item, quantity: qty, total: qty * item.unitPrice };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));

  const totalValue = cart.reduce((acc, item) => acc + item.total, 0);

  const completeSale = () => {
    if (cart.length === 0) return;
    const newSale: Sale = {
      id: `FAC-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      items: [...cart],
      total: totalValue,
      paymentMethod,
      customerName: customerName.trim() || 'CLIENTE GENERAL'
    };
    onSaleComplete(newSale);
    setShowInvoice(newSale);
    setCart([]);
    setCustomerName('');
  };

  const handleDownloadPDF = () => {
    if (!showInvoice) return;
    setIsGeneratingPDF(true);
    
    setTimeout(() => {
      const element = document.getElementById('pdf-template');
      if (!element) {
        setIsGeneratingPDF(false);
        return;
      }

      const heightPx = element.scrollHeight;
      const heightMm = (heightPx * 0.264583) + 20; 

      const opt = {
        margin: 0,
        filename: `Factura_${showInvoice.id}_${showInvoice.customerName?.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 1.0 },
        html2canvas: { 
          scale: 3, 
          useCORS: true,
          logging: false,
          letterRendering: true,
          backgroundColor: '#ffffff'
        },
        jsPDF: { 
          unit: 'mm', 
          format: [80, Math.max(160, heightMm)], 
          orientation: 'portrait'
        }
      };

      html2pdf()
        .set(opt)
        .from(element)
        .save()
        .then(() => setIsGeneratingPDF(false))
        .catch((err: any) => {
          console.error("Error al generar PDF:", err);
          setIsGeneratingPDF(false);
        });
    }, 1000); 
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-10rem)] no-print">
      {/* Sección Izquierda: Catálogo en Tabla */}
      <div className="lg:col-span-2 flex flex-col min-h-0 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 items-center bg-slate-50/50">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por nombre o categoría..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
          </div>
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('products')} 
              className={`px-5 py-2 rounded-lg text-xs font-black uppercase transition-all flex items-center gap-2 ${activeTab === 'products' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Package size={14} /> Productos
            </button>
            <button 
              onClick={() => setActiveTab('services')} 
              className={`px-5 py-2 rounded-lg text-xs font-black uppercase transition-all flex items-center gap-2 ${activeTab === 'services' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Wrench size={14} /> Servicios
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-white shadow-sm z-10">
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Nombre</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Categoría</th>
                {activeTab === 'products' && <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Stock</th>}
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Precio(s)</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(activeTab === 'products' ? filteredProducts : filteredServices).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400 space-y-2 opacity-50">
                      <Search size={40} />
                      <p className="text-xs font-bold uppercase tracking-widest">No se encontraron resultados</p>
                    </div>
                  </td>
                </tr>
              ) : (activeTab === 'products' ? (filteredProducts as Product[]) : (filteredServices as Service[])).map((item: any) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="font-bold text-slate-800 text-sm block">{item.name}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 text-slate-500 rounded-lg uppercase tracking-tight">
                      {item.category || 'General'}
                    </span>
                  </td>
                  {activeTab === 'products' && (
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs font-black ${item.stock < 5 ? 'text-orange-500' : 'text-slate-400'}`}>
                        {item.stock}
                      </span>
                    </td>
                  )}
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-black text-slate-900">
                        ${activeTab === 'products' ? item.salePrice : item.price}
                      </span>
                      {activeTab === 'products' && item.isPersonalizable && (
                        <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-1.5 rounded">
                          Pers: ${item.customPrice}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      {activeTab === 'products' ? (
                        <>
                          <button 
                            onClick={() => addToCart(item, ItemType.PRODUCT, false)}
                            disabled={item.stock <= 0}
                            className="bg-indigo-50 text-indigo-700 p-2 rounded-xl hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-30"
                            title="Agregar Estándar"
                          >
                            <Plus size={16} />
                          </button>
                          {item.isPersonalizable && (
                            <button 
                              onClick={() => addToCart(item, ItemType.PRODUCT, true)}
                              disabled={item.stock <= 0}
                              className="bg-purple-50 text-purple-700 p-2 rounded-xl hover:bg-purple-600 hover:text-white transition-all disabled:opacity-30"
                              title="Agregar Personalizado"
                            >
                              <Sparkles size={16} />
                            </button>
                          )}
                        </>
                      ) : (
                        <button 
                          onClick={() => addToCart(item, ItemType.SERVICE)}
                          className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
                        >
                          <Plus size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sección Derecha: Carrito */}
      <div className="bg-white rounded-3xl border border-slate-200 flex flex-col h-full shadow-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <ShoppingCart size={20} />
            </div>
            <h4 className="font-black text-slate-800 text-sm uppercase tracking-tighter">Venta Actual</h4>
          </div>
          <span className="bg-indigo-100 text-indigo-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{cart.length} ITEMS</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 opacity-20">
              <div className="bg-slate-100 p-6 rounded-full">
                <ShoppingCart size={48} />
              </div>
              <p className="text-xs font-black uppercase tracking-widest">Bandeja Vacía</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 pr-2">
                  <p className="text-sm font-black text-slate-800 leading-tight">{item.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">P.U. ${item.unitPrice.toFixed(2)}</p>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors"><X size={18}/></button>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 text-slate-400 hover:text-indigo-600"><Minus size={14}/></button>
                  <input 
                    type="number" 
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                    className="text-xs font-black w-8 text-center bg-transparent border-none focus:ring-0 p-0"
                  />
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 text-slate-400 hover:text-indigo-600"><Plus size={14}/></button>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-900">${item.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
              <input 
                type="text" 
                placeholder="Cliente (Opcional)" 
                value={customerName} 
                onChange={e => setCustomerName(e.target.value)} 
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-semibold focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all" 
              />
            </div>
            <select 
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase px-3 py-3 focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer outline-none"
            >
              <option value="cash">💵 Efec.</option>
              <option value="card">💳 Tarj.</option>
              <option value="transfer">🏦 Tran.</option>
            </select>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total a Pagar</span>
            <span className="text-3xl font-black text-indigo-600 tracking-tighter">${totalValue.toFixed(2)}</span>
          </div>

          <button 
            disabled={cart.length === 0} 
            onClick={completeSale} 
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black rounded-2xl transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 text-sm uppercase tracking-widest active:scale-95"
          >
            <CheckCircle2 size={20} /> Facturar
          </button>
        </div>
      </div>

      {/* Modales de Factura e Impresión */}
      {showInvoice && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[95vh] border border-white/20">
            <div className="p-8 border-b border-slate-100 bg-indigo-600 text-white text-center relative overflow-hidden">
               <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
               <CheckCircle2 size={48} className="mx-auto mb-4 text-indigo-100" />
               <h3 className="text-2xl font-black uppercase tracking-tighter italic">Venta Completada</h3>
               <p className="text-[10px] font-bold opacity-70 tracking-widest uppercase mt-1">MarkBlanca Business Pro</p>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
               <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 text-center space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Transacción</p>
                  <p className="font-black text-indigo-700 text-4xl">${showInvoice.total.toFixed(2)}</p>
               </div>

               <div className="space-y-3">
                  <button 
                    disabled={isGeneratingPDF}
                    onClick={handleDownloadPDF}
                    className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-3 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isGeneratingPDF ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <Download size={18} />}
                    {isGeneratingPDF ? 'GENERANDO PDF...' : 'DESCARGAR TICKET'}
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl shadow-slate-200"
                  >
                    <Printer size={18} /> IMPRESIÓN DIRECTA
                  </button>
                  <button onClick={() => setShowInvoice(null)} className="w-full py-4 bg-white border border-slate-200 text-slate-500 font-bold rounded-2xl text-xs hover:bg-slate-50 transition-colors mt-4">CERRAR VENTANA</button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* PLANTILLA TICKET PDF 80MM (Oculta) */}
      <div id="pdf-export-container" style={{ position: 'absolute', left: '-9999px', top: '0', background: 'white' }}>
        <div id="pdf-template" style={{ width: '80mm', padding: '6mm', color: '#000000', backgroundColor: '#ffffff', fontFamily: 'Courier Prime, monospace' }}>
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <h1 style={{ fontSize: '22px', fontWeight: '900', margin: '0', color: '#000000' }}>MARKBLANCA</h1>
            <p style={{ fontSize: '11px', margin: '2px 0', color: '#000000' }}>Crea, Estampa, Impacta</p>
            <div style={{ fontSize: '10px', marginTop: '8px', lineHeight: '1.2', color: '#000000' }}>
              <p>NIT: 13852502-9</p>
              <p>Calle 48e 57 02 Villarelis 3 etapa</p>
              <p>TEL: 350 611 1607</p>
            </div>
          </div>
          <div style={{ borderTop: '1px dashed #000000', margin: '10px 0' }}></div>
          <div style={{ fontSize: '11px', lineHeight: '1.5', color: '#000000' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bold' }}>NRO TICKET:</span>
              <span>{showInvoice?.id}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bold' }}>FECHA:</span>
              <span>{showInvoice ? new Date(showInvoice.date).toLocaleString('es-ES') : ''}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bold' }}>CLIENTE:</span>
              <span style={{ fontWeight: 'bold' }}>{showInvoice?.customerName?.toUpperCase() || 'CLIENTE GENERAL'}</span>
            </div>
          </div>
          <div style={{ borderTop: '1px dashed #000000', margin: '10px 0' }}></div>
          <div style={{ marginTop: '10px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px', color: '#000000' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #000000' }}>
                  <th style={{ textAlign: 'left', padding: '4px 0', width: '50%' }}>ITEM</th>
                  <th style={{ textAlign: 'center', padding: '4px 0', width: '15%' }}>CANT</th>
                  <th style={{ textAlign: 'right', padding: '4px 0', width: '35%' }}>SUBTOTAL</th>
                </tr>
              </thead>
              <tbody>
                {showInvoice?.items.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '6px 0', borderBottom: '0.1px solid #eee', lineHeight: '1.2' }}>
                      {item.name}<br/>
                      <span style={{ fontSize: '8px', opacity: 0.8 }}>P.U: ${item.unitPrice.toFixed(2)}</span>
                    </td>
                    <td style={{ textAlign: 'center', padding: '6px 0', borderBottom: '0.1px solid #eee' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right', padding: '6px 0', borderBottom: '0.1px solid #eee', fontWeight: 'bold' }}>${item.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ borderTop: '1px dashed #000000', margin: '15px 0' }}></div>
          <div style={{ color: '#000000' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '900', marginBottom: '5px' }}>
              <span>TOTAL:</span>
              <span>${showInvoice?.total.toFixed(2)}</span>
            </div>
            <div style={{ fontSize: '10px', marginTop: '5px' }}>
              <span style={{ fontWeight: 'bold' }}>MÉTODO DE PAGO:</span> {showInvoice?.paymentMethod.toUpperCase()}
            </div>
          </div>
          <div style={{ borderTop: '1px dashed #000000', margin: '20px 0 15px 0' }}></div>
          <div style={{ textAlign: 'center', color: '#000000', lineHeight: '1.4' }}>
            <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '0' }}>¡GRACIAS POR SU COMPRA!</p>
            <p style={{ fontSize: '10px', margin: '4px 0' }}>Vuelve pronto a MARKBLANCA</p>
            <div style={{ marginTop: '15px', fontSize: '8px', opacity: 0.5 }}>
              Soporte: 350 611 1607 | MARKBLANCA PRO v4.0
            </div>
          </div>
          <div style={{ height: '35px' }}></div>
        </div>
      </div>

      {/* SECCIÓN PARA IMPRESIÓN DIRECTA NAVEGADOR */}
      {showInvoice && (
        <div id="print-section" className="hidden">
           <div style={{ textAlign: 'center', fontFamily: 'monospace', color: 'black' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 'bold' }}>MARKBLANCA</h1>
              <p style={{ fontSize: '11px' }}>Crea, Estampa, Impacta</p>
              <div style={{ fontSize: '11px', marginTop: '10px' }}>
                <p>NIT: 13852502-9</p>
                <p>Calle 48e 57 02 Villarelis 3 etapa</p>
                <p>Tel: 350 611 1607</p>
              </div>
              <div style={{ borderTop: '1px dashed #000', borderBottom: '1px dashed #000', margin: '15px 0', padding: '8px 0', fontSize: '11px', textAlign: 'left' }}>
                <p><strong>NRO TICKET:</strong> {showInvoice.id}</p>
                <p><strong>FECHA:</strong> {new Date(showInvoice.date).toLocaleString()}</p>
                <p><strong>CLIENTE:</strong> {showInvoice.customerName}</p>
              </div>
              <table style={{ width: '100%', fontSize: '11px', textAlign: 'left', marginBottom: '15px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #000' }}>
                    <th style={{ padding: '3px' }}>Item</th>
                    <th style={{ padding: '3px', textAlign: 'center' }}>Cant</th>
                    <th style={{ padding: '3px', textAlign: 'right' }}>$</th>
                  </tr>
                </thead>
                <tbody>
                  {showInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '3px' }}>{item.name}</td>
                      <td style={{ padding: '3px', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '3px', textAlign: 'right' }}>${item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 'bold', borderTop: '2px solid #000', paddingTop: '8px' }}>
                <span>TOTAL:</span>
                <span>${showInvoice.total.toFixed(2)}</span>
              </div>
              <p style={{ marginTop: '20px', fontSize: '12px', fontWeight: 'bold' }}>¡GRACIAS POR SU COMPRA!</p>
           </div>
        </div>
      )}
    </div>
  );
};

const Sparkles = ({ size = 16, className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);

const User = ({ size = 16, className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

export default POS;
