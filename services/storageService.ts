import { Shop, MenuItem } from '../types';

const SHOPS_KEY = 'whatsapp_menu_shops';
const ITEMS_KEY = 'whatsapp_menu_items';

// Reads a JSON array from localStorage. Bad or missing data gives an empty list.
function readList<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, list: T[]): void {
  localStorage.setItem(key, JSON.stringify(list));
}

// Every method is async even though localStorage is synchronous. The app only
// depends on this interface, so a real backend can replace this file later.
export const storageService = {
  async getShops(): Promise<Shop[]> {
    return readList<Shop>(SHOPS_KEY);
  },

  async getShopBySlug(slug: string): Promise<Shop | undefined> {
    const shops = await this.getShops();
    return shops.find(s => s.slug === slug);
  },

  async saveShop(shop: Shop): Promise<void> {
    const shops = await this.getShops();
    const index = shops.findIndex(s => s.id === shop.id);
    if (index > -1) {
      shops[index] = shop;
    } else {
      shops.push(shop);
    }
    writeList(SHOPS_KEY, shops);
  },

  async getMenuItems(shopId: string): Promise<MenuItem[]> {
    return readList<MenuItem>(ITEMS_KEY).filter(item => item.shopId === shopId);
  },

  async saveMenuItem(item: MenuItem): Promise<void> {
    const allItems = readList<MenuItem>(ITEMS_KEY);
    const index = allItems.findIndex(i => i.id === item.id);
    if (index > -1) {
      allItems[index] = item;
    } else {
      allItems.push(item);
    }
    writeList(ITEMS_KEY, allItems);
  },

  async deleteMenuItem(id: string): Promise<void> {
    writeList(ITEMS_KEY, readList<MenuItem>(ITEMS_KEY).filter(i => i.id !== id));
  },

  // Seed initial demo data
  async seedDemoData(): Promise<void> {
    const shops = await this.getShops();
    if (shops.length === 0) {
      const demoShop: Shop = {
        id: 'demo-shop-1',
        name: 'The Chai Spot',
        slug: 'the-chai-spot',
        currency: '₹',
        whatsappNumber: '919876543210'
      };
      await this.saveShop(demoShop);

      const demoItems: MenuItem[] = [
        { id: '1', shopId: demoShop.id, name: 'Masala Chai', price: 25, category: 'Tea', description: 'Classic spiced milk tea', isAvailable: true },
        { id: '2', shopId: demoShop.id, name: 'Ginger Tea', price: 20, category: 'Tea', description: 'Fresh ginger infused tea', isAvailable: true },
        { id: '3', shopId: demoShop.id, name: 'Samosa (2pcs)', price: 40, category: 'Snacks', description: 'Crispy fried pastries with potato filling', isAvailable: true },
        { id: '4', shopId: demoShop.id, name: 'Paneer Pakora', price: 80, category: 'Snacks', description: 'Fried cottage cheese fritters', isAvailable: true },
      ];

      for (const item of demoItems) {
        await this.saveMenuItem(item);
      }
    }
  }
};
