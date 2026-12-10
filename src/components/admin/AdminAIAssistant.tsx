import React, { useState } from 'react';
import { Sparkles, Copy, Check, Loader2, Wand2 } from 'lucide-react';
import { Product } from '../../types';
import { AIStoreAuditor } from './AIStoreAuditor';

interface AdminAIAssistantProps {
  products: Product[];
  storeName: string;
  onEditProduct?: (product: Product) => void;
}

export const AdminAIAssistant: React.FC<AdminAIAssistantProps> = ({
  products,
  storeName,
  onEditProduct
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [taskType, setTaskType] = useState<'description' | 'fb-post' | 'bundle'>('fb-post');
  const [customNote, setCustomNote] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const handleGenerate = async () => {
    setLoading(true);
    setResult('');

    const prodContext = selectedProduct
      ? `Product: ${selectedProduct.brand} ${selectedProduct.name}, Category: ${selectedProduct.category}, Price: ৳${selectedProduct.price}, Flavor Profile: ${selectedProduct.flavorProfile || 'N/A'}, Notes: ${selectedProduct.flavorNotes?.join(', ') || 'N/A'}, Stock: ${selectedProduct.stockCount ?? 'In Stock'}.`
      : `Total products in catalog: ${products.length}.`;

    const promptMap = {
      description: `Write a clean, persuasive 2-paragraph e-commerce product description for ${storeName}. ${prodContext} Extra notes: ${customNote}`,
      'fb-post': `Write an engaging Facebook & Instagram promo post (with emojis, hashtags, and Dhaka same-day delivery CTA) for ${storeName}. ${prodContext} Extra notes: ${customNote}`,
      bundle: `Suggest 3 high-margin combo/bundle deal ideas for ${storeName} using this product: ${prodContext} Extra notes: ${customNote}`
    };

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'admin-helper',
          storeName,
          adminPrompt: promptMap[taskType]
        })
      });
      const data = await res.json();
      setResult(res.ok ? data.reply : data.error || 'Failed to generate content.');
    } catch {
      setResult('Network error while contacting /api/ai.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    void navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4 text-xs text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-black text-white">Owner AI Studio</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-400 font-semibold block mb-1">Select Product</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.brand} — {p.name} (৳{p.price})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-neutral-400 font-semibold block mb-1">Task</label>
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value as 'description' | 'fb-post' | 'bundle')}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
            >
              <option value="fb-post">Facebook / Instagram Promo Post</option>
              <option value="description">SEO Product Description</option>
              <option value="bundle">Combo / Bundle Deal Ideas</option>
            </select>
          </div>
        </div>

        <input
          type="text"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="Optional instructions (e.g. write in Banglish, mention 10% Eid discount)..."
          className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500"
        />

        <button
          type="button"
          onClick={() => void handleGenerate()}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          <span>{loading ? 'Generating...' : 'Generate with AI'}</span>
        </button>

        {result && (
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 space-y-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="whitespace-pre-wrap text-neutral-200 leading-relaxed">{result}</p>
          </div>
        )}
      </div>

      <AIStoreAuditor
        products={products}
        storeName={storeName}
        onEditProduct={onEditProduct}
      />
    </div>
  );
};
