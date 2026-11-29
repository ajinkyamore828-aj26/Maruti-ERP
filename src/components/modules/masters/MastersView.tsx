import React, { useEffect, useState } from 'react';
import { Boxes, Package, Cpu, Layers, Plus, Search } from 'lucide-react';
import { getFinishedGoods, getMaterials, getMachines } from '../../../api/client';
import { CalendarPicker } from '../../common/CalendarPicker';
import { Product, RawMaterial, Machine } from '../../../types/erp';

export const MastersView: React.FC<{ globalSearch?: string }> = ({ globalSearch }) => {
  const [activeTab, setActiveTab] = useState<'products' | 'materials' | 'machines' | 'units'>('products');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [p, m, mac] = await Promise.all([getFinishedGoods(), getMaterials(), getMachines()]);
        setProducts(p);
        setMaterials(m);
        setMachines(mac);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* Subtabs */}
      <div className="flex items-center justify-between border-b border-[#E5E5E3]">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full">
          {[
            { id: 'products', label: 'Finished Products' },
            { id: 'materials', label: 'Raw Materials Catalog' },
            { id: 'machines', label: 'Machine Directory' },
            { id: 'units', label: 'Units & Conversions' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
                activeTab === tab.id
                  ? 'border-[#181B1F] text-[#181B1F]'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter & Calendar Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search master specifications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Dimensions</th>
                <th className="py-3 px-4 text-right">Standard Weight</th>
                <th className="py-3 px-4 text-right">Standard Cost</th>
                <th className="py-3 px-4 text-right">Selling Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{p.sku}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{p.name}</td>
                  <td className="py-3 px-4 text-neutral-600">{p.category}</td>
                  <td className="py-3 px-4 text-neutral-500">{p.dimensions || '—'}</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 text-right">{p.weight_grams} g</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 text-right">₹ {p.standard_cost.toFixed(2)}</td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">₹ {p.selling_price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Material Name</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4 text-right">Min Stock</th>
                <th className="py-3 px-4 text-right">Reorder Threshold</th>
                <th className="py-3 px-4 text-right">Base Cost (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {materials.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{m.material_code}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{m.material_name}</td>
                  <td className="py-3 px-4 text-neutral-600">{m.type}</td>
                  <td className="py-3 px-4 text-neutral-500">{m.unit}</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 text-right">{m.min_stock.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 text-right">{m.reorder_level.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 text-right">₹ {m.unit_price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'machines' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase">
                <th className="py-3 px-4">Machine Code</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Technology Type</th>
                <th className="py-3 px-4 text-right">Hourly Capacity</th>
                <th className="py-3 px-4">Next Maintenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {machines.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{m.machine_code}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{m.machine_name}</td>
                  <td className="py-3 px-4 text-neutral-600">{m.type}</td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-800 text-right">
                    {m.hourly_capacity.toLocaleString('en-IN')} units/hr
                  </td>
                  <td className="py-3 px-4 text-neutral-500">{m.next_maintenance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'units' && (
        <div className="bg-white p-6 rounded-lg border border-[#E5E5E3] shadow-2xs space-y-3 text-xs">
          <h3 className="text-sm font-bold text-neutral-900">Standard Industrial Units & Conversions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3]">
              <span className="font-bold text-neutral-800 block">Kilogram (kg)</span>
              <span className="text-neutral-500 text-[11px]">Base resin unit = 1,000 grams</span>
            </div>
            <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3]">
              <span className="font-bold text-neutral-800 block">Metric Tonne (T)</span>
              <span className="text-neutral-500 text-[11px]">1 Tonne = 1,000 kg</span>
            </div>
            <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3]">
              <span className="font-bold text-neutral-800 block">Pieces (pcs)</span>
              <span className="text-neutral-500 text-[11px]">Finished product piece count</span>
            </div>
            <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3]">
              <span className="font-bold text-neutral-800 block">Rolls</span>
              <span className="text-neutral-500 text-[11px]">Extruded packaging film</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
