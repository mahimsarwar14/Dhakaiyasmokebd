import React from 'react';
import { 
  X, 
  Layers, 
  Trash2, 
  ShoppingBag, 
  Check, 
  Battery, 
  Zap, 
  Sparkles,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';

interface DeviceCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  devices: Product[];
  onRemoveDevice: (id: string) => void;
  onClearCompare: () => void;
  onAddToCart: (product: Product) => void;
}

export const DeviceCompareModal: React.FC<DeviceCompareModalProps> = ({
  isOpen,
  onClose,
  devices = [],
  onRemoveDevice,
  onClearCompare,
  onAddToCart
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        id="compare-modal-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="compare-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl my-6 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 p-6 sm:p-7 space-y-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white leading-none">
                  Side-by-Side Device Comparison
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Compare battery life, output wattage, pod cross-compatibility & prices
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {devices.length > 0 && (
                <button
                  onClick={onClearCompare}
                  className="text-xs text-neutral-400 hover:text-red-400"
                >
                  Clear All
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {devices.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Smartphone className="w-10 h-10 text-neutral-600 mx-auto" />
              <p className="text-sm font-bold text-neutral-300">No devices selected for comparison</p>
              <p className="text-xs text-neutral-500">
                Click the "Compare" button on any Device card to compare specs side-by-side!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-neutral-800">
                    <th className="p-3 text-neutral-500 font-semibold w-1/4">Specs / Feature</th>
                    {devices.map((d) => (
                      <th key={d.id} className="p-3 w-1/3">
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-white text-sm">{d.name}</span>
                          <button
                            onClick={() => onRemoveDevice(d.id)}
                            className="text-neutral-500 hover:text-red-400 p-1"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Preview</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3">
                        <img src={d.image} alt={d.name} className="w-20 h-20 object-cover rounded-lg bg-neutral-950" />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Price (BDT)</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 font-extrabold text-amber-400 text-sm">
                        ৳{d.price.toLocaleString()}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Device Type</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 text-neutral-200">
                        {d.deviceType || 'Pod System'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Battery Capacity</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 text-emerald-400 font-medium">
                        🔋 {d.batteryCapacity || 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Max Output Wattage</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 text-cyan-400 font-medium">
                        ⚡ {d.maxWattage || 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Screen Display</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 text-neutral-300">
                        {d.screenDisplay || 'LED Indicator'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Charging</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 text-neutral-300">
                        {d.chargingPort || 'Type-C 2A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Compatible Pods</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3 text-neutral-300">
                        {d.compatibleSeries?.join(', ') || 'Standard Series'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-neutral-400 font-semibold">Action</td>
                    {devices.map((d) => (
                      <td key={d.id} className="p-3">
                        <button
                          onClick={() => onAddToCart(d)}
                          className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
