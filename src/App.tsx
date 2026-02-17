import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Printer, Camera, FileText, CheckCircle2, ChevronDown, Share2, Link as LinkIcon, Check } from 'lucide-react';
import { ServiceType, ServiceItem, ContractData } from './types';
import { SERVICE_CONFIGS } from './constants';

const TIME_SLOTS = [
  "08:00 - 10:00", "10:00 - 12:00", "12:00 - 14:00", "14:00 - 16:00",
  "16:00 - 18:00", "18:00 - 20:00", "20:00 - 22:00", "22:00 - 00:00"
];

const App: React.FC = () => {
  const [data, setData] = useState<ContractData>({
    clientName: '',
    clientId: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '12:00',
    location: '',
    deliveryDays: 14,
    services: [
      { id: '1', type: ServiceType.PORTRAIT, unitPrice: 2000, quantity: 1, unitLabel: '小時' }
    ],
    depositAmount: 0,
    balanceAmount: 0,
    totalAmount: 0
  });

  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encodedData = params.get('s');
    if (encodedData) {
      try {
        const decoded = JSON.parse(atob(encodedData));
        setData(prev => ({ ...prev, services: decoded }));
      } catch (e) {
        console.error("無法解析預設服務資料");
      }
    }
  }, []);

  const currentTimeSlot = useMemo(() => `${data.startTime} - ${data.endTime}`, [data.startTime, data.endTime]);

  const totalHours = useMemo(() => {
    if (!data.startTime || !data.endTime) return '0';
    const start = new Date(`2000-01-01T${data.startTime}`);
    const end = new Date(`2000-01-01T${data.endTime}`);
    let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    if (diff < 0) diff += 24;
    return diff > 0 ? diff.toFixed(1) : '0';
  }, [data.startTime, data.endTime]);

  useEffect(() => {
    const total = data.services.reduce((acc, curr) => acc + (curr.unitPrice * curr.quantity), 0);
    const hasTfp = data.services.some(s => s.type === ServiceType.TFP);
    let deposit = (hasTfp && data.services.length === 1) ? 2000 : Math.floor(total * 0.5);
    let balance = total - deposit;
    
    setData(prev => ({ ...prev, totalAmount: total, depositAmount: deposit, balanceAmount: balance }));
  }, [data.services]);

  const generateShareLink = () => {
    const encoded = btoa(JSON.stringify(data.services));
    const url = `${window.location.origin}${window.location.pathname}?s=${encoded}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    });
  };

  const addService = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setData(prev => ({
      ...prev,
      services: [...prev.services, { id: newId, type: ServiceType.PORTRAIT, unitPrice: 2000, quantity: 1, unitLabel: '小時' }]
    }));
  };

  const removeService = (id: string) => {
    setData(prev => ({ ...prev, services: prev.services.length > 1 ? prev.services.filter(s => s.id !== id) : prev.services }));
  };

  const updateService = (id: string, updates: Partial<ServiceItem>) => {
    setData(prev => ({
      ...prev,
      services: prev.services.map(s => {
        if (s.id === id) {
          const newType = (updates.type ?? s.type) as ServiceType;
          const config = SERVICE_CONFIGS[newType];
          return { ...s, ...updates, unitPrice: updates.type ? config.price : (updates.unitPrice ?? s.unitPrice), unitLabel: updates.type ? config.label : (updates.unitLabel ?? s.unitLabel) };
        }
        return s;
      })
    }));
  };

  const handleTimeSlotChange = (slot: string) => {
    const [start, end] = slot.split(' - ');
    setData(prev => ({ ...prev, startTime: start, endTime: end }));
  };

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-black">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 no-print">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-black p-2 rounded-lg">
              <Camera className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-black">Kei's PhotoDesign</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold">Online Contract System</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={generateShareLink}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all font-medium border-2 ${copySuccess ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-black text-black hover:bg-slate-50'}`}
            >
              {copySuccess ? <Check size={18} /> : <LinkIcon size={18} />}
              <span>{copySuccess ? '連結已複製！' : '生成分享連結'}</span>
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-lg hover:bg-slate-800 transition-all shadow-md active:scale-95 font-medium"
            >
              <Printer size={18} />
              <span>列印 / 存 PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6 no-print">
          {/* WorkFlow Guide */}
          <section className="bg-black text-white rounded-xl p-5 shadow-lg border border-slate-800">
            <h2 className="text-sm font-bold mb-3 flex items-center gap-2 uppercase tracking-widest text-slate-400">
              <Share2 size={16} /> 線上協作工作流
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <p className="font-bold text-white mb-1">攝影師：設定項目</p>
                <p className="text-slate-400">在下方勾選服務與報價，點擊上方「生成分享連結」傳給客戶。</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
                <p className="font-bold text-white mb-1">客戶：填寫資料</p>
                <p className="text-slate-400">客戶打開連結後項目已鎖定，只需填寫個人資料並輸出 PDF 簽傳。</p>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-black">
              <FileText className="text-slate-600" size={20} /> 客戶基本資料
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">甲方（委託人姓名/公司）</label>
                <input type="text" value={data.clientName} onChange={e => setData(prev => ({ ...prev, clientName: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md focus:ring-2 focus:ring-black outline-none transition-all text-black" placeholder="請填寫完整名稱" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">身分證字號 / 統編</label>
                <input type="text" value={data.clientId} onChange={e => setData(prev => ({ ...prev, clientId: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md focus:ring-2 focus:ring-black outline-none transition-all text-black" placeholder="用於合約效力" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">拍攝日期</label>
                <input type="date" value={data.date} onChange={e => setData(prev => ({ ...prev, date: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md focus:ring-2 focus:ring-black outline-none transition-all text-black" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">拍攝詳細地點</label>
                <input type="text" value={data.location} onChange={e => setData(prev => ({ ...prev, location: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md focus:ring-2 focus:ring-black outline-none transition-all text-black" placeholder="例如：某某攝影棚、外拍地點名稱" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">預計拍攝時段</label>
                <div className="relative">
                  <select value={currentTimeSlot} onChange={e => handleTimeSlotChange(e.target.value)} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md focus:ring-2 focus:ring-black outline-none appearance-none transition-all text-black">
                    {TIME_SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2 text-black">
                <CheckCircle2 className="text-slate-600" size={20} /> 服務項目與報價設定
              </h2>
              <button onClick={addService} className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-black rounded-md hover:bg-slate-200 transition-colors font-bold uppercase tracking-wider">
                <Plus size={14} /> 新增項目
              </button>
            </div>
            <div className="space-y-4">
              {data.services.map((item) => (
                <div key={item.id} className="p-4 border border-slate-100 rounded-lg bg-slate-50 relative group transition-all hover:bg-slate-100">
                  <button onClick={() => removeService(item.id)} className="absolute -top-2 -right-2 bg-white text-slate-400 p-1.5 rounded-full border border-slate-200 shadow-sm opacity-0 group-hover:opacity-100 hover:text-black transition-all"><Trash2 size={12} /></button>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-5">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">項目名稱</label>
                      <select value={item.type} onChange={e => updateService(item.id, { type: e.target.value as ServiceType })} className="w-full px-2 py-2 bg-white border border-slate-200 rounded outline-none text-sm text-black cursor-pointer">
                        {Object.values(ServiceType).map(type => <option key={type} value={type}>{type}</option>)}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">單價</label>
                      <input type="number" value={item.unitPrice} onChange={e => updateService(item.id, { unitPrice: Number(e.target.value) })} disabled={!SERVICE_CONFIGS[item.type].isCustom && !SERVICE_CONFIGS[item.type].isTfp} className="w-full px-2 py-2 bg-white border border-slate-200 rounded outline-none text-sm text-black disabled:bg-slate-50 disabled:text-slate-400" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">數量 ({item.unitLabel})</label>
                      <input type="number" min="1" value={item.quantity} onChange={e => updateService(item.id, { quantity: Number(e.target.value) })} className="w-full px-2 py-2 bg-white border border-slate-200 rounded outline-none text-sm text-black" />
                    </div>
                    <div className="md:col-span-2 text-right">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">小計</div>
                      <div className="text-sm font-bold text-black h-9 flex items-center justify-end">${(item.unitPrice * item.quantity).toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t-2 border-slate-100 flex flex-col items-end gap-3">
              <div className="flex justify-between w-full max-w-[260px] items-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">應付總金額</span>
                <span className="text-xl font-black text-black tracking-tight">${data.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-full max-w-[260px] items-center py-2 px-3 bg-slate-100 rounded-lg border border-slate-200">
                <span className="text-xs font-bold text-slate-500">前期訂金 (50%)</span>
                <span className="text-base font-bold text-black">${data.depositAmount.toLocaleString()}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Contract Preview Side */}
        <div className="contract-preview-container">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-8 md:p-12 contract-paper min-h-[1120px] text-black">
            <div className="text-center mb-10 border-b-2 border-black pb-6">
              <h1 className="text-3xl font-bold tracking-[0.2em] text-black mb-2">攝影服務委託契約書</h1>
              <p className="text-[10px] text-slate-400 tracking-[0.4em] font-medium uppercase">Kei's PhotoDesign Service Agreement</p>
            </div>
            <div className="space-y-8 leading-relaxed text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 pb-4 border-b border-slate-100">
                <p><span className="font-bold mr-2 text-slate-500">甲方（委託人）：</span> <span className="bg-slate-100 px-3 py-1 rounded inline-block min-w-[150px] font-bold text-black print:bg-slate-100">{data.clientName || '________________'}</span></p>
                <p><span className="font-bold mr-2 text-slate-500">乙方（受託人）：</span> <span className="font-bold">kei's photodesign（小Ｋ）</span></p>
              </div>
              <div>
                <h3 className="font-bold text-base border-l-4 border-black pl-3 mb-5 py-2 uppercase tracking-widest text-black">一、 委託內容與服務項目</h3>
                <table className="w-full border-collapse border-2 border-black text-center text-xs text-black">
                  <thead>
                    <tr className="bg-white">
                      <th className="border-2 border-black py-3 px-1 w-10 text-black">勾選</th>
                      <th className="border-2 border-black py-3 px-3 text-left">項目名稱</th>
                      <th className="border-2 border-black py-3 px-3">計費標準</th>
                      <th className="border-2 border-black py-3 px-3">數量 / 時數</th>
                      <th className="border-2 border-black py-3 px-3">小計 (NT$)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.services.map((item, idx) => (
                      <tr key={idx}>
                        <td className="border-2 border-black py-3 px-1 font-bold">☑</td>
                        <td className="border-2 border-black py-3 px-3 text-left font-medium">{item.type}</td>
                        <td className="border-2 border-black py-3 px-3">${item.unitPrice.toLocaleString()} / {item.unitLabel}</td>
                        <td className="border-2 border-black py-3 px-3 font-medium">{item.quantity} {item.unitLabel}</td>
                        <td className="border-2 border-black py-3 px-3 font-bold">${(item.unitPrice * item.quantity).toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr className="bg-black text-white font-bold">
                      <td colSpan={4} className="border-2 border-black py-3 px-3 text-right text-[10px] tracking-widest">應付總金額 TOTAL AMOUNT</td>
                      <td className="border-2 border-black py-3 px-3 text-base font-black">${data.totalAmount.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-black">
                  <div className="flex gap-2 items-center"><span className="font-bold text-black">• 拍攝日期:</span><span className="bg-slate-100 px-3 py-1 rounded print:bg-slate-100 font-bold">西元 {data.date.split('-')[0]} 年 {data.date.split('-')[1]} 月 {data.date.split('-')[2]} 日</span></div>
                  <div className="flex gap-2 items-center"><span className="font-bold text-black">• 預計時間:</span><span className="bg-slate-100 px-3 py-1 rounded print:bg-slate-100 font-bold">{currentTimeSlot} (共 {totalHours} 小時)</span></div>
                  <div className="md:col-span-2 flex gap-2 items-center"><span className="font-bold text-black">• 拍攝地點:</span><span className="bg-slate-100 px-3 py-1 rounded flex-1 print:bg-slate-100 font-bold">{data.location || '________________________________'}</span></div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border-2 border-black rounded-lg bg-white shadow-sm"><p className="text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">1. 前期訂金 (50%)</p><p className="text-xl font-black text-black">NT$ {data.depositAmount.toLocaleString()}</p></div>
                <div className="p-4 border-2 border-black rounded-lg bg-white shadow-sm"><p className="text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">2. 後期尾款 (50%)</p><p className="text-xl font-black text-black">NT$ {data.balanceAmount.toLocaleString()}</p></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-4 border border-slate-200 rounded-lg"><h3 className="font-bold text-sm border-b-2 border-black mb-3 pb-1 uppercase tracking-wider">三、 取消與退費規範</h3><div className="space-y-2 text-[11px] text-slate-700 font-medium"><p><span className="font-bold text-black">1. 取消預約:</span> 訂金恕不退還。</p><p><span className="font-bold text-black">2. 改期需求:</span> 需 7 日前告知。</p></div></div>
                <div className="p-4 border border-slate-200 rounded-lg"><h3 className="font-bold text-sm border-b-2 border-black mb-3 pb-1 uppercase tracking-wider">四、 著作權與交付</h3><div className="space-y-2 text-[11px] text-slate-700 font-medium"><p><span className="font-bold text-black">1. 著作權:</span> 歸乙方所有。甲方獲授權使用。</p><p><span className="font-bold text-black">2. 交付時間:</span> 拍攝後 <span className="bg-slate-100 px-1 font-bold text-black print:bg-slate-100">{data.deliveryDays}</span> 工作天內。</p></div></div>
              </div>
              <div className="mt-16 pt-12 border-t-2 border-black grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="space-y-6"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">甲方簽章 PARTY A SIGNATURE</p><div className="h-28 border-b-2 border-slate-300 bg-slate-50/50"></div><div className="space-y-3 text-[11px]"><p className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-400 font-bold uppercase tracking-widest">ID / TAX ID</span><span className="text-black font-bold">{data.clientId}</span></p></div></div>
                <div className="space-y-6"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">乙方簽章 PARTY B SIGNATURE</p><div className="h-28 flex items-end relative overflow-hidden bg-slate-50/50 border-b-2 border-slate-300"><span className="text-2xl font-serif italic font-black text-black ml-4 mb-4 relative z-10">Kei's PhotoDesign</span></div><div className="space-y-3 text-[11px]"><p className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-400 font-bold uppercase tracking-widest">DATE</span><span className="text-black font-bold">2026 / {data.date.split('-')[1]} / {data.date.split('-')[2]}</span></p></div></div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <footer className="max-w-7xl mx-auto px-4 mt-8 pb-12 text-center text-slate-400 text-[10px] no-print font-bold">&copy; 2025-2026 Kei's Photodesign Online Tool.</footer>
    </div>
  );
};

export default App;
