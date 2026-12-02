import { Coupon, Order } from '../types';

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup-1',
    code: 'DHAKA50',
    discountType: 'fixed',
    discountValue: 50,
    minSpend: 500,
    active: true,
    usageCount: 42,
    description: 'Flat ৳50 off on minimum ৳500 order across Dhaka'
  },
  {
    id: 'coup-2',
    code: 'SMOKE10',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 1000,
    maxDiscount: 350,
    active: true,
    usageCount: 78,
    description: '10% discount on all E-liquids and Pod Devices'
  },
  {
    id: 'coup-3',
    code: 'DHAKA100',
    discountType: 'fixed',
    discountValue: 100,
    minSpend: 1500,
    active: true,
    usageCount: 19,
    description: 'Special customer voucher - ৳100 off'
  },
  {
    id: 'coup-4',
    code: 'VIPDHAKAIYA',
    discountType: 'percentage',
    discountValue: 15,
    minSpend: 2500,
    maxDiscount: 600,
    active: true,
    usageCount: 11,
    description: 'Wholesale & VIP enthusiast promo code'
  }
];

export const INITIAL_ONLINE_ORDERS: Order[] = [
  {
    orderId: 'DS-982142',
    createdAt: 'Aug 22, 2026, 11:30 AM',
    customer: {
      fullName: 'Tanvir Hossain',
      phone: '01711223344',
      email: 'tanvir.vape@gmail.com',
      address: 'House 42, Road 7/A, Dhanmondi',
      cityArea: 'Dhanmondi',
      deliveryZone: 'inside-dhaka',
      notes: 'Please call before ringing bell.'
    },
    items: [
      {
        product: {
          id: 'prod-tokyo-crazy-watermelon',
          name: 'Tokyo Crazy Fruits Watermelon Salt',
          category: 'nicsalts',
          brand: 'Tokyo E-Juice',
          price: 1350,
          costPrice: 880,
          rating: 4.9,
          reviewCount: 310,
          image: 'https://images.unsplash.com/photo-1547489432-cf93fa6c71ee?auto=format&fit=crop&w=600&q=80',
          inStock: true,
          description: 'Authentic Tokyo Crazy Fruits Iced Watermelon SaltNic.'
        } as any,
        quantity: 1,
        selectedStrength: '35mg'
      },
      {
        product: {
          id: 'prod-caliburn-g3-pods',
          name: 'Uwell Caliburn G3 Replacement Pods (4-Pack)',
          category: 'coils-cartridge',
          brand: 'Uwell',
          price: 1300,
          costPrice: 850,
          rating: 4.9,
          reviewCount: 220,
          image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
          inStock: true,
          description: 'Authentic 0.6Ω Integrated Mesh Pod Cartridges for Caliburn G3.'
        } as any,
        quantity: 1,
        selectedResistance: '0.6Ω'
      }
    ],
    subtotal: 2650,
    deliveryFee: 60,
    discount: 100,
    couponCode: 'DHAKA100',
    total: 2610,
    paymentMethod: 'bkash',
    trxId: '9K8J7H6G5F',
    senderNumber: '01711223344',
    status: 'Processing',
    courier: 'Pathao Express',
    trackingNumber: 'PTH-984218',
    estimatedDelivery: 'Today (Evening 6 PM)'
  },
  {
    orderId: 'DS-981903',
    createdAt: 'Aug 22, 2026, 09:45 AM',
    customer: {
      fullName: 'Sabbir Ahmed',
      phone: '01822334455',
      address: 'House 14, Road 11, Banani',
      cityArea: 'Banani',
      deliveryZone: 'inside-dhaka',
      notes: 'Direct delivery to apartment reception'
    },
    items: [
      {
        product: {
          id: 'prod-geekbar-pulse-15k',
          name: 'Geek Bar Pulse 15000 Disposable',
          category: 'disposable',
          brand: 'Geek Bar',
          price: 2150,
          costPrice: 1450,
          rating: 4.9,
          reviewCount: 340,
          image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
          inStock: true,
          description: 'Geek Bar Pulse 15000 with Full Smart Display.'
        } as any,
        quantity: 2
      }
    ],
    subtotal: 4300,
    deliveryFee: 60,
    discount: 0,
    total: 4360,
    paymentMethod: 'cod',
    status: 'Out for Delivery',
    courier: 'Dhakaiya Smoke Express',
    trackingNumber: 'DSE-0089',
    estimatedDelivery: 'Today within 2 hours'
  },
  {
    orderId: 'DS-981440',
    createdAt: 'Aug 21, 2026, 04:20 PM',
    customer: {
      fullName: 'Mahmudur Rahman',
      phone: '01933445566',
      address: 'House 12, GEC Circle, Chittagong',
      cityArea: 'Outside Dhaka',
      deliveryZone: 'outside-dhaka',
      notes: 'Steadfast Chittagong Hub pickup'
    },
    items: [
      {
        product: {
          id: 'prod-vgod-cubano-salt',
          name: 'VGOD Cubano Silver SaltNic 30ml',
          category: 'nicsalts',
          brand: 'VGOD',
          price: 1400,
          costPrice: 900,
          rating: 4.8,
          reviewCount: 185,
          image: 'https://images.unsplash.com/photo-1547489432-cf93fa6c71ee?auto=format&fit=crop&w=600&q=80',
          inStock: true,
          description: 'Rich Cuban cigar infused with buttery vanilla custard.'
        } as any,
        quantity: 2,
        selectedStrength: '25mg'
      }
    ],
    subtotal: 2800,
    deliveryFee: 120,
    discount: 50,
    couponCode: 'DHAKA50',
    total: 2870,
    paymentMethod: 'bank',
    bankSenderName: 'Mahmudur Rahman',
    bankReference: 'NPSB-20260821-88412',
    status: 'Delivered',
    courier: 'Steadfast Courier',
    trackingNumber: 'STF-774912',
    estimatedDelivery: 'Delivered Aug 22'
  }
];
