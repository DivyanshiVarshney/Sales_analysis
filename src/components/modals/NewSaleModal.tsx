import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { Plus, X, DollarSign, Building2, User, Tag, MapPin, CheckCircle2 } from 'lucide-react';

export const NewSaleModal: React.FC = () => {
  const { 
    isNewSaleModalOpen, 
    setIsNewSaleModalOpen, 
    representatives, 
    addNewSale 
  } = useDashboard();

  const [representativeId, setRepresentativeId] = useState(representatives[0]?.id || 'rep-1');
  const [customerName, setCustomerName] = useState('');
  const [dealSize, setDealSize] = useState('');
  const [productCategory, setProductCategory] = useState('Enterprise SaaS Annual');
  const [region, setRegion] = useState('North America');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isNewSaleModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !dealSize) return;

    const rep = representatives.find(r => r.id === representativeId) || representatives[0];

    setIsSubmitting(true);
    try {
      await addNewSale({
        representative_id: rep?.id || 'rep-1',
        representative_name: rep?.name || 'Sarah Jenkins',
        customer_name: customerName.trim(),
        deal_size: parseFloat(dealSize) || 0,
        product_category: productCategory,
        status: 'completed',
        region: region,
      });
      setIsNewSaleModalOpen(false);
    } catch (err) {
      console.error('Failed to add sale:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#0F131D] border border-[#1C2333] bento-sheen shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#1C2333] bg-[#090C13]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Log New Sales Deal
              </h3>
              <p className="text-xs text-slate-400">
                Record an incoming transaction to update KPIs and leaderboards in real time
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsNewSaleModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#161D2B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          
          {/* Representative Selector */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Sales Representative
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <select
                value={representativeId}
                onChange={(e) => setRepresentativeId(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
              >
                {representatives.map(rep => (
                  <option key={rep.id} value={rep.id}>
                    {rep.name} ({rep.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Customer / Account Name */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Customer / Enterprise Account Name
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                placeholder="e.g. Apex Health Systems, FinTech Global..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Deal Size ($) */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Deal Amount ($ USD)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
              <input
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="e.g. 12500"
                value={dealSize}
                onChange={(e) => setDealSize(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:outline-none font-mono-nums"
              />
            </div>
          </div>

          {/* Product Category & Region Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Product Category
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <select
                  value={productCategory}
                  onChange={(e) => setProductCategory(e.target.value)}
                  className="w-full pl-8 pr-2 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
                >
                  <option value="Enterprise SaaS Annual">Enterprise SaaS Annual</option>
                  <option value="Platform Expansion Tier 2">Platform Expansion Tier 2</option>
                  <option value="Custom SLA & Support">Custom SLA & Support</option>
                  <option value="API Volume Gateway">API Volume Gateway</option>
                  <option value="AI Analytics Add-On">AI Analytics Add-On</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Region
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full pl-8 pr-2 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
                >
                  <option value="North America">North America</option>
                  <option value="Europe (EMEA)">Europe (EMEA)</option>
                  <option value="APAC">APAC</option>
                  <option value="Latin America">Latin America</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1C2333]">
            <button
              type="button"
              onClick={() => setIsNewSaleModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#161D2B] hover:bg-[#1C2333] text-slate-300 font-semibold border border-[#1C2333]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Logging...' : 'Record Transaction'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
