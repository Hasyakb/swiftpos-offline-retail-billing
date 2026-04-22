import { type Sale } from '../domain/entities';

export const PrinterService = {
  async printReceipt(sale: Sale): Promise<void> {
    const printerId = localStorage.getItem('selected_printer_id');
    const printerName = localStorage.getItem('selected_printer_name');

    if (!printerId || !printerName) {
      window.print();
      return;
    }

    try {
      const nav = navigator as any;
      if (!nav.bluetooth) {
        throw new Error('Web Bluetooth not supported');
      }

      // In real Web Bluetooth, we need a fresh user gesture to requestDevice or getDevices
      // For this implementation, we'll prompt the user to "Confirm Printer" to satisfy the gesture requirement
      const device = await nav.bluetooth.requestDevice({
        filters: [
          { services: ['000018f0-0000-1000-8000-00805f9b34fb'] },
          { services: ['0000ff00-0000-1000-8000-00805f9b34fb'] },
          { namePrefix: 'TP' },
          { namePrefix: 'MPT' }
        ],
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          '0000ff00-0000-1000-8000-00805f9b34fb'
        ]
      });

      const server = await device.gatt.connect();
      const serviceUUIDs = ['000018f0-0000-1000-8000-00805f9b34fb', '0000ff00-0000-1000-8000-00805f9b34fb'];
      let characteristic: any = null;

      for (const uuid of serviceUUIDs) {
        try {
          const service = await server.getPrimaryService(uuid);
          const chars = await service.getCharacteristics();
          characteristic = chars.find((c: any) => c.properties.write || c.properties.writeWithoutResponse);
          if (characteristic) break;
        } catch (e) {
          continue;
        }
      }

      if (!characteristic) throw new Error('Printer not writable');

      const encoder = new TextEncoder();
      const init = new Uint8Array([0x1B, 0x40]);
      const center = new Uint8Array([0x1B, 0x61, 0x01]);
      const left = new Uint8Array([0x1B, 0x61, 0x00]);
      
      const commands = [
        init,
        center,
        encoder.encode('SWIFTPOS RETAIL\n'),
        encoder.encode('--------------------------------\n'),
        left,
        encoder.encode(`Date: ${new Date(sale.timestamp).toLocaleString()}\n`),
        encoder.encode(`ID: ${String(sale.id || '').toUpperCase()}\n`),
        encoder.encode('--------------------------------\n'),
        ...sale.items.map(item => 
          encoder.encode(`${item.name.padEnd(20)} x${item.quantity}\n  @ ₦${item.price.toFixed(2)}    ₦${(item.price * item.quantity).toFixed(2)}\n`)
        ),
        encoder.encode('--------------------------------\n'),
        center,
        encoder.encode(`TOTAL: ₦${sale.total.toFixed(2)}\n`),
        encoder.encode(`METHOD: ${sale.paymentMethod.toUpperCase()}\n`),
        encoder.encode('--------------------------------\n'),
        encoder.encode('   THANK YOU FOR YOUR PATRONAGE   \n\n\n\n'),
        new Uint8Array([0x1D, 0x56, 0x41, 0x10])
      ];

      const combined = new Uint8Array(commands.reduce((acc, curr) => acc + curr.length, 0));
      let offset = 0;
      for (const cmd of commands) {
        combined.set(cmd, offset);
        offset += cmd.length;
      }

      await characteristic.writeValue(combined);
      await server.disconnect();
      
    } catch (err) {
      console.error('Print failed:', err);
      // Fallback to browser print if bluetooth fails
      window.print();
    }
  }
};
