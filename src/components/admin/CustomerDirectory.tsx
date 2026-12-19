import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Users,
  Search,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  Sparkles,
  Plus,
  Edit2,
  Trash2,
  MessageCircle,
  Copy,
  Check,
  Download,
  RotateCcw,
  X,
  CheckCircle2,
  Star
} from 'lucide-react';
import {
  CustomerRecord,
  Order,
  POSSale,
  Product,
  CartItem
} from '../../types';
import { SiteLayoutConfig } from '../../config/layoutConfig';
import { safeCopyText, openExternalUrl, handleImageFallback } from '../../utils/storage';
import {
  BANGLADESH_DIVISIONS,
  detectDeliveryZone,
  getAreaSuggestionsForThana,
  searchBangladeshLocations,
  findLocationByCityArea
} from '../../data/bangladeshAddressData';

interface CustomerDirectoryProps {
  customers: CustomerRecord[];
  orders: Order[];
  sales: POSSale[];
  products: Product[];
  deliveryConfig?: SiteLayoutConfig['delivery'];
  storeName?: string;
  onSaveCustomer: (customer: CustomerRecord) => void;
  onDeleteCustomer: (customerId: string) => void;
  onCreateAssistedOrder: (order: Order) => void;
}

interface PurchaseLine {
  id: string;
  date: string;
  sortTimestamp: number;
  reference: string;
  channel: 'Online' | 'POS';
  productId?: string;
  productName: string;
  category: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  paymentMethod: string;
  status?: string;
}

interface UnifiedCustomer {
  key: string;
  savedRecord?: CustomerRecord;
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  cityArea: string;
  deliveryZone: 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';
  preferredStrength?: string;
  preferredFlavor?: string;
  favoriteDevice?: string;
  notes?: string;
  tags: string[];
  purchases: PurchaseLine[];
  orderCount: number;
  totalSpent: number;
  lastPurchaseDate: string;
  lastSortTimestamp: number;
  lastOrderItems: CartItem[];
}

const normalizePhone = (phone?: string): string =>
  (phone || '').replace(/[^0-9]/g, '').replace(/^88/, '');

const parseTimestamp = (dateStr?: string): number => {
  if (!dateStr) return 0;
  const ts = new Date(dateStr).getTime();
  return Number.isFinite(ts) ? ts : 0;
};

export const CustomerDirectory: React.FC<CustomerDirectoryProps> = ({
  customers = [],
  orders = [],
  sales = [],
  products = [],
  deliveryConfig,
  storeName = 'Dhakaiya Smoke',
  onSaveCustomer,
  onDeleteCustomer,
  onCreateAssistedOrder
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'repeat' | 'vip' | 'saved'>('all');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  // Add/Edit Customer Modal State (with Bangladesh Division -> District -> Thana)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDivision, setFormDivision] = useState('Dhaka');
  const [formDistrict, setFormDistrict] = useState('Dhaka');
  const [formThana, setFormThana] = useState('Dhanmondi');
  const [formLocationSearch, setFormLocationSearch] = useState('');
  const [formAreaSector, setFormAreaSector] = useState('');
  const [formHouseRoad, setFormHouseRoad] = useState('');
  const [formFlatFloor, setFormFlatFloor] = useState('');
  const [formLandmark, setFormLandmark] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formZone, setFormZone] = useState<'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka'>('inside-dhaka');
  const [formStrength, setFormStrength] = useState('');
  const [formFlavor, setFormFlavor] = useState('');
  const [formDevice, setFormDevice] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formTags, setFormTags] = useState('');

  // Assisted Order Modal State (with Bangladesh Division -> District -> Thana)
  const [assistModalCustomer, setAssistModalCustomer] = useState<UnifiedCustomer | null>(null);
  const [assistCart, setAssistCart] = useState<CartItem[]>([]);
  const [assistProductSearch, setAssistProductSearch] = useState('');
  const [assistPayment, setAssistPayment] = useState<'bkash' | 'bank' | 'cod'>('cod');
  const [assistDiscount, setAssistDiscount] = useState<number>(0);
  const [assistDivision, setAssistDivision] = useState('Dhaka');
  const [assistDistrict, setAssistDistrict] = useState('Dhaka');
  const [assistThana, setAssistThana] = useState('Dhanmondi');
  const [assistLocationSearch, setAssistLocationSearch] = useState('');
  const [assistAreaSector, setAssistAreaSector] = useState('');
  const [assistHouseRoad, setAssistHouseRoad] = useState('');
  const [assistFlatFloor, setAssistFlatFloor] = useState('');
  const [assistLandmark, setAssistLandmark] = useState('');
  const [assistAddress, setAssistAddress] = useState('');
  const [assistZone, setAssistZone] = useState<'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka'>('inside-dhaka');
  const [assistNotes, setAssistNotes] = useState('');
  const [assistRef, setAssistRef] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Derived Bangladesh Geography Lists for Edit Customer Modal
  const editDivisionObj =
    BANGLADESH_DIVISIONS.find((d) => d.name === formDivision) || BANGLADESH_DIVISIONS[0];
  const editDistricts = editDivisionObj.districts;
  const editDistrictObj =
    editDistricts.find((dist) => dist.name === formDistrict) || editDistricts[0];
  const editThanas = editDistrictObj.thanas;
  const editAreaSuggestions = getAreaSuggestionsForThana(formThana);
  const editLocationMatches = formLocationSearch.trim()
    ? searchBangladeshLocations(formLocationSearch, 8)
    : [];

  // Derived Bangladesh Geography Lists for Order Assist Modal
  const assistDivisionObj =
    BANGLADESH_DIVISIONS.find((d) => d.name === assistDivision) || BANGLADESH_DIVISIONS[0];
  const assistDistricts = assistDivisionObj.districts;
  const assistDistrictObj =
    assistDistricts.find((dist) => dist.name === assistDistrict) || assistDistricts[0];
  const assistThanas = assistDistrictObj.thanas;
  const assistAreaSuggestions = getAreaSuggestionsForThana(assistThana);
  const assistLocationMatches = assistLocationSearch.trim()
    ? searchBangladeshLocations(assistLocationSearch, 8)
    : [];

  // Build unified customer list from saved records + online orders + POS sales
  const unifiedCustomers = useMemo<UnifiedCustomer[]>(() => {
    const map = new Map<string, UnifiedCustomer>();

    const getOrCreate = (
      rawPhone: string | undefined,
      rawName: string | undefined,
      fallbackAddress = '',
      fallbackArea = 'Dhaka',
      fallbackZone: 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka' = 'inside-dhaka'
    ): UnifiedCustomer => {
      const normPhone = normalizePhone(rawPhone);
      const cleanName = (rawName || 'Walk-in Customer').trim() || 'Walk-in Customer';
      const key = normPhone.length >= 6 ? `phone:${normPhone}` : `name:${cleanName.toLowerCase()}`;

      const existing = map.get(key);
      if (existing) {
        if (
          (!existing.savedRecord) &&
          (!existing.fullName || existing.fullName === 'Walk-in Customer') &&
          cleanName &&
          cleanName !== 'Walk-in Customer'
        ) {
          existing.fullName = cleanName;
        }
        if ((!existing.address || existing.address === 'Walk-in / Counter') && fallbackAddress) {
          existing.address = fallbackAddress;
        }
        if (existing.cityArea === 'Dhaka' && fallbackArea) {
          existing.cityArea = fallbackArea;
        }
        return existing;
      }

      const fresh: UnifiedCustomer = {
        key,
        fullName: cleanName,
        phone: (rawPhone || '').trim() || 'Not provided',
        address: fallbackAddress || 'Walk-in / Counter',
        cityArea: fallbackArea || 'Dhaka',
        deliveryZone: fallbackZone,
        tags: [],
        purchases: [],
        orderCount: 0,
        totalSpent: 0,
        lastPurchaseDate: 'No purchases yet',
        lastSortTimestamp: 0,
        lastOrderItems: []
      };
      map.set(key, fresh);
      return fresh;
    };

    // 1. Seed saved manual customer profiles first
    customers.forEach((rec) => {
      const entry = getOrCreate(rec.phone, rec.fullName, rec.address, rec.cityArea, rec.deliveryZone);
      entry.savedRecord = rec;
      entry.fullName = rec.fullName;
      entry.phone = rec.phone;
      entry.email = rec.email;
      entry.address = rec.address || entry.address;
      entry.cityArea = rec.cityArea || entry.cityArea;
      entry.deliveryZone = rec.deliveryZone || entry.deliveryZone;
      entry.preferredStrength = rec.preferredStrength;
      entry.preferredFlavor = rec.preferredFlavor;
      entry.favoriteDevice = rec.favoriteDevice;
      entry.notes = rec.notes;
      entry.tags = rec.tags || [];
    });

    // 2. Aggregate Online Orders
    const orderIdsSeenInOrders = new Set<string>();
    orders.forEach((ord) => {
      orderIdsSeenInOrders.add(ord.orderId);
      const entry = getOrCreate(
        ord.customer?.phone,
        ord.customer?.fullName,
        ord.customer?.address,
        ord.customer?.cityArea,
        ord.customer?.deliveryZone
      );
      if (!entry.savedRecord) {
        entry.fullName = ord.customer?.fullName || entry.fullName;
        if (ord.customer?.address) entry.address = ord.customer.address;
        if (ord.customer?.cityArea) entry.cityArea = ord.customer.cityArea;
        if (ord.customer?.deliveryZone) entry.deliveryZone = ord.customer.deliveryZone;
        if (ord.customer?.email) entry.email = ord.customer.email;
      }

      const ts = parseTimestamp(ord.createdAt);
      entry.orderCount += 1;
      if (ord.status !== 'Cancelled') {
        entry.totalSpent += Number(ord.total) || 0;
      }
      if (ts >= entry.lastSortTimestamp) {
        entry.lastSortTimestamp = ts;
        entry.lastPurchaseDate = ord.createdAt;
        entry.lastOrderItems = ord.items || [];
      }

      (ord.items || []).forEach((it, idx) => {
        entry.purchases.push({
          id: `${ord.orderId}-${idx}`,
          date: ord.createdAt,
          sortTimestamp: ts,
          reference: ord.orderId,
          channel: 'Online',
          productId: it.product?.id,
          productName: it.product?.name || 'Product',
          category: it.product?.category || 'other',
          variant: it.selectedColor || it.selectedStrength || it.selectedResistance,
          quantity: it.quantity || 1,
          unitPrice: it.product?.price || 0,
          lineTotal: (it.product?.price || 0) * (it.quantity || 1),
          paymentMethod: ord.paymentMethod,
          status: ord.status
        });
      });
    });

    // 3. Aggregate POS Sales (avoid double-counting web orders mirrored into posSales)
    sales.forEach((sale) => {
      if (orderIdsSeenInOrders.has(sale.receiptNo)) return;
      const trimmedPosName = (sale.customerName || '').trim();
      const trimmedPosPhone = (sale.customerPhone || '').trim();
      if (!trimmedPosName && !trimmedPosPhone) return;
      const entry = getOrCreate(trimmedPosPhone, trimmedPosName || 'Walk-in Customer', 'Walk-in / Counter', 'Dhaka');
      const dateLabel = `${sale.date}${sale.timestamp ? `, ${sale.timestamp}` : ''}`;
      const ts = parseTimestamp(sale.date);

      entry.orderCount += 1;
      entry.totalSpent += Number(sale.total) || 0;
      if (ts >= entry.lastSortTimestamp) {
        entry.lastSortTimestamp = ts;
        entry.lastPurchaseDate = dateLabel;
      }

      (sale.items || []).forEach((it, idx) => {
        entry.purchases.push({
          id: `${sale.id}-${idx}`,
          date: dateLabel,
          sortTimestamp: ts,
          reference: sale.receiptNo,
          channel: 'POS',
          productId: it.productId,
          productName: it.name,
          category: it.category,
          variant: it.selectedOption,
          quantity: it.quantity || 1,
          unitPrice: it.sellingPrice || 0,
          lineTotal: it.subtotal || 0,
          paymentMethod: sale.paymentMethod,
          status: 'Completed'
        });
      });
    });

    return Array.from(map.values())
      .map((c) => ({
        ...c,
        purchases: [...c.purchases].sort((a, b) => b.sortTimestamp - a.sortTimestamp)
      }))
      .sort((a, b) => b.lastSortTimestamp - a.lastSortTimestamp || b.totalSpent - a.totalSpent);
  }, [customers, orders, sales]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedCustomers.filter((c) => {
      if (segmentFilter === 'repeat' && c.orderCount < 2) return false;
      if (segmentFilter === 'vip' && c.totalSpent < 4000 && !c.tags.some((t) => t.toLowerCase() === 'vip')) {
        return false;
      }
      if (segmentFilter === 'saved' && !c.savedRecord) return false;

      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.cityArea.toLowerCase().includes(q) ||
        c.purchases.some((p) => p.productName.toLowerCase().includes(q) || p.date.toLowerCase().includes(q))
      );
    });
  }, [unifiedCustomers, searchQuery, segmentFilter]);

  const selectedCustomer = useMemo(() => {
    if (!selectedKey) return filteredCustomers[0] || null;
    return unifiedCustomers.find((c) => c.key === selectedKey) || filteredCustomers[0] || null;
  }, [selectedKey, unifiedCustomers, filteredCustomers]);

  // Compute smart product recommendations for selected customer
  const recommendations = useMemo(() => {
    if (!selectedCustomer || products.length === 0) return [];
    const boughtIds = new Set(selectedCustomer.purchases.map((p) => p.productId).filter(Boolean));
    const boughtCategories = new Set(selectedCustomer.purchases.map((p) => p.category));
    const boughtNames = selectedCustomer.purchases.map((p) => p.productName.toLowerCase()).join(' ');

    const scored = products
      .filter((p) => p.inStock && (p.stockCount ?? 20) > 0)
      .map((p) => {
        let score = 0;
        let reason = 'Popular bestseller';

        if (p.category === 'coils-cartridge' && boughtCategories.has('device')) {
          const compatHit = (p.compatibleDevices || []).some((dev) =>
            boughtNames.includes(dev.toLowerCase().split(' ')[0])
          );
          if (compatHit) {
            score += 50;
            reason = 'Compatible pod/coil for their device';
          } else {
            score += 20;
            reason = 'Essential replacement pod/coil';
          }
        }

        if (
          selectedCustomer.preferredFlavor &&
          p.flavorProfile?.toLowerCase().includes(selectedCustomer.preferredFlavor.toLowerCase())
        ) {
          score += 35;
          reason = `Matches ${selectedCustomer.preferredFlavor} preference`;
        }
        if (
          selectedCustomer.preferredStrength &&
          p.strengthOptions?.some((s) => s.toLowerCase() === selectedCustomer.preferredStrength?.toLowerCase())
        ) {
          score += 25;
          reason = `Available in their ${selectedCustomer.preferredStrength} strength`;
        }

        if (boughtIds.has(p.id) && (p.category === 'nicsalts' || p.category === 'disposable' || p.category === 'coils-cartridge')) {
          score += 30;
          reason = 'Easy restock of previous purchase';
        } else if (boughtCategories.has(p.category) && !boughtIds.has(p.id)) {
          score += 18;
          reason = `New flavor/option in ${p.category}`;
        }

        if (p.isBestSeller) score += 8;
        if (p.isNewArrival) score += 5;

        return { product: p, score, reason };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return scored;
  }, [selectedCustomer, products]);

  // KPI metrics
  const stats = useMemo(() => {
    const total = unifiedCustomers.length;
    const repeat = unifiedCustomers.filter((c) => c.orderCount >= 2).length;
    const totalSpent = unifiedCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
    const totalItemsBought = unifiedCustomers.reduce(
      (sum, c) => sum + c.purchases.reduce((acc, p) => acc + p.quantity, 0),
      0
    );
    return { total, repeat, totalSpent, totalItemsBought };
  }, [unifiedCustomers]);

  // Guided address assembly helper
  const buildGuidedAddress = (
    nextArea: string,
    nextHouse: string,
    nextFlat: string,
    nextLandmark: string,
    thanaName: string,
    districtName: string,
    divisionName: string
  ): string | null => {
    const parts = [
      nextHouse.trim(),
      nextFlat.trim(),
      nextArea.trim(),
      nextLandmark.trim() ? `Near ${nextLandmark.trim()}` : ''
    ].filter(Boolean);

    if (parts.length === 0) return null;
    return `${parts.join(', ')}, ${thanaName}, ${districtName} (${divisionName})`;
  };

  // Edit Modal Address Handlers
  const handleFormDivisionChange = (divName: string) => {
    setFormDivision(divName);
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === divName) || BANGLADESH_DIVISIONS[0];
    const firstDist = divObj.districts[0];
    const firstThana = firstDist.thanas[0];
    setFormDistrict(firstDist.name);
    setFormThana(firstThana);
    setFormZone(detectDeliveryZone(firstDist.name, firstThana));
    const built = buildGuidedAddress(formAreaSector, formHouseRoad, formFlatFloor, formLandmark, firstThana, firstDist.name, divName);
    if (built) setFormAddress(built);
  };

  const handleFormDistrictChange = (distName: string) => {
    setFormDistrict(distName);
    const distObj = editDistricts.find((d) => d.name === distName) || editDistricts[0];
    const firstThana = distObj.thanas[0];
    setFormThana(firstThana);
    setFormZone(detectDeliveryZone(distName, firstThana));
    const built = buildGuidedAddress(formAreaSector, formHouseRoad, formFlatFloor, formLandmark, firstThana, distName, formDivision);
    if (built) setFormAddress(built);
  };

  const handleFormThanaChange = (thanaName: string) => {
    setFormThana(thanaName);
    setFormZone(detectDeliveryZone(formDistrict, thanaName));
    const built = buildGuidedAddress(formAreaSector, formHouseRoad, formFlatFloor, formLandmark, thanaName, formDistrict, formDivision);
    if (built) setFormAddress(built);
  };

  const handleFormQuickLocation = (divName: string, distName: string, thanaName: string) => {
    setFormDivision(divName);
    setFormDistrict(distName);
    setFormThana(thanaName);
    setFormZone(detectDeliveryZone(distName, thanaName));
    setFormLocationSearch('');
    const built = buildGuidedAddress(formAreaSector, formHouseRoad, formFlatFloor, formLandmark, thanaName, distName, divName);
    if (built) setFormAddress(built);
  };

  // Order Assist Modal Address Handlers
  const handleAssistDivisionChange = (divName: string) => {
    setAssistDivision(divName);
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === divName) || BANGLADESH_DIVISIONS[0];
    const firstDist = divObj.districts[0];
    const firstThana = firstDist.thanas[0];
    setAssistDistrict(firstDist.name);
    setAssistThana(firstThana);
    setAssistZone(detectDeliveryZone(firstDist.name, firstThana));
    const built = buildGuidedAddress(assistAreaSector, assistHouseRoad, assistFlatFloor, assistLandmark, firstThana, firstDist.name, divName);
    if (built) setAssistAddress(built);
  };

  const handleAssistDistrictChange = (distName: string) => {
    setAssistDistrict(distName);
    const distObj = assistDistricts.find((d) => d.name === distName) || assistDistricts[0];
    const firstThana = distObj.thanas[0];
    setAssistThana(firstThana);
    setAssistZone(detectDeliveryZone(distName, firstThana));
    const built = buildGuidedAddress(assistAreaSector, assistHouseRoad, assistFlatFloor, assistLandmark, firstThana, distName, assistDivision);
    if (built) setAssistAddress(built);
  };

  const handleAssistThanaChange = (thanaName: string) => {
    setAssistThana(thanaName);
    setAssistZone(detectDeliveryZone(assistDistrict, thanaName));
    const built = buildGuidedAddress(assistAreaSector, assistHouseRoad, assistFlatFloor, assistLandmark, thanaName, assistDistrict, assistDivision);
    if (built) setAssistAddress(built);
  };

  const handleAssistQuickLocation = (divName: string, distName: string, thanaName: string) => {
    setAssistDivision(divName);
    setAssistDistrict(distName);
    setAssistThana(thanaName);
    setAssistZone(detectDeliveryZone(distName, thanaName));
    setAssistLocationSearch('');
    const built = buildGuidedAddress(assistAreaSector, assistHouseRoad, assistFlatFloor, assistLandmark, thanaName, distName, divName);
    if (built) setAssistAddress(built);
  };

  const openAddCustomer = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormDivision('Dhaka');
    setFormDistrict('Dhaka');
    setFormThana('Dhanmondi');
    setFormLocationSearch('');
    setFormAreaSector('');
    setFormHouseRoad('');
    setFormFlatFloor('');
    setFormLandmark('');
    setFormAddress('');
    setFormZone('inside-dhaka');
    setFormStrength('');
    setFormFlavor('');
    setFormDevice('');
    setFormNotes('');
    setFormTags('');
    setEditModalOpen(true);
  };

  const openEditCustomer = (cust: UnifiedCustomer) => {
    setEditingCustomer(cust.savedRecord || null);
    setFormName(cust.fullName);
    setFormPhone(cust.phone === 'Not provided' ? '' : cust.phone);
    setFormEmail(cust.email || '');
    setFormLocationSearch('');
    setFormAreaSector('');
    setFormHouseRoad('');
    setFormFlatFloor('');
    setFormLandmark('');
    setFormAddress(cust.address === 'Walk-in / Counter' ? '' : cust.address);

    const matched = findLocationByCityArea(cust.cityArea || cust.address || '');
    if (matched) {
      setFormDivision(matched.division);
      setFormDistrict(matched.district);
      setFormThana(matched.thana);
      setFormZone(cust.deliveryZone || matched.zone);
    } else {
      setFormDivision('Dhaka');
      setFormDistrict('Dhaka');
      setFormThana('Dhanmondi');
      setFormZone(cust.deliveryZone || 'inside-dhaka');
    }

    setFormStrength(cust.preferredStrength || '');
    setFormFlavor(cust.preferredFlavor || '');
    setFormDevice(cust.favoriteDevice || '');
    setFormNotes(cust.notes || '');
    setFormTags((cust.tags || []).join(', '));
    setEditModalOpen(true);
  };

  const handleSaveCustomerForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) return;
    const nowIso = new Date().toISOString();
    const resolvedCityArea = `${formThana}, ${formDistrict}`;
    const rawAddress = formAddress.trim();
    const formattedAddress = rawAddress
      ? rawAddress.toLowerCase().includes(formThana.toLowerCase())
        ? rawAddress
        : `${rawAddress}, ${formThana}, ${formDistrict} (${formDivision})`
      : `${formThana}, ${formDistrict} (${formDivision})`;

    const record: CustomerRecord = {
      id: editingCustomer?.id || `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: formName.trim(),
      phone: formPhone.trim(),
      email: formEmail.trim() || undefined,
      address: formattedAddress,
      cityArea: resolvedCityArea,
      deliveryZone: formZone,
      preferredStrength: formStrength.trim() || undefined,
      preferredFlavor: formFlavor.trim() || undefined,
      favoriteDevice: formDevice.trim() || undefined,
      notes: formNotes.trim() || undefined,
      tags: formTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      createdAt: editingCustomer?.createdAt || nowIso,
      updatedAt: nowIso
    };
    onSaveCustomer(record);
    setEditModalOpen(false);
  };

  const openOrderAssist = (cust: UnifiedCustomer, prefillItems?: CartItem[]) => {
    setAssistModalCustomer(cust);
    setAssistCart(prefillItems ? prefillItems.map((i) => ({ ...i })) : []);
    setAssistProductSearch('');
    setAssistPayment('cod');
    setAssistDiscount(0);
    setAssistLocationSearch('');
    setAssistAreaSector('');
    setAssistHouseRoad('');
    setAssistFlatFloor('');
    setAssistLandmark('');
    setAssistAddress(cust.address === 'Walk-in / Counter' ? '' : cust.address);

    const matched = findLocationByCityArea(cust.cityArea || cust.address || '');
    if (matched) {
      setAssistDivision(matched.division);
      setAssistDistrict(matched.district);
      setAssistThana(matched.thana);
      setAssistZone(cust.deliveryZone || matched.zone);
    } else {
      setAssistDivision('Dhaka');
      setAssistDistrict('Dhaka');
      setAssistThana('Dhanmondi');
      setAssistZone(cust.deliveryZone || 'inside-dhaka');
    }

    setAssistNotes(cust.notes || 'Assisted order created by Owner Studio');
    setAssistRef('');
  };

  const addProductToAssistCart = (p: Product) => {
    const defaultColor =
      p.colorOptions && p.colorStock
        ? p.colorOptions.find((c) => (p.colorStock?.[c] ?? 1) > 0) || p.colorOptions[0]
        : p.colorOptions?.[0];

    setAssistCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === p.id);
      if (idx > -1) {
        return prev.map((item, i) => (i === idx ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [
        ...prev,
        {
          product: p,
          quantity: 1,
          selectedStrength: p.defaultStrength || p.strengthOptions?.[0],
          selectedResistance: p.resistanceOptions?.[0],
          selectedColor: defaultColor
        }
      ];
    });
  };

  const handleSubmitAssistedOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistModalCustomer || assistCart.length === 0) return;

    const subtotal = assistCart.reduce((sum, it) => sum + it.product.price * it.quantity, 0);
    const freeThreshold = deliveryConfig?.freeDeliveryThreshold ?? 3500;
    const insideFee = deliveryConfig?.insideDhakaFee ?? 80;
    const subFee = deliveryConfig?.subDhakaFee ?? 100;
    const outsideFee = deliveryConfig?.outsideDhakaFee ?? 130;
    const outsideDiscounted = deliveryConfig?.outsideDhakaDiscountedFee ?? 50;

    const deliveryFee =
      subtotal >= freeThreshold
        ? assistZone === 'outside-dhaka'
          ? outsideDiscounted
          : 0
        : assistZone === 'inside-dhaka'
        ? insideFee
        : assistZone === 'sub-dhaka'
        ? subFee
        : outsideFee;

    const safeDiscount = Math.max(0, Number(assistDiscount) || 0);
    const total = Math.max(0, subtotal + deliveryFee - safeDiscount);
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const orderId = `DS-${Date.now().toString().slice(-4)}${suffix}`;

    const resolvedCityArea = `${assistThana}, ${assistDistrict}`;
    const rawAddress = assistAddress.trim();
    const formattedAddress = rawAddress
      ? rawAddress.toLowerCase().includes(assistThana.toLowerCase())
        ? rawAddress
        : `${rawAddress}, ${assistThana}, ${assistDistrict} (${assistDivision})`
      : `${assistThana}, ${assistDistrict} (${assistDivision})`;

    const newOrder: Order = {
      orderId,
      createdAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      customer: {
        fullName: assistModalCustomer.fullName,
        phone: assistModalCustomer.phone === 'Not provided' ? '01700000000' : assistModalCustomer.phone,
        email: assistModalCustomer.email,
        address: formattedAddress,
        cityArea: resolvedCityArea,
        deliveryZone: assistZone,
        notes: assistNotes.trim() || undefined
      },
      items: assistCart,
      subtotal,
      deliveryFee,
      discount: safeDiscount,
      total,
      paymentMethod: assistPayment,
      trxId: assistPayment === 'bkash' && assistRef.trim() ? assistRef.trim() : undefined,
      bankReference: assistPayment === 'bank' && assistRef.trim() ? assistRef.trim() : undefined,
      bankSenderName: assistPayment === 'bank' ? assistModalCustomer.fullName : undefined,
      status: 'Confirmed',
      courier: assistZone === 'outside-dhaka' ? 'Steadfast Courier' : 'Pathao Express',
      trackingNumber: `BD-TRK-${suffix}`,
      estimatedDelivery:
        assistZone === 'inside-dhaka'
          ? deliveryConfig?.estimatedDhakaText || 'Today / Tomorrow (24h)'
          : deliveryConfig?.estimatedOutsideText || '2-3 Business Days'
    };

    onCreateAssistedOrder(newOrder);
    setAssistModalCustomer(null);
  };

  const handleWhatsAppRecommendation = (cust: UnifiedCustomer, recProduct?: Product) => {
    const cleanPhone = (cust.phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.length < 6) return;
    const intl = cleanPhone.startsWith('88') ? cleanPhone : `88${cleanPhone}`;
    const msg = recProduct
      ? `Assalamu Alaikum ${cust.fullName}! Based on your previous orders with ${storeName}, we think you'll love *${recProduct.name}* (৳${recProduct.price.toLocaleString()}). Reply YES and we'll dispatch it straight to ${cust.cityArea}!`
      : `Assalamu Alaikum ${cust.fullName}! Thank you for being a valued ${storeName} customer. Need a quick restock or flavor recommendation delivered to ${cust.cityArea}? Just reply here!`;
    openExternalUrl(`https://wa.me/${intl}?text=${encodeURIComponent(msg)}`);
  };

  const handleCopyPhone = async (phone: string) => {
    await safeCopyText(phone);
    setCopiedPhone(phone);
    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopiedPhone(null), 1800);
  };

  const handleExportCSV = () => {
    const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Customer Name',
      'Phone Number',
      'Address',
      'City / Area',
      'Orders Count',
      'Total Spent (BDT)',
      'Last Purchase Date',
      'Products Purchased (Date)',
      'Preferred Strength',
      'Preferred Flavor',
      'Notes'
    ];
    const rows = unifiedCustomers.map((c) => [
      csvEscape(c.fullName),
      csvEscape(c.phone),
      csvEscape(c.address),
      csvEscape(c.cityArea),
      c.orderCount,
      c.totalSpent,
      csvEscape(c.lastPurchaseDate),
      csvEscape(
        c.purchases
          .map((p) => `[${p.date}] ${p.quantity}x ${p.productName}`)
          .join(' | ')
      ),
      csvEscape(c.preferredStrength || ''),
      csvEscape(c.preferredFlavor || ''),
      csvEscape(c.notes || '')
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhakaiya_smoke_customers_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const assistSubtotal = assistCart.reduce((s, it) => s + it.product.price * it.quantity, 0);
  const assistFreeThreshold = deliveryConfig?.freeDeliveryThreshold ?? 3500;
  const assistDeliveryFee =
    assistCart.length === 0
      ? 0
      : assistSubtotal >= assistFreeThreshold
      ? assistZone === 'outside-dhaka'
        ? deliveryConfig?.outsideDhakaDiscountedFee ?? 50
        : 0
      : assistZone === 'inside-dhaka'
      ? deliveryConfig?.insideDhakaFee ?? 80
      : assistZone === 'sub-dhaka'
      ? deliveryConfig?.subDhakaFee ?? 100
      : deliveryConfig?.outsideDhakaFee ?? 130;
  const assistSafeDiscount = Math.max(0, Number(assistDiscount) || 0);
  const assistGrandTotal = Math.max(0, assistSubtotal + assistDeliveryFee - assistSafeDiscount);

  const assistFilteredProducts = products.filter((p) => {
    const q = assistProductSearch.toLowerCase();
    return (
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Total Customers</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{stats.total}</div>
          <span className="text-[10px] text-neutral-500">Online + POS + Saved profiles</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Repeat Buyers</span>
            <Star className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">{stats.repeat}</div>
          <span className="text-[10px] text-neutral-500">2+ completed orders</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Items Purchased</span>
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 font-mono">{stats.totalItemsBought}</div>
          <span className="text-[10px] text-neutral-500">Tracked across purchase dates</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Customer Lifetime Spend</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            ৳{stats.totalSpent.toLocaleString()}
          </div>
          <span className="text-[10px] text-neutral-500">Total recorded purchases</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone, address, product bought, or date..."
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'repeat', label: 'Repeat' },
              { id: 'vip', label: 'VIP (৳4k+)' },
              { id: 'saved', label: 'Saved Profiles' }
            ].map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => setSegmentFilter(seg.id as typeof segmentFilter)}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                  segmentFilter === seg.id
                    ? 'bg-amber-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {seg.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={openAddCustomer}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Customer List (Left 5 cols) + Detailed Timeline & Order Assist (Right 7 cols) */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-neutral-600 mx-auto" />
          <h4 className="text-base font-bold text-white">No Customer Records Yet</h4>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            Customer profiles appear here automatically whenever an online order or POS sale is completed, or you can add a customer manually for hassle-free repeat ordering.
          </p>
          <button
            type="button"
            onClick={openAddCustomer}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add First Customer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Customer List */}
          <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-neutral-950/70 border-b border-neutral-800 flex items-center justify-between text-xs">
              <span className="font-bold text-neutral-300">
                Customer Directory ({filteredCustomers.length})
              </span>
              <span className="text-[10px] text-neutral-500">Click to inspect & assist</span>
            </div>

            <div className="divide-y divide-neutral-800/70 max-h-[680px] overflow-y-auto">
              {filteredCustomers.map((cust) => {
                const isSelected = selectedCustomer?.key === cust.key;
                return (
                  <button
                    key={cust.key}
                    type="button"
                    onClick={() => setSelectedKey(cust.key)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/10 border-l-2 border-l-amber-400'
                        : 'hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm truncate">
                            {cust.fullName}
                          </span>
                          {cust.totalSpent >= 4000 && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-neutral-400 font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-neutral-500" />
                          {cust.phone}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-mono font-black text-amber-400 text-xs">
                          ৳{cust.totalSpent.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          {cust.orderCount} {cust.orderCount === 1 ? 'order' : 'orders'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-400 gap-2">
                      <span className="truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-neutral-500 flex-shrink-0" />
                        {cust.address} ({cust.cityArea})
                      </span>
                      <span className="text-[10px] text-neutral-500 whitespace-nowrap">
                        {cust.lastPurchaseDate}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Customer Profile, Purchase History by Date, Recommendations & Order Assist */}
          {selectedCustomer && (
            <div className="lg:col-span-7 space-y-4">
              {/* Profile Header Card */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-neutral-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-black text-white">{selectedCustomer.fullName}</h3>
                      {selectedCustomer.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300">
                      <span className="font-mono flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-amber-400" />
                        {selectedCustomer.phone}
                        {selectedCustomer.phone !== 'Not provided' && (
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(selectedCustomer.phone)}
                            className="text-neutral-400 hover:text-white cursor-pointer"
                            title="Copy phone"
                          >
                            {copiedPhone === selectedCustomer.phone ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </span>
                      <span className="text-neutral-600">•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        {selectedCustomer.address} ({selectedCustomer.cityArea})
                      </span>
                    </div>
                  </div>

                  {/* Quick Owner Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditCustomer(selectedCustomer)}
                      className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                      Edit Info & Preferences
                    </button>

                    {selectedCustomer.savedRecord &&
                      (confirmDeleteId === selectedCustomer.savedRecord.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCustomer(selectedCustomer.savedRecord!.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-xl bg-neutral-800 text-neutral-300 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(selectedCustomer.savedRecord!.id)}
                          className="p-1.5 rounded-xl bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 cursor-pointer"
                          title="Delete saved profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ))}
                  </div>
                </div>

                {/* Preferences & Quick Order Assist Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                      Preferred Strength
                    </span>
                    <span className="font-bold text-amber-300">
                      {selectedCustomer.preferredStrength ||
                        selectedCustomer.purchases.find((p) => p.variant)?.variant ||
                        'Not recorded'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                      Favorite Flavor / Device
                    </span>
                    <span className="font-bold text-white truncate block">
                      {selectedCustomer.preferredFlavor ||
                        selectedCustomer.favoriteDevice ||
                        selectedCustomer.purchases[0]?.category ||
                        'Not recorded'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                      Last Purchase Date
                    </span>
                    <span className="font-bold text-emerald-400 font-mono text-[11px]">
                      {selectedCustomer.lastPurchaseDate}
                    </span>
                  </div>
                </div>

                {selectedCustomer.notes && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                    <strong className="text-amber-400">Owner Note:</strong> {selectedCustomer.notes}
                  </div>
                )}

                {/* Hassle-Free Order Assist Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openOrderAssist(selectedCustomer)}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/20"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Create Assisted Order
                  </button>

                  {selectedCustomer.lastOrderItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        openOrderAssist(selectedCustomer, selectedCustomer.lastOrderItems)
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-amber-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      1-Click Reorder Last Items
                    </button>
                  )}

                  {selectedCustomer.phone !== 'Not provided' && (
                    <button
                      type="button"
                      onClick={() => handleWhatsAppRecommendation(selectedCustomer)}
                      className="px-3.5 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp Follow-Up
                    </button>
                  )}
                </div>
              </div>

              {/* Purchase History By Date */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    Products Purchased by Date ({selectedCustomer.purchases.length})
                  </h4>
                  <span className="text-[11px] font-mono text-neutral-400">
                    Total Spent: <strong className="text-white">৳{selectedCustomer.totalSpent.toLocaleString()}</strong>
                  </span>
                </div>

                {selectedCustomer.purchases.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-4 text-center">
                    No recorded purchases yet for this customer. Use <strong>Create Assisted Order</strong> above to place their first order.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-[10px] uppercase font-mono text-neutral-400 border-b border-neutral-800">
                        <tr>
                          <th className="py-2 pr-3">Date</th>
                          <th className="py-2 pr-3">Product & Variant</th>
                          <th className="py-2 px-2 text-center">Qty</th>
                          <th className="py-2 px-2 text-right">Amount</th>
                          <th className="py-2 pl-2 text-right">Ref / Mode</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800/60">
                        {selectedCustomer.purchases.map((line) => (
                          <tr key={line.id} className="hover:bg-neutral-950/60">
                            <td className="py-2.5 pr-3 font-mono text-[11px] text-neutral-400 whitespace-nowrap">
                              {line.date}
                            </td>
                            <td className="py-2.5 pr-3">
                              <div className="font-bold text-white">{line.productName}</div>
                              <div className="text-[10px] text-neutral-400 capitalize">
                                {line.category}
                                {line.variant ? ` • ${line.variant}` : ''}
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono font-bold text-white">
                              {line.quantity}x
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-amber-400 whitespace-nowrap">
                              ৳{line.lineTotal.toLocaleString()}
                            </td>
                            <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                              <span className="font-mono text-[10px] text-neutral-300 block">
                                {line.reference}
                              </span>
                              <span className="text-[9px] uppercase font-bold text-neutral-500">
                                {line.channel} • {line.paymentMethod}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Personalized Future Recommendations */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    Smart Recommendations for Next Order
                  </h4>
                  <span className="text-[11px] text-neutral-400">
                    Based on past purchases & preferences
                  </span>
                </div>

                {recommendations.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    Add products to your store catalog to generate tailored customer recommendations.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recommendations.map(({ product, reason }) => (
                      <div
                        key={product.id}
                        className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex gap-3 items-center"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={handleImageFallback}
                          className="w-12 h-12 rounded-lg object-cover bg-neutral-900 flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-white text-xs truncate">
                            {product.name}
                          </div>
                          <div className="text-[10px] text-emerald-400 truncate">{reason}</div>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="font-mono font-bold text-amber-400 text-xs">
                              ৳{product.price.toLocaleString()}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  openOrderAssist(selectedCustomer, [
                                    {
                                      product,
                                      quantity: 1,
                                      selectedStrength:
                                        product.defaultStrength || product.strengthOptions?.[0],
                                      selectedResistance: product.resistanceOptions?.[0]
                                    }
                                  ])
                                }
                                className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black font-bold text-[10px] cursor-pointer transition-colors"
                              >
                                Order
                              </button>
                              {selectedCustomer.phone !== 'Not provided' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleWhatsAppRecommendation(selectedCustomer, product)
                                  }
                                  className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black font-bold text-[10px] cursor-pointer transition-colors"
                                  title="Recommend on WhatsApp"
                                >
                                  Suggest
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT CUSTOMER PROFILE MODAL */}
      {editModalOpen && (
        <div
          onClick={() => setEditModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-3 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col text-white shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
              <h3 className="text-base font-black">
                {editingCustomer ? 'Edit Customer Info & Preferences' : 'Add Customer Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerForm} className="flex-1 overflow-y-auto p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Tanvir Hossain"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="customer@email.com"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Full Bangladesh Division -> District -> Thana Selector */}
              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Location (All 8 Divisions, 64 Districts & Every Thana)
                  </label>
                  <span className="text-[10px] font-mono text-emerald-400">
                    {formZone === 'inside-dhaka'
                      ? 'Inside Dhaka'
                      : formZone === 'sub-dhaka'
                      ? 'Sub-Dhaka'
                      : 'Outside Dhaka'}
                  </span>
                </div>

                {/* Quick Thana / District Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formLocationSearch}
                    onChange={(e) => setFormLocationSearch(e.target.value)}
                    placeholder="Quick search Thana or District (e.g. Bashundhara, Uttara, Savar, Sylhet...)"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-8 pr-8 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                  {formLocationSearch && (
                    <button
                      type="button"
                      onClick={() => setFormLocationSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {editLocationMatches.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {editLocationMatches.map((loc) => (
                      <button
                        key={`${loc.division}-${loc.district}-${loc.thana}`}
                        type="button"
                        onClick={() => handleFormQuickLocation(loc.division, loc.district, loc.thana)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-black border border-amber-500/30 text-[11px] font-semibold text-amber-200 transition-colors cursor-pointer"
                      >
                        {loc.thana} • {loc.district} ({loc.division})
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                      Division (8)
                    </label>
                    <select
                      value={formDivision}
                      onChange={(e) => handleFormDivisionChange(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {BANGLADESH_DIVISIONS.map((div) => (
                        <option key={div.name} value={div.name}>
                          {div.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                      District ({editDistricts.length})
                    </label>
                    <select
                      value={formDistrict}
                      onChange={(e) => handleFormDistrictChange(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {editDistricts.map((dist) => (
                        <option key={dist.name} value={dist.name}>
                          {dist.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                      Thana ({editThanas.length})
                    </label>
                    <select
                      value={formThana}
                      onChange={(e) => handleFormThanaChange(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {editThanas.map((thana) => (
                        <option key={thana} value={thana}>
                          {thana}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                      Delivery Zone
                    </label>
                    <select
                      value={formZone}
                      onChange={(e) => setFormZone(e.target.value as typeof formZone)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="inside-dhaka">Inside Dhaka</option>
                      <option value="sub-dhaka">Sub-Dhaka</option>
                      <option value="outside-dhaka">Outside Dhaka</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Guided Address Helper */}
              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                <span className="text-[11px] font-bold text-neutral-300 block">
                  Quick Address Helper (Tap an area or fill fields below)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {editAreaSuggestions.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => {
                        setFormAreaSector(area);
                        const built = buildGuidedAddress(
                          area,
                          formHouseRoad,
                          formFlatFloor,
                          formLandmark,
                          formThana,
                          formDistrict,
                          formDivision
                        );
                        if (built) setFormAddress(built);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                        formAreaSector === area
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-amber-500/40'
                      }`}
                    >
                      + {area}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={formAreaSector}
                    onChange={(e) => {
                      setFormAreaSector(e.target.value);
                      const built = buildGuidedAddress(
                        e.target.value,
                        formHouseRoad,
                        formFlatFloor,
                        formLandmark,
                        formThana,
                        formDistrict,
                        formDivision
                      );
                      if (built) setFormAddress(built);
                    }}
                    placeholder="Area / Sector / Block / Village"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500"
                  />
                  <input
                    type="text"
                    value={formHouseRoad}
                    onChange={(e) => {
                      setFormHouseRoad(e.target.value);
                      const built = buildGuidedAddress(
                        formAreaSector,
                        e.target.value,
                        formFlatFloor,
                        formLandmark,
                        formThana,
                        formDistrict,
                        formDivision
                      );
                      if (built) setFormAddress(built);
                    }}
                    placeholder="House / Holding No & Road No"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500"
                  />
                  <input
                    type="text"
                    value={formFlatFloor}
                    onChange={(e) => {
                      setFormFlatFloor(e.target.value);
                      const built = buildGuidedAddress(
                        formAreaSector,
                        formHouseRoad,
                        e.target.value,
                        formLandmark,
                        formThana,
                        formDistrict,
                        formDivision
                      );
                      if (built) setFormAddress(built);
                    }}
                    placeholder="Flat / Floor / Building / Shop Name"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500"
                  />
                  <input
                    type="text"
                    value={formLandmark}
                    onChange={(e) => {
                      setFormLandmark(e.target.value);
                      const built = buildGuidedAddress(
                        formAreaSector,
                        formHouseRoad,
                        formFlatFloor,
                        e.target.value,
                        formThana,
                        formDistrict,
                        formDivision
                      );
                      if (built) setFormAddress(built);
                    }}
                    placeholder="Famous Landmark / Mosque / Bazar"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-neutral-400 font-semibold block mb-1">Full Address</label>
                  <input
                    type="text"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder={`House, Road, Sector, ${formThana}, ${formDistrict}...`}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Preferred Strength
                  </label>
                  <input
                    type="text"
                    value={formStrength}
                    onChange={(e) => setFormStrength(e.target.value)}
                    placeholder="e.g. 35mg, 50mg, 3mg"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Preferred Flavor Profile
                  </label>
                  <input
                    type="text"
                    value={formFlavor}
                    onChange={(e) => setFormFlavor(e.target.value)}
                    placeholder="e.g. Icy Fruit, Mint & Menthol, Tobacco"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Current Device</label>
                  <input
                    type="text"
                    value={formDevice}
                    onChange={(e) => setFormDevice(e.target.value)}
                    placeholder="e.g. Caliburn G3, XROS 4"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="e.g. VIP, Regular, Wholesale"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Private Customer Notes (Order Assist & Delivery Tips)
                  </label>
                  <textarea
                    rows={2}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="e.g. Prefers evening delivery after 6 PM, likes icy watermelon salts..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                >
                  Save Customer Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HASSLE-FREE ORDER ASSIST MODAL */}
      {assistModalCustomer && (
        <div
          onClick={() => setAssistModalCustomer(null)}
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-3 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col text-white shadow-2xl overflow-hidden"
          >
            <div className="bg-neutral-950 px-5 py-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="text-base font-black text-white">
                  Hassle-Free Order Assist — {assistModalCustomer.fullName}
                </h3>
                <p className="text-[11px] text-neutral-400">
                  Customer info pre-filled ({assistModalCustomer.phone}) • All 8 Divisions, 64 Districts & Every Thana supported
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssistModalCustomer(null)}
                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitAssistedOrder}
              className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs"
            >
              {/* Left: Product Picker (5 cols) */}
              <div className="lg:col-span-5 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={assistProductSearch}
                    onChange={(e) => setAssistProductSearch(e.target.value)}
                    placeholder="Search catalog to add items..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-white"
                  />
                </div>

                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {assistFilteredProducts.length === 0 ? (
                    <p className="text-neutral-500 text-center py-6">No products available in catalog.</p>
                  ) : (
                    assistFilteredProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={p.image}
                            alt={p.name}
                            onError={handleImageFallback}
                            className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">{p.name}</div>
                            <div className="text-[10px] text-neutral-400 font-mono">
                              ৳{p.price.toLocaleString()} • Stock: {p.stockCount ?? 20}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addProductToAssistCart(p)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black flex items-center gap-1 cursor-pointer flex-shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right: Delivery, Payment & Order Confirmation (7 cols) */}
              <div className="lg:col-span-7 space-y-3.5">
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                  <div className="font-bold text-amber-400 uppercase text-[10px]">
                    Selected Items ({assistCart.reduce((s, i) => s + i.quantity, 0)})
                  </div>
                  {assistCart.length === 0 ? (
                    <p className="text-neutral-500 text-[11px]">
                      Tap "+ Add" on any product to build this customer's order.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {assistCart.map((it, idx) => (
                        <div
                          key={`${it.product.id}-${idx}`}
                          className="flex items-center justify-between gap-2 bg-neutral-900 px-2.5 py-1.5 rounded-lg"
                        >
                          <span className="truncate font-semibold text-white">
                            {it.quantity}x {it.product.name}
                            {it.selectedColor ? ` [${it.selectedColor}]` : it.selectedStrength ? ` [${it.selectedStrength}]` : ''}
                          </span>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="font-mono text-amber-400">
                              ৳{(it.product.price * it.quantity).toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setAssistCart((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-neutral-500 hover:text-red-400 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bangladesh Division -> District -> Thana Selector */}
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      Delivery Location (Division → District → Thana)
                    </label>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {assistThana}, {assistDistrict}
                    </span>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={assistLocationSearch}
                      onChange={(e) => setAssistLocationSearch(e.target.value)}
                      placeholder="Quick find Thana or District (e.g. Uttara, Savar, Sylhet Sadar...)"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-8 pr-8 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                    {assistLocationSearch && (
                      <button
                        type="button"
                        onClick={() => setAssistLocationSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {assistLocationMatches.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {assistLocationMatches.map((loc) => (
                        <button
                          key={`${loc.division}-${loc.district}-${loc.thana}`}
                          type="button"
                          onClick={() => handleAssistQuickLocation(loc.division, loc.district, loc.thana)}
                          className="px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-black border border-amber-500/30 text-[10px] font-semibold text-amber-200 transition-colors cursor-pointer"
                        >
                          {loc.thana} • {loc.district} ({loc.division})
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="text-neutral-400 text-[10px] block mb-1">Division</label>
                      <select
                        value={assistDivision}
                        onChange={(e) => handleAssistDivisionChange(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-1.5 text-white"
                      >
                        {BANGLADESH_DIVISIONS.map((div) => (
                          <option key={div.name} value={div.name}>
                            {div.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-neutral-400 text-[10px] block mb-1">District</label>
                      <select
                        value={assistDistrict}
                        onChange={(e) => handleAssistDistrictChange(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-1.5 text-white"
                      >
                        {assistDistricts.map((dist) => (
                          <option key={dist.name} value={dist.name}>
                            {dist.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-neutral-400 text-[10px] block mb-1">Thana</label>
                      <select
                        value={assistThana}
                        onChange={(e) => handleAssistThanaChange(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-1.5 text-white"
                      >
                        {assistThanas.map((thana) => (
                          <option key={thana} value={thana}>
                            {thana}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-neutral-400 text-[10px] block mb-1">Delivery Zone</label>
                      <select
                        value={assistZone}
                        onChange={(e) => setAssistZone(e.target.value as typeof assistZone)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-1.5 text-white"
                      >
                        <option value="inside-dhaka">Inside Dhaka</option>
                        <option value="sub-dhaka">Sub-Dhaka</option>
                        <option value="outside-dhaka">Outside Dhaka</option>
                      </select>
                    </div>
                  </div>

                  {/* Quick Area Suggestions & Guided Address Helper */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {assistAreaSuggestions.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => {
                          setAssistAreaSector(area);
                          const built = buildGuidedAddress(
                            area,
                            assistHouseRoad,
                            assistFlatFloor,
                            assistLandmark,
                            assistThana,
                            assistDistrict,
                            assistDivision
                          );
                          if (built) setAssistAddress(built);
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer ${
                          assistAreaSector === area
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-amber-500/40'
                        }`}
                      >
                        + {area}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={assistAreaSector}
                      onChange={(e) => {
                        setAssistAreaSector(e.target.value);
                        const built = buildGuidedAddress(
                          e.target.value,
                          assistHouseRoad,
                          assistFlatFloor,
                          assistLandmark,
                          assistThana,
                          assistDistrict,
                          assistDivision
                        );
                        if (built) setAssistAddress(built);
                      }}
                      placeholder="Area / Sector / Block"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-500"
                    />
                    <input
                      type="text"
                      value={assistHouseRoad}
                      onChange={(e) => {
                        setAssistHouseRoad(e.target.value);
                        const built = buildGuidedAddress(
                          assistAreaSector,
                          e.target.value,
                          assistFlatFloor,
                          assistLandmark,
                          assistThana,
                          assistDistrict,
                          assistDivision
                        );
                        if (built) setAssistAddress(built);
                      }}
                      placeholder="House & Road No"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-500"
                    />
                    <input
                      type="text"
                      value={assistFlatFloor}
                      onChange={(e) => {
                        setAssistFlatFloor(e.target.value);
                        const built = buildGuidedAddress(
                          assistAreaSector,
                          assistHouseRoad,
                          e.target.value,
                          assistLandmark,
                          assistThana,
                          assistDistrict,
                          assistDivision
                        );
                        if (built) setAssistAddress(built);
                      }}
                      placeholder="Flat / Floor / Building"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-500"
                    />
                    <input
                      type="text"
                      value={assistLandmark}
                      onChange={(e) => {
                        setAssistLandmark(e.target.value);
                        const built = buildGuidedAddress(
                          assistAreaSector,
                          assistHouseRoad,
                          assistFlatFloor,
                          e.target.value,
                          assistThana,
                          assistDistrict,
                          assistDivision
                        );
                        if (built) setAssistAddress(built);
                      }}
                      placeholder="Landmark / Mosque / Bazar"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-500"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Full Delivery Address *</label>
                    <input
                      type="text"
                      required
                      value={assistAddress}
                      onChange={(e) => setAssistAddress(e.target.value)}
                      placeholder={`House, Road, Flat, ${assistThana}, ${assistDistrict}...`}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['bkash', 'bank', 'cod'] as const).map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setAssistPayment(pm)}
                      className={`py-2 rounded-xl border font-bold uppercase text-[11px] cursor-pointer ${
                        assistPayment === pm
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800'
                      }`}
                    >
                      {pm === 'bank' ? 'Bank Transfer' : pm === 'cod' ? 'COD' : 'bKash'}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-neutral-400 block mb-1">Discount (৳)</label>
                    <input
                      type="number"
                      min="0"
                      value={assistDiscount || ''}
                      onChange={(e) => setAssistDiscount(Math.max(0, Number(e.target.value) || 0))}
                      placeholder="0"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-2 text-amber-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">
                      {assistPayment === 'bkash'
                        ? 'bKash TrxID (Optional)'
                        : assistPayment === 'bank'
                        ? 'Bank Ref (Optional)'
                        : 'Order Note'}
                    </label>
                    {assistPayment === 'cod' ? (
                      <input
                        type="text"
                        value={assistNotes}
                        onChange={(e) => setAssistNotes(e.target.value)}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-2 text-white"
                      />
                    ) : (
                      <input
                        type="text"
                        value={assistRef}
                        onChange={(e) => setAssistRef(e.target.value)}
                        placeholder="Trx / Reference"
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-2 text-white font-mono"
                      />
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1 text-[11px] font-mono">
                  <div className="flex justify-between text-neutral-400">
                    <span>Items Subtotal:</span>
                    <span className="text-white">৳{assistSubtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Delivery Charge:</span>
                    <span className={assistDeliveryFee === 0 ? 'text-emerald-400' : 'text-white'}>
                      {assistDeliveryFee === 0 ? 'FREE' : `৳${assistDeliveryFee}`}
                    </span>
                  </div>
                  {assistSafeDiscount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Owner Discount:</span>
                      <span>-৳{assistSafeDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs font-black text-amber-400 pt-1 border-t border-neutral-800">
                    <span>Grand Total:</span>
                    <span>৳{assistGrandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={assistCart.length === 0}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Place Assisted Order (Total: ৳{assistGrandTotal.toLocaleString()})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
