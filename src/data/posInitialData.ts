import { Product, POSSale, StockMovement } from '../types';
import { PRODUCTS } from './products';

// Helper to seed realistic inventory values
export const getInitializedProducts = (): Product[] => {
  return PRODUCTS.map((p, idx) => {
    // Determine realistic buying cost (typically 65% to 72% of selling price)
    const costRatio = p.category === 'device' ? 0.74 : p.category === 'disposable' ? 0.65 : 0.68;
    const costPrice = Math.round((p.price * costRatio) / 10) * 10;
    
    // Seed initial stock counts
    let stockCount = 28;
    if (idx % 7 === 0) stockCount = 4; // Low stock demo
    else if (idx % 11 === 0) stockCount = 0; // Out of stock demo
    else if (idx % 3 === 0) stockCount = 45;
    else if (idx % 2 === 0) stockCount = 18;
    else stockCount = 32;

    const skuPrefix = {
      nicsalts: 'NIC',
      freebase: 'FB',
      device: 'DEV',
      disposable: 'DISP',
      'coils-cartridge': 'COIL',
      cotton: 'COT'
    }[p.category] || 'GEN';

    return {
      ...p,
      inStock: p.inStock && stockCount > 0,
      costPrice,
      stockCount,
      minStockAlert: 8,
      sku: `DS-${skuPrefix}-${(idx + 101).toString().padStart(3, '0')}`
    };
  });
};

export const INITIAL_POS_SALES: POSSale[] = [
  {
    id: 'sale-101',
    receiptNo: 'POS-2026-8801',
    timestamp: '10:45 AM',
    date: '2026-08-22',
    customerName: 'Shakil Ahmed',
    customerPhone: '01711223344',
    cashier: 'Arif (Main Desk)',
    items: [
      {
        productId: 'nic-01',
        name: 'Tokyo Crazy Fruits - Watermelon Ice Salt (35mg)',
        category: 'nicsalts',
        quantity: 2,
        costPrice: 980,
        sellingPrice: 1450,
        subtotal: 2900,
        totalCost: 1960,
        profit: 940,
        selectedOption: '35mg'
      },
      {
        productId: 'coil-01',
        name: 'Uwell Caliburn G3 Integrated Pod Cartridge (0.6Ω)',
        category: 'coils-cartridge',
        quantity: 1,
        costPrice: 850,
        sellingPrice: 1300,
        subtotal: 1300,
        totalCost: 850,
        profit: 450,
        selectedOption: '0.6Ω (4 Pods)'
      }
    ],
    subtotal: 4200,
    discount: 100,
    total: 4100,
    totalCost: 2810,
    netProfit: 1290,
    profitMargin: 31.46,
    paymentMethod: 'bkash',
    notes: 'bKash Counter Pay Trx #88291X'
  },
  {
    id: 'sale-102',
    receiptNo: 'POS-2026-8802',
    timestamp: '11:30 AM',
    date: '2026-08-22',
    customerName: 'Tanvir Hasan',
    customerPhone: '01899887766',
    cashier: 'Arif (Main Desk)',
    items: [
      {
        productId: 'dev-01',
        name: 'Uwell Caliburn G3 Pod System Kit',
        category: 'device',
        quantity: 1,
        costPrice: 2050,
        sellingPrice: 2750,
        subtotal: 2750,
        totalCost: 2050,
        profit: 700,
        selectedOption: 'Midnight Black'
      },
      {
        productId: 'nic-02',
        name: 'VGOD SaltNic - Mighty Mint (50mg)',
        category: 'nicsalts',
        quantity: 1,
        costPrice: 1050,
        sellingPrice: 1550,
        subtotal: 1550,
        totalCost: 1050,
        profit: 500,
        selectedOption: '50mg'
      }
    ],
    subtotal: 4300,
    discount: 0,
    total: 4300,
    totalCost: 3100,
    netProfit: 1200,
    profitMargin: 27.91,
    paymentMethod: 'cash',
    cashReceived: 5000,
    changeGiven: 700
  },
  {
    id: 'sale-103',
    receiptNo: 'POS-2026-8803',
    timestamp: '01:15 PM',
    date: '2026-08-22',
    customerName: 'Zubair Rahman',
    customerPhone: '01912345678',
    cashier: 'Rahim (Billing Desk)',
    items: [
      {
        productId: 'disp-01',
        name: 'Geek Bar Pulse 15000 Disposable - Watermelon Ice',
        category: 'disposable',
        quantity: 2,
        costPrice: 1450,
        sellingPrice: 2250,
        subtotal: 4500,
        totalCost: 2900,
        profit: 1600,
        selectedOption: 'Pulse Mode 15k'
      }
    ],
    subtotal: 4500,
    discount: 150,
    total: 4350,
    totalCost: 2900,
    netProfit: 1450,
    profitMargin: 33.33,
    paymentMethod: 'bank',
    notes: 'City Bank Instant Transfer Ref #88419'
  },
  {
    id: 'sale-104',
    receiptNo: 'POS-2026-8804',
    timestamp: '03:40 PM',
    date: '2026-08-22',
    customerName: 'Walk-in Vaper',
    customerPhone: '01700000000',
    cashier: 'Arif (Main Desk)',
    items: [
      {
        productId: 'cot-01',
        name: 'Cotton Bacon Prime by Wick \'N\' Vape',
        category: 'cotton',
        quantity: 2,
        costPrice: 380,
        sellingPrice: 650,
        subtotal: 1300,
        totalCost: 760,
        profit: 540
      },
      {
        productId: 'fb-01',
        name: 'Twelve Monkeys - Kanzi Freebase 60ml (3mg)',
        category: 'freebase',
        quantity: 1,
        costPrice: 1250,
        sellingPrice: 1850,
        subtotal: 1850,
        totalCost: 1250,
        profit: 600,
        selectedOption: '3mg'
      }
    ],
    subtotal: 3150,
    discount: 0,
    total: 3150,
    totalCost: 2010,
    netProfit: 1140,
    profitMargin: 36.19,
    paymentMethod: 'cash',
    cashReceived: 3500,
    changeGiven: 350
  }
];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-01',
    productId: 'nic-01',
    productName: 'Tokyo Crazy Fruits - Watermelon Ice Salt',
    category: 'nicsalts',
    type: 'stock-in',
    quantity: 50,
    previousStock: 10,
    newStock: 60,
    unitCost: 980,
    totalCostOrValue: 49000,
    note: 'Shipment received from Tokyo Global Wholesale Hub',
    reference: 'PO-TK-2026-09',
    timestamp: '09:00 AM',
    date: '2026-08-22',
    user: 'Admin (Mahim)'
  },
  {
    id: 'mov-02',
    productId: 'dev-01',
    productName: 'Uwell Caliburn G3 Pod System Kit',
    category: 'device',
    type: 'stock-in',
    quantity: 30,
    previousStock: 5,
    newStock: 35,
    unitCost: 2050,
    totalCostOrValue: 61500,
    note: 'Factory Sealed batch import from Shenzhen Uwell Direct',
    reference: 'PO-UW-4491',
    timestamp: '09:30 AM',
    date: '2026-08-22',
    user: 'Admin (Mahim)'
  },
  {
    id: 'mov-03',
    productId: 'nic-01',
    productName: 'Tokyo Crazy Fruits - Watermelon Ice Salt',
    category: 'nicsalts',
    type: 'pos-sale',
    quantity: -2,
    previousStock: 60,
    newStock: 58,
    unitPrice: 1450,
    totalCostOrValue: 2900,
    note: 'Sold via POS counter to Shakil Ahmed',
    reference: 'POS-2026-8801',
    timestamp: '10:45 AM',
    date: '2026-08-22',
    user: 'Cashier (Arif)'
  },
  {
    id: 'mov-04',
    productId: 'disp-02',
    productName: 'ElfBar BC10000 Touch Screen Disposable',
    category: 'disposable',
    type: 'stock-out',
    quantity: -1,
    previousStock: 15,
    newStock: 14,
    unitCost: 1350,
    totalCostOrValue: 1350,
    note: 'Display Sample / Taste Tester opened for store counter',
    reference: 'SAMPLE-TESTER',
    timestamp: '11:00 AM',
    date: '2026-08-22',
    user: 'Manager (Rahim)'
  },
  {
    id: 'mov-05',
    productId: 'coil-01',
    productName: 'Uwell Caliburn G3 Integrated Pod Cartridge',
    category: 'coils-cartridge',
    type: 'pos-sale',
    quantity: -1,
    previousStock: 25,
    newStock: 24,
    unitPrice: 1300,
    totalCostOrValue: 1300,
    note: 'Sold via POS counter',
    reference: 'POS-2026-8801',
    timestamp: '10:45 AM',
    date: '2026-08-22',
    user: 'Cashier (Arif)'
  }
];
