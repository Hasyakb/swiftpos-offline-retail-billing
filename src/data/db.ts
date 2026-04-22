import Dexie, { type Table } from 'dexie';
import { type Product, type Sale, type User } from '../domain/entities';

export class SwiftPOSDatabase extends Dexie {
  products!: Table<Product>;
  sales!: Table<Sale>;
  users!: Table<User>;

  constructor() {
    super('SwiftPOSDatabase');
    this.version(2).stores({
      products: '++id, name, barcode, category',
      sales: '++id, timestamp, total',
      users: '++id, username, pin'
    });
  }
}

export const db = new SwiftPOSDatabase();
