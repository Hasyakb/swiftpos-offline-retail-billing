import { db } from './db';
import { type Product, type Sale, type User } from '../domain/entities';

export const ProductRepository = {
  async getAll(): Promise<Product[]> {
    return await db.products.toArray();
  },

  async getByBarcode(barcode: string): Promise<Product | undefined> {
    return await db.products.where('barcode').equals(barcode).first();
  },

  async save(product: Product): Promise<number> {
    if (product.id) {
      await db.products.update(product.id, product);
      return product.id;
    }
    return await db.products.add(product);
  },

  async delete(id: number): Promise<void> {
    await db.products.delete(id);
  },

  async search(query: string): Promise<Product[]> {
    return await db.products
      .filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) || 
        p.barcode.includes(query)
      )
      .toArray();
  }
};

export const SaleRepository = {
  async save(sale: Sale): Promise<number> {
    // Update stock for each product
    for (const item of sale.items) {
      if (item.id) {
        const product = await db.products.get(item.id);
        if (product) {
          await db.products.update(item.id, {
            stock: product.stock - item.quantity
          });
        }
      }
    }
    return await db.sales.add(sale);
  },

  async getAll(): Promise<Sale[]> {
    return await db.sales.orderBy('timestamp').reverse().toArray();
  }
};

export const UserRepository = {
  async getAll(): Promise<User[]> {
    return await db.users.toArray();
  },

  async getByPin(pin: string): Promise<User | undefined> {
    return await db.users.where('pin').equals(pin).first();
  },

  async save(user: User): Promise<number> {
    if (user.id) {
      await db.users.update(user.id, user);
      return user.id;
    }
    return await db.users.add(user);
  },

  async delete(id: number): Promise<void> {
    await db.users.delete(id);
  }
};
