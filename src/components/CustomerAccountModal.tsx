import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Check,
  LogOut,
  Package,
  Award,
  Save,
  UserPlus,
  LogIn
} from 'lucide-react';
import { CustomerAccount, Order } from '../types';
import { normalizePhoneNumber } from '../utils/customerAuth';

export interface CustomerAccountModalProps {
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

type DeliveryZone = 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';

export const CustomerAccountModal: React.FC<CustomerAccountModalProps> = ({
  isOpen,
  onClose,
  currentCustomer,
  accounts = [],
  orders = [],
  logoUrl,
  storeName = 'Dhakaiya Smoke',
  onAuthenticated,
  onUpdateProfile,
  onSignOut,
  onTrackOrder
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginIdentifier, setLoginIdentifier] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('inside-dhaka');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSavedBanner(null);
    setErrorMsg(null);

    if (currentCustomer) {
      setFullName(currentCustomer.fullName || '');
      setPhone(currentCustomer.phone || '');
      setEmail(currentCustomer.email || '');
      setCityArea(currentCustomer.cityArea || 'Dhaka');
      setAddress(currentCustomer.address || '');
      setDeliveryZone(currentCustomer.deliveryZone || 'inside-dhaka');
    } else {
      setFullName('');
      setPhone('');
      setEmail('');
      setCityArea('Dhaka');
      setAddress('');
      setDeliveryZone('inside-dhaka');
    }
  }, [isOpen, currentCustomer]);

  if (!isOpen || typeof document === 'undefined') return null;

  const customerOrders = currentCustomer
    ? orders.filter((o) => {
        const matchId =
          currentCustomer.id && o.customerAccountId && o.customerAccountId === currentCustomer.id;
        const matchPhone =
          currentCustomer.phone &&
          o.customer?.phone &&
          normalizePhoneNumber(o.customer.phone) === normalizePhoneNumber(currentCustomer.phone);
        const matchEmail =
          currentCustomer.email &&
          o.customer?.email &&
          o.customer.email.trim().toLowerCase() === currentCustomer.email.trim().toLowerCase();
        return Boolean(matchId || matchPhone || matchEmail);
      })
    : [];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedBanner(null);

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Please enter your phone number.');
      return;
    }
    if (!address.trim()) {
      setErrorMsg('Please enter your delivery address.');
      return;
    }

    if (currentCustomer) {
      const updated: CustomerAccount = {
        ...currentCustomer,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        cityArea: cityArea.trim() || 'Dhaka',
        address: address.trim(),
        deliveryZone,
        updatedAt: new Date().toISOString()
      };
      onUpdateProfile(updated);
      setSavedBanner('Your account details, phone, email, and delivery address have been updated.');
      return;
    }

    const nowIso = new Date().toISOString();
    const trimmedEmail = email.trim() || undefined;
    const newAccount: CustomerAccount = {
      id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: trimmedEmail,
      primaryChannel: trimmedEmail && !phone.trim() ? 'email' : 'phone',
      cityArea: cityArea.trim() || 'Dhaka',
      address: address.trim(),
      deliveryZone,
      pointsBalance: 0,
      totalPointsEarned: 0,
      totalPointsRedeemed: 0,
      pointsHistory: [],
      verifiedAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    onAuthenticated(newAccount, true);
    setSavedBanner('Account created and saved!');
  };

  const handleQuickSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const raw = loginIdentifier.trim();
    if (!raw) {
      setErrorMsg('Enter your registered phone number or email address.');
      return;
    }

    const normPhone = normalizePhoneNumber(raw);
    const found = accounts.find(
      (acc) =>
        (normPhone && normalizePhoneNumber(acc.phone || '') === normPhone) ||
        (acc.email && acc.email.trim().toLowerCase() === raw.toLowerCase())
    );

    if (!found) {
      setErrorMsg('No account found with that phone or email. Switch to Create Account to register.');
      return;
    }

    onAuthenticated(found, false);
  };

  return createPortal(
    <div
      style={{ zIndex: 99990 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl text-white shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="bg-neutral-950 px-5 py-4 border-b border-neutral-800 flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            {logoUrl && (
              <img
                src={logoUrl}
                alt={storeName}
                className="w-9 h-9 rounded-xl object-cover border border-neutral-800"
              />
            )}
            <div>
              <h2 className="text-sm sm:text-base font-black text-white">
                {currentCustomer ? 'My Account & Delivery Profile' : `${storeName} Customer Account`}
              </h2>
              <p className="text-[11px] text-neutral-400">
                {currentCustomer
                  ? 'Edit your phone number, email, delivery address & view orders'
                  : 'Sign in or create an account to save your delivery details & track orders'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {savedBanner && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{savedBanner}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 font-semibold">
              {errorMsg}
            </div>
          )}

          {!currentCustomer ? (
            <div className="space-y-4">
              <div className="flex gap-2 p-1 rounded-xl bg-neutral-950 border border-neutral-800 w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-amber-500 text-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMsg(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-amber-500 text-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>

              {authMode === 'login' ? (
                <form
                  onSubmit={handleQuickSignIn}
                  className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-3"
                >
                  <label className="block text-neutral-300 font-semibold">
                    Phone Number or Email Address
                  </label>
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="e.g. 01810955688 or name@example.com"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                  >
                    Sign In to Account
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-neutral-400 font-semibold mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 font-semibold mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 font-semibold mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 font-semibold mb-1">
                        Delivery Zone
                      </label>
                      <select
                        value={deliveryZone}
                        onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="inside-dhaka">Inside Dhaka</option>
                        <option value="sub-dhaka">Sub-Dhaka (Savar / Gazipur / Narayanganj)</option>
                        <option value="outside-dhaka">Outside Dhaka</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-neutral-400 font-semibold mb-1">
                        Area / Thana / District
                      </label>
                      <input
                        type="text"
                        value={cityArea}
                        onChange={(e) => setCityArea(e.target.value)}
                        placeholder="e.g. Bashundhara R/A, Mohammadpur, Dhanmondi"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-neutral-400 font-semibold mb-1">
                        Full Delivery Address *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House, road, block, apartment, landmark..."
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                  >
                    Create &amp; Save Account
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              {/* Account Summary & Points */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black text-sm">
                    {(currentCustomer.fullName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-black text-white text-sm">{currentCustomer.fullName}</div>
                    <div className="text-neutral-400 font-mono">{currentCustomer.phone}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>{currentCustomer.pointsBalance ?? 0} Reward Pts</span>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-red-950/70 text-neutral-300 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Editable Profile, Contact & Address Form */}
              <form
                onSubmit={handleSaveProfile}
                className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4"
              >
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-400">
                  Edit Contact &amp; Delivery Address
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="cust-edit-name"
                      className="text-neutral-400 font-semibold flex items-center gap-1.5 mb-1"
                    >
                      <User className="w-3.5 h-3.5 text-amber-400" />
                      <span>Full Name *</span>
                    </label>
                    <input
                      id="cust-edit-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-edit-phone"
                      className="text-neutral-400 font-semibold flex items-center gap-1.5 mb-1"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                      <span>Phone Number *</span>
                    </label>
                    <input
                      id="cust-edit-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-edit-email"
                      className="text-neutral-400 font-semibold flex items-center gap-1.5 mb-1"
                    >
                      <Mail className="w-3.5 h-3.5 text-amber-400" />
                      <span>Email Address</span>
                    </label>
                    <input
                      id="cust-edit-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-edit-zone"
                      className="text-neutral-400 font-semibold flex items-center gap-1.5 mb-1"
                    >
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>Delivery Zone</span>
                    </label>
                    <select
                      id="cust-edit-zone"
                      value={deliveryZone}
                      onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="inside-dhaka">Inside Dhaka</option>
                      <option value="sub-dhaka">Sub-Dhaka (Savar / Gazipur / Narayanganj)</option>
                      <option value="outside-dhaka">Outside Dhaka</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cust-edit-area"
                      className="text-neutral-400 font-semibold block mb-1"
                    >
                      City / Area / Thana
                    </label>
                    <input
                      id="cust-edit-area"
                      type="text"
                      value={cityArea}
                      onChange={(e) => setCityArea(e.target.value)}
                      placeholder="e.g. Bashundhara R/A, Mohammadpur, Dhanmondi"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cust-edit-address"
                      className="text-neutral-400 font-semibold block mb-1"
                    >
                      Full Delivery Address *
                    </label>
                    <textarea
                      id="cust-edit-address"
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, road, block, flat, delivery instructions..."
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>

              {/* Recent Orders */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Package className="w-4 h-4" />
                  <span>My Recent Orders ({customerOrders.length})</span>
                </h3>

                {customerOrders.length === 0 ? (
                  <p className="text-neutral-500 py-4 text-center">
                    No orders found on this account yet.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {customerOrders.map((ord) => (
                      <div
                        key={ord.orderId}
                        className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-mono font-bold text-white">
                            #{ord.orderId}{' '}
                            <span className="ml-2 text-xs font-sans font-semibold text-amber-400">
                              {ord.status}
                            </span>
                          </div>
                          <div className="text-neutral-400 font-mono">
                            ৳{(Number(ord.total) || 0).toLocaleString()} • {ord.createdAt}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onTrackOrder(ord.orderId);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold cursor-pointer"
                        >
                          Track Order
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CustomerAccountModal;
