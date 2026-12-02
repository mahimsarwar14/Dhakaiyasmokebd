import React from 'react';
import {
  SiteLayoutConfig,
  CompatibilityDeviceItem,
  DEFAULT_LAYOUT_CONFIG
} from '../config/layoutConfig';

interface Props {
  layoutConfig: SiteLayoutConfig;
  onChange: (updated: SiteLayoutConfig) => void;
}

export const CompatibilityEditor: React.FC<Props> = ({ layoutConfig, onChange }) => {
  const devices: CompatibilityDeviceItem[] =
    layoutConfig.compatibilityChecker.devices ??
    DEFAULT_LAYOUT_CONFIG.compatibilityChecker.devices ??
    [];

  const updateDevices = (nextDevices: CompatibilityDeviceItem[]) => {
    onChange({
      ...layoutConfig,
      compatibilityChecker: {
        ...layoutConfig.compatibilityChecker,
        devices: nextDevices
      }
    });
  };

  const addDevice = () => {
    updateDevices([
      ...devices,
      {
        id: `dev-${Date.now()}`,
        brand: 'New Brand',
        deviceName: 'New Device Model',
        compatiblePodsCoils: ['0.6Ω Pod', '0.8Ω Pod'],
        recommendedJuice: '25mg – 50mg Nic Salt',
        wattageRange: '10W – 25W'
      }
    ]);
  };

  const updateDeviceField = (
    id: string,
    field: keyof CompatibilityDeviceItem,
    value: string | string[]
  ) => {
    updateDevices(
      devices.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const deleteDevice = (id: string) => {
    updateDevices(devices.filter((d) => d.id !== id));
  };

  const updatePodCoilName = (deviceId: string, index: number, newName: string) => {
    const dev = devices.find((d) => d.id === deviceId);
    if (!dev) return;
    const updatedList = [...dev.compatiblePodsCoils];
    updatedList[index] = newName;
    updateDeviceField(deviceId, 'compatiblePodsCoils', updatedList);
  };

  const addPodCoil = (deviceId: string) => {
    const dev = devices.find((d) => d.id === deviceId);
    if (!dev) return;
    updateDeviceField(deviceId, 'compatiblePodsCoils', [
      ...dev.compatiblePodsCoils,
      'New Pod / Coil'
    ]);
  };

  const removePodCoil = (deviceId: string, index: number) => {
    const dev = devices.find((d) => d.id === deviceId);
    if (!dev) return;
    updateDeviceField(
      deviceId,
      'compatiblePodsCoils',
      dev.compatiblePodsCoils.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">
          Compatible Devices, Pods & Coils
        </h3>
        <button
          type="button"
          onClick={addDevice}
          className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-black hover:bg-amber-400"
        >
          + Add Device
        </button>
      </div>

      <div className="space-y-4">
        {devices.map((dev) => (
          <div
            key={dev.id}
            className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4"
          >
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="text"
                value={dev.brand}
                onChange={(e) => updateDeviceField(dev.id, 'brand', e.target.value)}
                placeholder="Brand (e.g. Uwell)"
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={dev.deviceName}
                onChange={(e) => updateDeviceField(dev.id, 'deviceName', e.target.value)}
                placeholder="Device Name (e.g. Caliburn G3)"
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={dev.recommendedJuice}
                onChange={(e) =>
                  updateDeviceField(dev.id, 'recommendedJuice', e.target.value)
                }
                placeholder="Recommended Juice"
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={dev.wattageRange || ''}
                onChange={(e) =>
                  updateDeviceField(dev.id, 'wattageRange', e.target.value)
                }
                placeholder="Wattage Range (e.g. 10W – 25W)"
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              />
            </div>

            {/* Editable Pod & Coil Names */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-amber-400">
                  Compatible Pod & Coil Names
                </span>
                <button
                  type="button"
                  onClick={() => addPodCoil(dev.id)}
                  className="text-xs font-semibold text-amber-400 hover:underline"
                >
                  + Add Pod / Coil
                </button>
              </div>

              {dev.compatiblePodsCoils.map((podName, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={podName}
                    onChange={(e) => updatePodCoilName(dev.id, idx, e.target.value)}
                    className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => removePodCoil(dev.id, idx)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/20"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => deleteDevice(dev.id)}
                className="text-xs font-semibold text-red-400 hover:underline"
              >
                Delete Device
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
