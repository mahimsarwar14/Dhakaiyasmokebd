import React, { useState, useEffect } from 'react';
import { SiteLayoutConfig, DEFAULT_LAYOUT_CONFIG } from '../config/layoutConfig';

interface Props {
  config: SiteLayoutConfig['compatibilityChecker'];
  onBrowseCoils?: () => void;
}

export const CompatibilityChecker: React.FC<Props> = ({ config, onBrowseCoils }) => {
  const devices =
    config?.devices && config.devices.length > 0
      ? config.devices
      : DEFAULT_LAYOUT_CONFIG.compatibilityChecker.devices || [];

  const [selectedId, setSelectedId] = useState<string>(devices[0]?.id || '');

  useEffect(() => {
    if (devices.length > 0 && !devices.some((d) => d.id === selectedId)) {
      setSelectedId(devices[0].id);
    }
  }, [devices, selectedId]);

  if (!config?.enabled) return null;

  const activeDevice = devices.find((d) => d.id === selectedId) || devices[0];

  if (!activeDevice) return null;

  return (
    <section className="my-12 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 md:p-8">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
          Compatibility Finder
        </span>
        <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">{config.title}</h2>
        <p className="mt-1 text-sm text-zinc-400">{config.subtitle}</p>
      </div>

      {/* Device Selector */}
      <div className="mb-6">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Select Your Device
        </label>
        <select
          value={activeDevice.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm font-medium text-white focus:border-amber-500 focus:outline-none md:max-w-md"
        >
          {devices.map((dev) => (
            <option key={dev.id} value={dev.id}>
              {dev.brand} — {dev.deviceName}
            </option>
          ))}
        </select>
      </div>

      {/* Result Card */}
      <div className="grid gap-4 rounded-xl border border-zinc-800 bg-zinc-950/80 p-5 md:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Compatible Pods & Coils
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {activeDevice.compatiblePodsCoils.map((item, idx) => (
              <span
                key={idx}
                className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-zinc-800 pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Recommended E-Juice
            </span>
            <p className="mt-1 text-sm text-zinc-200">{activeDevice.recommendedJuice}</p>
          </div>
          {activeDevice.wattageRange && (
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Wattage Range
              </span>
              <p className="mt-1 text-sm text-zinc-200">{activeDevice.wattageRange}</p>
            </div>
          )}
          {onBrowseCoils && (
            <button
              type="button"
              onClick={onBrowseCoils}
              className="mt-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400"
            >
              Shop Compatible Pods & Coils
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
