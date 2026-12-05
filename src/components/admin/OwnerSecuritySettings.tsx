import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Mail,
  Copy,
  Check,
  Download,
  Upload,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Trash2,
  RotateCcw,
  HardDrive
} from 'lucide-react';
import {
  getOwnerEmail,
  isOwnerSetupComplete,
  updateOwnerCredentials
} from '../../utils/ownerAuth';
import { safeCopyText, getLocalStorageUsage } from '../../utils/storage';

export type ClearDataScope =
  | 'all'
  | 'products'
  | 'orders'
  | 'customers'
  | 'pos'
  | 'coupons'
  | 'reviews';

interface OwnerSecuritySettingsProps {
  recordCounts: {
    products: number;
    orders: number;
    customers: number;
    sales: number;
    movements: number;
    coupons: number;
    reviews: number;
  };
  onClearData: (scope: ClearDataScope) => void;
  onRestoreSampleData: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; message: string };
  onLogout: () => void;
}

export const OwnerSecuritySettings: React.FC<OwnerSecuritySettingsProps> = ({
  recordCounts,
  onClearData,
  onRestoreSampleData,
  onExportBackup,
  onImportBackup,
  onLogout
}) => {
  const [hasLocalPassword, setHasLocalPassword] = useState<boolean>(() => isOwnerSetupComplete());
  const [ownerEmail, setOwnerEmail] = useState(getOwnerEmail());
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmScope, setConfirmScope] = useState<ClearDataScope | 'restore' | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const storageUsage = getLocalStorageUsage();
  const privateLoginUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/#owner` : '/#owner';

  const handleCopyPrivateUrl = async () => {
    await safeCopyText(privateLoginUrl);
    setCopiedUrl(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!hasLocalPassword && newPassword.trim().length < 6) {
      setStatusMsg({ type: 'error', text: 'Password must be at least 6 characters long.' });
      return;
    }

    if (newPassword && newPassword !== confirmNewPassword) {
      setStatusMsg({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setSaving(true);
    try {
      const result = await updateOwnerCredentials(currentPassword, ownerEmail, newPassword);
      if (result.ok) {
        setHasLocalPassword(true);
        setStatusMsg({
          type: 'success',
          text: hasLocalPassword
            ? 'Owner login email and password updated successfully.'
            : 'Local backup password set for this device.'
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        setStatusMsg({ type: 'error', text: result.error || 'Unable to update credentials.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleImportFile = async (file: File) => {
    setImportStatus(null);
    try {
      const text = await file.text();
      const res = onImportBackup(text);
      setImportStatus({ type: res.ok ? 'success' : 'error', text: res.message });
    } catch {
      setImportStatus({ type: 'error', text: 'Could not read the selected backup file.' });
    }
  };

  const totalRecords =
    recordCounts.products +
    recordCounts.orders +
    recordCounts.customers +
    recordCounts.sales +
    recordCounts.movements +
    recordCounts.coupons +
    recordCounts.reviews;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Private Owner Access Card */}
      <div className="bg-neutral-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Private Owner-Only Entrance</h3>
              <p className="text-xs text-neutral-400">
                Completely hidden from customers — no admin buttons appear anywhere on the public store.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            Lock & Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              1. Private Bookmark URL
            </span>
            <div className="font-mono text-[11px] text-neutral-300 break-all bg-neutral-900 px-2.5 py-1.5 rounded-lg border border-neutral-800">
              {privateLoginUrl}
            </div>
            <button
              type="button"
              onClick={handleCopyPrivateUrl}
              className="w-full py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedUrl ? 'Copied Private Link!' : 'Copy Owner Login URL'}
            </button>
          </div>

          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              2. Keyboard Shortcut
            </span>
            <p className="text-neutral-300 leading-relaxed">
              Press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 text-amber-300 font-mono font-bold">
                Ctrl + Shift + A
              </kbd>{' '}
              (or <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 text-amber-300 font-mono font-bold">Cmd + Shift + A</kbd> on Mac) anywhere on your storefront.
            </p>
          </div>

          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              3. Hidden Mobile Gesture
            </span>
            <p className="text-neutral-300 leading-relaxed">
              Tap the <strong className="text-white">© Dhakaiya Smoke</strong> copyright line at the bottom of the footer <strong className="text-amber-300">5 times quickly</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* CLEAN START & SAMPLE DATA MANAGEMENT */}
      <div className="bg-neutral-900 border border-red-500/30 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-400" />
              Clean Start & Sample Data Management
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Remove every sample product, order, POS sale, coupon, customer profile, and review for a completely fresh store — your Owner Login and Store Layout settings stay safe.
            </p>
          </div>

          {/* Browser LocalStorage Meter */}
          <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 min-w-[200px] space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400 flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5 text-amber-400" />
                Local Storage
              </span>
              <span className="font-mono font-bold text-white">
                {storageUsage.usedKB} KB / {Math.round(storageUsage.maxKB / 1024)} MB
              </span>
            </div>
            <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  storageUsage.percentUsed > 80 ? 'bg-red-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, storageUsage.percentUsed)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live Record Counts + Granular Clear Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          {[
            { scope: 'products' as const, label: 'Products', count: recordCounts.products },
            { scope: 'orders' as const, label: 'Online Orders', count: recordCounts.orders },
            { scope: 'customers' as const, label: 'Customers & Accounts', count: recordCounts.customers },
            {
              scope: 'pos' as const,
              label: 'POS Sales & Stock Logs',
              count: recordCounts.sales + recordCounts.movements
            },
            { scope: 'coupons' as const, label: 'Promo Coupons', count: recordCounts.coupons },
            { scope: 'reviews' as const, label: 'Customer Reviews', count: recordCounts.reviews }
          ].map((item) => (
            <div
              key={item.scope}
              className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-2"
            >
              <div>
                <span className="text-[11px] text-neutral-400 block">{item.label}</span>
                <span className="font-mono font-black text-base text-white">{item.count}</span>
              </div>

              {confirmScope === item.scope ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClearData(item.scope);
                      setConfirmScope(null);
                    }}
                    className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmScope(null)}
                    className="px-2 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-[10px] font-bold cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={item.count === 0}
                  onClick={() => setConfirmScope(item.scope)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-red-950/60 border border-neutral-800 hover:border-red-500/40 text-neutral-300 hover:text-red-300 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Master Clean Start & Restore Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-800">
          {confirmScope === 'all' ? (
            <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/40 w-full justify-between">
              <span className="text-xs font-bold text-red-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                Permanently remove all {totalRecords} sample/store entries for a clean start?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearData('all');
                    setConfirmScope(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black cursor-pointer"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmScope(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : confirmScope === 'restore' ? (
            <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 w-full justify-between">
              <span className="text-xs font-bold text-amber-300">
                Restore initial sample products, orders, coupons, reviews & POS demo data?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSampleData();
                    setConfirmScope(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-black cursor-pointer"
                >
                  Confirm Restore
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmScope(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                id="owner-clear-all-sample-data-btn"
                disabled={totalRecords === 0}
                onClick={() => setConfirmScope('all')}
                className="px-4 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600/35 border border-red-500/50 text-red-300 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-black flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All Sample Data (Clean Start)
              </button>

              <button
                type="button"
                onClick={() => setConfirmScope('restore')}
                className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-amber-400" />
                Restore Sample Demo Data
              </button>
            </>
          )}
        </div>
      </div>

      {/* Update Owner Email & Password */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-black text-white">
                {hasLocalPassword
                  ? 'Change Owner Login Credentials'
                  : 'Set Local Backup Password (This Device)'}
              </h3>
              <p className="text-xs text-neutral-400">
                {hasLocalPassword
                  ? 'Your password is stored as a salted SHA-256 cryptographic hash — never in plain text.'
                  : 'Optional: Save a local salted SHA-256 backup password on this trusted device in addition to Google Sign-In.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords(!showPasswords)}
            className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>

        <form onSubmit={handleUpdateCredentials} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-neutral-400 font-semibold block mb-1">Owner Login Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {hasLocalPassword && (
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  Current Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-neutral-400 font-semibold block mb-1">
                {hasLocalPassword
                  ? 'New Password (leave blank to keep current)'
                  : 'Backup Password (min 6 characters) *'}
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required={!hasLocalPassword}
                minLength={!hasLocalPassword ? 6 : undefined}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-neutral-400 font-semibold block mb-1">
                {hasLocalPassword ? 'Confirm New Password' : 'Confirm Backup Password *'}
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required={!hasLocalPassword}
                minLength={!hasLocalPassword ? 6 : undefined}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {statusMsg && (
            <div
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-semibold ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer disabled:opacity-50"
          >
            {saving
              ? 'Saving...'
              : hasLocalPassword
              ? 'Save Login Settings'
              : 'Set Device Backup Password'}
          </button>
        </form>
      </div>

      {/* Store Backup & Restore */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-sm font-black text-white">Store Backup & Restore (Products, Photos, Customers & Settings)</h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Download a complete snapshot of your catalog, uploaded photos, orders, customers, loyalty accounts, coupons, and layout settings, or restore from a previous backup anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-amber-400 font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Full Store Backup (.json)
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Import / Restore Backup (.json)
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportFile(file);
              e.target.value = '';
            }}
          />
        </div>

        {importStatus && (
          <div
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
              importStatus.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            {importStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{importStatus.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};
