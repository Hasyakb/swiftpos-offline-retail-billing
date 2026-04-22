import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Trash2, Minus, Plus, CreditCard, Banknote, Scan, X, Bluetooth, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { type Product } from '../../domain/entities';
import { formatCurrency } from '../../lib/utils';
import { useCart } from '../hooks/useCart';
import { BarcodeScanner } from './BarcodeScanner';
import { PaymentModal } from './PaymentModal';
import { ProductRepository } from '../../data/repositories';
import { PrinterService } from '../../services/printerService';
import { cn } from '../../lib/utils';

interface BillingScreenProps {
  onCheckoutComplete: () => void;
}

export function BillingScreen({ onCheckoutComplete }: BillingScreenProps) {
  const { 
    items, 
    addItem, 
    removeItem, 
    updateQuantity, 
    subtotal, 
    discount, 
    setDiscount, 
    total, 
    checkout,
    clearCart
  } = useCart();

  const [isScanning, setIsScanning] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showScannerHelp, setShowScannerHelp] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | null>(null);
  const scannerBuffer = useRef<string>('');
  const lastKeyTime = useRef<number>(0);

  // Keyboard wedge listener for Bluetooth scanners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      const currentTime = Date.now();
      if (currentTime - lastKeyTime.current > 50) {
        scannerBuffer.current = '';
      }
      
      lastKeyTime.current = currentTime;

      if (e.key === 'Enter') {
        if (scannerBuffer.current.length > 2) {
          handleBarcodeScan(scannerBuffer.current);
          scannerBuffer.current = '';
        }
      } else if (e.key.length === 1) {
        scannerBuffer.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleBarcodeScan = async (barcode: string) => {
    const product = await ProductRepository.getByBarcode(barcode);
    if (product) {
      if (product.stock <= 0) {
        alert('Product out of stock!');
        return;
      }
      addItem(product);
    } else {
      alert(`Product with barcode ${barcode} not found.`);
    }
  };

  const handleCheckout = async (method: 'cash' | 'card') => {
    if (items.length === 0) {
      alert('Your cart is empty. Please add some products before checking out.');
      return;
    }
    setPaymentMethod(method);
  };

  const handlePaymentConfirm = async () => {
    if (!paymentMethod) return;
    
    try {
      setIsCheckingOut(true);
      const sale = await checkout(paymentMethod);
      
      if (localStorage.getItem('auto_print') === 'true') {
        PrinterService.printReceipt(sale).catch(e => console.error('Auto-print failed:', e));
      }
      
      setPaymentMethod(null);
      onCheckoutComplete();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Checkout failed');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="flex h-full gap-6 p-8">
      {/* Items Section */}
      <div className="flex flex-1 flex-col bento-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Order Receipt</h2>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{items.length} items in cart</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowScannerHelp(true)}
              className="flex items-center gap-3 px-4 py-2 border border-indigo-100 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 transition-all interactive-button"
            >
              <Bluetooth className={cn("h-3.5 w-3.5", true && "animate-pulse")} />
              <span className="text-[11px] font-bold uppercase tracking-wider">Scanner On</span>
            </button>
            <div className="h-6 w-px bg-slate-100" />
            <button
              onClick={clearCart}
              className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
              title="Clear Cart"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 no-scrollbar">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full flex-col items-center justify-center text-slate-300"
              >
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-indigo-500/10 blur-3xl rounded-full" />
                  <ShoppingCart className="h-20 w-20 relative opacity-40 drop-shadow-sm" />
                </div>
                <h3 className="text-lg font-semibold text-slate-400 tracking-tight">Cart is empty</h3>
                <p className="text-sm mt-1 mb-8 max-w-[200px] text-center text-slate-400">Ready to scan items or pick from products menu.</p>
                <button 
                  onClick={() => setIsScanning(true)}
                  className="group flex items-center gap-3 bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 interactive-button"
                >
                  <Scan className="h-4 w-4" />
                  Launch Camera Scanner
                  <ChevronRight className="h-4 w-4 opacity-40 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </motion.div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={item.id} 
                    className="group relative flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/20 p-5 hover:bg-white hover:border-slate-200 transition-all duration-300"
                  >
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-800 tracking-tight">{item.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                         <span className="text-xs font-medium text-slate-400 p-1 bg-slate-100 rounded-md">ID: {item.barcode}</span>
                         <span className="text-xs font-bold text-indigo-500">{formatCurrency(item.price)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-8">
                      <div className="flex items-center gap-3 bg-white border border-slate-100 rounded-xl p-1 shadow-sm">
                        <button
                          onClick={() => updateQuantity(item.id!, item.quantity - 1)}
                          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center font-bold font-mono text-slate-700">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id!, item.quantity + 1)}
                          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <div className="w-24 text-right font-black text-slate-900 font-mono">
                        {formatCurrency(item.price * item.quantity)}
                      </div>
                      
                      <button
                        onClick={() => removeItem(item.id!)}
                        className="h-10 w-10 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Summary Section */}
      <div className="flex w-[420px] flex-col gap-6">
        <div className="bento-card p-8 flex flex-col justify-between h-[340px] relative overflow-hidden">
           <Zap className="absolute -top-10 -right-10 h-40 w-40 text-slate-50 opacity-10" />
           
           <div>
             <div className="flex items-center gap-2 mb-6">
               <div className="h-2 w-2 rounded-full bg-indigo-500" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Order Summary</span>
             </div>
             
             <div className="space-y-4">
               <div className="flex justify-between items-center text-sm font-semibold text-slate-500">
                 <span>Subtotal</span>
                 <span className="font-mono">{formatCurrency(subtotal)}</span>
               </div>
               
               <div className="flex justify-between items-center">
                 <span className="text-sm font-semibold text-slate-500">Active Discount</span>
                 <div className="flex items-center bg-emerald-50 border border-emerald-100 rounded-xl px-1 py-1">
                    <input
                      type="number"
                      className="w-16 bg-transparent px-2 text-right text-xs font-bold text-emerald-700 outline-none"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                    />
                    <span className="text-[10px] font-black text-emerald-400 pr-2">OFF</span>
                 </div>
               </div>
             </div>
           </div>

           <div className="pt-6 border-t border-slate-100 mt-auto">
             <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Payable</p>
                  <h3 className="text-4xl font-black tracking-tighter text-slate-900 font-mono">
                    {formatCurrency(total)}
                  </h3>
                </div>
                <div className="h-12 w-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                  <CreditCard className="h-6 w-6" />
                </div>
             </div>
           </div>
        </div>

        <div className="bento-card p-1.5 flex flex-col gap-1.5 flex-1 bg-slate-50">
          <button
            id="btn-checkout-cash"
            onClick={() => handleCheckout('cash')}
            className={cn(
              "group flex-1 flex items-center justify-between rounded-[calc(1.5rem-0.375rem)] bg-white p-6 border border-slate-100 shadow-sm hover:border-emerald-200 transition-all interactive-button",
              (items.length === 0 || isCheckingOut) && "opacity-60 grayscale-[0.5] cursor-not-allowed"
            )}
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                 <Banknote className="h-6 w-6" />
              </div>
              <div className="text-left">
                <span className="block font-black text-slate-900 tracking-tight">CASH SETTLEMENT</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Normal Transaction</span>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-200 group-hover:text-emerald-400 transition-colors" />
          </button>

          <button
            id="btn-checkout-card"
            onClick={() => handleCheckout('card')}
            className={cn(
              "group flex-1 flex items-center justify-between rounded-[calc(1.5rem-0.375rem)] bg-slate-900 p-6 shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all interactive-button",
              (items.length === 0 || isCheckingOut) && "opacity-60 grayscale-[0.5] cursor-not-allowed"
            )}
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                 <CreditCard className="h-6 w-6" />
              </div>
              <div className="text-left">
                <span className="block font-black text-white tracking-tight">CARD PAYMENT</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Secure Processor</span>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-white transition-colors" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showScannerHelp && (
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
              className="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-6 bg-indigo-600 text-white">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Bluetooth className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Scanner Hub</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Connection Utility</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowScannerHelp(false)}
                  className="rounded-xl p-2 hover:bg-white/20 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              <div className="p-8 space-y-8">
                <div className="space-y-6">
                  <div className="flex gap-5">
                    <div className="text-xl font-black text-indigo-100 select-none">01</div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">Pair with OS</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">Connect your handheld scanner or phone to your computer's Bluetooth settings as an 'HID Keyboard'.</p>
                    </div>
                  </div>
                  <div className="flex gap-5">
                    <div className="text-xl font-black text-indigo-100 select-none">02</div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">Enable Wedge Mode</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">Ensure your scanner app is in 'Keyboard' mode. This allows it to stream text directly into SwiftPOS.</p>
                    </div>
                  </div>
                  <div className="flex gap-5">
                    <div className="text-xl font-black text-indigo-100 select-none">03</div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">Ready to Capture</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">Whenever you reside on the Terminal screen, simply scan a barcode. SwiftPOS auto-captures input.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <span className="text-xs font-bold text-emerald-700 tracking-tight">Active link is stable and listening.</span>
                </div>

                <button 
                  onClick={() => setShowScannerHelp(false)}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all interactive-button shadow-lg shadow-slate-100"
                >
                  Confirm Configuration
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isScanning && (
          <BarcodeScanner 
            onScan={handleBarcodeScan} 
            onClose={() => setIsScanning(false)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paymentMethod && (
          <PaymentModal 
            isOpen={!!paymentMethod}
            method={paymentMethod}
            total={total}
            onClose={() => setPaymentMethod(null)}
            onConfirm={handlePaymentConfirm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
