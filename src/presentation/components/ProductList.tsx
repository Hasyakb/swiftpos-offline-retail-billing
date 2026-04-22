import { useState, useEffect } from 'react';
import { Search, Plus, Barcode, Trash2, Edit2, Package2, Filter, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductRepository } from '../../data/repositories';
import { type Product } from '../../domain/entities';
import { formatCurrency, cn } from '../../lib/utils';

interface ProductListProps {
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
  onSelectItem?: (product: Product) => void;
  refreshKey?: number;
}

export function ProductList({ onAddProduct, onEditProduct, onSelectItem, refreshKey }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadProducts = async () => {
    const data = await ProductRepository.search(searchQuery);
    setProducts(data);
  };

  useEffect(() => {
    loadProducts();
  }, [searchQuery, refreshKey]);

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await ProductRepository.delete(id);
      loadProducts();
    }
  };

  return (
    <div className="flex h-full flex-col gap-6 p-8">
      {/* Action Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-1 bento-card border-none bg-slate-100/50 backdrop-blur-sm">
        <div className="relative flex-1 group w-full">
          <Search className="absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="Search catalog by name or barcode..."
            className="w-full h-14 rounded-2xl bg-white border border-slate-200/60 pl-14 pr-6 text-sm font-medium focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto px-2">
            <button 
              id="btn-inventory-filters"
              onClick={() => alert('Filter module coming in next update!')}
              className="h-14 px-5 rounded-2xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600 hover:border-indigo-100 transition-all interactive-button flex items-center gap-2"
            >
               <Filter className="h-4 w-4" />
               <span className="text-xs font-bold uppercase tracking-wider">Filters</span>
            </button>
            <button
              id="btn-add-product"
              onClick={onAddProduct}
              className="h-14 flex-1 md:flex-none flex items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-8 text-white font-bold text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all interactive-button"
            >
              <Plus className="h-5 w-5" />
              <span>Create Product</span>
            </button>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="flex-1 bento-card overflow-hidden flex flex-col">
        <div className="overflow-auto no-scrollbar flex-1">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead>
              <tr className="sticky top-0 z-20 bg-white/80 backdrop-blur-md">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Identity</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Barcode</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Valuation</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50">Availability</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-50 text-right">Options</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {products.map((product, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={product.id} 
                    className="group hover:bg-slate-50/80 cursor-pointer transition-colors relative"
                    onClick={() => onSelectItem?.(product)}
                  >
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                           <Package2 className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 tracking-tight">{product.name}</div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{product.category || 'Retail Goods'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className="flex items-center gap-2.5 font-mono text-sm text-slate-500 bg-slate-50 w-fit px-3 py-1.5 rounded-lg border border-slate-100">
                        <Barcode className="h-3.5 w-3.5 opacity-40" />
                        {product.barcode}
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className="font-black text-slate-900 font-mono text-lg">
                        {formatCurrency(product.price)}
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50">
                      <div className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider border",
                        product.stock <= 5 
                          ? "bg-rose-50 text-rose-600 border-rose-100" 
                          : "bg-emerald-50 text-emerald-600 border-emerald-100"
                      )}>
                        <div className={cn("h-1.5 w-1.5 rounded-full", product.stock <= 5 ? "bg-rose-500" : "bg-emerald-500")} />
                        {product.stock} Units
                      </div>
                    </td>
                    <td className="px-8 py-6 border-b border-slate-50 text-right">
                      <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); onEditProduct(product); }}
                          className="h-9 w-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-white hover:text-indigo-600 shadow-sm border border-transparent hover:border-slate-100 transition-all"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(product.id!); }}
                          className="h-9 w-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-white hover:text-rose-600 shadow-sm border border-transparent hover:border-slate-100 transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="h-9 w-9 flex items-center justify-center text-slate-300">
                           <ChevronRight className="h-4 w-4" />
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {products.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-slate-400">
              <Package2 className="h-16 w-16 opacity-10 mb-4" />
              <p className="text-sm font-medium tracking-tight">Search query yielded no matches.</p>
            </div>
          )}
        </div>
        
        {/* Footer info */}
        <div className="px-8 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Live Catalog Syncing</span>
            <div className="flex items-center gap-4">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{products.length} Products listed</span>
            </div>
        </div>
      </div>
    </div>
  );
}
