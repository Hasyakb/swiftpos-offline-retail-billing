import React, { useState } from 'react';
import { X, Save, Barcode, Scan, Package2, DollarSign, Fingerprint, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { type Product } from '../../domain/entities';
import { ProductRepository } from '../../data/repositories';
import { BarcodeScanner } from './BarcodeScanner';
import { cn } from '../../lib/utils';

interface ProductFormProps {
  product?: Product;
  onSave: () => void;
  onClose: () => void;
}

export function ProductForm({ product, onSave, onClose }: ProductFormProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [formData, setFormData] = useState<Partial<Product>>(
    product || {
      name: '',
      barcode: '',
      price: 0,
      stock: 0,
      category: '',
      createdAt: Date.now()
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.barcode) {
      alert('Name and Barcode are required');
      return;
    }

    await ProductRepository.save(formData as Product);
    onSave();
    onClose();
  };

  const handleScan = (barcode: string) => {
    setFormData({ ...formData, barcode });
    setIsScanning(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-xl rounded-3xl bg-white shadow-2xl relative overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-100 p-8 bg-slate-50/50">
          <div className="flex items-center gap-4">
             <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                <Package2 className="h-5 w-5" />
             </div>
             <div>
                <h3 className="text-xl font-black tracking-tight text-slate-900">
                  {product ? 'Modify SKU' : 'New Catalog Entry'}
                </h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Inventory Management</p>
             </div>
          </div>
          <button 
            onClick={onClose} 
            className="rounded-2xl p-2.5 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-slate-900"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-auto max-h-[70vh] no-scrollbar">
          <div className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">
                <Package2 className="h-3 w-3" />
                Product Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Premium Coffee Beans"
                className="w-full h-14 rounded-2xl bg-slate-50 border border-slate-100 px-6 text-sm font-bold placeholder:text-slate-300 focus:bg-white focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">
                <Fingerprint className="h-3 w-3" />
                Hardware Identifier
              </label>
              <div className="flex gap-4">
                <div className="relative flex-1 group">
                  <Barcode className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    required
                    className="w-full h-14 rounded-2xl bg-slate-50 border border-slate-100 pl-14 pr-6 text-sm font-mono font-bold focus:bg-white focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="Scan or type code"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsScanning(true)}
                  className="h-14 aspect-square flex items-center justify-center rounded-2xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all interactive-button shadow-sm"
                  title="Initialize Camera OCR"
                >
                  <Scan className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">
                  <DollarSign className="h-3 w-3" />
                  Retail Valuation
                </label>
                <div className="relative group">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-sm font-black text-slate-300 group-focus-within:text-indigo-500 transition-colors">₦</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full h-14 rounded-2xl bg-slate-50 border border-slate-100 pl-10 pr-6 text-sm font-mono font-bold focus:bg-white focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">
                  <Layers className="h-3 w-3" />
                  Stock Quantities
                </label>
                <input
                  type="number"
                  required
                  className="w-full h-14 rounded-2xl bg-slate-50 border border-slate-100 px-6 text-sm font-mono font-bold focus:bg-white focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">
                Catalog Tag (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Beverages, Electronics"
                className="w-full h-14 rounded-2xl bg-slate-50 border border-slate-100 px-6 text-sm font-bold focus:bg-white focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="flex w-full h-16 items-center justify-center gap-3 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase tracking-widest hover:bg-black transition-all shadow-2xl shadow-slate-200 interactive-button"
            >
              <Save className="h-5 w-5 opacity-40" />
              {product ? 'Synchronize Updates' : 'Commit to Ledger'}
            </button>
          </div>
        </form>
      </motion.div>

      <AnimatePresence>
        {isScanning && (
          <BarcodeScanner 
            onScan={handleScan} 
            onClose={() => setIsScanning(false)} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
