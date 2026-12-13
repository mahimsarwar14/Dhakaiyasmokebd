import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  ShoppingBag,
  MessageCircle,
  Layers,
  Sparkles,
  Eye,
  AlertCircle
} from 'lucide-react';
import { Product, NicotineStrength } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';
import { FALLBACK_PRODUCT_IMAGE, handleImageFallback, openExternalUrl } from '../utils/storage';

interface CompatibilityCheckerProps {
  products: Product[];
  onAddToCart: (
    product: Product,
    options?: {
      strength?: NicotineStrength;
      color?: string;
      resistance?: string;
      packSize?: string;
      quantity?: number;
    }
  ) => void;
  onQuickView: (product: Product) => void;
  config?: SiteLayoutConfig['compatibilityChecker'];
  whatsAppNumber?: string;
  storeName?: string;
}

const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const STOP_WORDS = new Set([
  'pod',
  'pods',
  'coil',
  'coils',
  'cartridge',
  'cartridges',
  'series',
  'replacement',
  'kit',
  'system',
  'vape',
  'pro',
  'mini',
  'lite',
  'max',
  'plus',
  'se',
  'v2',
  'v3',
  'top',
  'fill',
  'mesh',
  'edition'
]);

const extractSignificantTokens = (value: string): string[] =>
  normalizeText(value)
    .split(' ')
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));

const isCoilCompatibleWithDevice = (device: Product, coil: Product): boolean => {
  const deviceNameNorm = normalizeText(device.name);
  const deviceBrandNorm = normalizeText(device.brand);
  const coilNameNorm = normalizeText(coil.name);
  const coilBrandNorm = normalizeText(coil.brand);

  const deviceSeriesList = (device.compatibleSeries || []).map(normalizeText).filter(Boolean);
  const coilDevicesList = (coil.compatibleDevices || []).map(normalizeText).filter(Boolean);

  for (const listedDev of coilDevicesList) {
    if (
      listedDev.includes(deviceNameNorm) ||
      deviceNameNorm.includes(listedDev) ||
      (deviceBrandNorm && listedDev.includes(`${deviceBrandNorm} ${deviceNameNorm}`))
    ) {
      return true;
    }
  }

  for (const series of deviceSeriesList) {
    if (coilNameNorm.includes(series) || series.includes(coilNameNorm)) {
      return true;
    }
    const seriesTokens = extractSignificantTokens(series);
    const coilTokens = new Set([
      ...extractSignificantTokens(coil.name),
      ...coilDevicesList.flatMap(extractSignificantTokens)
    ]);
    if (
      seriesTokens.length > 0 &&
      seriesTokens.filter((t) => coilTokens.has(t)).length >= Math.min(2, seriesTokens.length)
    ) {
      return true;
    }
  }

  if (deviceBrandNorm && coilBrandNorm && deviceBrandNorm === coilBrandNorm) {
    const devTokens = extractSignificantTokens(device.name);
    const coilAllTokens = new Set([
      ...extractSignificantTokens(coil.name),
      ...coilDevicesList.flatMap(extractSignificantTokens)
    ]);
    const shared = devTokens.filter((t) => coilAllTokens.has(t) && t !== deviceBrandNorm);
    if (shared.length > 0) {
      return true;
    }
  }

  return false;
};

export const CompatibilityChecker: React.FC<CompatibilityCheckerProps> = ({
  products,
  onAddToCart,
  onQuickView,
  config,
  whatsAppNumber = '8801712345678',
  storeName = 'Dhakaiya Smoke'
}) => {
  const cfg = (config || {}) as Record<string, string | boolean | undefined>;
  const devices = useMemo(
    () => products.filter((p) => p.category === 'device'),
    [products]
  );
  const coilsAndPods = useMemo(
    () => products.filter((p) => p.category === 'coils-cartridge'),
    [products]
  );

  const [deviceQuery, setDeviceQuery] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  useEffect(() => {
    if (devices.length > 0 && !devices.some((d) => d.id === selectedDeviceId)) {
      setSelectedDeviceId(devices[0].id);
    }
  }, [devices, selectedDeviceId]);

  const filteredDevices = useMemo(() => {
    const q = deviceQuery.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.brand.toLowerCase().includes(q) ||
        d.compatibleSeries?.some((s) => s.toLowerCase().includes(q))
    );
  }, [devices, deviceQuery]);

  const selectedDevice = useMemo(
    () => devices.find((d) => d.id === selectedDeviceId) || filteredDevices[0] || null,
    [devices, selectedDeviceId, filteredDevices]
  );

  const matchingCoils = useMemo(() => {
    if (!selectedDevice) return [];
    return coilsAndPods.filter((coil) => isCoilCompatibleWithDevice(selectedDevice, coil));
  }, [selectedDevice, coilsAndPods]);

  const handleAskWhatsApp = () => {
    if (!selectedDevice) return;
    const seriesText = selectedDevice.compatibleSeries?.length
      ? ` (${selectedDevice.compatibleSeries.join(', ')})`
      : '';
    const msg = `Hi ${storeName}, I have the ${selectedDevice.brand} ${selectedDevice.name}. Do you have compatible pods/coils${seriesText} in stock?`;
    openExternalUrl(`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(msg)}`);
  };

  if (devices.length === 0) return null;

  return (
    <section
      id="compatibility-checker-section"
      className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-8 sm:py-10"
    >
      <div className="rounded-2xl bg-neutral-900/90 border border-neutral-800 p-4 sm:p-6 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{(cfg.badgeText as string) || 'Pod & Coil Compatibility Checker'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-white">
              {(cfg.title as string) || 'Check Compatible Pods & Coils for Your Device'}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              {(cfg.subtitle as string) ||
                'Select your vape device below to see the exact pod cartridges and coils that fit.'}
            </p>
          </div>
        </div>

        {/* Search & Select Device */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label
              htmlFor="compatibility-device-search"
              className="block text-[11px] font-semibold text-neutral-400 mb-1"
            >
              Filter Devices
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="compatibility-device-search"
                type="text"
                value={deviceQuery}
                onChange={(e) => setDeviceQuery(e.target.value)}
                placeholder="Search device (e.g. Caliburn G5, XROS, Xlim)..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="md:col-span-7">
            <label
              htmlFor="compatibility-device-select"
              className="block text-[11px] font-semibold text-neutral-400 mb-1"
            >
              Select Vape Device
            </label>
            <select
              id="compatibility-device-select"
              value={selectedDevice?.id || ''}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {filteredDevices.map((dev) => (
                <option key={dev.id} value={dev.id} className="bg-neutral-900 text-white">
                  {dev.brand} — {dev.name}
                </option>
              ))}
              {filteredDevices.length === 0 && (
                <option value="" className="bg-neutral-900 text-neutral-400">
                  No matching devices found
                </option>
              )}
            </select>
          </div>
        </div>

        {/* Quick Device Chips */}
        {filteredDevices.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {filteredDevices.slice(0, 12).map((dev) => {
              const active = selectedDevice?.id === dev.id;
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => setSelectedDeviceId(dev.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-black border-amber-400 font-bold'
                      : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-amber-500/40 hover:text-white'
                  }`}
                >
                  {dev.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Selected Device + Compatible Results */}
        {selectedDevice && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-neutral-800">
            {/* Selected Device Card */}
            <div className="lg:col-span-4 p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-xl bg-white/95 p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <img
                    src={selectedDevice.image || FALLBACK_PRODUCT_IMAGE}
                    alt={selectedDevice.name}
                    onError={handleImageFallback}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    {selectedDevice.brand}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                    {selectedDevice.name}
                  </h3>
                  <div className="text-xs font-mono font-bold text-amber-300 mt-0.5">
                    ৳{(Number(selectedDevice.price) || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  Official Compatible Pod / Coil Series
                </div>
                {selectedDevice.compatibleSeries && selectedDevice.compatibleSeries.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDevice.compatibleSeries.map((series) => (
                      <span
                        key={series}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        {series}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400">
                    Ask our team on WhatsApp to confirm the exact pod/coil cartridge for this model.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onQuickView(selectedDevice)}
                className="w-full py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-bold text-neutral-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                View Device Details
              </button>
            </div>

            {/* Matching Coils & Pods */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                  Matching Pods & Coils in Store ({matchingCoils.length})
                </span>
              </div>

              {matchingCoils.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingCoils.map((coil) => (
                    <div
                      key={coil.id}
                      className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-amber-500/40 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-14 h-14 rounded-lg bg-white/95 p-1 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          <img
                            src={coil.image || FALLBACK_PRODUCT_IMAGE}
                            alt={coil.name}
                            onError={handleImageFallback}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold uppercase text-amber-400">
                            {coil.brand}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-2">
                            {coil.name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-sm font-extrabold font-mono text-amber-400">
                              ৳{(Number(coil.price) || 0).toLocaleString()}
                            </span>
                            {coil.packSize && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                                {coil.packSize}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {coil.resistanceOptions && coil.resistanceOptions.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {coil.resistanceOptions.map((res) => (
                            <span
                              key={res}
                              className="px-2 py-0.5 rounded-md bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-300"
                            >
                              {res}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!coil.inStock}
                          onClick={() => onAddToCart(coil)}
                          className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-neutral-800 disabled:text-neutral-500 text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                          {coil.inStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickView(coil)}
                          className="py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-semibold cursor-pointer"
                        >
                          Options
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-800 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">
                      {coilsAndPods.length === 0
                        ? 'Replacement Pods & Coils Being Listed Online'
                        : `No matching pods listed online for ${selectedDevice.name} yet`}
                    </p>
                    <p className="text-xs text-neutral-400 max-w-md mx-auto">
                      {selectedDevice.compatibleSeries?.length
                        ? `This device uses ${selectedDevice.compatibleSeries.join(', ')}. Message us on WhatsApp for instant Dhaka stock & pricing.`
                        : 'Message us on WhatsApp and we will match the exact replacement pod or coil for your device.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAskWhatsApp}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Check Pod/Coil Stock on WhatsApp
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
