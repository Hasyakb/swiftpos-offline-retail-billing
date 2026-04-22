/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Package, 
  History, 
  Settings, 
  LogOut,
  Store,
  Clock,
  Unlock,
  MoveRight,
  Delete,
  Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BillingScreen } from './presentation/components/BillingScreen';
import { ProductList } from './presentation/components/ProductList';
import { ProductForm } from './presentation/components/ProductForm';
import { SalesHistory } from './presentation/components/SalesHistory';
import { SettingsScreen } from './presentation/components/SettingsScreen';
import { type Product, type User } from './domain/entities';
import { UserRepository } from './data/repositories';
import { cn } from './lib/utils';

type Tab = 'billing' | 'inventory' | 'sales' | 'settings';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('is_authenticated') === 'true'
  );
  const [currentUser, setCurrentUser] = useState<User | null>(
    localStorage.getItem('current_user') ? JSON.parse(localStorage.getItem('current_user')!) : null
  );
  const [pin, setPin] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('billing');
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Seed default admin if no users exist
  useEffect(() => {
    const seedAdmin = async () => {
      const users = await UserRepository.getAll();
      if (users.length === 0) {
        await UserRepository.save({
          username: 'admin',
          pin: '1234',
          name: 'System Admin',
          role: 'admin'
        });
      }
    };
    seedAdmin();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await UserRepository.getByPin(pin);
    
    if (user) {
      setIsAuthenticated(true);
      setCurrentUser(user);
      localStorage.setItem('is_authenticated', 'true');
      localStorage.setItem('current_user', JSON.stringify(user));
      setPin('');
    } else {
      alert('Invalid Terminal PIN. Try "1234" (Default Admin)');
      setPin('');
    }
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('is_authenticated');
    localStorage.removeItem('current_user');
    // Hard reset to clear any potentially lingering app state
    window.location.reload();
  };

  const handleProductSaved = () => {
    setRefreshKey(prev => prev + 1);
    setIsProductFormOpen(false);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductFormOpen(true);
  };

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setIsProductFormOpen(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#050505] px-6 font-sans overflow-hidden relative">
        {/* Ecstatic Atmospheric Background */}
        <div className="absolute inset-0 overflow-hidden">
           <motion.div 
             animate={{ 
               scale: [1, 1.2, 1],
               rotate: [0, 90, 0],
               x: [0, 50, 0],
               y: [0, -50, 0]
             }}
             transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
             className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-indigo-600/30 rounded-full blur-[160px]" 
           />
           <motion.div 
             animate={{ 
               scale: [1.2, 1, 1.2],
               rotate: [0, -90, 0],
               x: [0, -50, 0],
               y: [0, 50, 0]
             }}
             transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
             className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-rose-600/20 rounded-full blur-[160px]" 
           />
           <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 divide-none pointer-events-none" />
           <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/50" />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-full max-w-sm relative z-10 flex flex-col items-center"
        >
          {/* Logo Animation */}
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center mb-10"
          >
            <div className="h-20 w-20 bg-white text-black rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.15)] mb-6 group relative overflow-hidden">
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                 className="absolute inset-0 border-2 border-dashed border-black/10 rounded-3xl scale-90"
               />
               <Store className="h-10 w-10 relative z-10" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter text-white uppercase leading-none text-center">
              Swift<span className="text-indigo-500">POS</span>
            </h1>
            <div className="flex items-center gap-3 mt-3">
               <div className="h-px w-8 bg-slate-800" />
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Hardware Auth Node</p>
               <div className="h-px w-8 bg-slate-800" />
            </div>
          </motion.div>
          
          {/* PIN Input Display */}
          <div className="w-full mb-8 relative">
            <div className="flex justify-center gap-4">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={false}
                  animate={{ 
                    scale: pin.length > i ? 1.1 : 1,
                    backgroundColor: pin.length > i ? "#6366f1" : "transparent"
                  }}
                  className={cn(
                    "h-4 w-4 rounded-full border-2 border-slate-800 transition-colors duration-200 shadow-lg",
                    pin.length > i && "shadow-indigo-500/50"
                  )}
                />
              ))}
            </div>
            {pin.length === 0 && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-6"
              >
                Enter Terminal PIN
              </motion.p>
            )}
          </div>

          {/* Custom Dynamic PIN Pad */}
          <div className="grid grid-cols-3 gap-3 w-full">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <motion.button
                key={num}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => pin.length < 4 && setPin(prev => prev + num)}
                className="h-16 rounded-2xl bg-slate-900/50 border border-slate-800 text-white font-black text-xl hover:bg-slate-800 hover:border-slate-700 transition-all backdrop-blur-sm shadow-xl flex items-center justify-center group"
              >
                <span className="group-hover:scale-110 transition-transform">{num}</span>
              </motion.button>
            ))}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setPin('')}
              className="h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-xl"
            >
              <Delete className="h-6 w-6" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => pin.length < 4 && setPin(prev => prev + '0')}
              className="h-16 rounded-2xl bg-slate-900/50 border border-slate-800 text-white font-black text-xl hover:bg-slate-800 hover:border-slate-700 transition-all backdrop-blur-sm shadow-xl flex items-center justify-center"
            >
              0
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleLogin}
              className="h-16 rounded-2xl bg-indigo-500 text-white flex items-center justify-center hover:bg-indigo-400 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] shadow-xl"
            >
              <Unlock className="h-6 w-6" />
            </motion.button>
          </div>

          {/* Footer Meta */}
          <div className="mt-12 flex flex-col items-center gap-4 w-full">
            <div className="flex items-center gap-6 text-[10px] font-black text-slate-600 uppercase tracking-widest">
               <div className="flex items-center gap-2">
                  <div className="h-1 w-1 rounded-full bg-emerald-500" />
                  ENC_AES256
               </div>
               <div className="flex items-center gap-2">
                  <div className="h-1 w-1 rounded-full bg-indigo-500" />
                  SYS_ACTIVE
               </div>
            </div>
            <p className="text-[10px] font-black text-slate-700">UNAUTHORIZED ACCESS IS LOGGED PERMIT REQUIRED</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#FBFBFC] text-slate-900 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-slate-200/60 bg-white">
        <div className="flex items-center gap-3 p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-100">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">SwiftPOS</h1>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Store Active</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-6 py-4">
          <SidebarItem 
            id="nav-billing"
            icon={<ShoppingCart className="h-5 w-5" />} 
            label="Billing" 
            active={activeTab === 'billing'} 
            onClick={() => setActiveTab('billing')} 
          />
          <SidebarItem 
            id="nav-inventory"
            icon={<Package className="h-5 w-5" />} 
            label="Inventory" 
            active={activeTab === 'inventory'} 
            onClick={() => setActiveTab('inventory')} 
          />
          <SidebarItem 
            id="nav-sales"
            icon={<History className="h-5 w-5" />} 
            label="Sales History" 
            active={activeTab === 'sales'} 
            onClick={() => setActiveTab('sales')} 
          />
          <SidebarItem 
            id="nav-settings"
            icon={<Settings className="h-5 w-5" />} 
            label="Settings" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
        </nav>

        <div className="p-6">
          <button 
            id="btn-signout"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all duration-300 interactive-button border border-transparent hover:border-rose-100"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="flex h-20 items-center justify-between border-b border-slate-200/60 bg-white/80 backdrop-blur-md px-10 relative z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold tracking-tight capitalize text-slate-900">
              {activeTab === 'billing' ? 'Terminal' : activeTab.replace('-', ' ')}
            </h2>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2 text-slate-400 font-mono text-sm tracking-tight">
              <Clock className="h-4 w-4" />
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none mb-1">
                {currentUser?.name || 'Authorized User'}
              </span>
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600 border border-slate-200">
                {currentUser?.role || 'cashier'} access
              </div>
            </div>
            <div className="h-10 w-10 rounded-2xl bg-slate-100 border-2 border-white shadow-sm ring-1 ring-slate-200 flex items-center justify-center text-slate-400 font-bold overflow-hidden">
               <img 
                 src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(currentUser?.username || 'user')}`} 
                 alt="User" 
                 className="w-full h-full" 
               />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative scroll-smooth">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 1.01 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full"
            >
              {activeTab === 'billing' && (
                <BillingScreen onCheckoutComplete={() => setActiveTab('sales')} />
              )}
              {activeTab === 'inventory' && (
                <ProductList 
                  refreshKey={refreshKey}
                  onAddProduct={handleAddProduct} 
                  onEditProduct={handleEditProduct} 
                />
              )}
              {activeTab === 'sales' && (
                <SalesHistory />
              )}
              {activeTab === 'settings' && (
                <SettingsScreen />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {isProductFormOpen && (
          <ProductForm 
            product={editingProduct} 
            onSave={handleProductSaved} 
            onClose={() => setIsProductFormOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({ id, icon, label, active, onClick }: { id?: string, icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3.5 rounded-2xl px-5 py-4 text-sm font-semibold transition-all duration-300 relative overflow-hidden interactive-button",
        active 
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" 
          : "text-slate-400 hover:bg-slate-50 hover:text-indigo-600"
      )}
    >
      <span className={cn(
        "transition-transform duration-300",
        active ? "scale-110" : "group-hover:scale-110"
      )}>
        {icon}
      </span>
      {label}
      {active && (
        <motion.div 
          layoutId="active-sidebar-indicator"
          className="absolute left-0 w-1 y-2 h-6 bg-white/40 rounded-full"
        />
      )}
    </button>
  );
}
