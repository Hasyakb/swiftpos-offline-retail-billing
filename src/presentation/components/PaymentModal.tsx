import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Banknote, CreditCard, CheckCircle2, ChevronRight, Zap, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  method: 'cash' | 'card';
  onConfirm: () => void;
}

export function PaymentModal({ isOpen, onClose, total, method, onConfirm }: PaymentModalProps) {
  const [cashReceived, setCashReceived] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const change = Math.max(0, Number(cashReceived) - total);
  const isSufficient = Number(cashReceived) >= total;

  useEffect(() => {
    if (!isOpen) {
      setCashReceived('');
      setIsProcessing(false);
      setIsDone(false);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setIsProcessing(true);
    // Simulate network latency or card processing
    await new Promise(resolve => setTimeout(resolve, method === 'card' ? 2000 : 800));
    setIsProcessing(false);
    setIsDone(true);
    // Wait a bit to show success state before closing
    setTimeout(() => {
      onConfirm();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden relative"
      >
        {/* Header */}
        <div className={cn(
          "flex items-center justify-between p-8 border-b border-slate-100",
          method === 'cash' ? "bg-emerald-50/50" : "bg-indigo-50/50"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn(
               "h-12 w-12 rounded-2xl flex items-center justify-center shadow-lg",
               method === 'cash' ? "bg-emerald-500 text-white shadow-emerald-200" : "bg-indigo-600 text-white shadow-indigo-200"
            )}>
              {method === 'cash' ? <Banknote className="h-6 w-6" /> : <CreditCard className="h-6 w-6" />}
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight text-slate-900 uppercase">
                {method} Settlement
              </h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-0.5">Finalizing Transaction</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            disabled={isProcessing}
            className="rounded-2xl p-2.5 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-slate-900"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Total Display */}
          <div className="bg-slate-50 rounded-3xl p-8 text-center relative overflow-hidden group">
            <Zap className="absolute -bottom-6 -right-6 h-24 w-24 text-slate-200 opacity-20 pointer-events-none group-hover:rotate-12 transition-transform duration-700" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Amount Due</p>
            <h2 className="text-5xl font-black text-slate-900 font-mono tracking-tighter">
              {formatCurrency(total)}
            </h2>
          </div>

          <AnimatePresence mode="wait">
            {isDone ? (
              <motion.div 
                key="done"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 space-y-4"
              >
                <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 border-4 border-emerald-50">
                  <CheckCircle2 className="h-10 w-10 animate-bounce" />
                </div>
                <div className="text-center">
                   <h4 className="text-2xl font-black text-slate-900">Payment Successful</h4>
                   <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Transaction Logged</p>
                </div>
              </motion.div>
            ) : isProcessing ? (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-10 space-y-6"
              >
                <div className="relative">
                  <Loader2 className="h-20 w-20 text-indigo-100 animate-spin" />
                  <div className={cn(
                    "absolute inset-0 flex items-center justify-center",
                    method === 'cash' ? "text-emerald-500" : "text-indigo-600"
                  )}>
                    {method === 'cash' ? <Banknote className="h-8 w-8" /> : <CreditCard className="h-8 w-8" />}
                  </div>
                </div>
                <div className="text-center">
                   <h4 className="text-xl font-black text-slate-900">
                     {method === 'card' ? 'Authenticating Card...' : 'Processing Cash...'}
                   </h4>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 animate-pulse">Contacting Gateway</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {method === 'cash' ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Cash Received</label>
                      <div className="relative group">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-black text-slate-300 group-focus-within:text-emerald-500 transition-colors">₦</span>
                        <input
                          type="number"
                          autoFocus
                          className="w-full h-20 bg-slate-50 border border-slate-100 rounded-[2rem] px-10 pl-16 text-3xl font-black text-slate-900 focus:bg-white focus:border-emerald-300 focus:outline-none focus:ring-8 focus:ring-emerald-500/5 transition-all outline-none font-mono tracking-tight"
                          value={cashReceived}
                          onChange={(e) => setCashReceived(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {[1000, 2000, 5000, 10000].map(sug => (
                        <button
                          key={sug}
                          onClick={() => setCashReceived(sug.toString())}
                          className="h-12 rounded-2xl bg-slate-50 border border-slate-100 text-slate-600 font-bold text-sm hover:bg-white hover:border-emerald-200 hover:text-emerald-600 transition-all"
                        >
                          ₦{sug.toLocaleString()}
                        </button>
                      ))}
                    </div>

                    <div className={cn(
                      "flex items-center justify-between p-6 rounded-3xl transition-all",
                      isSufficient ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-400 opacity-60"
                    )}>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest mb-1">Balance Due to Customer</p>
                        <h4 className="text-2xl font-black font-mono tracking-tighter">
                          {formatCurrency(change)}
                        </h4>
                      </div>
                      <div className={cn(
                        "h-12 w-12 rounded-2xl flex items-center justify-center",
                        isSufficient ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
                      )}>
                        <ChevronRight className="h-6 w-6" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-8 rounded-[2rem] border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-4 text-slate-400">
                      <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-100 animate-pulse">
                        <CreditCard className="h-8 w-8 text-indigo-400" />
                      </div>
                      <div className="text-center">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Insert or Tap Card</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Terminal Ready</p>
                      </div>
                    </div>
                    
                    <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Secure Transaction</p>
                      <h4 className="text-xs font-bold text-indigo-700 leading-relaxed">
                        End-to-end encrypted link established. Ready to process {formatCurrency(total)}.
                      </h4>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleConfirm}
                  disabled={method === 'cash' && !isSufficient}
                  className={cn(
                    "w-full h-20 rounded-[2rem] flex items-center justify-center gap-3 font-black text-sm uppercase tracking-[0.2em] transition-all shadow-2xl interactive-button",
                    method === 'cash' 
                      ? "bg-emerald-500 text-white shadow-emerald-100 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none" 
                      : "bg-slate-900 text-white shadow-slate-200 hover:bg-black"
                  )}
                >
                  Confirm & Finalize
                  <ChevronRight className="h-5 w-5 opacity-40" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
