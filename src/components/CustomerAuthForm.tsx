import React, { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  User,
  MapPin,
  ShieldCheck,
  Sparkles,
  KeyRound,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Award,
  Search,
  X
} from 'lucide-react';
import { CustomerAccount } from '../types';
import {
  PendingOTPChallenge,
  createOtpChallenge,
  verifyOtpChallenge,
  findCustomerAccount,
  isValidBDPhone,
  isValidEmailAddress,
  normalizePhoneNumber,
  normalizeEmail,
  POINTS_EARN_UNIT_TK,
  POINT_VALUE_TK,
  MIN_REDEEM_POINTS
} from '../utils/customerAuth';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  BANGLADESH_DIVISIONS,
  detectDeliveryZone,
  getAreaSuggestionsForThana,
  searchBangladeshLocations
} from '../data/bangladeshAddressData';

interface CustomerAuthFormProps {
  accounts: CustomerAccount[];
  storeName?: string;
  initialMode?: 'signin' | 'signup';
  compact?: boolean;
  onAuthenticated: (account: CustomerAccount, isNewAccount: boolean) => void;
  onCancel?: () => void;
}

export const CustomerAuthForm: React.FC<CustomerAuthFormProps> = ({
  accounts,
  storeName = 'Dhakaiya Smoke',
  initialMode = 'signin',
  compact = false,
  onAuthenticated,
  onCancel
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [channel, setChannel] = useState<'phone' | 'email'>('phone');
  const [step, setStep] = useState<'details' | 'otp'>('details');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');

  // Full Bangladesh Division -> District -> Thana & Guided Address State
  const [selectedDivision, setSelectedDivision] = useState('Dhaka');
  const [selectedDistrict, setSelectedDistrict] = useState('Dhaka');
  const [selectedThana, setSelectedThana] = useState('Dhanmondi');
  const [locationSearch, setLocationSearch] = useState('');
  const [areaSector, setAreaSector] = useState('');
  const [houseRoad, setHouseRoad] = useState('');
  const [flatFloor, setFlatFloor] = useState('');
  const [landmark, setLandmark] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka'>('inside-dhaka');

  // Derived Bangladesh Geography Lists
  const activeDivisionObj =
    BANGLADESH_DIVISIONS.find((d) => d.name === selectedDivision) || BANGLADESH_DIVISIONS[0];
  const availableDistricts = activeDivisionObj.districts;
  const activeDistrictObj =
    availableDistricts.find((dist) => dist.name === selectedDistrict) || availableDistricts[0];
  const availableThanas = activeDistrictObj.thanas;
  const areaSuggestions = getAreaSuggestionsForThana(selectedThana);
  const locationMatches = locationSearch.trim() ? searchBangladeshLocations(locationSearch, 8) : [];
  const cityArea = `${selectedThana}, ${selectedDistrict}`;

  // OTP State
  const [challenge, setChallenge] = useState<PendingOTPChallenge | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const { signInWithGoogle, isAuthLoading } = useFirebase();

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

  const handleDivisionChange = (divName: string) => {
    setSelectedDivision(divName);
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === divName) || BANGLADESH_DIVISIONS[0];
    const firstDist = divObj.districts[0];
    const firstThana = firstDist.thanas[0];
    setSelectedDistrict(firstDist.name);
    setSelectedThana(firstThana);
    setDeliveryZone(detectDeliveryZone(firstDist.name, firstThana));
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, firstThana, firstDist.name, divName);
  };

  const handleDistrictChange = (distName: string) => {
    setSelectedDistrict(distName);
    const distObj = availableDistricts.find((d) => d.name === distName) || availableDistricts[0];
    const firstThana = distObj.thanas[0];
    setSelectedThana(firstThana);
    setDeliveryZone(detectDeliveryZone(distName, firstThana));
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, firstThana, distName, selectedDivision);
  };

  const handleThanaChange = (thanaName: string) => {
    setSelectedThana(thanaName);
    setDeliveryZone(detectDeliveryZone(selectedDistrict, thanaName));
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, thanaName, selectedDistrict, selectedDivision);
  };

  const handleSelectQuickLocation = (divName: string, distName: string, thanaName: string) => {
    setSelectedDivision(divName);
    setSelectedDistrict(distName);
    setSelectedThana(thanaName);
    setDeliveryZone(detectDeliveryZone(distName, thanaName));
    setLocationSearch('');
    syncGuidedAddress(areaSector, houseRoad, flatFloor, landmark, thanaName, distName, divName);
  };

  const handleGoogleCustomerSignIn = async () => {
    setError(null);
    setInfoNotice(null);
    const res = await signInWithGoogle();
    if (!res.user) {
      if (res.error) setError(res.error);
      return;
    }
    const gUser = res.user;
    const gEmail = gUser.email ? normalizeEmail(gUser.email) : undefined;
    const existing =
      accounts.find((a) => a.id === gUser.uid) ||
      (gEmail ? accounts.find((a) => normalizeEmail(a.email || '') === gEmail) : undefined);

    const nowIso = new Date().toISOString();
    if (existing) {
      onAuthenticated(
        {
          ...existing,
          id: gUser.uid,
          email: gEmail || existing.email,
          verifiedAt: nowIso,
          updatedAt: nowIso
        },
        false
      );
    } else {
      const created: CustomerAccount = {
        id: gUser.uid,
        fullName: gUser.displayName || (gEmail ? gEmail.split('@')[0] : 'Customer'),
        phone: '',
        email: gEmail,
        primaryChannel: 'email',
        address: '',
        cityArea,
        deliveryZone,
        pointsBalance: 0,
        totalPointsEarned: 0,
        totalPointsRedeemed: 0,
        pointsHistory: [],
        verifiedAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      onAuthenticated(created, true);
    }
  };

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const resetOtpFlow = () => {
    setStep('details');
    setChallenge(null);
    setOtpInput('');
    setError(null);
    setInfoNotice(null);
  };

  const handleModeSwitch = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    resetOtpFlow();
  };

  const handleRequestOtp = (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setInfoNotice(null);

    const primaryVal = channel === 'phone' ? phoneInput.trim() : emailInput.trim();
    if (channel === 'phone') {
      if (!isValidBDPhone(primaryVal)) {
        setError('Please enter a valid 11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).');
        return;
      }
    } else {
      if (!isValidEmailAddress(primaryVal)) {
        setError('Please enter a valid email address (e.g. name@example.com).');
        return;
      }
    }

    const existing = findCustomerAccount(accounts, channel, primaryVal);

    if (mode === 'signin') {
      if (!existing) {
        setError(
          `No account found for this ${channel === 'phone' ? 'mobile number' : 'email'}. Switch to Create Account to sign up in seconds.`
        );
        return;
      }
    } else {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (channel === 'email' && phoneInput.trim() && !isValidBDPhone(phoneInput.trim())) {
        setError('Please enter a valid 11-digit delivery mobile number or leave it blank.');
        return;
      }
      if (channel === 'phone' && emailInput.trim() && !isValidEmailAddress(emailInput.trim())) {
        setError('Please enter a valid email address or leave it blank.');
        return;
      }
      if (!address.trim() || address.trim().length < 4) {
        setError('Please enter your proper delivery address (House, Road, Area/Sector).');
        return;
      }
      if (existing) {
        setError(
          `An account with this ${channel === 'phone' ? 'mobile number' : 'email'} already exists. Please switch to Sign In.`
        );
        return;
      }
    }

    const nextChallenge = createOtpChallenge(channel, primaryVal);
    setChallenge(nextChallenge);
    setOtpInput('');
    setResendCooldown(30);
    setStep('otp');
    setInfoNotice(
      `6-digit verification OTP sent to ${
        channel === 'phone' ? normalizePhoneNumber(primaryVal) : normalizeEmail(primaryVal)
      }.`
    );
  };

  const handleResendOtp = () => {
    if (resendCooldown > 0 || !challenge) return;
    const nextChallenge = createOtpChallenge(challenge.channel, challenge.identifier);
    setChallenge(nextChallenge);
    setOtpInput('');
    setResendCooldown(30);
    setError(null);
    setInfoNotice('A fresh 6-digit OTP code has been sent.');
  };

  const handleVerifyOtp = (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const verification = verifyOtpChallenge(challenge, otpInput);
    if (!verification.ok) {
      if (verification.updatedChallenge) {
        setChallenge(verification.updatedChallenge);
      }
      setError(verification.error || 'Invalid OTP code.');
      return;
    }

    if (!challenge) return;
    const nowIso = new Date().toISOString();

    if (mode === 'signin') {
      const existing = findCustomerAccount(accounts, challenge.channel, challenge.identifier);
      if (!existing) {
        setError('Account not found. Please create an account instead.');
        return;
      }
      const verifiedAccount: CustomerAccount = {
        ...existing,
        verifiedAt: nowIso,
        updatedAt: nowIso
      };
      onAuthenticated(verifiedAccount, false);
    } else {
      const cleanPhone = phoneInput.trim() ? normalizePhoneNumber(phoneInput.trim()) : '';
      const cleanEmail = emailInput.trim() ? normalizeEmail(emailInput.trim()) : undefined;
      const rawAddress = address.trim();
      const formattedAddress = rawAddress.toLowerCase().includes(selectedThana.toLowerCase())
        ? rawAddress
        : `${rawAddress}, ${selectedThana}, ${selectedDistrict} (${selectedDivision})`;

      const newAccount: CustomerAccount = {
        id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fullName: fullName.trim(),
        phone: channel === 'phone' ? challenge.identifier : cleanPhone,
        email: channel === 'email' ? challenge.identifier : cleanEmail,
        primaryChannel: channel,
        address: formattedAddress,
        cityArea,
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
    }
  };

  return (
    <div className={compact ? 'space-y-3.5' : 'space-y-4'}>
      {/* Welcoming Banner */}
      <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-500/12 via-neutral-900 to-neutral-950 border border-amber-500/25 space-y-2">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs sm:text-sm font-extrabold text-white">
              Welcome to {storeName}!
            </h3>
            <p className="text-[11px] sm:text-xs text-neutral-300 leading-relaxed">
              Sign in or create your account with instant OTP verification to save your delivery address,
              enjoy hassle-free ordering, and earn loyalty points on every purchase.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] sm:text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-950/90 border border-amber-500/25 text-amber-300">
            <Award className="w-3 h-3 text-amber-400" />
            1 Point per ৳{POINTS_EARN_UNIT_TK} spent
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-950/90 border border-neutral-800 text-emerald-400">
            1 Point = ৳{POINT_VALUE_TK} Taka
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-950/90 border border-neutral-800 text-neutral-300">
            Redeem from {MIN_REDEEM_POINTS} Points
          </span>
        </div>
      </div>

      {/* Instant Google Sign-In (Firebase Auth + Cloud Sync) */}
      <button
        type="button"
        disabled={isAuthLoading}
        onClick={handleGoogleCustomerSignIn}
        className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs flex items-center justify-center gap-2.5 shadow-md transition-colors cursor-pointer disabled:opacity-50"
      >
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>{isAuthLoading ? 'Connecting to Google...' : 'Continue with Google (Cloud Sync)'}</span>
      </button>

      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-neutral-800" />
        <span className="px-2.5 bg-neutral-950 text-[10px] font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">
          Or use Phone / Email OTP
        </span>
        <div className="w-full border-t border-neutral-800" />
      </div>

      {/* Mode Switcher: Sign In vs Sign Up */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-neutral-900 border border-neutral-800">
        <button
          type="button"
          onClick={() => handleModeSwitch('signin')}
          className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'signin'
              ? 'bg-amber-500 text-black shadow-sm'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          Sign In (OTP)
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch('signup')}
          className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'signup'
              ? 'bg-amber-500 text-black shadow-sm'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* STEP 1: Enter Details & Request OTP */}
      {step === 'details' && (
        <div
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') {
              e.preventDefault();
              handleRequestOtp();
            }
          }}
          className="space-y-3 text-xs"
        >
          {/* OTP Channel Toggle */}
          <div>
            <label className="block text-[11px] font-semibold text-neutral-400 mb-1.5">
              Verify via Mobile Number or Email:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setChannel('phone');
                  setError(null);
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  channel === 'phone'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                Mobile Number
              </button>
              <button
                type="button"
                onClick={() => {
                  setChannel('email');
                  setError(null);
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  channel === 'email'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                Email Address
              </button>
            </div>
          </div>

          {/* Full Name (Sign Up) */}
          {mode === 'signup' && (
            <div>
              <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                Full Name <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Tanvir Hossain"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          {/* Primary OTP Contact Field */}
          {channel === 'phone' ? (
            <div>
              <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                Mobile Number (for OTP) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="01712345678"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                Email Address (for OTP) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          {/* Sign Up Additional Fields: Secondary Contact + Full Bangladesh Address */}
          {mode === 'signup' && (
            <>
              <div>
                {channel === 'email' ? (
                  <>
                    <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                      Delivery Mobile Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </>
                ) : (
                  <>
                    <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                  </>
                )}
              </div>

              {/* Full Bangladesh Division -> District -> Thana Selector */}
              <div className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Select Location (All 8 Divisions, 64 Districts & Every Thana)
                  </label>
                  <span className="text-[10px] font-mono text-emerald-400">
                    {deliveryZone === 'inside-dhaka'
                      ? 'Inside Dhaka'
                      : deliveryZone === 'sub-dhaka'
                      ? 'Sub-Dhaka'
                      : 'Outside Dhaka'}
                  </span>
                </div>

                {/* Quick Thana / District Search */}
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
                      Division (8) <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={selectedDivision}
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
                      District ({availableDistricts.length}) <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={selectedDistrict}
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
                      Thana / Upazila ({availableThanas.length}) <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={selectedThana}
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
                          selectedThana,
                          selectedDistrict,
                          selectedDivision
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
                        selectedThana,
                        selectedDistrict,
                        selectedDivision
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
                        selectedThana,
                        selectedDistrict,
                        selectedDivision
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
                        selectedThana,
                        selectedDistrict,
                        selectedDivision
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
                        selectedThana,
                        selectedDistrict,
                        selectedDivision
                      );
                    }}
                    placeholder="Famous Landmark / Mosque / Bazar"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                  Proper Delivery Address (Auto-filled or edit freely) <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={`House No, Road No, Area, ${selectedThana}, ${selectedDistrict}...`}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-[11px] font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleRequestOtp()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/15 cursor-pointer transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                Send 6-Digit OTP via {channel === 'phone' ? 'SMS' : 'Email'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Verify 6-Digit OTP */}
      {step === 'otp' && challenge && (
        <div
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (otpInput.length >= 6) handleVerifyOtp();
            }
          }}
          className="space-y-3.5 text-xs"
        >
          {/* Instant OTP Delivery Notice */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>
                  OTP Sent to {challenge.channel === 'phone' ? 'Mobile' : 'Email'}
                </span>
              </div>
              <button
                type="button"
                onClick={resetOtpFlow}
                className="text-[11px] text-neutral-400 hover:text-white underline cursor-pointer"
              >
                Change
              </button>
            </div>

            <p className="text-[11px] text-neutral-300">
              {infoNotice || `Enter the 6-digit code sent to ${challenge.identifier}.`}
            </p>

            {/* Instant Preview Code Box so user can verify immediately in browser */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-neutral-950/90 border border-emerald-500/25">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-neutral-400 block">
                  Your Verification Code ({challenge.channel === 'phone' ? 'SMS' : 'Email'}):
                </span>
                <span className="font-mono text-base font-black tracking-[0.25em] text-amber-400">
                  {challenge.code}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOtpInput(challenge.code);
                  setError(null);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-bold cursor-pointer"
              >
                Auto-Fill Code
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
              Enter 6-Digit OTP Code <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="Enter 6-digit code"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-3 py-3 text-base font-mono font-bold tracking-[0.35em] text-white placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-[11px] font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-neutral-400">
            <span>Code expires in 5 minutes</span>
            <button
              type="button"
              disabled={resendCooldown > 0}
              onClick={handleResendOtp}
              className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 disabled:text-neutral-600 disabled:cursor-not-allowed cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
            </button>
          </div>

          <button
            type="button"
            disabled={otpInput.length < 6}
            onClick={() => handleVerifyOtp()}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {mode === 'signup' ? 'Verify OTP & Create Account' : 'Verify OTP & Sign In'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
