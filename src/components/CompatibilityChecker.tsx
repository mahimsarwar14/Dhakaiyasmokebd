import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  CheckCircle2, 
  Layers, 
  ArrowRight, 
  ShoppingBag, 
  AlertCircle,
  Smartphone,
  Flame,
  Check
} from 'lucide-react';
import { Product } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';
import { handleImageFallback } from '../utils/storage';

interface CompatibilityCheckerProps {
  products: Product[];
  onAddToCart: (product: Product, options?: any) => void;
  onQuickView: (product: Product) => void;
  config?: SiteLayoutConfig['compatibilityChecker'];
  whatsAppNumber?: string;
  storeName?: string;
}

export const CompatibilityChecker: React.FC<CompatibilityCheckerProps> = ({
  products = [],
  onAddToCart,
  onQuickView,
  config,
  whatsAppNumber = '8801712345678',
  storeName = 'Dhakaiya Smoke'
}) => {
  const [selectedDevice, setSelectedDevice] = useState<string>('Uwell Caliburn G3');
  const [deviceSearch, setDeviceSearch] = useState<string>('');

  const POPULAR_DEVICES = [
    'Uwell Caliburn G3',
    'Uwell Caliburn GK3',
    'Vaporesso XROS 4',
    'Vaporesso XROS 3',
    'OXVA Xlim Pro 2',
    'OXVA Xlim SQ Pro',
    'Geekvape Aegis Boost 2 (B60)',
    'Voopoo Drag 4'
  ];

  // Filter coil and cartridge products that match the selected device
  const matchingCoilsAndCartridges = products.filter((p) => {
    if (p.category !== 'coils-cartridge') return false;
    if (!p.compatibleDevices) return false;
    return p.compatibleDevices.some((dev) => 
      dev.toLowerCase().includes(selectedDevice.toLowerCase())
    );
  });

  return (
    <section 
      id="compatibility-checker-section"
      className="py-10 bg-gradient-to-b from-neutral-900 via-neutral-950 to-neutral-900 border-y border-neutral-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Coil & Pod Matcher
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            {config?.title || 'Which Device Are You Using?'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            {config?.subtitle || 'Never order the wrong pod or coil again. Select or search your vape device below to see 100% verified compatible cartridges and coils.'}
          </p>
        </div>

        {/* Device Picker Buttons */}
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {POPULAR_DEVICES.map((dev) => {
              const isSelected = selectedDevice === dev;
              return (
                <button
                  key={dev}
                  onClick={() => setSelectedDevice(dev)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? 'bg-amber-500 text-black border-amber-500 shadow-md shadow-amber-500/20 scale-105'
                      : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  {dev}
                  {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                </button>
              );
            })}
          </div>

          {/* Or custom search input */}
          <div className="max-w-md mx-auto relative pt-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              value={deviceSearch}
              onChange={(e) => {
                setDeviceSearch(e.target.value);
                if (e.target.value.trim().length > 1) {
                  setSelectedDevice(e.target.value.trim());
                }
              }}
              placeholder="Or type another device model (e.g. Argus, XROS Mini)..."
              className="w-full bg-neutral-900 border border-neutral-800 text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Results Showcase */}
        <div className="mt-8 max-w-5xl mx-auto">
          <div className="p-4 sm:p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-sm sm:text-base font-bold text-white">
                  Compatible Cartridges & Coils for: <span className="text-amber-400 font-mono">{selectedDevice}</span>
                </span>
              </div>
              <span className="text-xs font-semibold text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded-lg">
                {matchingCoilsAndCartridges.length} Matched Items
              </span>
            </div>

            {matchingCoilsAndCartridges.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchingCoilsAndCartridges.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-amber-500/40 transition-colors"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={handleImageFallback}
                      className="w-20 h-20 object-cover rounded-lg bg-neutral-900 cursor-pointer flex-shrink-0"
                      onClick={() => onQuickView(item)}
                    />
                    <div className="flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider bg-amber-500/10 px-2 py-0.5 rounded">
                            {item.brand}
                          </span>
                          <span className="text-xs text-neutral-400 font-medium">
                            {item.packSize}
                          </span>
                        </div>
                        <h4 
                          onClick={() => onQuickView(item)}
                          className="text-sm font-bold text-white hover:text-amber-400 cursor-pointer mt-1"
                        >
                          {item.name}
                        </h4>
                      </div>

                      {item.resistanceOptions && (
                        <div className="flex flex-wrap gap-1">
                          {item.resistanceOptions.map((res) => (
                            <span key={res} className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                              {res}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80">
                        <span className="text-base font-extrabold text-amber-400">
                          ৳{item.price.toLocaleString()}
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onQuickView(item)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-200"
                          >
                            View
                          </button>
                          <button
                            onClick={() => onAddToCart(item)}
                            disabled={!item.inStock}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                              item.inStock
                                ? 'bg-amber-500 hover:bg-amber-400 text-black cursor-pointer'
                                : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                            }`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            {item.inStock ? 'Add to Cart' : 'Out of Stock'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 space-y-3">
                <AlertCircle className="w-8 h-8 text-neutral-500 mx-auto" />
                <p className="text-sm text-neutral-400">
                  No direct coils in stock matching "{selectedDevice}".
                </p>
                <p className="text-xs text-neutral-500">
                  Our team can source replacement pods for any device. Chat directly on WhatsApp!
                </p>
                <a
                  href={`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(`Hi ${storeName}, do you have coils or pods for ${selectedDevice}?`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  Inquire on WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
