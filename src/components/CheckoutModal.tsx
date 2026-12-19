import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  Info,
  Landmark,
  Smartphone,
  Banknote,
  Upload,
  Award,
  UserCheck,
  Lock,
  Sparkles,
  AlertTriangle,
  MapPin,
  Search
} from 'lucide-react';
import { DhakaiyaLogo } from './DhakaiyaLogo';
import { CartItem, Order, Coupon, CustomerAccount, Product } from '../types';
import { DEFAULT_LAYOUT_CONFIG, SiteLayoutConfig } from '../config/layoutConfig';
import { safeCopyText, openExternalUrl } from '../utils/storage';
import { uploadProductImage } from '../utils/imageUpload';
import { CustomerAuthForm } from './CustomerAuthForm';
import {
  calculateEarnedPoints,
  MIN_REDEEM_POINTS,
  POINTS_EARN_UNIT_TK,
  POINT_VALUE_TK
} from '../utils/customerAuth';
import {
  BANGLADESH_DIVISIONS,
  detectDeliveryZone,
  getAreaSuggestionsForThana,
  searchBangladeshLocations,
  findLocationByCityArea
} from '../data/bangladeshAddressData';
import { VariantSwapBadge } from './VibeEffects';
import '../styles/vibeEffects.css';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  products?: Product[];
  coupons?: Coupon[];
  onOrderPlaced: (order: Order) => void;
  whatsAppNumber?: string;
  paymentConfig?: SiteLayoutConfig['payments'];
  deliveryConfig?: SiteLayoutConfig['delivery'];
  logoUrl?: string;
  storeName?: string;
  currentCustomer?: CustomerAccount | null;
  customerAccounts?: CustomerAccount[];
  onCustomerAuthenticated?: (account: CustomerAccount, isNewAccount: boolean) => void;
  onOpenCustomerAccount?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items = [],
  products = [],
  coupons = [],
  onOrderPlaced,
  whatsAppNumber = '8801712345678',
  paymentConfig,
  deliveryConfig,
  logoUrl,
  storeName,
  currentCustomer = null,
  customerAccounts = [],
  onCustomerAuthenticated,
  onOpenCustomerAccount
}) => {
  const payments = paymentConfig || DEFAULT_LAYOUT_CONFIG.payments;
  const delivery = deliveryConfig || DEFAULT_LAYOUT_CONFIG.delivery;

  const insideDhakaFee =
    Number(delivery.insideDhakaFee ?? DEFAULT_LAYOUT_CONFIG.delivery.insideDhakaFee) || 80;
  const subDhakaFee =
    Number(delivery.subDhakaFee ?? DEFAULT_LAYOUT_CONFIG.delivery.subDhakaFee) || 100;
  const outsideDhakaFee =
    Number(delivery.outsideDhakaFee ?? DEFAULT_LAYOUT_CONFIG.delivery.outsideDhakaFee) || 130;
  const outsideDhakaDiscountedFee =
    Number(
      delivery.outsideDhakaDiscountedFee ??
        DEFAULT_LAYOUT_CONFIG.delivery.outsideDhakaDiscountedFee ??
        0
    ) || 0;
  const freeDeliveryThreshold =
    Number(
      delivery.freeDeliveryThreshold ??
        DEFAULT_LAYOUT_CONFIG.delivery.freeDeliveryThreshold ??
        3000
    ) || 0;

  const defaultMethod: 'bkash' | 'bank' | 'cod' = payments.bkashEnabled
    ? 'bkash'
    : payments.bankEnabled
    ? 'bank'
    : 'cod';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [selectedDivision, setSelectedDivision] = useState('Dhaka');
  const [selectedDistrict, setSelectedDistrict] = useState('Dhaka');
  const [selectedThana, setSelectedThana] = useState('Dhanmondi');
  const [locationSearch, setLocationSearch] = useState('');
  const [areaSector, setAreaSector] = useState('');
  const [houseRoad, setHouseRoad] = useState('');
  const [flatFloor, setFlatFloor] = useState('');
  const [landmark, setLandmark] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka'>(
    'inside-dhaka'
  );
  const [notes, setNotes] = useState('');

  const activeDivisionObj =
    BANGLADESH_DIVISIONS.find((d) => d.name === selectedDivision) || BANGLADESH_DIVISIONS[0];
  const availableDistricts = activeDivisionObj.districts || [];
  const activeDistrictObj =
    availableDistricts.find((dist) => dist.name === selectedDistrict) || availableDistricts[0];
  const availableThanas = activeDistrictObj?.thanas || [];
  const areaSuggestions = getAreaSuggestionsForThana(selectedThana) || [];
  const locationMatches = locationSearch.trim()
    ? searchBangladeshLocations(locationSearch, 8) || []
    : [];
  const cityArea = `${selectedThana}, ${selectedDistrict}`;

  const [showInlineAuth, setShowInlineAuth] = useState<boolean>(true);
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState<boolean>(false);
  const [pointsToRedeemInput, setPointsToRedeemInput] = useState<number>(MIN_REDEEM_POINTS);

  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'bank' | 'cod'>(defaultMethod);
  const [trxId, setTrxId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [bankSenderName, setBankSenderName] = useState('');
  const [bankReference, setBankReference] = useState('');
  const [paymentReceiptImage, setPaymentReceiptImage] = useState<string>('');
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const syncGuidedAddress = (
    nextArea: string,
    nextHouse: string,
    nextFlat: string,
    nextLandmark: string,
    thanaName: string,
    districtName: string,
    divisionName: string
  ) => {
    const parts = [
      nextHouse.trim(),
      nextFlat.trim(),
      nextArea.trim(),
      nextLandmark.trim() ? `Near ${nextLandmark.trim()}` : ''
    ].filter(Boolean);

    if (parts.length > 0) {
      setAddress(`${parts.join(', ')}, ${thanaName}, ${districtName} (${divisionName})`);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && currentCustomer) {
      setFullName(currentCustomer.fullName || '');
      setPhone(currentCustomer.phone || '');
      setEmail(currentCustomer.email || '');
      setAddress(currentCustomer.address || '');
      if (currentCustomer.cityArea) {
        const matched = findLocationByCityArea(currentCustomer.cityArea);
        if (matched) {
          setSelectedDivision(matched.division);
          setSelectedDistrict(matched.district);
          setSelectedThana(matched.thana);
          setDeliveryZone(currentCustomer.deliveryZone || matched.zone);
        } else if (currentCustomer.deliveryZone) {
          setDeliveryZone(currentCustomer.deliveryZone);
        }
      } else if (currentCustomer.deliveryZone) {
        setDeliveryZone(currentCustomer.deliveryZone);
      }
      setShowInlineAuth(false);
    } else if (isOpen && !currentCustomer) {
      setUseLoyaltyPoints(false);
      setShowInlineAuth(true);
    }
  }, [isOpen, currentCustomer]);

  const effectiveCodEnabled =
    payments.codEnabled || (!payments.bkashEnabled && !payments.bankEnabled);

  useEffect(() => {
    if (paymentMethod === 'bkash' && !payments.bkashEnabled) {
      setPaymentMethod(payments.bankEnabled ? 'bank' : 'cod');
    } else if (paymentMethod === 'bank' && !payments.bankEnabled) {
      setPaymentMethod(payments.bkashEnabled ? 'bkash' : 'cod');
    } else if (paymentMethod === 'cod' && !effectiveCodEnabled) {
      setPaymentMethod(payments.bkashEnabled ? 'bkash' : 'bank');
    }
  }, [paymentMethod, payments.bkashEnabled, payments.bankEnabled, effectiveCodEnabled]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen || typeof document === 'undefined') return null;

  const safeProducts = Array.isArray(products) ? products : [];
  const safeCoupons = Array.isArray(coupons) ? coupons : [];
  const safeItems: CartItem[] = Array.isArray(items)
    ? items
        .filter((i) => i && i.product)
        .map((i) => ({
          ...i,
          selectedColor: i.selectedColor ? String(i.selectedColor).trim() : undefined
        }))
    : [];

  const getItemStockIssue = (item: CartItem): string | null => {
    const liveProduct = safeProducts.find((p) => p.id === item.product.id) || item.product;

    if (!liveProduct.inStock) {
      return `"${liveProduct.name || 'Item'}" is currently out of stock.`;
    }

    if (item.selectedColor && liveProduct.colorStock) {
      const colorQty = liveProduct.colorStock[item.selectedColor];
      if (typeof colorQty === 'number') {
        if (colorQty <= 0) {
          return `"${liveProduct.name || 'Item'}" (${item.selectedColor}) is out of stock. Remove it or pick another color.`;
        }
        if (item.quantity > colorQty) {
          return `Only ${colorQty} left in stock for "${liveProduct.name || 'Item'}" (${item.selectedColor}).`;
        }
        return null;
      }
    }

    if (typeof liveProduct.stockCount === 'number') {
      if (liveProduct.stockCount <= 0) {
        return `"${liveProduct.name || 'Item'}" is currently out of stock.`;
      }
      if (item.quantity > liveProduct.stockCount) {
        return `Only ${liveProduct.stockCount} left in stock for "${liveProduct.name || 'Item'}".`;
      }
    }

    return null;
  };

  const itemStockIssues = safeItems.map((item) => getItemStockIssue(item));
  const activeStockIssues = itemStockIssues.filter((msg): msg is string => Boolean(msg));
  const hasStockIssues = activeStockIssues.length > 0;

  const subtotal = safeItems.reduce(
    (sum, item) => sum + (Number(item.product?.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  const deliveryFee =
    safeItems.length === 0
      ? 0
      : freeDeliveryThreshold > 0 && subtotal >= freeDeliveryThreshold
      ? deliveryZone === 'outside-dhaka'
        ? outsideDhakaDiscountedFee
        : 0
      : deliveryZone === 'inside-dhaka'
      ? insideDhakaFee
      : deliveryZone === 'sub-dhaka'
      ? subDhakaFee
      : outsideDhakaFee;

  const isCouponExpired = (expiryDate?: string): boolean => {
    if (!expiryDate) return false;
    const parsed = new Date(expiryDate);
    if (Number.isNaN(parsed.getTime())) return false;
    parsed.setHours(23, 59, 59, 999);
    return parsed.getTime() < Date.now();
  };

  let discount = 0;
  if (appliedCoupon) {
    const matchingCoupon = safeCoupons.find(
      (c) => (c.code || '').toUpperCase() === appliedCoupon.toUpperCase()
    );
    if (matchingCoupon && matchingCoupon.active && !isCouponExpired(matchingCoupon.expiryDate)) {
      if (!matchingCoupon.minSpend || subtotal >= matchingCoupon.minSpend) {
        if (matchingCoupon.discountType === 'percentage') {
          const rawDiscount = Math.round(
            (subtotal * (Number(matchingCoupon.discountValue) || 0)) / 100
          );
          discount = matchingCoupon.maxDiscount
            ? Math.min(rawDiscount, Number(matchingCoupon.maxDiscount) || rawDiscount)
            : rawDiscount;
        } else {
          discount = Number(matchingCoupon.discountValue) || 0;
        }
      }
    } else if (!matchingCoupon && appliedCoupon === 'DHAKA50') {
      discount = 50;
    } else if (!matchingCoupon && appliedCoupon === 'SMOKE10') {
      discount = Math.round(subtotal * 0.1);
    }
  }

  const totalBeforePoints = Math.max(0, subtotal + deliveryFee - discount);
  const availablePoints = Number(currentCustomer?.pointsBalance) || 0;
  const maxRedeemablePoints = Math.min(availablePoints, totalBeforePoints);
  const isPointsRedeemEligible =
    Boolean(currentCustomer) &&
    availablePoints >= MIN_REDEEM_POINTS &&
    maxRedeemablePoints >= MIN_REDEEM_POINTS;

  const activeRedeemedPoints =
    useLoyaltyPoints && isPointsRedeemEligible
      ? Math.max(
          MIN_REDEEM_POINTS,
          Math.min(maxRedeemablePoints, Math.floor(pointsToRedeemInput || MIN_REDEEM_POINTS))
        )
      : 0;

  const pointsDiscount = activeRedeemedPoints * POINT_VALUE_TK;
  const total = Math.max(0, totalBeforePoints - pointsDiscount);
  const pointsToEarn = currentCustomer ? calculateEarnedPoints(total) : 0;
  const potentialPointsIfSignedIn = calculateEarnedPoints(totalBeforePoints);

  const handleDivisionChange = (divName: string) => {
    setSelectedDivision(divName);
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === divName) || BANGLADESH_DIVISIONS[0];
    const firstDist = divObj.districts[0];
    const firstThana = firstDist?.thanas?.[0] || '';
    const distName = firstDist?.name || '';
    setSelectedDistrict(distName);
    setSelectedThana(firstThana);
    setDeliveryZone(detectDeliveryZone(distName, firstThana));
    syncGuidedAddress(
      areaSector,
      houseRoad,
      flatFloor,
      landmark,
      firstThana,
      distName,
      divName
    );
  };

  const handleDistrictChange = (distName: string) => {
    setSelectedDistrict(distName);
    const distObj = availableDistricts.find((d) => d.name === distName) || availableDistricts[0];
    const firstThana = distObj?.thanas?.[0] || '';
    setSelectedThana(firstThana);
    setDeliveryZone(detectDeliveryZone(distName, firstThana));
    syncGuidedAddress(
      areaSector,
      houseRoad,
      flatFloor,
      landmark,
      firstThana,
      distName,
      selectedDivision
    );
  };

  const handleThanaChange = (thanaName: string) => {
    setSelectedThana(thanaName);
    setDeliveryZone(detectDeliveryZone(selectedDistrict, thanaName));
    syncGuidedAddress(
      areaSector,
      houseRoad,
      flatFloor,
      landmark,
      thanaName,
      selectedDistrict,
      selectedDivision
    );
  };

  const handleSelectQuickLocation = (divName: string, distName: string, thanaName: string) => {
    setSelectedDivision(divName);
    setSelectedDistrict(distName);
    setSelectedThana(thanaName);
    setDeliveryZone(detectDeliveryZone(distName, thanaName));
    setLocationSearch('');
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, thanaName, distName, divName);
  };

  const handleCopyField = async (key: string, val: string) => {
    await safeCopyText(val || '');
    setCopiedField(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedField(null), 2000);
  };

  const handleReceiptUpload = async (file: File) => {
    setReceiptError(null);
    setUploadingSlip(true);
    try {
      const compressed = await uploadProductImage(file, 'payments', {
        maxWidth: 700,
        maxHeight: 700,
        quality: 0.72
      } as never);
      setPaymentReceiptImage(compressed);
    } catch (err) {
      setReceiptError(
        err instanceof Error
          ? `${err.message} Please choose a valid image and try again.`
          : 'Could not attach receipt image. Please try another PNG/JPG image.'
      );
    } finally {
      setUploadingSlip(false);
    }
  };

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    const matchingCoupon = safeCoupons.find((c) => (c.code || '').toUpperCase() === code);
    if (matchingCoupon) {
      if (!matchingCoupon.active || isCouponExpired(matchingCoupon.expiryDate)) {
        setCouponError('This promo coupon is inactive or expired.');
        return;
      }
      if (matchingCoupon.minSpend && subtotal < Number(matchingCoupon.minSpend)) {
        setCouponError(
          `Requires minimum order of ৳${Number(matchingCoupon.minSpend)}. Current subtotal: ৳${subtotal}.`
        );
        return;
      }
      setAppliedCoupon(code);
      setCouponInput('');
    } else if (code === 'DHAKA50' || code === 'SMOKE10') {
      setAppliedCoupon(code);
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code. Try an active promo code.');
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Please enter your full name';
    if (!phone.trim()) {
      errs.phone = 'Mobile number is required';
    } else if (!/^01[3-9]\d{8}$/.test(phone.trim().replace(/[- ]/g, ''))) {
      errs.phone = 'Enter a valid 11-digit Bangladesh phone number (e.g. 017XXXXXXXX)';
    }
    if (!address.trim()) errs.address = 'Detailed delivery address (House, Road, Area) is required';

    if (paymentMethod === 'bkash') {
      if (!trxId.trim()) {
        errs.trxId = 'Please provide the bKash Transaction ID (TrxID)';
      }
      if (!senderNumber.trim()) {
        errs.senderNumber = 'Please provide your bKash sender mobile number';
      }
    }

    if (paymentMethod === 'bank') {
      if (!bankSenderName.trim()) {
        errs.bankSenderName = 'Please provide the sender bank account holder name';
      }
      if (!bankReference.trim()) {
        errs.bankReference = 'Please provide the Bank Transfer Reference / Slip No';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || safeItems.length === 0 || hasStockIssues) return;
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const orderId = `DS-${Date.now().toString().slice(-4)}${randomSuffix}`;

      const courierMap = {
        'inside-dhaka': 'Pathao Express' as const,
        'sub-dhaka': 'Pathao Express' as const,
        'outside-dhaka': 'Steadfast Courier' as const
      };

      const formattedAddress =
        selectedThana && address.trim().toLowerCase().includes(selectedThana.toLowerCase())
          ? address.trim()
          : `${address.trim()}, ${selectedThana}, ${selectedDistrict} (${selectedDivision})`;

      const newOrder: Order = {
        orderId,
        createdAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim() || currentCustomer?.email || undefined,
          address: formattedAddress,
          cityArea,
          deliveryZone,
          notes: notes.trim()
        },
        items: safeItems,
        subtotal,
        deliveryFee,
        discount: discount + pointsDiscount,
        couponCode: appliedCoupon || undefined,
        total,
        paymentMethod,
        trxId: paymentMethod === 'bkash' ? trxId.trim() || undefined : undefined,
        senderNumber: paymentMethod === 'bkash' ? senderNumber.trim() || undefined : undefined,
        bankSenderName: paymentMethod === 'bank' ? bankSenderName.trim() || undefined : undefined,
        bankReference: paymentMethod === 'bank' ? bankReference.trim() || undefined : undefined,
        paymentReceiptImage:
          paymentMethod === 'bank' && paymentReceiptImage ? paymentReceiptImage : undefined,
        status: paymentMethod === 'cod' ? 'Confirmed' : 'Processing',
        trackingNumber: `BD-TRK-${randomSuffix}`,
        courier: courierMap[deliveryZone],
        estimatedDelivery:
          deliveryZone === 'inside-dhaka'
            ? delivery.estimatedDhakaText || 'Same-Day Delivery'
            : delivery.estimatedOutsideText || '2-3 Business Days',
        customerAccountId: currentCustomer?.id,
        pointsEarned: pointsToEarn,
        pointsRedeemed: activeRedeemedPoints,
        pointsDiscount
      };

      onOrderPlaced(newOrder);
      setNotes('');
      setTrxId('');
      setSenderNumber('');
      setBankSenderName('');
      setBankReference('');
      setPaymentReceiptImage('');
      setAppliedCoupon(null);
      setCouponInput('');
      setUseLoyaltyPoints(false);
      setPointsToRedeemInput(MIN_REDEEM_POINTS);
      setErrors({});
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppCheckout = () => {
    if (hasStockIssues) return;
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Please enter your full name';
    if (!phone.trim()) errs.phone = 'Mobile number is required';
    if (!address.trim()) errs.address = 'Detailed delivery address is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const itemsSummary = safeItems
      .map(
        (i) =>
          `• ${i.quantity}x ${i.product.name || 'Item'} ${
            i.selectedColor ? `[${i.selectedColor}]` : ''
          } ${i.selectedStrength ? `[${i.selectedStrength}]` : ''} - ৳${
            (Number(i.product.price) || 0) * (Number(i.quantity) || 1)
          }`
      )
      .join('\n');

    const methodLabel =
      paymentMethod === 'bank'
        ? 'BANK TRANSFER'
        : paymentMethod === 'bkash'
        ? 'BKASH'
        : 'CASH ON DELIVERY';

    const msg =
      `*NEW ORDER - ${(storeName || 'DHAKAIYA SMOKE').toUpperCase()}*\n\n` +
      `*Customer Info:*\n` +
      `Name: ${fullName}\n` +
      `Phone: ${phone}\n` +
      `Division / District / Thana: ${selectedDivision} → ${selectedDistrict} → ${selectedThana} (${deliveryZone.toUpperCase()})\n` +
      `Address: ${address}\n` +
      (notes ? `Note: ${notes}\n` : '') +
      `\n*Items:*\n${itemsSummary}\n\n` +
      `Subtotal: ৳${subtotal}\n` +
      `Delivery: ৳${deliveryFee}\n` +
      (discount > 0 ? `Promo Discount: -৳${discount}\n` : '') +
      (pointsDiscount > 0 ? `Points Redeemed (${activeRedeemedPoints} pts): -৳${pointsDiscount}\n` : '') +
      `*Total: ৳${total}*\n` +
      `Payment Method: ${methodLabel}\n` +
      (paymentMethod === 'bkash' && trxId ? `bKash TrxID: ${trxId}\n` : '') +
      (paymentMethod === 'bkash' && senderNumber ? `Sender No: ${senderNumber}\n` : '') +
      (paymentMethod === 'bank' && bankSenderName ? `Bank Sender: ${bankSenderName}\n` : '') +
      (paymentMethod === 'bank' && bankReference ? `Bank Ref: ${bankReference}\n` : '') +
      `\nPlease confirm and dispatch my order!`;

    openExternalUrl(`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(msg)}`);
  };

  return createPortal(
    <div
      id="checkout-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Fast Checkout"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'none',
        filter: 'none'
      }}
    >
      <div
        id="checkout-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          opacity: 1,
          filter: 'none',
          transform: 'none',
          maxHeight: '90dvh'
        }}
        className="relative w-full max-w-4xl bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <DhakaiyaLogo variant="icon" size="sm" logoUrl={logoUrl} storeName={storeName} />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-none">
                Fast Checkout (Dhaka &amp; Nationwide BD)
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                All 8 Divisions, 64 Districts &amp; Every Thana/Upazila Covered
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            id="close-checkout-modal-btn"
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmitOrder(e)}
          className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {currentCustomer ? (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>Welcome, {currentCustomer.fullName || 'Member'}</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
                        OTP Verified
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-300">
                      Available Points:{' '}
                      <strong className="text-amber-400 font-mono">
                        {availablePoints.toLocaleString()} pts (৳{availablePoints.toLocaleString()})
                      </strong>
                    </p>
                  </div>
                </div>
                {onOpenCustomerAccount && (
                  <button
                    type="button"
                    onClick={onOpenCustomerAccount}
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-300 text-[11px] font-bold cursor-pointer"
                  >
                    My Account
                  </button>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-neutral-900/95 border border-amber-500/35 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                      Account Sign In / Sign Up (OTP Verification)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInlineAuth(!showInlineAuth)}
                    className="text-[11px] font-semibold text-neutral-400 hover:text-white underline cursor-pointer"
                  >
                    {showInlineAuth ? 'Continue as Guest (No Points)' : 'Sign In / Sign Up'}
                  </button>
                </div>

                {showInlineAuth && onCustomerAuthenticated ? (
                  <CustomerAuthForm
                    accounts={customerAccounts}
                    storeName={storeName}
                    compact={true}
                    onAuthenticated={(acc, isNew) => {
                      onCustomerAuthenticated(acc, isNew);
                      setShowInlineAuth(false);
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-300 bg-neutral-950 p-2.5 rounded-lg border border-neutral-800">
                    <span>
                      Sign in with OTP to earn{' '}
                      <strong className="text-amber-400">+{potentialPointsIfSignedIn} pts</strong>{' '}
                      on this order (1 pt per ৳{POINTS_EARN_UNIT_TK}).
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowInlineAuth(true)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 text-black font-bold flex-shrink-0 cursor-pointer"
                    >
                      Verify OTP
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Section 1: Customer Details & Address */}
            <div className="p-4 rounded-xl bg-neutral-900/90 border border-neutral-800/80 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-300 text-[10px] flex items-center justify-center font-bold">
                  1
                </span>
                Delivery Information (All Bangladesh)
              </h3>

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      id="checkout-name-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Tanvir Hossain"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-red-400 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Mobile Phone (bKash/Call) <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="tel"
                      id="checkout-phone-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01712345678"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 font-mono"
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-400 mt-1">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Quick Find Your Thana / Upazila / District
                  </label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={locationSearch}
                      onChange={(e) => setLocationSearch(e.target.value)}
                      placeholder="Type Thana or District (e.g. Uttara, Savar, Sylhet Sadar, Cox's Bazar...)"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-8 pr-8 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                    {locationSearch && (
                      <button
                        type="button"
                        onClick={() => setLocationSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {locationMatches.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {locationMatches.map((loc) => (
                        <button
                          key={`${loc.division}-${loc.district}-${loc.thana}`}
                          type="button"
                          onClick={() =>
                            handleSelectQuickLocation(loc.division, loc.district, loc.thana)
                          }
                          className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-black border border-amber-500/30 text-[11px] font-semibold text-amber-200 transition-colors cursor-pointer"
                        >
                          {loc.thana} • {loc.district} ({loc.division})
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        Division (8) <span className="text-red-400">*</span>
                      </label>
                      <select
                        id="checkout-division-select"
                        value={selectedDivision}
                        onChange={(e) => handleDivisionChange(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                      >
                        {BANGLADESH_DIVISIONS.map((div) => (
                          <option key={div.name} value={div.name}>
                            {div.name} Division
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        District ({availableDistricts.length}){' '}
                        <span className="text-red-400">*</span>
                      </label>
                      <select
                        id="checkout-district-select"
                        value={selectedDistrict}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                      >
                        {availableDistricts.map((dist) => (
                          <option key={dist.name} value={dist.name}>
                            {dist.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        Thana / Upazila ({availableThanas.length}){' '}
                        <span className="text-red-400">*</span>
                      </label>
                      <select
                        id="checkout-thana-select"
                        value={selectedThana}
                        onChange={(e) => handleThanaChange(e.target.value)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                      >
                        {availableThanas.map((thana) => (
                          <option key={thana} value={thana}>
                            {thana}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-neutral-300">
                      Delivery Zone (Auto-Detected):
                    </label>
                    <span className="text-[10px] font-mono text-amber-400">
                      {selectedThana}, {selectedDistrict}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryZone('inside-dhaka')}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        deliveryZone === 'inside-dhaka'
                          ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      <div className="text-xs font-bold">Inside Dhaka</div>
                      <div className="text-[10px] text-neutral-400">
                        ৳{insideDhakaFee} • Same Day
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryZone('sub-dhaka')}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        deliveryZone === 'sub-dhaka'
                          ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      <div className="text-xs font-bold">Sub-Dhaka</div>
                      <div className="text-[10px] text-neutral-400">
                        ৳{subDhakaFee} • 24-48h
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryZone('outside-dhaka')}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        deliveryZone === 'outside-dhaka'
                          ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      <div className="text-xs font-bold">Outside Dhaka</div>
                      <div className="text-[10px] text-neutral-400">
                        ৳{outsideDhakaFee} • 2-3 Days
                      </div>
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-neutral-300">
                      Quick Address Helper (Tap an area or fill fields below)
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {areaSuggestions.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => {
                          setAreaSector(area);
                          syncGuidedAddress(
                            area,
                            houseRoad,
                            flatFloor,
                            landmark,
                            selectedThana,
                            selectedDistrict,
                            selectedDivision
                          );
                        }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                          areaSector === area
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
                      value={areaSector}
                      onChange={(e) => {
                        setAreaSector(e.target.value);
                        syncGuidedAddress(
                          e.target.value,
                          houseRoad,
                          flatFloor,
                          landmark,
                          selectedThana,
                          selectedDistrict,
                          selectedDivision
                        );
                      }}
                      placeholder="Area / Sector / Block / Village"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={houseRoad}
                      onChange={(e) => {
                        setHouseRoad(e.target.value);
                        syncGuidedAddress(
                          areaSector,
                          e.target.value,
                          flatFloor,
                          landmark,
                          selectedThana,
                          selectedDistrict,
                          selectedDivision
                        );
                      }}
                      placeholder="House / Holding No & Road No"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={flatFloor}
                      onChange={(e) => {
                        setFlatFloor(e.target.value);
                        syncGuidedAddress(
                          areaSector,
                          houseRoad,
                          e.target.value,
                          landmark,
                          selectedThana,
                          selectedDistrict,
                          selectedDivision
                        );
                      }}
                      placeholder="Flat / Floor / Building / Shop Name"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => {
                        setLandmark(e.target.value);
                        syncGuidedAddress(
                          areaSector,
                          houseRoad,
                          flatFloor,
                          e.target.value,
                          selectedThana,
                          selectedDistrict,
                          selectedDivision
                        );
                      }}
                      placeholder="Famous Landmark / Mosque / Bazar"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Full Delivery Address (Auto-filled or edit freely){' '}
                    <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    rows={2}
                    id="checkout-address-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={`House No, Road No, Area, ${selectedThana}, ${selectedDistrict}...`}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                  {errors.address && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">
                    Delivery Note / Preferences (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Call before coming, discreet packaging..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Payment Method */}
            <div className="p-4 rounded-xl bg-neutral-900/90 border border-neutral-800/80 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-300 text-[10px] flex items-center justify-center font-bold">
                  2
                </span>
                Payment Method (bKash / Bank / COD)
              </h3>

              <div className="grid grid-cols-3 gap-2.5">
                {payments.bkashEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bkash')}
                    className={`p-3 rounded-xl text-center border font-bold text-xs transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      paymentMethod === 'bkash'
                        ? 'bg-[#e2136e]/20 border-[#e2136e] text-[#ff4f9d]'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>bKash</span>
                  </button>
                )}

                {payments.bankEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`p-3 rounded-xl text-center border font-bold text-xs transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      paymentMethod === 'bank'
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Landmark className="w-4 h-4" />
                    <span>Bank Transfer</span>
                  </button>
                )}

                {effectiveCodEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-xl text-center border font-bold text-xs transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      paymentMethod === 'cod'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>Cash On Delivery</span>
                  </button>
                )}
              </div>

              {paymentMethod === 'bkash' && (
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-neutral-300 font-semibold">
                      Send Money to bKash ({payments.bkashAccountType || 'Personal'}):
                    </span>
                    <div className="flex items-center gap-2 bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-800">
                      <span className="font-mono text-xs font-bold text-amber-400 allow-select">
                        {payments.bkashNumber || ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyField('bkash', payments.bkashNumber || '')}
                        className="text-neutral-400 hover:text-white cursor-pointer"
                        title="Copy bKash Number"
                      >
                        {copiedField === 'bkash' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    {payments.bkashInstructions || ''} Total payable:{' '}
                    <strong className="text-amber-300">৳{total.toLocaleString()}</strong>.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                        Your bKash Number <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        id="sender-number-input"
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value)}
                        placeholder="e.g. 017XXXXXXXX"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500"
                      />
                      {errors.senderNumber && (
                        <p className="text-[10px] text-red-400 mt-0.5">{errors.senderNumber}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                        Transaction ID (TrxID) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        id="trxid-input"
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                        placeholder="e.g. 9B7XKL209"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500 uppercase"
                      />
                      {errors.trxId && (
                        <p className="text-[10px] text-red-400 mt-0.5">{errors.trxId}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'bank' && (
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-sky-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                      <Landmark className="w-4 h-4" />
                      Bank Account Details
                    </span>
                    <span className="text-[10px] font-mono text-amber-300 font-bold">
                      Payable: ৳{total.toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-neutral-900/90 p-3 rounded-xl border border-neutral-800">
                    <div>
                      <span className="text-neutral-500 block">Bank Name</span>
                      <span className="text-white font-bold allow-select">
                        {payments.bankName || ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Account Name</span>
                      <span className="text-white font-bold allow-select">
                        {payments.bankAccountName || ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Account Number</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-amber-400 font-mono font-bold allow-select">
                          {payments.bankAccountNumber || ''}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyField('bankAcc', payments.bankAccountNumber || '')
                          }
                          className="text-neutral-400 hover:text-white cursor-pointer"
                          title="Copy Account Number"
                        >
                          {copiedField === 'bankAcc' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Branch &amp; Routing</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-neutral-200 allow-select">
                          {payments.bankBranch || ''}
                        </span>
                        {payments.bankRoutingNumber && (
                          <span className="font-mono text-sky-300 allow-select">
                            (#{payments.bankRoutingNumber})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    {payments.bankInstructions || ''}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                        Sender Account Holder Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        id="bank-sender-input"
                        value={bankSenderName}
                        onChange={(e) => setBankSenderName(e.target.value)}
                        placeholder="e.g. Tanvir Hossain"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                      />
                      {errors.bankSenderName && (
                        <p className="text-[10px] text-red-400 mt-0.5">{errors.bankSenderName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                        Transfer Reference / Slip No <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        id="bank-ref-input"
                        value={bankReference}
                        onChange={(e) => setBankReference(e.target.value.toUpperCase())}
                        placeholder="e.g. NPSB-882941"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500 uppercase"
                      />
                      {errors.bankReference && (
                        <p className="text-[10px] text-red-400 mt-0.5">{errors.bankReference}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                      Payment Slip / Screenshot (Optional)
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-sky-300 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingSlip
                          ? 'Attaching...'
                          : paymentReceiptImage
                          ? 'Change Slip'
                          : 'Upload Receipt'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleReceiptUpload(file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {paymentReceiptImage && (
                        <div className="flex items-center gap-2 text-[11px] text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>Receipt attached</span>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentReceiptImage('');
                              setReceiptError(null);
                            }}
                            className="text-neutral-500 hover:text-red-400 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                    {receiptError && (
                      <p className="text-[10px] text-red-400 mt-1">{receiptError}</p>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <Check className="w-4 h-4" />
                    Cash on Delivery Selected
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {payments.codInstructions || ''} Total payable:{' '}
                    <strong className="text-white">৳{total.toLocaleString()}</strong>.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                Order Summary ({safeItems.reduce((s, i) => s + (Number(i.quantity) || 0), 0)} items)
              </h3>

              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 divide-y divide-neutral-800/60">
                {safeItems.map((item, idx) => {
                  const rowIssue = itemStockIssues[idx];
                  return (
                    <div
                      key={`${item.product.id || 'item'}-${idx}`}
                      className="pt-2 first:pt-0 text-xs space-y-1"
                    >
                      <div className="flex justify-between items-center gap-2">
                        <div className="flex-1 min-w-0 pr-2">
                          <div
                            className={`font-semibold truncate ${
                              rowIssue ? 'text-red-300' : 'text-white'
                            }`}
                          >
                            {item.product.name || 'Product'}
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            Qty: {item.quantity || 1}{' '}
                            {item.selectedColor ? `• Color: ${item.selectedColor}` : ''}{' '}
                            {item.selectedStrength ? `• ${item.selectedStrength}` : ''}{' '}
                            {item.selectedResistance ? `• ${item.selectedResistance}` : ''}
                          </div>
                        </div>
                        <span className="font-bold text-neutral-200 font-mono flex-shrink-0">
                          ৳
                          {(
                            (Number(item.product?.price) || 0) * (Number(item.quantity) || 1)
                          ).toLocaleString()}
                        </span>
                      </div>
                      {rowIssue && (
                        <div className="text-[11px] font-semibold text-red-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                          <span>{rowIssue}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-neutral-800">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo Coupon Code"
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 uppercase focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-amber-400 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-emerald-400 mt-1.5">
                    <span>
                      ✓ Coupon &apos;<span className="allow-select">{appliedCoupon}</span>&apos;
                      applied!
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="text-neutral-500 hover:text-red-400 text-[10px] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {couponError && <p className="text-[10px] text-red-400 mt-1">{couponError}</p>}
              </div>

              {currentCustomer && (
                <div className="pt-3 border-t border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-400 flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      Loyalty Points ({availablePoints} pts)
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">1 Pt = ৳1</span>
                  </div>

                  {isPointsRedeemEligible ? (
                    <div className="p-3 rounded-xl bg-neutral-950 border border-amber-500/30 space-y-2.5">
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-xs font-semibold text-white flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={useLoyaltyPoints}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setUseLoyaltyPoints(checked);
                              if (checked) {
                                setPointsToRedeemInput(
                                  Math.max(
                                    MIN_REDEEM_POINTS,
                                    Math.min(maxRedeemablePoints, availablePoints)
                                  )
                                );
                              }
                            }}
                            className="rounded border-neutral-700 bg-neutral-900 text-amber-500"
                          />
                          Redeem Points for Instant Discount
                        </span>
                        <span className="text-[11px] font-mono font-bold text-emerald-400">
                          Up to ৳{maxRedeemablePoints.toLocaleString()}
                        </span>
                      </label>

                      {useLoyaltyPoints && (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={MIN_REDEEM_POINTS}
                              max={maxRedeemablePoints}
                              value={activeRedeemedPoints}
                              onChange={(e) => {
                                const raw =
                                  parseInt(e.target.value, 10) || MIN_REDEEM_POINTS;
                                setPointsToRedeemInput(raw);
                              }}
                              className="w-28 bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-500"
                            />
                            <button
                              type="button"
                              onClick={() => setPointsToRedeemInput(MIN_REDEEM_POINTS)}
                              className="px-2 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-[10px] font-bold text-neutral-300 cursor-pointer"
                            >
                              Min ({MIN_REDEEM_POINTS})
                            </button>
                            <button
                              type="button"
                              onClick={() => setPointsToRedeemInput(maxRedeemablePoints)}
                              className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-[10px] font-bold text-amber-300 cursor-pointer"
                            >
                              Max ({maxRedeemablePoints})
                            </button>
                          </div>
                          <p className="text-[10px] text-emerald-400">
                            Redeeming <strong>{activeRedeemedPoints} pts</strong> saves{' '}
                            <strong>৳{pointsDiscount.toLocaleString()}</strong> on this order.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] text-neutral-400">
                        <span className="flex items-center gap-1">
                          <Lock className="w-3 h-3 text-amber-400" />
                          {availablePoints < MIN_REDEEM_POINTS
                            ? `Need ${
                                MIN_REDEEM_POINTS - availablePoints
                              } more pts to redeem (Min ${MIN_REDEEM_POINTS} pts)`
                            : `Order total must be at least ৳${MIN_REDEEM_POINTS} to redeem points`}
                        </span>
                        <span className="font-mono text-amber-400">
                          {Math.min(availablePoints, MIN_REDEEM_POINTS)}/{MIN_REDEEM_POINTS}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((availablePoints / MIN_REDEEM_POINTS) * 100)
                            )}%`
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-1.5 text-xs pt-3 border-t border-neutral-800 text-neutral-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white font-medium font-mono">
                    ৳{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>
                    Delivery Fee (
                    {deliveryZone === 'inside-dhaka'
                      ? 'Inside Dhaka'
                      : deliveryZone === 'sub-dhaka'
                      ? 'Sub-Dhaka'
                      : 'Outside Dhaka'}
                    )
                  </span>
                  <span className="text-white font-medium font-mono">
                    {deliveryFee === 0 ? 'FREE' : `৳${deliveryFee.toLocaleString()}`}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Promo Discount</span>
                    <span className="font-mono">-৳{discount.toLocaleString()}</span>
                  </div>
                )}
                {pointsDiscount > 0 && (
                  <div className="flex justify-between text-amber-400 font-semibold">
                    <span>Points Redeemed ({activeRedeemedPoints} pts)</span>
                    <span className="font-mono">-৳{pointsDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm sm:text-base font-extrabold text-white pt-2 border-t border-neutral-800">
                  <span>Grand Total</span>
                  <span className="text-amber-400 font-mono">
                    <VariantSwapBadge value={`৳${total.toLocaleString()}`} />
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                  <span className="text-amber-300 flex items-center gap-1 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    {currentCustomer ? 'Points You Will Earn:' : 'Sign in above to earn:'}
                  </span>
                  <span className="font-mono font-extrabold text-amber-400">
                    +{currentCustomer ? pointsToEarn : potentialPointsIfSignedIn} pts
                  </span>
                </div>
              </div>
            </div>

            {hasStockIssues && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-300 space-y-1">
                <div className="font-bold text-red-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>Unavailable Color / Stock Alert</span>
                </div>
                <ul className="space-y-1 text-[11px] leading-relaxed list-disc pl-4">
                  {activeStockIssues.map((issue, idx) => (
                    <li key={idx}>{issue}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2.5">
              <p className="text-[11px] leading-relaxed text-neutral-400 bg-neutral-950/70 border border-neutral-800/90 rounded-xl px-3 py-2.5">
                <span className="font-semibold text-neutral-300">Please note:</span> For hygiene and safety reasons, all purchased products are non-refundable and non-exchangeable once delivered or unsealed. Review your order details carefully before confirming. Please inspect your parcel in front of the delivery rider before accepting.
              </p>

              <button
                type="submit"
                id="checkout-place-order-btn"
                disabled={isSubmitting || safeItems.length === 0 || hasStockIssues}
                className="vibe-detent w-full py-4 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-black font-extrabold text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                <span>
                  {isSubmitting
                    ? 'Placing Order...'
                    : hasStockIssues
                    ? 'Unavailable Color in Cart'
                    : `Confirm Order (৳${total.toLocaleString()})`}
                </span>
              </button>

              <button
                type="button"
                id="checkout-whatsapp-order-btn"
                disabled={hasStockIssues}
                onClick={handleWhatsAppCheckout}
                className="vibe-detent w-full py-3 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-50 disabled:cursor-not-allowed text-emerald-400 border border-emerald-500/30 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Order to WhatsApp Manager</span>
              </button>
            </div>

            <div className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-800 text-[11px] text-neutral-400 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <Info className="w-3.5 h-3.5" />
                {storeName || 'Dhakaiya Smoke'} Promise:
              </div>
              <p>
                Every pod, e-liquid bottle and disposable includes tamper-evident seal and
                verifiable scratch QR code.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
