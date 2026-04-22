import { useState, useEffect } from 'react';
import { History, Calendar, CreditCard, Banknote, Package, Printer, ChevronRight, Search, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaleRepository } from '../../data/repositories';
import { type Sale } from '../../domain/entities';
import { formatCurrency, cn } from '../../lib/utils';
import { format } from 'date-fns';
import { PrinterService } from '../../services/printerService';

export function SalesHistory() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadSales = async () => {
      const data = await SaleRepository.getAll();
      setSales(data.sort((a, b) => b.timestamp - a.timestamp));
    };
    loadSales();
  }, []);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const filteredSales = sales.filter(sale => 
    String(sale.id).toLowerCase().includes(searchQuery.toLowerCase()) ||
    sale.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex h-full flex-col gap-6 p-8">
      {/* Stats Rail */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bento-card p-6 flex items-center justify-between overflow-hidden relative group">
           <TrendingUp className="absolute -right-6 -bottom-6 h-24 w-24 text-emerald-500/10 group-hover:scale-110 transition-transform duration-500" />
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Gross Revenue</p>
              <h3 className="text-2xl font-black tracking-tighter text-slate-900 font-mono">
                {formatCurrency(totalRevenue)}
              </h3>
           </div>
           <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
              <TrendingUp className="h-6 w-6" />
           </div>
        </div>

        <div className="bento-card p-6 flex items-center justify-between overflow-hidden relative group">
           <Package className="absolute -right-6 -bottom-6 h-24 w-24 text-indigo-500/10 group-hover:scale-110 transition-transform duration-500" />
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total Orders</p>
              <h3 className="text-2xl font-black tracking-tighter text-slate-900 font-mono">
                {sales.length}
              </h3>
           </div>
           <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
              <History className="h-6 w-6" />
           </div>
        </div>

        <div className="bento-card p-6 flex items-center justify-between overflow-hidden relative group">
           <Banknote className="absolute -right-6 -bottom-6 h-24 w-24 text-amber-500/10 group-hover:scale-110 transition-transform duration-500" />
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Store Performance</p>
              <h3 className="text-2xl font-black tracking-tighter text-slate-900 font-mono">
                Optimal
              </h3>
           </div>
           <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
              <Zap className="h-6 w-6" />
           </div>
        </div>
      </div>

      {/* Sales List Header */}
      <div className="flex items-center justify-between gap-4 p-1 bento-card border-none bg-slate-100/50">
        <div className="relative flex-1 group w-full">
          <Search className="absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="Search transactions by ID or item name..."
            className="w-full h-14 rounded-2xl bg-white border border-slate-200/60 pl-14 pr-6 text-sm font-medium focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 bento-card overflow-hidden flex flex-col">
        <div className="overflow-auto no-scrollbar flex-1">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead>
              <tr className="sticky top-0 z-20 bg-white/80 backdrop-blur-md">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Timeline</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Complexity</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Settlement</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Value</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filteredSales.map((sale, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    key={sale.id} 
                    className="group hover:bg-slate-50/80 transition-colors relative"
                  >
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                           <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 tracking-tight">
                            {format(sale.timestamp, 'MMM dd, yyyy')}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                            {format(sale.timestamp, 'hh:mm a')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50 text-sm font-medium text-slate-600">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400">
                          {sale.items.length}
                        </div>
                        <span className="font-bold tracking-tight">SKU Items</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider border",
                        sale.paymentMethod === 'cash' 
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                          : "bg-indigo-50 text-indigo-600 border-indigo-100"
                      )}>
                        {sale.paymentMethod === 'cash' ? <Banknote className="h-3 w-3" /> : <CreditCard className="h-3 w-3" />}
                        {sale.paymentMethod}
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className="font-black text-slate-900 font-mono text-lg tracking-tighter">
                        {formatCurrency(sale.total)}
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50 text-right">
                      <button 
                        onClick={() => PrinterService.printReceipt(sale)}
                        className="h-11 px-5 flex ml-auto items-center justify-center gap-3 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-sm border border-slate-200 hover:border-indigo-200 hover:text-indigo-600 transition-all interactive-button"
                      >
                        <Printer className="h-4 w-4" />
                        Print Receipt
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredSales.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-slate-400">
              <History className="h-16 w-16 opacity-10 mb-4" />
              <p className="text-sm font-medium tracking-tight">Search query yielded no historical matches.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Zap(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
