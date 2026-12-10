import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ImageOff,
  FileWarning,
  TrendingDown,
  PackageX,
  Loader2,
  Copy,
  Check,
  RefreshCw
} from 'lucide-react';
import { Product } from '../../types';

interface AIStoreAuditorProps {
  products: Product[];
  storeName?: string;
  onEditProduct?: (product: Product) => void;
}

interface AuditIssueGroup {
  missingDesc: Product[];
  placeholderPhotos: Product[];
  outOfStockBestSellers: Product[];
  lowStock: Product[];
  weakMargins: Product[];
  missingFlavorData: Product[];
}

export const AIStoreAuditor: React.FC<AIStoreAuditorProps> = ({
  products,
  storeName = 'Dhakaiya Smoke',
  onEditProduct
}) => {
  const [aiReport, setAiReport] = useState<string>('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const audit = useMemo(() => {
    const groups: AuditIssueGroup = {
      missingDesc: [],
      placeholderPhotos: [],
      outOfStockBestSellers: [],
      lowStock: [],
      weakMargins: [],
      missingFlavorData: []
    };

    const categoryCounts: Record<string, number> = {};
    let totalInventoryValue = 0;

    for (const p of products) {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
      const stock = Number(p.stockCount ?? (p.inStock ? 1 : 0));
      const price = Number(p.price || 0);
      const cost = Number(p.costPrice || 0);
      const minAlert = Number(p.minStockAlert ?? 5);

      totalInventoryValue += Math.max(0, stock) * price;

      if (!p.description || p.description.trim().length < 60) {
        groups.missingDesc.push(p);
      }

      if (
        !p.image ||
        p.image.includes('unsplash.com') ||
        p.image.includes('placeholder')
      ) {
        groups.placeholderPhotos.push(p);
      }

      if (p.isBestSeller && (!p.inStock || stock <= 0)) {
        groups.outOfStockBestSellers.push(p);
      }

      if (stock > 0 && stock <= minAlert) {
        groups.lowStock.push(p);
      }

      if (price > 0 && cost > 0) {
        const marginPct = ((price - cost) / price) * 100;
        if (marginPct < 15) {
          groups.weakMargins.push(p);
        }
      }

      if (
        (p.category === 'nicsalts' ||
          p.category === 'freebase' ||
          p.category === 'disposable') &&
        (!p.flavorNotes || p.flavorNotes.length === 0)
      ) {
        groups.missingFlavorData.push(p);
      }
    }

    const totalProducts = Math.max(1, products.length);
    const penalty =
      (groups.missingDesc.length / totalProducts) * 20 +
      (groups.placeholderPhotos.length / totalProducts) * 25 +
      (groups.outOfStockBestSellers.length / totalProducts) * 25 +
      (groups.weakMargins.length / totalProducts) * 15 +
      (groups.missingFlavorData.length / totalProducts) * 15;

    const healthScore = Math.max(10, Math.min(100, Math.round(100 - penalty)));

    return {
      groups,
      categoryCounts,
      totalInventoryValue,
      healthScore
    };
  }, [products]);

  const handleRunDeepAudit = async () => {
    setError(null);
    setIsAuditing(true);

    const sampleNames = (list: Product[], limit = 6) =>
      list.length > 0
        ? list
            .slice(0, limit)
            .map((p) => `${p.brand} ${p.name} (৳${p.price}, stock: ${p.stockCount ?? 0})`)
            .join('; ')
        : 'None';

    const topInStock = products
      .filter((p) => p.inStock && (p.stockCount ?? 1) > 0)
      .slice(0, 12)
      .map((p) => `${p.brand} ${p.name} [${p.category}, ৳${p.price}]`)
      .join('; ');

    const adminPrompt = `Act as an e-commerce conversion & vape retail strategist auditing ${storeName} (Dhaka, Bangladesh).

STORE SNAPSHOT:
- Total Products: ${products.length}
- Estimated Retail Stock Value: ৳${audit.totalInventoryValue.toLocaleString()}
- Health Score: ${audit.healthScore}/100
- Category Mix: ${JSON.stringify(audit.categoryCounts)}
- Out-of-Stock Best Sellers (${audit.groups.outOfStockBestSellers.length}): ${sampleNames(audit.groups.outOfStockBestSellers)}
- Low Stock Items (${audit.groups.lowStock.length}): ${sampleNames(audit.groups.lowStock)}
- Missing/Short Descriptions (${audit.groups.missingDesc.length}): ${sampleNames(audit.groups.missingDesc)}
- Placeholder/Missing Photos (${audit.groups.placeholderPhotos.length}): ${sampleNames(audit.groups.placeholderPhotos)}
- Low Margin (<15%) Items (${audit.groups.weakMargins.length}): ${sampleNames(audit.groups.weakMargins)}
- E-Liquids/Disposables Missing Flavor Notes (${audit.groups.missingFlavorData.length}): ${sampleNames(audit.groups.missingFlavorData)}
- Sample In-Stock Catalog: ${topInStock}

Provide a concise, high-impact action plan with 4 sections:
1. Top 3 Urgent Fixes (what to fix today to stop losing sales)
2. Pricing & Margin Tweaks (specific BDT ৳ advice)
3. 2 Ready-to-Launch Combo Bundles (using actual in-stock items above with bundle price in ৳)
4. 1 Quick Conversion Tip for Dhaka buyers (same-day delivery / COD / trust).`;

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'admin-helper',
          storeName,
          adminPrompt
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'AI audit failed. Please try again.');
        return;
      }

      setAiReport(data.reply || 'No report generated.');
    } catch {
      setError('Network error while contacting /api/ai.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCopyReport = async () => {
    if (!aiReport) return;
    try {
      await navigator.clipboard.writeText(aiReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const issueCards = [
    {
      label: 'Out-of-Stock Best Sellers',
      items: audit.groups.outOfStockBestSellers,
      icon: PackageX,
      accent: 'text-red-400 border-red-500/30 bg-red-500/10'
    },
    {
      label: 'Placeholder / Missing Photos',
      items: audit.groups.placeholderPhotos,
      icon: ImageOff,
      accent: 'text-amber-400 border-amber-500/30 bg-amber-500/10'
    },
    {
      label: 'Short / Missing Descriptions',
      items: audit.groups.missingDesc,
      icon: FileWarning,
      accent: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10'
    },
    {
      label: 'Low Margin (<15%)',
      items: audit.groups.weakMargins,
      icon: TrendingDown,
      accent: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
    }
  ];

  const scoreColor =
    audit.healthScore >= 80
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
      : audit.healthScore >= 60
      ? 'text-amber-400 border-amber-500/40 bg-amber-500/10'
      : 'text-red-400 border-red-500/40 bg-red-500/10';

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-5 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-4">
        <div className="flex items-center gap-3">
          <div className={`px-3 py-2 rounded-xl border font-mono font-black text-lg ${scoreColor}`}>
            {audit.healthScore}/100
          </div>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              AI Store Auditor
            </h3>
            <p className="text-[11px] text-neutral-400">
              Live scan of {products.length} products • Instant issue detection + AI growth plan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleRunDeepAudit()}
          disabled={isAuditing || products.length === 0}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isAuditing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Auditing Store...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              {aiReport ? 'Re-Run Deep AI Audit' : 'Run Deep AI Audit'}
            </>
          )}
        </button>
      </div>

      {/* Instant Issue Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {issueCards.map((card) => {
          const Icon = card.icon;
          const hasIssues = card.items.length > 0;
          return (
            <div
              key={card.label}
              className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className={`p-1.5 rounded-lg border ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-mono font-black text-base text-white">
                  {card.items.length}
                </span>
              </div>
              <p className="text-xs font-bold text-neutral-300">{card.label}</p>

              {hasIssues ? (
                <div className="space-y-1 pt-1 border-t border-neutral-800 max-h-24 overflow-y-auto">
                  {card.items.slice(0, 4).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-1 text-[11px] text-neutral-400"
                    >
                      <span className="truncate">{p.name}</span>
                      {onEditProduct && (
                        <button
                          type="button"
                          onClick={() => onEditProduct(p)}
                          className="text-amber-400 hover:text-amber-300 font-bold flex-shrink-0 cursor-pointer"
                        >
                          Fix
                        </button>
                      )}
                    </div>
                  ))}
                  {card.items.length > 4 && (
                    <p className="text-[10px] text-neutral-500">
                      +{card.items.length - 4} more
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-emerald-400 flex items-center gap-1 pt-1 border-t border-neutral-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Looks clean
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Extra Quick Stats */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-400 bg-neutral-950/60 border border-neutral-800 rounded-xl px-3.5 py-2.5">
        <span>
          Low stock alerts: <strong className="text-amber-300">{audit.groups.lowStock.length}</strong>
        </span>
        <span>•</span>
        <span>
          Missing flavor notes (hurts AI Flavor Finder):{' '}
          <strong className="text-cyan-300">{audit.groups.missingFlavorData.length}</strong>
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* AI Deep Audit Report */}
      {aiReport && (
        <div className="bg-neutral-950 border border-amber-500/30 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
              AI Action Plan & Bundle Recommendations
            </h4>
            <button
              type="button"
              onClick={() => void handleCopyReport()}
              className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="text-xs text-neutral-200 whitespace-pre-wrap leading-relaxed">
            {aiReport}
          </div>
        </div>
      )}
    </div>
  );
};
