import React, { useState, useEffect, useRef } from 'react';
import {
  Layout,
  Save,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
  Sliders,
  Layers,
  ShieldCheck,
  Footprints,
  ToggleLeft,
  ToggleRight,
  FileCode2,
  Landmark,
  Truck,
  Tag,
  Plus,
  Trash2,
  Smartphone,
  Banknote,
  AlertTriangle,
  Cpu
} from 'lucide-react';
import {
  SiteLayoutConfig,
  DEFAULT_LAYOUT_CONFIG,
  TrustBadgeItem,
  HeroBentoCard,
  EditableCategoryKey,
  CompatibilityDeviceItem
} from '../../config/layoutConfig';
import { safeCopyText, handleImageFallback } from '../../utils/storage';

interface LayoutEditorProps {
  config: SiteLayoutConfig;
  onUpdateConfig: (newConfig: SiteLayoutConfig) => void;
  onResetDefault: () => void;
}

type EditorTab =
  | 'sections'
  | 'payments'
  | 'hero'
  | 'trust'
  | 'compatibility'
  | 'categories'
  | 'announcement'
  | 'branding'
  | 'code';

const CATEGORY_KEYS: { key: EditableCategoryKey; title: string }[] = [
  { key: 'all', title: 'All Products' },
  { key: 'nicsalts', title: 'Nicsalts' },
  { key: 'freebase', title: 'Freebase' },
  { key: 'device', title: 'Devices' },
  { key: 'disposable', title: 'Disposables' },
  { key: 'coils-cartridge', title: 'Coils & Cartridges' },
  { key: 'cotton', title: 'Wicking Cotton' },
  { key: 'order', title: 'Order / Checkout' },
  { key: 'feedback', title: 'Customer Feedback' }
];

export const LayoutEditor: React.FC<LayoutEditorProps> = ({
  config,
  onUpdateConfig,
  onResetDefault
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('payments');
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);

  const savedTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [localConfig, setLocalConfig] = useState<SiteLayoutConfig>(config);

  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleToggle = <K extends keyof SiteLayoutConfig>(
    section: K,
    subKey: keyof SiteLayoutConfig[K]
  ) => {
    setLocalConfig((prev) => {
      const currentSection = prev[section];
      return {
        ...prev,
        [section]: {
          ...currentSection,
          [subKey]: !currentSection[subKey]
        }
      };
    });
  };

  const handleSave = () => {
    onUpdateConfig(localConfig);
    setSavedSuccess(true);
    if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleCopyCode = () => {
    const codeString = `export const DEFAULT_LAYOUT_CONFIG: SiteLayoutConfig = ${JSON.stringify(localConfig, null, 2)};`;
    void safeCopyText(codeString);
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
  };
    const updateBentoCard = (index: number, patch: Partial<HeroBentoCard>) => {
    setLocalConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        bentoCards: (prev.hero.bentoCards || []).map((card, i) =>
          i === index ? { ...card, ...patch } : card
        )
      }
    }));
  };

  const updateQuickHighlight = (index: number, field: 'value' | 'label', val: string) => {
    setLocalConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        quickHighlights: (prev.hero.quickHighlights || []).map((item, i) =>
          i === index ? { ...item, [field]: val } : item
        )
      }
    }));
  };

  const updateTrustBadge = (index: number, patch: Partial<TrustBadgeItem>) => {
    setLocalConfig((prev) => ({
      ...prev,
      trustBadges: {
        ...prev.trustBadges,
        items: prev.trustBadges.items.map((item, i) => (i === index ? { ...item, ...patch } : item))
      }
    }));
  };

  const handleAddTrustBadge = () => {
    const newItem: TrustBadgeItem = {
      id: `tb-${Date.now()}`,
      icon: 'sparkles',
      title: 'New Store Promise',
      description: 'Add a short highlight about your service or guarantee.'
    };
    setLocalConfig((prev) => ({
      ...prev,
      trustBadges: {
        ...prev.trustBadges,
        items: [...prev.trustBadges.items, newItem]
      }
    }));
  };

  const handleRemoveTrustBadge = (index: number) => {
    setLocalConfig((prev) => ({
      ...prev,
      trustBadges: {
        ...prev.trustBadges,
        items: prev.trustBadges.items.filter((_, i) => i !== index)
      }
    }));
  };

  const compatibilityDevices: CompatibilityDeviceItem[] =
    localConfig.compatibilityChecker.devices ??
    DEFAULT_LAYOUT_CONFIG.compatibilityChecker.devices ??
    [];

  const updateCompatibilityDevice = (
    index: number,
    patch: Partial<CompatibilityDeviceItem>
  ) => {
    setLocalConfig((prev) => {
      const current =
        prev.compatibilityChecker.devices ??
        DEFAULT_LAYOUT_CONFIG.compatibilityChecker.devices ??
        [];
      return {
        ...prev,
        compatibilityChecker: {
          ...prev.compatibilityChecker,
          devices: current.map((dev, i) => (i === index ? { ...dev, ...patch } : dev))
        }
      };
    });
  };

  const handleAddCompatibilityDevice = () => {
    const newDevice: CompatibilityDeviceItem = {
      id: `dev-${Date.now()}`,
      brand: 'New Brand',
      deviceName: 'New Device Model',
      compatiblePodsCoils: ['0.6Ω Mesh Pod', '0.8Ω Mesh Pod'],
      recommendedJuice: '25mg – 50mg Nic Salt (50/50 VG/PG)',
      wattageRange: '10W – 25W'
    };
    setLocalConfig((prev) => {
      const current =
        prev.compatibilityChecker.devices ??
        DEFAULT_LAYOUT_CONFIG.compatibilityChecker.devices ??
        [];
      return {
        ...prev,
        compatibilityChecker: {
          ...prev.compatibilityChecker,
          devices: [...current, newDevice]
        }
      };
    });
  };

  const handleRemoveCompatibilityDevice = (index: number) => {
    setLocalConfig((prev) => {
      const current =
        prev.compatibilityChecker.devices ??
        DEFAULT_LAYOUT_CONFIG.compatibilityChecker.devices ??
        [];
      return {
        ...prev,
        compatibilityChecker: {
          ...prev.compatibilityChecker,
          devices: current.filter((_, i) => i !== index)
        }
      };
    });
  };

  const updatePodCoilName = (deviceIndex: number, podIndex: number, value: string) => {
    const target = compatibilityDevices[deviceIndex];
    if (!target) return;
    const updatedList = (target.compatiblePodsCoils || []).map((item, i) =>
      i === podIndex ? value : item
    );
    updateCompatibilityDevice(deviceIndex, { compatiblePodsCoils: updatedList });
  };

  const handleAddPodCoil = (deviceIndex: number) => {
    const target = compatibilityDevices[deviceIndex];
    if (!target) return;
    updateCompatibilityDevice(deviceIndex, {
      compatiblePodsCoils: [...(target.compatiblePodsCoils || []), 'New Compatible Pod / Coil']
    });
  };

  const handleRemovePodCoil = (deviceIndex: number, podIndex: number) => {
    const target = compatibilityDevices[deviceIndex];
    if (!target) return;
    updateCompatibilityDevice(deviceIndex, {
      compatiblePodsCoils: (target.compatiblePodsCoils || []).filter((_, i) => i !== podIndex)
    });
  };

  const tabs: { id: EditorTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'payments', label: 'Payments & Delivery', icon: Landmark },
    { id: 'sections', label: 'Sections & Grid', icon: Layers },
    { id: 'hero', label: 'Hero & Highlight Cards', icon: Sparkles },
    { id: 'trust', label: 'Trust Badges', icon: ShieldCheck },
    { id: 'compatibility', label: 'Pod & Coil Finder', icon: Cpu },
    { id: 'categories', label: 'Categories & Nav', icon: Tag },
    { id: 'announcement', label: 'Promo Ticker', icon: Sliders },
    { id: 'branding', label: 'Logo, Contact & Footer', icon: Footprints },
    { id: 'code', label: 'Config JSON', icon: FileCode2 }
  ];
      return (
    <div className="space-y-6">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Layout className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-black text-white">Complete Storefront & Settings Editor</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
              Live Editable
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
            Edit payment details, delivery charges, hero cards, trust badges, pod/coil finder, category names, and branding. Click <strong className="text-amber-300">Save All Changes</strong> to publish live.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {confirmingReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  setLocalConfig(DEFAULT_LAYOUT_CONFIG);
                  setConfirmingReset(false);
                }}
                className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white cursor-pointer transition-colors"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-300 cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-300 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-amber-500/10 transition-all"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-neutral-950" />
                <span>Saved Live!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-800 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? 'bg-amber-500 text-black'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'payments' && (
        <div className="space-y-5">
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-5">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Landmark className="w-4 h-4" />
                Checkout Payment Methods (bKash / Bank Transfer / COD)
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Enable or disable methods and update your bKash and Bank Transfer account details shown at checkout.
              </p>
            </div>

            {!localConfig.payments.bkashEnabled &&
              !localConfig.payments.bankEnabled &&
              !localConfig.payments.codEnabled && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 font-semibold">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>
                    All three payment methods are currently toggled off. Cash on Delivery (COD) will stay available as an automatic fallback at checkout.
                  </span>
                </div>
              )}

            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#ff4f9d]" />
                  <h4 className="text-sm font-bold text-white">bKash Payment</h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('payments', 'bkashEnabled')}
                  className="cursor-pointer"
                >
                  {localConfig.payments.bkashEnabled ? (
                    <ToggleRight className="w-8 h-8 text-amber-400" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-neutral-600" />
                  )}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-neutral-400 block mb-1">bKash Number</label>
                  <input
                    type="text"
                    value={localConfig.payments.bkashNumber}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bkashNumber: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Account Type</label>
                  <select
                    value={localConfig.payments.bkashAccountType}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: {
                          ...localConfig.payments,
                          bkashAccountType: e.target.value as 'Personal' | 'Merchant' | 'Agent'
                        }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Personal">Personal (Send Money)</option>
                    <option value="Merchant">Merchant (Payment)</option>
                    <option value="Agent">Agent (Cash Out)</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-neutral-400 block mb-1">bKash Checkout Instructions</label>
                  <textarea
                    rows={2}
                    value={localConfig.payments.bkashInstructions}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bkashInstructions: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-950 border border-sky-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-sky-400" />
                  <h4 className="text-sm font-bold text-white">Bank Transfer Payment</h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('payments', 'bankEnabled')}
                  className="cursor-pointer"
                >
                  {localConfig.payments.bankEnabled ? (
                    <ToggleRight className="w-8 h-8 text-amber-400" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-neutral-600" />
                  )}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-neutral-400 block mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={localConfig.payments.bankName}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bankName: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Account Holder Name</label>
                  <input
                    type="text"
                    value={localConfig.payments.bankAccountName}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bankAccountName: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Account Number</label>
                  <input
                    type="text"
                    value={localConfig.payments.bankAccountNumber}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bankAccountNumber: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-amber-400 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Branch Name</label>
                  <input
                    type="text"
                    value={localConfig.payments.bankBranch}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bankBranch: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Routing Number</label>
                  <input
                    type="text"
                    value={localConfig.payments.bankRoutingNumber}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bankRoutingNumber: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-neutral-400 block mb-1">Bank Transfer Instructions</label>
                  <textarea
                    rows={2}
                    value={localConfig.payments.bankInstructions}
                    onChange={(e) =>
                      setLocalConfig({
                        ...localConfig,
                        payments: { ...localConfig.payments, bankInstructions: e.target.value }
                      })
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-sm font-bold text-white">Cash on Delivery (COD)</h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('payments', 'codEnabled')}
                  className="cursor-pointer"
                >
                  {localConfig.payments.codEnabled ? (
                    <ToggleRight className="w-8 h-8 text-amber-400" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-neutral-600" />
                  )}
                </button>
              </div>
              <div className="text-xs">
                <label className="text-neutral-400 block mb-1">COD Instructions</label>
                <input
                  type="text"
                  value={localConfig.payments.codInstructions}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      payments: { ...localConfig.payments, codInstructions: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Truck className="w-4 h-4" />
              Delivery Fees & Free Delivery Threshold
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Inside Dhaka Fee (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={localConfig.delivery.insideDhakaFee}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: { ...localConfig.delivery, insideDhakaFee: Math.max(0, Number(e.target.value) || 0) }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Sub-Dhaka Fee (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={localConfig.delivery.subDhakaFee}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: { ...localConfig.delivery, subDhakaFee: Math.max(0, Number(e.target.value) || 0) }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Outside Dhaka Fee (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={localConfig.delivery.outsideDhakaFee}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: { ...localConfig.delivery, outsideDhakaFee: Math.max(0, Number(e.target.value) || 0) }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Free Dhaka Delivery Threshold (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={localConfig.delivery.freeDeliveryThreshold}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: {
                        ...localConfig.delivery,
                        freeDeliveryThreshold: Math.max(0, Number(e.target.value) || 0)
                      }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-emerald-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Outside Dhaka Discounted Fee (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={localConfig.delivery.outsideDhakaDiscountedFee}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: {
                        ...localConfig.delivery,
                        outsideDhakaDiscountedFee: Math.max(0, Number(e.target.value) || 0)
                      }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Dhaka Estimated Time Text</label>
                <input
                  type="text"
                  value={localConfig.delivery.estimatedDhakaText}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: { ...localConfig.delivery, estimatedDhakaText: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="text-neutral-400 block mb-1">Outside Dhaka Estimated Time Text</label>
                <input
                  type="text"
                  value={localConfig.delivery.estimatedOutsideText}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      delivery: { ...localConfig.delivery, estimatedOutsideText: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'sections' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                key: 'announcementBar' as const,
                title: 'Top Announcement Ticker',
                desc: 'Shows promo banner with coupon code at top of screen'
              },
              {
                key: 'splashAnimation' as const,
                title: 'Startup Logo Intro Animation',
                desc: 'Plays animated vapor logo on initial website entrance'
              },
              {
                key: 'hero' as const,
                title: 'Hero Showcase Banner',
                desc: 'Large promotional banner with featured highlight cards'
              },
              {
                key: 'trustBadges' as const,
                title: 'Trust & Value Badges Strip',
                desc: 'Highlights 100% Genuine, Delivery, Packaging & Support'
              },
              {
                key: 'compatibilityChecker' as const,
                title: 'Device Compatibility Finder',
                desc: 'Interactive tool for matching pods, coils, and resistances'
              },
              {
                key: 'testimonials' as const,
                title: 'Customer Reviews & Ratings',
                desc: 'Displays customer reviews, ratings, and submission form'
              },
              {
                key: 'floatingWhatsApp' as const,
                title: 'Floating WhatsApp Chat Widget',
                desc: 'Quick 1-click floating WhatsApp customer support bubble'
              }
            ].map((item) => {
              const enabled = localConfig[item.key].enabled;
              return (
                <div
                  key={item.key}
                  className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{item.title}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          enabled
                            ? 'text-emerald-400 bg-emerald-500/10'
                            : 'text-neutral-500 bg-neutral-800'
                        }`}
                      >
                        {enabled ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle(item.key, 'enabled')}
                    className="p-1 cursor-pointer"
                  >
                    {enabled ? (
                      <ToggleRight className="w-8 h-8 text-amber-400" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-neutral-600" />
                    )}
                  </button>
                </div>
              );
            })}

            <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-white">Product Catalog Grid Density</h4>
                <p className="text-xs text-neutral-400">Choose desktop grid layout column count</p>
              </div>
              <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
                {([3, 4] as const).map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() =>
                      setLocalConfig({
                        ...localConfig,
                        productCatalog: { ...localConfig.productCatalog, gridColumnsDesktop: cols }
                      })
                    }
                    className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                      localConfig.productCatalog.gridColumnsDesktop === cols
                        ? 'bg-amber-500 text-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {cols} Columns
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4 text-xs">
            <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
              Section Headings & Floating WhatsApp Text
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-neutral-400 block mb-1">Catalog Main Heading</label>
                <input
                  type="text"
                  value={localConfig.productCatalog.sectionTitleAll}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      productCatalog: { ...localConfig.productCatalog, sectionTitleAll: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Catalog Subtitle</label>
                <input
                  type="text"
                  value={localConfig.productCatalog.sectionSubtitle}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      productCatalog: { ...localConfig.productCatalog, sectionSubtitle: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Compatibility Tool Title</label>
                <input
                  type="text"
                  value={localConfig.compatibilityChecker.title}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      compatibilityChecker: { ...localConfig.compatibilityChecker, title: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Reviews Section Title</label>
                <input
                  type="text"
                  value={localConfig.testimonials.title}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      testimonials: { ...localConfig.testimonials, title: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">WhatsApp Bubble Assistant Name</label>
                <input
                  type="text"
                  value={localConfig.floatingWhatsApp.assistantName}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      floatingWhatsApp: { ...localConfig.floatingWhatsApp, assistantName: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">WhatsApp Default Message</label>
                <input
                  type="text"
                  value={localConfig.floatingWhatsApp.defaultMessage}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      floatingWhatsApp: { ...localConfig.floatingWhatsApp, defaultMessage: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'hero' && (
        <div className="space-y-5">
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
              Hero Headline & Call-to-Action Copy
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Top Badge Text</label>
                <input
                  type="text"
                  value={localConfig.hero.badge}
                  onChange={(e) =>
                    setLocalConfig({ ...localConfig, hero: { ...localConfig.hero, badge: e.target.value } })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Primary CTA Button</label>
                <input
                  type="text"
                  value={localConfig.hero.primaryButtonText}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      hero: { ...localConfig.hero, primaryButtonText: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Secondary CTA Button</label>
                <input
                  type="text"
                  value={localConfig.hero.secondaryButtonText}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      hero: { ...localConfig.hero, secondaryButtonText: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Headline Part 1</label>
                <input
                  type="text"
                  value={localConfig.hero.headlinePart1}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      hero: { ...localConfig.hero, headlinePart1: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Highlighted Accent Headline</label>
                <input
                  type="text"
                  value={localConfig.hero.headlineHighlight}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      hero: { ...localConfig.hero, headlineHighlight: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-amber-400 font-bold focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Headline Part 2</label>
                <input
                  type="text"
                  value={localConfig.hero.headlinePart2}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      hero: { ...localConfig.hero, headlinePart2: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-neutral-400 block mb-1">Hero Description</label>
                <textarea
                  rows={3}
                  value={localConfig.hero.description}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      hero: { ...localConfig.hero, description: e.target.value }
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-800 space-y-2.5">
              <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                3 Hero Quick Highlight Boxes
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {(localConfig.hero.quickHighlights || []).map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                    <input
                      type="text"
                      value={item.value}
                      onChange={(e) => updateQuickHighlight(idx, 'value', e.target.value)}
                      placeholder="Value (e.g. 2-4 Hours)"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-amber-400 font-bold"
                    />
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateQuickHighlight(idx, 'label', e.target.value)}
                      placeholder="Label (e.g. Dhaka Express)"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-300"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
              4 Hero Highlight Bento Cards
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {(localConfig.hero.bentoCards || []).map((card, idx) => (
                <div key={card.id} className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-400">Card #{idx + 1}</span>
                    <select
                      value={card.accent}
                      onChange={(e) => updateBentoCard(idx, { accent: e.target.value as HeroBentoCard['accent'] })}
                      className="bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-white"
                    >
                      <option value="amber">Amber Accent</option>
                      <option value="emerald">Emerald Accent</option>
                      <option value="blue">Blue Accent</option>
                      <option value="purple">Purple Accent</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => updateBentoCard(idx, { title: e.target.value })}
                      placeholder="Card Title"
                      className="bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                    <input
                      type="text"
                      value={card.badge || ''}
                      onChange={(e) => updateBentoCard(idx, { badge: e.target.value })}
                      placeholder="Badge (optional)"
                      className="bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-amber-300"
                    />
                  </div>
                  <input
                    type="text"
                    value={card.description}
                    onChange={(e) => updateBentoCard(idx, { description: e.target.value })}
                    placeholder="Short card description"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-300"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={card.ctaText}
                      onChange={(e) => updateBentoCard(idx, { ctaText: e.target.value })}
                      placeholder="CTA Text"
                      className="bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-amber-400"
                    />
                    <select
                      value={card.targetCategory}
                      onChange={(e) =>
                        updateBentoCard(idx, {
                          targetCategory: e.target.value as HeroBentoCard['targetCategory']
                        })
                      }
                      className="bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white"
                    >
                      <option value="all">All Products</option>
                      <option value="nicsalts">Nicsalts</option>
                      <option value="freebase">Freebase</option>
                      <option value="device">Devices</option>
                      <option value="disposable">Disposables</option>
                      <option value="coils-cartridge">Coils & Cartridges</option>
                      <option value="cotton">Cotton</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'trust' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
                Trust & Value Guarantee Badges
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Customize, add, or remove trust badges displayed on your storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTrustBadge}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Badge
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {localConfig.trustBadges.items.map((badge, idx) => (
              <div key={badge.id} className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={badge.icon}
                    onChange={(e) =>
                      updateTrustBadge(idx, { icon: e.target.value as TrustBadgeItem['icon'] })
                    }
                    className="bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-white"
                  >
                    <option value="shield-check">Shield (Authenticity)</option>
                    <option value="truck">Truck (Delivery)</option>
                    <option value="package">Package (Packaging)</option>
                    <option value="headphones">Headphones (Support)</option>
                    <option value="badge-percent">Discount / Promo</option>
                    <option value="sparkles">Sparkles / Quality</option>
                  </select>
                  {localConfig.trustBadges.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTrustBadge(idx)}
                      className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 cursor-pointer"
                      title="Remove badge"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={badge.title}
                  onChange={(e) => updateTrustBadge(idx, { title: e.target.value })}
                  placeholder="Badge Title"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-bold"
                />
                <textarea
                  rows={2}
                  value={badge.description}
                  onChange={(e) => updateTrustBadge(idx, { description: e.target.value })}
                  placeholder="Badge Description"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-300"
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'compatibility' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                Smart Pod & Coil Compatibility Finder
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Add devices and edit, rename, or delete compatible pod and coil names shown on the storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCompatibilityDevice}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus className="w-4 h-4" />
              Add New Device
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pb-4 border-b border-neutral-800">
            <div>
              <label className="text-neutral-400 block mb-1">Section Title</label>
              <input
                type="text"
                value={localConfig.compatibilityChecker.title}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    compatibilityChecker: {
                      ...localConfig.compatibilityChecker,
                      title: e.target.value
                    }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Section Subtitle</label>
              <input
                type="text"
                value={localConfig.compatibilityChecker.subtitle || ''}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    compatibilityChecker: {
                      ...localConfig.compatibilityChecker,
                      subtitle: e.target.value
                    }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {compatibilityDevices.map((dev, idx) => (
              <div
                key={dev.id}
                className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Device #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCompatibilityDevice(idx)}
                    title="Delete device"
                    className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Device
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-neutral-400 block mb-1">Brand</label>
                    <input
                      type="text"
                      value={dev.brand}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { brand: e.target.value })
                      }
                      placeholder="e.g. Uwell"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">Device Name</label>
                    <input
                      type="text"
                      value={dev.deviceName}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { deviceName: e.target.value })
                      }
                      placeholder="e.g. Caliburn G3 / G3 Lite"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">Recommended E-Juice</label>
                    <input
                      type="text"
                      value={dev.recommendedJuice}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { recommendedJuice: e.target.value })
                      }
                      placeholder="e.g. 25mg – 50mg Nic Salt"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-200"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">Wattage Range</label>
                    <input
                      type="text"
                      value={dev.wattageRange || ''}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { wattageRange: e.target.value })
                      }
                      placeholder="e.g. 10W – 25W"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-200"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-amber-300">
                      Compatible Pods & Coils ({(dev.compatiblePodsCoils || []).length})
                    </label>
                    <button
                      type="button"
                      onClick={() => handleAddPodCoil(idx)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add Pod / Coil
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(dev.compatiblePodsCoils || []).map((podName, podIdx) => (
                      <div key={podIdx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={podName}
                          onChange={(e) => updatePodCoilName(idx, podIdx, e.target.value)}
                          placeholder="e.g. Caliburn G3 0.6Ω Pod"
                          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePodCoil(idx, podIdx)}
                          title="Remove pod/coil"
                          className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
                Category & Navigation Menu Labels
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Rename any navigation tab, sub-label, or highlight badge across desktop and mobile menus.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.navigation.showCategoryItemCounts}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    navigation: {
                      ...localConfig.navigation,
                      showCategoryItemCounts: e.target.checked
                    }
                  })
                }
                className="rounded border-neutral-700 bg-neutral-950 text-amber-500"
              />
              Show live item counts on category tiles
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {CATEGORY_KEYS.map(({ key, title }) => {
              const current = localConfig.categoryLabels[key] || { label: title, sub: '', badge: '' };
              return (
                <div key={key} className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <div className="text-[10px] font-mono uppercase text-neutral-500">Key: {key}</div>
                  <div>
                    <label className="text-[11px] text-neutral-400 block mb-0.5">Display Label</label>
                    <input
                      type="text"
                      value={current.label}
                      onChange={(e) =>
                        setLocalConfig({
                          ...localConfig,
                          categoryLabels: {
                            ...localConfig.categoryLabels,
                            [key]: { ...current, label: e.target.value }
                          }
                        })
                      }
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-neutral-400 block mb-0.5">Sub-Label</label>
                      <input
                        type="text"
                        value={current.sub}
                        onChange={(e) =>
                          setLocalConfig({
                            ...localConfig,
                            categoryLabels: {
                              ...localConfig.categoryLabels,
                              [key]: { ...current, sub: e.target.value }
                            }
                          })
                        }
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-300"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-neutral-400 block mb-0.5">Nav Badge</label>
                      <input
                        type="text"
                        value={current.badge || ''}
                        onChange={(e) =>
                          setLocalConfig({
                            ...localConfig,
                            categoryLabels: {
                              ...localConfig.categoryLabels,
                              [key]: { ...current, badge: e.target.value }
                            }
                          })
                        }
                        placeholder="Optional"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-amber-300"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'announcement' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
            Top Promo Ticker Configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-neutral-400 block mb-1">Ticker Badge Label</label>
              <input
                type="text"
                value={localConfig.announcementBar.badgeText}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    announcementBar: { ...localConfig.announcementBar, badgeText: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Highlighted Coupon Code</label>
              <input
                type="text"
                value={localConfig.announcementBar.promoCodeHighlight}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    announcementBar: { ...localConfig.announcementBar, promoCodeHighlight: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 font-mono text-amber-300 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-neutral-400 block mb-1">Announcement Message</label>
              <input
                type="text"
                value={localConfig.announcementBar.message}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    announcementBar: { ...localConfig.announcementBar, message: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      )}
      {activeTab === 'branding' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-5">
          <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
            Store Logo, Identity, Contact & Footer Details
          </h3>

          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/95 p-1.5 flex items-center justify-center overflow-hidden border border-amber-500/40 flex-shrink-0">
              <img
                src={localConfig.store.logoUrl?.trim() || '/assets/aistudio/Untitled_design_2e12c227.png'}
                alt="Store Logo Preview"
                onError={handleImageFallback}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 space-y-2.5 w-full">
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs cursor-pointer transition-colors">
                  Upload New Logo Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setLogoUploadError(null);
                      try {
                        const { compressImageFileToDataUrl } = await import('../../utils/imageUpload');
                        const dataUrl = await compressImageFileToDataUrl(file, {
                          maxWidth: 512,
                          maxHeight: 512,
                          quality: 0.9
                        });
                        setLocalConfig((prev) => ({
                          ...prev,
                          store: { ...prev.store, logoUrl: dataUrl }
                        }));
                      } catch (err) {
                        setLogoUploadError(
                          err instanceof Error ? err.message : 'Could not process logo image. Try a PNG, JPG, or WebP file.'
                        );
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                {localConfig.store.logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoUploadError(null);
                      setLocalConfig((prev) => ({
                        ...prev,
                        store: { ...prev.store, logoUrl: '' }
                      }));
                    }}
                    className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold cursor-pointer"
                  >
                    Reset Default Logo
                  </button>
{activeTab === 'compatibility' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                Smart Pod & Coil Compatibility Finder
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Add devices and edit, rename, or delete compatible pod and coil names shown on the storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCompatibilityDevice}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus className="w-4 h-4" />
              Add New Device
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pb-4 border-b border-neutral-800">
            <div>
              <label className="text-neutral-400 block mb-1">Section Title</label>
              <input
                type="text"
                value={localConfig.compatibilityChecker.title}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    compatibilityChecker: {
                      ...localConfig.compatibilityChecker,
                      title: e.target.value
                    }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Section Subtitle</label>
              <input
                type="text"
                value={localConfig.compatibilityChecker.subtitle || ''}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    compatibilityChecker: {
                      ...localConfig.compatibilityChecker,
                      subtitle: e.target.value
                    }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {compatibilityDevices.map((dev, idx) => (
              <div
                key={dev.id}
                className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Device #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCompatibilityDevice(idx)}
                    title="Delete device"
                    className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Device
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-neutral-400 block mb-1">Brand</label>
                    <input
                      type="text"
                      value={dev.brand}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { brand: e.target.value })
                      }
                      placeholder="e.g. Uwell"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">Device Name</label>
                    <input
                      type="text"
                      value={dev.deviceName}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { deviceName: e.target.value })
                      }
                      placeholder="e.g. Caliburn G3 / G3 Lite"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">Recommended E-Juice</label>
                    <input
                      type="text"
                      value={dev.recommendedJuice}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { recommendedJuice: e.target.value })
                      }
                      placeholder="e.g. 25mg – 50mg Nic Salt"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-200"
                    />
                  </div>
                  <div>
                    <label className="text-neutral-400 block mb-1">Wattage Range</label>
                    <input
                      type="text"
                      value={dev.wattageRange || ''}
                      onChange={(e) =>
                        updateCompatibilityDevice(idx, { wattageRange: e.target.value })
                      }
                      placeholder="e.g. 10W – 25W"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-200"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-amber-300">
                      Compatible Pods & Coils ({(dev.compatiblePodsCoils || []).length})
                    </label>
                    <button
                      type="button"
                      onClick={() => handleAddPodCoil(idx)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add Pod / Coil
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(dev.compatiblePodsCoils || []).map((podName, podIdx) => (
                      <div key={podIdx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={podName}
                          onChange={(e) => updatePodCoilName(idx, podIdx, e.target.value)}
                          placeholder="e.g. Caliburn G3 0.6Ω Pod"
                          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePodCoil(idx, podIdx)}
                          title="Remove pod/coil"
                          className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
                Category & Navigation Menu Labels
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Rename any navigation tab, sub-label, or highlight badge across desktop and mobile menus.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.navigation.showCategoryItemCounts}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    navigation: {
                      ...localConfig.navigation,
                      showCategoryItemCounts: e.target.checked
                    }
                  })
                }
                className="rounded border-neutral-700 bg-neutral-950 text-amber-500"
              />
              Show live item counts on category tiles
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {CATEGORY_KEYS.map(({ key, title }) => {
              const current = localConfig.categoryLabels[key] || { label: title, sub: '', badge: '' };
              return (
                <div key={key} className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <div className="text-[10px] font-mono uppercase text-neutral-500">Key: {key}</div>
                  <div>
                    <label className="text-[11px] text-neutral-400 block mb-0.5">Display Label</label>
                    <input
                      type="text"
                      value={current.label}
                      onChange={(e) =>
                        setLocalConfig({
                          ...localConfig,
                          categoryLabels: {
                            ...localConfig.categoryLabels,
                            [key]: { ...current, label: e.target.value }
                          }
                        })
                      }
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white font-semibold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-neutral-400 block mb-0.5">Sub-Label</label>
                      <input
                        type="text"
                        value={current.sub}
                        onChange={(e) =>
                          setLocalConfig({
                            ...localConfig,
                            categoryLabels: {
                              ...localConfig.categoryLabels,
                              [key]: { ...current, sub: e.target.value }
                            }
                          })
                        }
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-neutral-300"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-neutral-400 block mb-0.5">Nav Badge</label>
                      <input
                        type="text"
                        value={current.badge || ''}
                        onChange={(e) =>
                          setLocalConfig({
                            ...localConfig,
                            categoryLabels: {
                              ...localConfig.categoryLabels,
                              [key]: { ...current, badge: e.target.value }
                            }
                          })
                        }
                        placeholder="Optional"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-amber-300"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'announcement' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
            Top Promo Ticker Configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-neutral-400 block mb-1">Ticker Badge Label</label>
              <input
                type="text"
                value={localConfig.announcementBar.badgeText}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    announcementBar: { ...localConfig.announcementBar, badgeText: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Highlighted Coupon Code</label>
              <input
                type="text"
                value={localConfig.announcementBar.promoCodeHighlight}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    announcementBar: { ...localConfig.announcementBar, promoCodeHighlight: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 font-mono text-amber-300 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-neutral-400 block mb-1">Announcement Message</label>
              <input
                type="text"
                value={localConfig.announcementBar.message}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    announcementBar: { ...localConfig.announcementBar, message: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'branding' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-5">
          <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
            Store Logo, Identity, Contact & Footer Details
          </h3>

          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/95 p-1.5 flex items-center justify-center overflow-hidden border border-amber-500/40 flex-shrink-0">
              <img
                src={localConfig.store.logoUrl?.trim() || '/assets/aistudio/Untitled_design_2e12c227.png'}
                alt="Store Logo Preview"
                onError={handleImageFallback}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 space-y-2.5 w-full">
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs cursor-pointer transition-colors">
                  Upload New Logo Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setLogoUploadError(null);
                      try {
                        const { compressImageFileToDataUrl } = await import('../../utils/imageUpload');
                        const dataUrl = await compressImageFileToDataUrl(file, {
                          maxWidth: 512,
                          maxHeight: 512,
                          quality: 0.9
                        });
                        setLocalConfig((prev) => ({
                          ...prev,
                          store: { ...prev.store, logoUrl: dataUrl }
                        }));
                      } catch (err) {
                        setLogoUploadError(
                          err instanceof Error ? err.message : 'Could not process logo image. Try a PNG, JPG, or WebP file.'
                        );
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                {localConfig.store.logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoUploadError(null);
                      setLocalConfig((prev) => ({
                        ...prev,
                        store: { ...prev.store, logoUrl: '' }
                      }));
                    }}
                    className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold cursor-pointer"
                  >
                    Reset Default Logo
                  </button>
                )}
              </div>

              {logoUploadError && (
                <div className="flex items-center gap-1.5 text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1.5 rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{logoUploadError}</span>
                </div>
              )}

              <input
                type="text"
                value={localConfig.store.logoUrl?.startsWith('data:') ? '' : localConfig.store.logoUrl || ''}
                onChange={(e) => {
                  setLogoUploadError(null);
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, logoUrl: e.target.value }
                  });
                }}
                placeholder="Or paste custom logo image URL (https://...)"
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-neutral-400 block mb-1">Store Name</label>
              <input
                type="text"
                value={localConfig.store.name}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, store: { ...localConfig.store, name: e.target.value } })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Store Tagline</label>
              <input
                type="text"
                value={localConfig.store.tagline}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, store: { ...localConfig.store, tagline: e.target.value } })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Store Phone</label>
              <input
                type="text"
                value={localConfig.store.contactPhone}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, contactPhone: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">WhatsApp Order Number (digits)</label>
              <input
                type="text"
                value={localConfig.store.whatsAppNumber}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, whatsAppNumber: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 font-mono text-emerald-400 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Support Email</label>
              <input
                type="email"
                value={localConfig.store.supportEmail}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, supportEmail: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Central Hub / Warehouse Location</label>
              <input
                type="text"
)}
              </div>

              {logoUploadError && (
                <div className="flex items-center gap-1.5 text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1.5 rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{logoUploadError}</span>
                </div>
              )}

              <input
                type="text"
                value={localConfig.store.logoUrl?.startsWith('data:') ? '' : localConfig.store.logoUrl || ''}
                onChange={(e) => {
                  setLogoUploadError(null);
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, logoUrl: e.target.value }
                  });
                }}
                placeholder="Or paste custom logo image URL (https://...)"
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-neutral-400 block mb-1">Store Name</label>
              <input
                type="text"
                value={localConfig.store.name}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, store: { ...localConfig.store, name: e.target.value } })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Store Tagline</label>
              <input
                type="text"
                value={localConfig.store.tagline}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, store: { ...localConfig.store, tagline: e.target.value } })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Store Phone</label>
              <input
                type="text"
                value={localConfig.store.contactPhone}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, contactPhone: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">WhatsApp Order Number (digits)</label>
              <input
                type="text"
                value={localConfig.store.whatsAppNumber}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, whatsAppNumber: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 font-mono text-emerald-400 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Support Email</label>
              <input
                type="email"
                value={localConfig.store.supportEmail}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, supportEmail: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Central Hub / Warehouse Location</label>
              <input
                type="text"
                value={localConfig.store.hubLocation}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    store: { ...localConfig.store, hubLocation: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Splash Intro Subtitle</label>
              <input
                type="text"
                value={localConfig.splashAnimation.subtitle}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    splashAnimation: { ...localConfig.splashAnimation, subtitle: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Splash Duration (Seconds)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={localConfig.splashAnimation.durationSeconds}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    splashAnimation: {
                      ...localConfig.splashAnimation,
                      durationSeconds: Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 5))
                    }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 font-mono text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-neutral-400 block mb-1">Footer About Description</label>
              <textarea
                rows={3}
                value={localConfig.footer.aboutDescription}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    footer: { ...localConfig.footer, aboutDescription: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-neutral-400 block mb-1">Footer Copyright Text</label>
              <input
                type="text"
                value={localConfig.footer.copyright}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    footer: { ...localConfig.footer, copyright: e.target.value }
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'code' && (
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-amber-400" />
                <span>Full Storefront Configuration JSON</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Copy this snapshot anytime to back up or inspect your live storefront configuration.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Config</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300 overflow-x-auto max-h-96 leading-relaxed selection:bg-amber-500 selection:text-black">
            {`// File: src/config/layoutConfig.ts\nexport const DEFAULT_LAYOUT_CONFIG: SiteLayoutConfig = ${JSON.stringify(localConfig, null, 2)};`}
          </pre>
        </div>
      )}
    </div>
  );
};
