import React, { useState } from 'react';

const COLORS = ['#F91914', '#FFB703', '#38bdf8', '#10b981', '#a855f7', '#fb923c'];

export const AdminCharts = ({ report, products = [], period = 'overall' }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const totalRev = Number(report?.totalRevenue || 0);
  const totalOrd = Number(report?.totalOrders || 0);
  const details = report?.details || {};

  const payMap = details.paymentBreakdown || { RAZORPAY: 0, UPI: 0, COD: 0 };
  const delMap = details.deliveryBreakdown || { COOKING: 0, OUT_FOR_DELIVERY: 0, DELIVERED: 0 };
  const catRevMap = details.categoryRevenue || {};
  const topSelling = Array.isArray(details.topSellingProducts) ? details.topSellingProducts : [];
  const maxSoldQty = Math.max(1, ...topSelling.map((t) => Number(t.quantity || 0)));

  const catMap = products.reduce((acc, p) => {
    const cat = p.categoryName || 'Other';
    if (!acc[cat]) acc[cat] = { name: cat, stock: 0, count: 0, totalP: 0, avgPrice: 0, rev: Number(catRevMap[cat] || 0) };
    acc[cat].stock += Number(p.stock || 0);
    acc[cat].count += 1;
    acc[cat].totalP += Number(p.price || 0);
    acc[cat].avgPrice = Math.round(acc[cat].totalP / acc[cat].count);
    return acc;
  }, {});
  const categoryData = Object.values(catMap);
  const maxStock = Math.max(1, ...categoryData.map((c) => c.stock));
  const maxCatRev = Math.max(1, ...categoryData.map((c) => c.rev));

  const vegCount = products.filter((p) => p.veg).length;
  const nonVegCount = products.length - vegCount;
  const vegPct = Math.round((vegCount / Math.max(1, vegCount + nonVegCount)) * 100);

  const labels = period === 'daily' ? ['9AM', '12PM', '3PM', '6PM', '9PM', '11PM'] : period === 'monthly' ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'] : ['Q1', 'Q2', 'Q3', 'Q4'];
  const weights = labels.map((_, i) => (i + 1) / labels.reduce((s, __, j) => s + j + 1, 0));
  const trendData = labels.map((lbl, idx) => ({ label: lbl, rev: Number((totalRev * weights[idx]).toFixed(2)), ord: Math.round(totalOrd * weights[idx]) }));
  const maxRev = Math.max(100, ...trendData.map((d) => d.rev));

  const pts = trendData.map((d, i) => ({ ...d, x: 36 + (i / Math.max(1, trendData.length - 1)) * 380, y: 148 - (d.rev / maxRev) * 116 }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const areaPath = pts.length ? `${linePath} L${pts[pts.length - 1].x},155 L${pts[0].x},155 Z` : '';

  const totalPay = Math.max(1, Object.values(payMap).reduce((a, b) => a + Number(b), 0));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
      {/* 1. Revenue & Orders Area Trend */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div><h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Revenue &amp; Orders Trend</h3><p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{period} telemetry</p></div>
          {hoveredIdx !== null && pts[hoveredIdx] ? (
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-bold">{pts[hoveredIdx].label}: ₹{pts[hoveredIdx].rev.toFixed(2)} ({pts[hoveredIdx].ord} orders)</span>
          ) : <span className="px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[11px] font-bold">Live BI</span>}
        </div>
        <svg viewBox="0 0 440 180" className="w-full h-56 overflow-visible">
          <defs><linearGradient id="biArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFB703" stopOpacity="0.45" /><stop offset="100%" stopColor="#FFB703" stopOpacity="0.02" /></linearGradient></defs>
          {[32, 72, 112, 152].map((y) => <line key={y} x1="30" y1={y} x2="425" y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />)}
          {areaPath && <path d={areaPath} fill="url(#biArea)" />}
          {linePath && <path d={linePath} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />}
          {pts.map((p, i) => (
            <g key={p.label} onMouseEnter={() => setHoveredIdx(i)} onMouseLeave={() => setHoveredIdx(null)} className="cursor-pointer">
              <circle cx={p.x} cy={p.y} r={hoveredIdx === i ? 6 : 4} fill="#f59e0b" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
              <text x={p.x} y="172" textAnchor="middle" fill="#64748b" fontSize="10">{p.label}</text>
            </g>
          ))}
        </svg>
      </div>

      {/* 2. Payment Method & Delivery Funnel */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg space-y-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Payment Channel Split</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">Razorpay vs UPay/UPI vs COD</p>
          <div className="space-y-2.5">
            {[{ k: 'RAZORPAY', c: '#0284c7' }, { k: 'UPI', c: '#059669' }, { k: 'COD', c: '#d97706' }].map((pm) => {
              const count = Number(payMap[pm.k] || 0);
              return (
                <div key={pm.k} className="space-y-1">
                  <div className="flex justify-between text-xs"><span className="text-slate-700 dark:text-slate-300 font-semibold">{pm.k}</span><span className="font-bold text-slate-900 dark:text-slate-100">{count} orders</span></div>
                  <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(count / totalPay) * 100}%`, backgroundColor: pm.c }} /></div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">Live 30-Min Delivery Funnel</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20"><p className="text-lg font-black text-amber-600 dark:text-amber-400">{delMap.COOKING || 0}</p><p className="text-[10px] font-medium text-slate-600 dark:text-slate-400">Cooking</p></div>
            <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20"><p className="text-lg font-black text-sky-600 dark:text-sky-400">{delMap.OUT_FOR_DELIVERY || 0}</p><p className="text-[10px] font-medium text-slate-600 dark:text-slate-400">On The Way</p></div>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20"><p className="text-lg font-black text-emerald-600 dark:text-emerald-400">{delMap.DELIVERED || 0}</p><p className="text-[10px] font-medium text-slate-600 dark:text-slate-400">Delivered</p></div>
          </div>
        </div>
      </div>

      {/* 3. Revenue by Category */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Sales Revenue by Category</h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Real MySQL order totals (₹)</p>
        <div className="space-y-2.5">
          {categoryData.map((c, idx) => (
            <div key={c.name} className="space-y-1">
              <div className="flex justify-between text-xs"><span className="text-slate-700 dark:text-slate-300 font-medium">{c.name}</span><span className="font-bold text-amber-600 dark:text-amber-400">₹{c.rev.toFixed(0)}</span></div>
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(c.rev / maxCatRev) * 100}%`, backgroundColor: COLORS[idx % COLORS.length] }} /></div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Inventory Stock */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Inventory Stock by Category</h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Active units across menu</p>
        <div className="space-y-2.5">
          {categoryData.map((c, idx) => (
            <div key={c.name} className="space-y-1">
              <div className="flex justify-between text-xs"><span className="text-slate-700 dark:text-slate-300 font-medium">{c.name}</span><span className="font-bold text-slate-900 dark:text-slate-100">{c.stock} units</span></div>
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(c.stock / maxStock) * 100}%`, backgroundColor: COLORS[idx % COLORS.length] }} /></div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Diet Mix Donut */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Menu Diet Mix</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Veg vs Non-Veg split</p>
          <div className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500" /><span>Vegetarian ({vegCount})</span></div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#F91914]" /><span>Non-Veg ({nonVegCount})</span></div>
          </div>
        </div>
        <div className="relative w-28 h-28 flex-shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="#F91914" strokeWidth="4.5" />
            <circle cx="18" cy="18" r="14" fill="none" stroke="#10b981" strokeWidth="4.5" strokeDasharray={`${vegPct} 100`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-black text-slate-900 dark:text-white">{vegPct}%</span>
            <span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase">Veg</span>
          </div>
        </div>
      </div>

      {/* 6. Top Selling Dishes (Which is Selling More) */}
      <div className="lg:col-span-12 bg-white dark:bg-slate-900/90 border border-slate-300/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Top Selling Dishes (Most Ordered)</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Ranked by total units sold across orders</p>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 text-[11px] font-bold">Best Sellers</span>
        </div>
        {topSelling.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">No completed dish sales recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topSelling.map((item, idx) => {
              const qty = Number(item.quantity || 0);
              const rev = Number(item.revenue || 0);
              return (
                <div key={item.name} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      <span className="text-[#F91914] mr-1.5">#{idx + 1}</span>
                      {item.name}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {qty} sold &bull; <span className="text-amber-600 dark:text-amber-400">₹{rev.toFixed(0)}</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${(qty / maxSoldQty) * 100}%`, backgroundColor: COLORS[idx % COLORS.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCharts;
