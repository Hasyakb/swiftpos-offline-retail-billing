import React, { useState, useEffect } from 'react';
import { Bluetooth, Printer, RefreshCw, CheckCircle2, AlertCircle, Trash2, Cpu, ShieldCheck, Zap, HardDrive, Users, UserPlus, Key, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { PrinterService } from '../../services/printerService';
import { UserRepository } from '../../data/repositories';
import { type User } from '../../domain/entities';

interface BluetoothPrinter {
  id: string;
  name: string;
  connected: boolean;
}

export function SettingsScreen() {
  const [activeSubTab, setActiveSubTab] = useState<'peripherals' | 'users'>('peripherals');
  const [currentUser] = useState<User | null>(
    localStorage.getItem('current_user') ? JSON.parse(localStorage.getItem('current_user')!) : null
  );
  
  const [printers, setPrinters] = useState<BluetoothPrinter[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPrinterId, setSelectedPrinterId] = useState<string | null>(
    localStorage.getItem('selected_printer_id')
  );
  const [paperSize, setPaperSize] = useState<string>(
    localStorage.getItem('paper_size') || '58mm'
  );
  const [autoPrint, setAutoPrint] = useState<boolean>(
    localStorage.getItem('auto_print') === 'true'
  );

  useEffect(() => {
    localStorage.setItem('paper_size', paperSize);
  }, [paperSize]);

  useEffect(() => {
    localStorage.setItem('auto_print', autoPrint.toString());
  }, [autoPrint]);

  useEffect(() => {
    const savedPrinter = localStorage.getItem('selected_printer_name');
    if (savedPrinter && selectedPrinterId) {
      setPrinters([{ id: selectedPrinterId, name: savedPrinter, connected: false }]);
    }
  }, [selectedPrinterId]);

  const scanForPrinters = async () => {
    setIsScanning(true);
    setError(null);
    try {
      const nav = navigator as any;
      if (!nav.bluetooth) {
        throw new Error('Bluetooth is not supported by your browser or environment. Browsers usually require HTTPS and a user gesture.');
      }

      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: false,
        filters: [
          { services: ['000018f0-0000-1000-8000-00805f9b34fb'] },
          { namePrefix: 'TP' },
          { namePrefix: 'Printer' },
          { namePrefix: 'MPT' }
        ],
        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb']
      });

      const newPrinter: BluetoothPrinter = {
        id: device.id,
        name: device.name || 'Unknown Printer',
        connected: false
      };

      setPrinters(prev => {
        if (prev.find(p => p.id === newPrinter.id)) return prev;
        return [...prev, newPrinter];
      });
      
      handleSelectPrinter(newPrinter);
    } catch (err: any) {
      const isCancel = err.name === 'NotFoundError' || 
                      (err.message && err.message.includes('User cancelled'));
      
      if (!isCancel) {
        console.error('Bluetooth Scan Error:', err);
        setError(err.message || 'Failed to scan for devices');
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectPrinter = (printer: BluetoothPrinter) => {
    setSelectedPrinterId(printer.id);
    localStorage.setItem('selected_printer_id', printer.id);
    localStorage.setItem('selected_printer_name', printer.name);
  };

  const clearPrinter = () => {
    setSelectedPrinterId(null);
    localStorage.removeItem('selected_printer_id');
    localStorage.removeItem('selected_printer_name');
    setPrinters([]);
  };

  const testPrint = async () => {
    setError(null);
    try {
      if (!selectedPrinterId) throw new Error('No printer selected');
      
      const testSale = {
        id: 999,
        timestamp: Date.now(),
        items: [
          { name: 'System Diagnostic', price: 1500, quantity: 2, barcode: '123', stock: 10, createdAt: Date.now() },
          { name: 'Hardware Test', price: 500, quantity: 1, barcode: '456', stock: 5, createdAt: Date.now() }
        ],
        subtotal: 3500,
        discount: 0,
        total: 3500,
        paymentMethod: 'cash' as const
      };

      await PrinterService.printReceipt(testSale);
      alert('Test receipt sent successfully!');
      
    } catch (err: any) {
      const isCancel = err.name === 'NotFoundError' || (err.message && err.message.includes('User cancelled'));
      if (!isCancel) {
        console.error('Print Error:', err);
        setError(err.message || 'Test print failed');
      }
    }
  };

  return (
    <div className="p-10 max-w-6xl mx-auto space-y-8 h-full overflow-auto no-scrollbar">
      {/* Settings Navigation */}
      <div className="flex gap-4 p-1.5 bg-slate-100 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveSubTab('peripherals')}
          className={cn(
            "px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2",
            activeSubTab === 'peripherals' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <Bluetooth className="h-4 w-4" />
          Peripherals
        </button>
        {currentUser?.role === 'admin' && (
          <button 
            onClick={() => setActiveSubTab('users')}
            className={cn(
              "px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2",
              activeSubTab === 'users' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Users className="h-4 w-4" />
            User Management
          </button>
        )}
      </div>

      {activeSubTab === 'peripherals' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Connection Panel */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bento-card overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white relative z-10">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
                    <Bluetooth className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black tracking-tight text-slate-900">Peripherals</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Hardware Management Hub</p>
                  </div>
                </div>
                <button
                  onClick={scanForPrinters}
                  disabled={isScanning}
                  className="group flex items-center gap-3 px-5 py-3.5 bg-indigo-600 text-white rounded-2xl font-bold text-xs shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all interactive-button disabled:opacity-50"
                >
                  {isScanning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Bluetooth className="h-4 w-4" />}
                  <span className="uppercase tracking-widest">{isScanning ? 'Syncing...' : 'Scan New Node'}</span>
                </button>
              </div>

              <div className="p-8 flex-1 bg-slate-50/30">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-8 p-5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-4 text-rose-700 text-sm shadow-sm"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <p className="font-bold tracking-tight">{error}</p>
                  </motion.div>
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Registered Printers</h4>
                     <div className="h-px flex-1 bg-slate-100 mx-6" />
                  </div>
                  
                  <AnimatePresence mode="popLayout">
                    {printers.length === 0 ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200"
                      >
                        <Printer className="h-16 w-16 mx-auto text-slate-200 mb-4 opacity-50" />
                        <p className="text-slate-400 font-bold tracking-tight">No hardware nodes detected.</p>
                        <button 
                          onClick={scanForPrinters}
                          className="mt-4 text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline"
                        >
                           Initialize Scan Sequence
                        </button>
                      </motion.div>
                    ) : (
                      <div className="grid gap-4">
                        {printers.map((printer) => (
                          <motion.div
                            layout
                            key={printer.id}
                            className={cn(
                              "flex items-center justify-between p-6 rounded-2xl border transition-all cursor-pointer relative overflow-hidden",
                              selectedPrinterId === printer.id
                                ? "bg-white border-indigo-200 shadow-xl shadow-indigo-500/5 ring-1 ring-indigo-200"
                                : "bg-white border-slate-100 hover:border-slate-300"
                            )}
                            onClick={() => handleSelectPrinter(printer)}
                          >
                            <div className="flex items-center gap-5">
                              <div className={cn(
                                "h-12 w-12 rounded-xl flex items-center justify-center transition-all",
                                selectedPrinterId === printer.id ? "bg-indigo-600 text-white rotate-6" : "bg-slate-100 text-slate-400"
                              )}>
                                <Printer className="h-6 w-6" />
                              </div>
                              <div>
                                <div className="font-black text-slate-900 tracking-tight text-lg">{printer.name}</div>
                                <div className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-[0.2em]">{printer.id}</div>
                              </div>
                            </div>
                            {selectedPrinterId === printer.id && (
                              <div className="flex items-center gap-4">
                                <div className="h-8 w-8 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-100">
                                   <CheckCircle2 className="h-5 w-5" />
                                </div>
                                <button
                                  onClick={(e) => { e.stopPropagation(); clearPrinter(); }}
                                  className="h-10 w-10 flex items-center justify-center hover:bg-rose-50 rounded-xl text-slate-300 hover:text-rose-600 transition-all border border-transparent hover:border-rose-100"
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-12 bg-white p-2 rounded-3xl shadow-sm border border-slate-100">
                  <button
                    onClick={testPrint}
                    disabled={!selectedPrinterId}
                    className="w-full py-5 bg-slate-900 text-white rounded-[calc(1.5rem-0.5rem)] font-black text-xs uppercase tracking-[0.2em] hover:bg-black active:scale-[0.98] transition-all disabled:opacity-20 flex items-center justify-center gap-3"
                  >
                    <Cpu className="h-4 w-4" />
                    Terminal Data Feed Test
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Config Panel */}
          <div className="space-y-8 flex flex-col">
            <div className="bento-card p-8 space-y-8 bg-indigo-600 text-white shadow-indigo-200">
              <div className="flex items-center gap-3">
                 <ShieldCheck className="h-5 w-5 opacity-60" />
                 <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Engine Config</span>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-black text-lg tracking-tight mb-4">Paper Roll Dynamics</h4>
                  <div className="flex gap-3 bg-white/10 p-1 rounded-2xl backdrop-blur-md">
                    <button 
                      onClick={() => setPaperSize('58mm')}
                      className={cn(
                        "flex-1 py-3.5 font-black text-[11px] uppercase tracking-widest rounded-xl transition-all",
                        paperSize === '58mm' ? "bg-white text-indigo-600 shadow-lg" : "text-white/60 hover:text-white"
                      )}
                    >
                      58mm Standard
                    </button>
                    <button 
                      onClick={() => setPaperSize('80mm')}
                      className={cn(
                        "flex-1 py-3.5 font-black text-[11px] uppercase tracking-widest rounded-xl transition-all",
                        paperSize === '80mm' ? "bg-white text-indigo-600 shadow-lg" : "text-white/60 hover:text-white"
                      )}
                    >
                      80mm Wide
                    </button>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-black text-lg tracking-tight">Rapid Print</h4>
                      <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1">Automatic Sequence</p>
                    </div>
                    <div 
                      onClick={() => setAutoPrint(!autoPrint)}
                      className={cn(
                        "w-14 h-8 rounded-full relative cursor-pointer transition-all duration-500",
                        autoPrint ? "bg-white" : "bg-indigo-700 shadow-inner"
                      )}
                    >
                      <motion.div 
                        animate={{ x: autoPrint ? 26 : 4 }}
                        className={cn(
                          "absolute top-1 w-6 h-6 rounded-full shadow-lg transition-colors duration-500",
                          autoPrint ? "bg-indigo-600" : "bg-indigo-400"
                        )} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bento-card p-8 flex-1 relative overflow-hidden group">
               <HardDrive className="absolute -right-8 -bottom-8 h-32 w-32 text-slate-100 group-hover:scale-110 transition-transform duration-500" />
               <div className="flex items-center gap-3 mb-6">
                  <Zap className="h-5 w-5 text-indigo-400" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">System Logs</span>
               </div>
               <div className="space-y-3 font-mono text-[10px] text-slate-400">
                  <p className="flex justify-between"><span>SERVICE_STATUS:</span> <span className="text-emerald-500 font-bold">READY</span></p>
                  <p className="flex justify-between"><span>GATT_LINK_STATE:</span> <span className="text-slate-900 font-bold uppercase">{selectedPrinterId ? 'BOUND' : 'IDLE'}</span></p>
                  <p className="flex justify-between"><span>PAPER_WIDTH_MAP:</span> <span className="text-slate-900 font-bold">{paperSize}</span></p>
                  <p className="flex justify-between"><span>BUFFER_OVERFLOW:</span> <span className="text-emerald-500 font-bold tracking-tight">0.00%</span></p>
               </div>
            </div>
          </div>
        </div>
      ) : (
        <UserManagement />
      )}
    </div>
  );
}

function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({ role: 'cashier' });

  const loadUsers = async () => {
    const list = await UserRepository.getAll();
    setUsers(list);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.pin || !newUser.name) {
      alert('All fields are required');
      return;
    }
    await UserRepository.save(newUser as User);
    setNewUser({ role: 'cashier' });
    setIsAdding(false);
    loadUsers();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this user?')) {
      await UserRepository.delete(id);
      loadUsers();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bento-card p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black tracking-tight text-slate-900">Registered Staff</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Access Control List</p>
            </div>
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all"
            >
              {isAdding ? 'Cancel' : 'Register New User'}
            </button>
          </div>

          <div className="space-y-4">
            {users.map(user => (
              <div key={user.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.username)}`} alt="User" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 tracking-tight">{user.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">@{user.username} • {user.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg border border-slate-200 text-[10px] font-black text-slate-500 font-mono">
                      <Key className="h-3 w-3" />
                      PIN: {user.pin}
                   </div>
                   {user.username !== 'admin' && (
                     <button 
                       onClick={() => handleDelete(user.id!)}
                       className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                     >
                       <Trash2 className="h-5 w-5" />
                     </button>
                   )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bento-card p-8 bg-white"
            >
              <div className="flex items-center gap-3 mb-8">
                <UserCheck className="h-5 w-5 text-indigo-500" />
                <h3 className="font-black text-lg tracking-tight">New Authority</h3>
              </div>
              <form onSubmit={handleSaveUser} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                  <input 
                    type="text"
                    required
                    className="w-full h-12 bg-slate-50 border-slate-100 rounded-xl px-4 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                    value={newUser.name || ''}
                    onChange={e => setNewUser({...newUser, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Username</label>
                    <input 
                      type="text"
                      required
                      className="w-full h-12 bg-slate-50 border-slate-100 rounded-xl px-4 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                      value={newUser.username || ''}
                      onChange={e => setNewUser({...newUser, username: e.target.value.toLowerCase()})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">4-Digit PIN</label>
                    <input 
                      type="text"
                      maxLength={4}
                      required
                      className="w-full h-12 bg-slate-50 border-slate-100 rounded-xl px-4 text-sm font-black tracking-widest focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                      value={newUser.pin || ''}
                      onChange={e => setNewUser({...newUser, pin: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Role</label>
                  <select 
                    className="w-full h-12 bg-slate-50 border-slate-100 rounded-xl px-4 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                    value={newUser.role}
                    onChange={e => setNewUser({...newUser, role: e.target.value as 'admin' || 'cashier'})}
                  >
                    <option value="cashier">Cashier (Standard Access)</option>
                    <option value="admin">Administrator (Full Control)</option>
                  </select>
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Authorize New Account
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bento-card p-8 bg-slate-900 text-white overflow-hidden relative group">
          <UserCheck className="absolute -right-8 -bottom-8 h-32 w-32 text-indigo-500/20 group-hover:scale-110 transition-transform" />
          <h3 className="font-black text-lg tracking-tight mb-2">Access Security</h3>
          <p className="text-xs text-slate-400 leading-relaxed mb-6">Administrators can create other staff members. Ensure each staff has a unique PIN for transaction logging.</p>
          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
             <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase mb-2">
                <span>Active Sessions</span>
                <span>Role</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white italic">You are currently active.</span>
                <span className="px-2 py-1 bg-indigo-500 text-[10px] font-black uppercase rounded-lg">Admin</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
