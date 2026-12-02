import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  X,
  Award,
  ShoppingBag,
  User,
  LogOut,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  Save,
  RotateCcw,
  Lock,
  AlertCircle,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CustomerAccount, Order } from '../types';
import { DhakaiyaLogo } from './DhakaiyaLogo';
import { CustomerAuthForm } from './CustomerAuthForm';
import {
  MIN_REDEEM_POINTS,
  POINTS_EARN_UNIT_TK,
  POINT_VALUE_TK,
  normalizePhoneNumber,
  normalizeEmail,
  isValidEmail,
  isValidBDPhone
} from '../utils/customerAuth';
import {
  BANGLADESH_DIVISIONS,
  detectDeliveryZone,
  getAreaSuggestionsForThana,
  searchBangladeshLocations,
  findLocationByCityArea
} from '../data/bangladeshAddressData';

interface CustomerAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCustomer: CustomerAccount | null;
  accounts: CustomerAccount[];
  orders: Order[];
  logoUrl?: string;
  storeName?: string;
  onAuthenticated: (account: CustomerAccount, isNewAccount: boolean) => void;
  onUpdateProfile: (updated: CustomerAccount) => void;
  onSignOut: () => void;
  onTrackOrder: (orderId: string) => void;
}

export const CustomerAccountModal: React.FC<CustomerAccountModalProps> = ({
  isOpen,
  onClose,
  currentCustomer,
  accounts,
  orders,
  logoUrl,
  storeName = 'Dhakaiya Smoke',
  onAuthenticated,
  onUpdateProfile,
  onSignOut,
  onTrackOrder
}) => {
  const [activeTab, setActiveTab] = useState<'points' | 'orders' | 'profile'>('points');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Full Bangladesh Division -> District -> Thana & Guided Address State
  const [editDivision, setEditDivision] = useState('Dhaka');
  const [editDistrict, setEditDistrict] = useState('Dhaka');
  const [editThana, setEditThana] = useState('Dhanmondi');
  const [locationSearch, setLocationSearch] = useState('');
  const [areaSector, setAreaSector] = useState('');
  const [houseRoad, setHouseRoad] = useState('');
  const [flatFloor, setFlatFloor] = useState('');
  const [landmark, setLandmark] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editZone, setEditZone] = useState<'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka'>('inside-dhaka');

  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');
  const savedTimerRef = useRef<number | null>(null);

  // Derived Bangladesh Geography Lists
  const activeDivisionObj =
    BANGLADESH_DIVISIONS.find((d) => d.name === editDivision) || BANGLADESH_DIVISIONS[0];
  const availableDistricts = activeDivisionObj.districts;
  const activeDistrictObj =
    availableDistricts.find((dist) => dist.name === editDistrict) || availableDistricts[0];
  const availableThanas = activeDistrictObj.thanas;
  const areaSuggestions = getAreaSuggestionsForThana(editThana);
  const locationMatches = locationSearch.trim() ? searchBangladeshLocations(locationSearch, 8) : [];
  const editCityArea = `${editThana}, ${editDistrict}`;

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (currentCustomer) {
      setEditName(currentCustomer.fullName || '');
      setEditPhone(currentCustomer.phone || '');
      setEditEmail(currentCustomer.email || '');
      setEditAddress(currentCustomer.address || '');
      setLocationSearch('');
      setAreaSector('');
      setHouseRoad('');
      setFlatFloor('');
      setLandmark('');

      if (currentCustomer.cityArea) {
        const matched = findLocationByCityArea(currentCustomer.cityArea);
        if (matched) {
          setEditDivision(matched.division);
          setEditDistrict(matched.district);
          setEditThana(matched.thana);
          setEditZone(currentCustomer.deliveryZone || matched.zone);
        } else {
          setEditZone(currentCustomer.deliveryZone || 'inside-dhaka');
        }
      } else {
        setEditZone(currentCustomer.deliveryZone || 'inside-dhaka');
      }
      setProfileError('');
    }
  }, [currentCustomer]);

  const myOrders = useMemo(() => {
    if (!currentCustomer) return [];
    const normPhone = normalizePhoneNumber(currentCustomer.phone || '');
    const normEmail = normalizeEmail(currentCustomer.email || '');
    return (orders || []).filter((o) => {
      if (!o) return false;
      if (o.customerAccountId && o.customerAccountId === currentCustomer.id) return true;
      if (normPhone && normalizePhoneNumber(o.customer?.phone || '') === normPhone) return true;
      if (normEmail && normalizeEmail(o.customer?.email || '') === normEmail) return true;
      return false;
    });
  }, [currentCustomer, orders]);

  if (!isOpen) return null;

  const pointsBalance = currentCustomer?.pointsBalance || 0;
  const progressPct = Math.min(100, Math.round((pointsBalance / MIN_REDEEM_POINTS) * 100));
  const pointsRemaining = Math.max(0, MIN_REDEEM_POINTS - pointsBalance);
  const canRedeem = pointsBalance >= MIN_REDEEM_POINTS;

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
      setEditAddress(`${parts.join(', ')}, ${thanaName}, ${districtName} (${divisionName})`);
    }
  };

  const handleDivisionChange = (divName: string) => {
    setEditDivision(divName);
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === divName) || BANGLADESH_DIVISIONS[0];
    const firstDist = divObj.districts[0];
    const firstThana = firstDist.thanas[0];
    setEditDistrict(firstDist.name);
    setEditThana(firstThana);
    setEditZone(detectDeliveryZone(firstDist.name, firstThana));
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, firstThana, firstDist.name, divName);
  };

  const handleDistrictChange = (distName: string) => {
    setEditDistrict(distName);
    const distObj = availableDistricts.find((d) => d.name === distName) || availableDistricts[0];
    const firstThana = distObj.thanas[0];
    setEditThana(firstThana);
    setEditZone(detectDeliveryZone(distName, firstThana));
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, firstThana, distName, editDivision);
  };

  const handleThanaChange = (thanaName: string) => {
    setEditThana(thanaName);
    setEditZone(detectDeliveryZone(editDistrict, thanaName));
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, thanaName, editDistrict, editDivision);
  };

  const handleSelectQuickLocation = (divName: string, distName: string, thanaName: string) => {
    setEditDivision(divName);
    setEditDistrict(distName);
    setEditThana(thanaName);
    setEditZone(detectDeliveryZone(distName, thanaName));
    setLocationSearch('');
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, thanaName, distName, divName);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCustomer) return;
    setProfileError('');

    const cleanName = editName.trim();
    const rawAddress = editAddress.trim();
    const cleanPhone = editPhone.trim() ? normalizePhoneNumber(editPhone.trim()) : '';
    const cleanEmail = editEmail.trim() ? normalizeEmail(editEmail.trim()) : '';

    if (cleanName.length < 2) {
      setProfileError('Please enter your full name.');
      return;
    }
    if (rawAddress.length < 4) {
      setProfileError('Please enter a complete delivery address.');
      return;
    }
    if (!cleanPhone && !cleanEmail) {
      setProfileError('Please keep at least a mobile number or an email address on your account.');
      return;
    }
    if (cleanPhone && !isValidBDPhone(cleanPhone)) {
      setProfileError('Please enter a valid 11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).');
      return;
    }
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    const otherAccounts = (accounts || []).filter((a) => a.id !== currentCustomer.id);
    if (cleanPhone && otherAccounts.some((a) => normalizePhoneNumber(a.phone || '') === cleanPhone)) {
      setProfileError('That mobile number is already registered with another account.');
      return;
    }
    if (cleanEmail && otherAccounts.some((a) => normalizeEmail(a.email || '') === cleanEmail)) {
      setProfileError('That email address is already registered with another account.');
      return;
    }

    const formattedAddress = rawAddress.toLowerCase().includes(editThana.toLowerCase())
      ? rawAddress
      : `${rawAddress}, ${editThana}, ${editDistrict} (${editDivision})`;

    onUpdateProfile({
      ...currentCustomer,
      fullName: cleanName,
      phone: cleanPhone || undefined,
      email: cleanEmail || undefined,
      address: formattedAddress,
      cityArea: editCityArea,
      deliveryZone: editZone,
      updatedAt: new Date().toISOString()
    });
    setEditAddress(formattedAddress);
    setProfileSaved(true);
    if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <AnimatePresence>
      <div
        id="customer-account-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="customer-account-modal"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl my-6 bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <DhakaiyaLogo variant="icon" size="sm" logoUrl={logoUrl} storeName={storeName} />
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight">
                  {currentCustomer ? `Welcome, ${currentCustomer.fullName}` : 'Customer Account & Rewards'}
                </h2>
                <p className="text-[11px] text-neutral-400">
                  {currentCustomer
                    ? `${currentCustomer.phone || currentCustomer.email} • OTP Verified Member`
                    : 'OTP Sign In / Sign Up • Earn 1 Point per ৳100'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentCustomer && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-red-950/70 border border-neutral-700 hover:border-red-500/40 text-neutral-300 hover:text-red-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {!currentCustomer ? (
              <CustomerAuthForm
                accounts={accounts}
                storeName={storeName}
                onAuthenticated={(acc, isNew) => {
                  onAuthenticated(acc, isNew);
                  setActiveTab('points');
                }}
              />
            ) : (
              <div className="space-y-5">
                {/* Loyalty Points Overview Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-amber-950/25 border border-amber-500/30 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        <Award className="w-4 h-4" />
                        <span>{storeName} Reward Points</span>
                      </div>
                      <div className="flex items-baseline gap-2.5 mt-1">
                        <span className="text-3xl sm:text-4xl font-black font-mono text-white">
                          {pointsBalance.toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-amber-400 uppercase">Points</span>
                        <span className="text-xs text-neutral-400 font-mono">
                          (= ৳{(pointsBalance * POINT_VALUE_TK).toLocaleString()} value)
                        </span>
                      </div>
                    </div>

                    {canRedeem ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-bold self-start sm:self-center">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Ready to Redeem at Checkout!</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-300 text-xs font-semibold self-start sm:self-center">
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{pointsRemaining} more pts to unlock</span>
                      </div>
                    )}
                  </div>

                  {/* Redemption Threshold Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-300 font-medium">
                        {canRedeem
                          ? `Minimum ${MIN_REDEEM_POINTS} points reached — apply directly during checkout!`
                          : `Progress to ${MIN_REDEEM_POINTS}-Point Minimum Redemption`}
                      </span>
                      <span className="font-mono font-bold text-amber-400">
                        {Math.min(pointsBalance, MIN_REDEEM_POINTS)} / {MIN_REDEEM_POINTS} pts
                      </span>
                    </div>
                    <div className="w-full h-2 bg-neutral-950 rounded-full overflow-hidden border border-neutral-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          canRedeem
                            ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                            : 'bg-gradient-to-r from-amber-600 to-amber-400'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Quick Summary Metrics */}
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="p-2.5 rounded-xl bg-neutral-950/90 border border-neutral-800">
                      <span className="text-[10px] text-neutral-400 block">Lifetime Earned</span>
                      <span className="font-mono text-sm font-extrabold text-emerald-400">
                        +{(currentCustomer.totalPointsEarned || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-neutral-950/90 border border-neutral-800">
                      <span className="text-[10px] text-neutral-400 block">Total Redeemed</span>
                      <span className="font-mono text-sm font-extrabold text-amber-400">
                        {(currentCustomer.totalPointsRedeemed || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-neutral-950/90 border border-neutral-800">
                      <span className="text-[10px] text-neutral-400 block">Orders Placed</span>
                      <span className="font-mono text-sm font-extrabold text-white">
                        {myOrders.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Account Sub-Tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-neutral-900 border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab('points')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      activeTab === 'points'
                        ? 'bg-amber-500 text-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Points History</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      activeTab === 'orders'
                        ? 'bg-amber-500 text-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>My Orders ({myOrders.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      activeTab === 'profile'
                        ? 'bg-amber-500 text-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Profile & Address</span>
                  </button>
                </div>

                {/* TAB 1: POINTS RULES & HISTORY */}
                {activeTab === 'points' && (
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs space-y-1.5">
                      <div className="font-bold text-amber-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        How {storeName} Points Work
                      </div>
                      <ul className="text-[11px] text-neutral-300 space-y-1 list-disc pl-4">
                        <li>
                          Earn <strong className="text-white">1 Reward Point</strong> automatically on every{' '}
                          <strong className="text-white">৳{POINTS_EARN_UNIT_TK}</strong> you spend on orders.
                        </li>
                        <li>
                          Every <strong className="text-amber-300">1 Point = ৳{POINT_VALUE_TK} Taka</strong> instant discount.
                        </li>
                        <li>
                          Once your balance reaches at least{' '}
                          <strong className="text-emerald-400">{MIN_REDEEM_POINTS} Points (৳{MIN_REDEEM_POINTS})</strong>, you can redeem your points directly at checkout!
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                        Points Activity Ledger
                      </h4>
                      {currentCustomer.pointsHistory && currentCustomer.pointsHistory.length > 0 ? (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          {currentCustomer.pointsHistory.map((tx) => (
                            <div
                              key={tx.id}
                              className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    tx.type === 'earned'
                                      ? 'bg-emerald-500/15 text-emerald-400'
                                      : 'bg-amber-500/15 text-amber-400'
                                  }`}
                                >
                                  {tx.type === 'earned' ? (
                                    <ArrowDownLeft className="w-4 h-4" />
                                  ) : (
                                    <ArrowUpRight className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-white truncate">{tx.description}</p>
                                  <span className="text-[10px] text-neutral-500">{tx.date}</span>
                                </div>
                              </div>
                              <span
                                className={`font-mono font-extrabold text-sm flex-shrink-0 ${
                                  tx.type === 'earned' ? 'text-emerald-400' : 'text-amber-400'
                                }`}
                              >
                                {tx.type === 'earned' ? '+' : '-'}
                                {tx.points} pts
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 text-center space-y-1.5">
                          <Award className="w-7 h-7 text-neutral-600 mx-auto" />
                          <p className="text-xs font-bold text-white">No points activity yet</p>
                          <p className="text-[11px] text-neutral-400">
                            Place your first order to start collecting 1 Point per ৳{POINTS_EARN_UNIT_TK} spent!
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: MY ORDERS */}
                {activeTab === 'orders' && (
                  <div className="space-y-3">
                    {myOrders.length > 0 ? (
                      myOrders.map((ord) => (
                        <div
                          key={ord.orderId}
                          className="p-3.5 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-800">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-amber-400">#{ord.orderId}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-800 text-neutral-200 border border-neutral-700">
                                {ord.status}
                              </span>
                            </div>
                            <span className="text-[11px] text-neutral-500">{ord.createdAt}</span>
                          </div>

                          <div className="space-y-1">
                            {(ord.items || []).map((it, idx) => (
                              <div key={idx} className="flex justify-between text-[11px] text-neutral-300">
                                <span className="truncate pr-2">
                                  {it.quantity || 1}x {it.product?.name || 'Product'}
                                </span>
                                <span className="font-mono text-neutral-400">
                                  ৳{((it.product?.price || 0) * (it.quantity || 1)).toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-800/80">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-white">
                                Total: ৳{(Number(ord.total) || 0).toLocaleString()}
                              </span>
                              {(ord.pointsEarned || 0) > 0 && (
                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold font-mono">
                                  +{ord.pointsEarned} pts
                                </span>
                              )}
                              {(ord.pointsRedeemed || 0) > 0 && (
                                <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold font-mono">
                                  -{ord.pointsRedeemed} pts redeemed
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onTrackOrder(ord.orderId);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Track
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 rounded-xl bg-neutral-900/50 border border-neutral-800 text-center space-y-2">
                        <ShoppingBag className="w-7 h-7 text-neutral-600 mx-auto" />
                        <p className="text-xs font-bold text-white">No orders placed yet</p>
                        <p className="text-[11px] text-neutral-400">
                          Your completed orders and reward points will appear here automatically.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: SAVED PROFILE & ADDRESS (ALL BANGLADESH) */}
                {activeTab === 'profile' && (
                  <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-white focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                          Mobile Number
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder="017XXXXXXXX"
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-white focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Full Bangladesh Division -> District -> Thana Selector */}
                    <div className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          Saved Location (All 8 Divisions, 64 Districts & Every Thana)
                        </label>
                        <span className="text-[10px] font-mono text-emerald-400">
                          {editZone === 'inside-dhaka'
                            ? 'Inside Dhaka'
                            : editZone === 'sub-dhaka'
                            ? 'Sub-Dhaka'
                            : 'Outside Dhaka'}
                        </span>
                      </div>

                      {/* Quick Location Search Bar */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={locationSearch}
                          onChange={(e) => setLocationSearch(e.target.value)}
                          placeholder="Quick search Thana or District (e.g. Bashundhara, Uttara, Savar, Sylhet...)"
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-8 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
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
                        <div className="flex flex-wrap gap-1.5">
                          {locationMatches.map((loc) => (
                            <button
                              key={`${loc.division}-${loc.district}-${loc.thana}`}
                              type="button"
                              onClick={() => handleSelectQuickLocation(loc.division, loc.district, loc.thana)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-black border border-amber-500/30 text-[11px] font-semibold text-amber-200 transition-colors cursor-pointer"
                            >
                              {loc.thana} • {loc.district} ({loc.division})
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                            Division (8)
                          </label>
                          <select
                            value={editDivision}
                            onChange={(e) => handleDivisionChange(e.target.value)}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                          >
                            {BANGLADESH_DIVISIONS.map((div) => (
                              <option key={div.name} value={div.name}>
                                {div.name} Division
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                            District ({availableDistricts.length})
                          </label>
                          <select
                            value={editDistrict}
                            onChange={(e) => handleDistrictChange(e.target.value)}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                          >
                            {availableDistricts.map((dist) => (
                              <option key={dist.name} value={dist.name}>
                                {dist.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-neutral-400 mb-1">
                            Thana / Upazila ({availableThanas.length})
                          </label>
                          <select
                            value={editThana}
                            onChange={(e) => handleThanaChange(e.target.value)}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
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

                    {/* Guided Address Helper */}
                    <div className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2">
                      <span className="text-[11px] font-bold text-neutral-300 block">
                        Quick Address Helper (Tap an area or fill fields below)
                      </span>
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
                                editThana,
                                editDistrict,
                                editDivision
                              );
                            }}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                              areaSector === area
                                ? 'bg-amber-500 text-black border-amber-400'
                                : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-amber-500/40'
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
                              editThana,
                              editDistrict,
                              editDivision
                            );
                          }}
                          placeholder="Area / Sector / Block / Village"
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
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
                              editThana,
                              editDistrict,
                              editDivision
                            );
                          }}
                          placeholder="House / Holding No & Road No"
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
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
                              editThana,
                              editDistrict,
                              editDivision
                            );
                          }}
                          placeholder="Flat / Floor / Building / Shop Name"
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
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
                              editThana,
                              editDistrict,
                              editDivision
                            );
                          }}
                          placeholder="Famous Landmark / Mosque / Bazar"
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                        Proper Delivery Address (Auto-filled or edit freely)
                      </label>
                      <div className="relative">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-2.5" />
                        <textarea
                          rows={2}
                          required
                          value={editAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          placeholder={`House No, Road No, Area, ${editThana}, ${editDistrict}...`}
                          className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {profileError && (
                      <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{profileError}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      {profileSaved ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          Saved for faster checkout!
                        </span>
                      ) : (
                        <span className="text-neutral-500 text-[11px]">
                          Auto-fills every time you check out.
                        </span>
                      )}

                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Address
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
