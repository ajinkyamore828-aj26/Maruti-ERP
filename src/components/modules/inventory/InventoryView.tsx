import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Layers, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  AlertTriangle, 
  SlidersHorizontal,
  PackagePlus,
  ArrowRightLeft
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getMaterials, 
  getFinishedGoods, 
  getStockMovements, 
  addMaterial, 
  recordStockMovement 
} from '../../../api/client';
import { RawMaterial, Product, StockMovement } from '../../../types/erp';

export const InventoryView: React.FC<{ globalSearch?: string }> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'raw' | 'finished' | 'movements' | 'reorder'>('raw');
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [finishedGoods, setFinishedGoods] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [warehouseFilter, setWarehouseFilter] = useState('All Warehouses');

  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Modals
  const [isAddMaterialOpen, setIsAddMaterialOpen] = useState(false);
  const [isRecordMovementOpen, setIsRecordMovementOpen] = useState(false);

  // Form states
  const [newMaterial, setNewMaterial] = useState({
    material_code: '',
    material_name: '',
    type: 'Polymer',
    current_stock: '',
    unit: 'kg',
    min_stock: '1000',
    reorder_level: '1500',
    unit_price: '100',
    warehouse_location: 'Central Warehouse - Raw Materials'
  });

  const [newMovement, setNewMovement] = useState({
    material_id: '',
    type: 'Issue',
    quantity: '',
    reference: '',
    notes: '',
    performed_by: 'Sanjay Koli'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [matRes, fgRes, movRes] = await Promise.all([
        getMaterials({ search, status: statusFilter, warehouse: warehouseFilter }),
        getFinishedGoods(),
        getStockMovements({ warehouse: warehouseFilter, search })
      ]);
      setMaterials(matRes);
      setFinishedGoods(fgRes);
      setMovements(movRes);
    } catch (err) {
      console.error('Failed to load inventory data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, statusFilter, warehouseFilter]);

  // Client-side instant reactive filtering
  const filteredMaterials = materials.filter((m) => {
    const matchesSearch = !search || 
      m.material_code?.toLowerCase().includes(search.toLowerCase()) ||
      m.material_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.type?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || m.status === statusFilter;
    const cleanWh = warehouseFilter.replace(' - Raw Materials', '').toLowerCase();
    const matchesWarehouse = warehouseFilter === 'All Warehouses' || 
      m.warehouse_location?.toLowerCase().includes(cleanWh);
    return matchesSearch && matchesStatus && matchesWarehouse;
  });

  const filteredFinishedGoods = finishedGoods.filter((p) => {
    return !search ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase());
  });

  const filteredMovements = movements.filter((mov) => {
    const matchesSearch = !search ||
      mov.material_name?.toLowerCase().includes(search.toLowerCase()) ||
      mov.material_code?.toLowerCase().includes(search.toLowerCase()) ||
      mov.reference?.toLowerCase().includes(search.toLowerCase());
    const cleanWh = warehouseFilter.replace(' - Raw Materials', '').toLowerCase();
    const matchesWarehouse = warehouseFilter === 'All Warehouses' ||
      (mov as any).warehouse_location?.toLowerCase().includes(cleanWh) ||
      (mov as any).source_location?.toLowerCase().includes(cleanWh) ||
      (mov as any).target_location?.toLowerCase().includes(cleanWh);
    return matchesSearch && matchesWarehouse;
  });

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addMaterial(newMaterial);
      setIsAddMaterialOpen(false);
      setNewMaterial({
        material_code: '',
        material_name: '',
        type: 'Polymer',
        current_stock: '',
        unit: 'kg',
        min_stock: '1000',
        reorder_level: '1500',
        unit_price: '100',
        warehouse_location: 'Central Warehouse - Raw Materials'
      });
      loadData();
    } catch (err: any) {
      alert(`Error adding material: ${err.message}`);
    }
  };

  const handleRecordMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await recordStockMovement(newMovement);
      setIsRecordMovementOpen(false);
      setNewMovement({
        material_id: '',
        type: 'Issue',
        quantity: '',
        reference: '',
        notes: '',
        performed_by: 'Sanjay Koli'
      });
      loadData();
    } catch (err: any) {
      alert(`Error recording movement: ${err.message}`);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-[#F8F8F7] text-[#141619]">
      {/* 1. Page Header & Actions matching Screen 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 tracking-tight">Raw-material inventory</h1>
          <p className="text-xs text-neutral-500 mt-0.5">Stock, ledger · Sample data</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRecordMovementOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5E5E3] rounded-md bg-white text-neutral-700 hover:bg-neutral-50 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-neutral-500" />
            <span>Movements</span>
          </button>
          <button
            onClick={() => setIsAddMaterialOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Material</span>
          </button>
        </div>
      </div>

      {/* 2. Subtabs */}
      <div className="flex items-center justify-between border-b border-[#E5E5E3]">
        <div className="flex gap-4 -mb-px">
          {[
            { id: 'raw', label: 'Raw Materials' },
            { id: 'finished', label: 'Finished Goods' },
            { id: 'movements', label: 'Stock Ledger' },
            { id: 'reorder', label: 'Reorder Alerts' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                activeSubTab === tab.id
                  ? 'border-neutral-900 text-neutral-900 font-semibold'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Filter Bar matching Screen 2 */}
      <div className="bg-white p-3 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F7F7F6] border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer shadow-2xs"
          >
            <option>All Locations</option>
            <option>Central Warehouse - Raw Materials</option>
            <option>Silo Bay A-01</option>
            <option>Chemical Storage Rack</option>
            <option>Packing Bay</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer shadow-2xs"
          >
            <option>All Status</option>
            <option>OK</option>
            <option>Low Stock</option>
            <option>Reorder</option>
          </select>
        </div>
      </div>

      {/* 4. Main Data Table */}
      {activeSubTab === 'raw' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">Material</th>
                <th className="py-2.5 px-3">Code / Lot</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3 text-right">On hand</th>
                <th className="py-2.5 px-3 text-right">Reorder level</th>
                <th className="py-2.5 px-3 text-right">Value (₹)</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-neutral-400">
                    No materials found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((m) => {
                  const estValue = (m.current_stock * (m.unit_price || 100));
                  return (
                    <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-neutral-900">{m.material_name}</td>
                      <td className="py-2.5 px-3 font-mono text-neutral-600">{m.material_code}</td>
                      <td className="py-2.5 px-3 text-neutral-600">{m.warehouse_location}</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-neutral-900 text-right">
                        {m.current_stock.toLocaleString('en-IN')} {m.unit}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-neutral-500 text-right">
                        {m.reorder_level?.toLocaleString('en-IN') || '—'} {m.unit}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-neutral-900 text-right">
                        {estValue.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <StatusBadge status={m.status} size="sm" />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => {
                            setNewMovement((prev) => ({ ...prev, material_id: m.id }));
                            setIsRecordMovementOpen(true);
                          }}
                          className="text-xs font-medium text-neutral-700 hover:text-neutral-900 hover:underline cursor-pointer"
                        >
                          Movement &rarr;
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Clean pagination bar matching Screen 2 */}
          <div className="p-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500 bg-[#FAFAF9]">
            <div className="flex items-center gap-1">
              <span className="px-2 py-0.5 rounded bg-white border border-[#E5E5E3] font-mono text-neutral-900 font-semibold">1</span>
              <span className="px-2 py-0.5 rounded text-neutral-500 hover:bg-neutral-100 cursor-pointer">2</span>
              <span className="px-2 py-0.5 rounded text-neutral-500 hover:bg-neutral-100 cursor-pointer">3</span>
            </div>
            <span>Showing {filteredMaterials.length} records</span>
          </div>
        </div>
      )}

      {/* Finished Goods Tab */}
      {activeSubTab === 'finished' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">SKU</th>
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Unit Weight</th>
                <th className="py-2.5 px-3 text-right">Current Stock</th>
                <th className="py-2.5 px-3 text-right">Selling Price</th>
                <th className="py-2.5 px-3">HSN Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredFinishedGoods.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-400">
                    No finished goods found matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredFinishedGoods.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-2.5 px-3 font-mono font-medium text-neutral-900">{p.sku}</td>
                    <td className="py-2.5 px-3 font-semibold text-neutral-900">{p.name}</td>
                    <td className="py-2.5 px-3 text-neutral-600">{p.category}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{p.weight_grams} g</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-neutral-900 text-right">
                      {p.current_stock.toLocaleString('en-IN')} {p.unit}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-neutral-900 text-right">₹ {p.selling_price.toFixed(2)}</td>
                    <td className="py-2.5 px-3 font-mono text-neutral-500">{p.hsn_code}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Stock Ledger Full Tab */}
      {activeSubTab === 'movements' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Material Code</th>
                <th className="py-2.5 px-3">Material Name</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 text-right">Quantity</th>
                <th className="py-2.5 px-3">Unit</th>
                <th className="py-2.5 px-3">Reference</th>
                <th className="py-2.5 px-3">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-neutral-400">
                    No movements found for the selected warehouse or search.
                  </td>
                </tr>
              ) : (
                filteredMovements.map((mov) => (
                  <tr key={mov.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-2.5 px-3 text-neutral-600 whitespace-nowrap">{mov.date}</td>
                    <td className="py-2.5 px-3 font-mono font-medium text-neutral-900">{mov.material_code}</td>
                    <td className="py-2.5 px-3 font-semibold text-neutral-900">{mov.material_name}</td>
                    <td className="py-2.5 px-3">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                        mov.type === 'Purchase Receipt' ? 'bg-[#EDF5ED] text-[#2D5A27] border-[#D0E2CE]' :
                        mov.type === 'Issue' ? 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]' : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                      }`}>
                        {mov.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-neutral-900 text-right">
                      {mov.quantity.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-neutral-500">{mov.unit}</td>
                    <td className="py-2.5 px-3 font-mono text-neutral-900 font-medium">{mov.reference}</td>
                    <td className="py-2.5 px-3 text-neutral-600">{mov.performed_by}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Reorder Alerts Tab */}
      {activeSubTab === 'reorder' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-xs">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">Material Code</th>
                <th className="py-2.5 px-3">Material Name</th>
                <th className="py-2.5 px-3">Current Stock</th>
                <th className="py-2.5 px-3">Reorder Threshold</th>
                <th className="py-2.5 px-3">Min Stock</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3">Storage Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {materials.filter(m => m.status === 'Low Stock' || m.status === 'Reorder').length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-400">
                    All material stock levels are healthy!
                  </td>
                </tr>
              ) : (
                materials.filter(m => m.status === 'Low Stock' || m.status === 'Reorder').map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-2.5 px-3 font-mono font-medium text-neutral-900">{m.material_code}</td>
                    <td className="py-2.5 px-3 font-semibold text-neutral-900">{m.material_name}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#9E3624]">
                      {m.current_stock.toLocaleString('en-IN')} {m.unit}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-neutral-700">{m.reorder_level?.toLocaleString('en-IN')} {m.unit}</td>
                    <td className="py-2.5 px-3 font-mono text-neutral-500">{m.min_stock?.toLocaleString('en-IN')} {m.unit}</td>
                    <td className="py-2.5 px-3 text-center">
                      <StatusBadge status={m.status} size="sm" />
                    </td>
                    <td className="py-2.5 px-3 text-neutral-600">{m.warehouse_location}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Bottom Panel: Material Movements matching Screen 2 */}
      {activeSubTab === 'raw' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-neutral-900">Material Movements</h2>
              <p className="text-xs text-neutral-500">Recent audit log of inward receipts and production issues</p>
            </div>
            <button
              onClick={() => setActiveSubTab('movements')}
              className="text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
            >
              Full Ledger &rarr;
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500">
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Material</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3 text-right">Qty (kg)</th>
                  <th className="py-2 px-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-neutral-400">
                      No stock movements found matching the current search and warehouse filter.
                    </td>
                  </tr>
                ) : (
                  filteredMovements.slice(0, 5).map((mov) => (
                    <tr key={mov.id} className="hover:bg-[#FAFAF9]">
                      <td className="py-2 px-3 text-neutral-500 whitespace-nowrap font-mono text-[11px]">{mov.date}</td>
                      <td className="py-2 px-3 font-medium text-neutral-900">{mov.material_name}</td>
                      <td className="py-2 px-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                          mov.type === 'Purchase Receipt' ? 'bg-[#EDF5ED] text-[#2D5A27] border-[#D0E2CE]' :
                          mov.type === 'Issue' ? 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]' : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                        }`}>
                          {mov.type === 'Purchase Receipt' ? 'Receipt' : mov.type}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono font-bold text-neutral-900 text-right">
                        {mov.quantity.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 font-mono text-neutral-700">{mov.reference}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reorder Alerts Tab */}
      {activeSubTab === 'reorder' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Material Code</th>
                <th className="py-3 px-4">Material Name</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Reorder Threshold</th>
                <th className="py-3 px-4">Min Stock</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Storage Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {materials.filter(m => m.status === 'Low Stock' || m.status === 'Reorder').length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    All material stock levels are healthy!
                  </td>
                </tr>
              ) : (
                materials.filter(m => m.status === 'Low Stock' || m.status === 'Reorder').map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-[#181B1F]">{m.material_code}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{m.material_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-red-600">
                      {m.current_stock.toLocaleString('en-IN')} {m.unit}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{m.reorder_level?.toLocaleString('en-IN')} {m.unit}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{m.min_stock?.toLocaleString('en-IN')} {m.unit}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="py-3 px-4 text-slate-600">{m.warehouse_location}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Bottom Panel: Stock Movement (Recent) matching reference */}
      {activeSubTab === 'raw' && (
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Stock Movement (Recent)</h2>
            <span className="text-xs text-slate-500 font-medium">Immutable Inward/Outward Audit Ledger</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Material</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Quantity</th>
                  <th className="py-2.5 px-3">Unit</th>
                  <th className="py-2.5 px-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400">
                      No stock movements found matching the current search and warehouse filter.
                    </td>
                  </tr>
                ) : (
                  filteredMovements.slice(0, 6).map((mov) => (
                    <tr key={mov.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{mov.date}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{mov.material_name}</td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded ${
                          mov.type === 'Purchase Receipt' ? 'bg-emerald-50 text-emerald-700' :
                          mov.type === 'Issue' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {mov.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 text-right">
                        {mov.quantity.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{mov.unit}</td>
                      <td className="py-2.5 px-3 font-mono text-[#181B1F] font-semibold">{mov.reference}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Material */}
      <Modal
        isOpen={isAddMaterialOpen}
        onClose={() => setIsAddMaterialOpen(false)}
        title="Add New Raw Material"
        subtitle="Register polymer resin, masterbatch, packaging roll or additive in the factory master catalog"
      >
        <form onSubmit={handleAddMaterial} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Material Code *</label>
              <input
                type="text"
                required
                placeholder="e.g. RM-007"
                value={newMaterial.material_code}
                onChange={(e) => setNewMaterial({ ...newMaterial, material_code: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Material Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. PP Copolymer Granules"
                value={newMaterial.material_name}
                onChange={(e) => setNewMaterial({ ...newMaterial, material_name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Type *</label>
              <select
                value={newMaterial.type}
                onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              >
                <option>Polymer</option>
                <option>Masterbatch</option>
                <option>Packaging</option>
                <option>Additive</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Current Stock</label>
              <input
                type="number"
                placeholder="0"
                value={newMaterial.current_stock}
                onChange={(e) => setNewMaterial({ ...newMaterial, current_stock: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Unit *</label>
              <select
                value={newMaterial.unit}
                onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              >
                <option>kg</option>
                <option>pcs</option>
                <option>tonnes</option>
                <option>rolls</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Min Stock</label>
              <input
                type="number"
                value={newMaterial.min_stock}
                onChange={(e) => setNewMaterial({ ...newMaterial, min_stock: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Reorder Level</label>
              <input
                type="number"
                value={newMaterial.reorder_level}
                onChange={(e) => setNewMaterial({ ...newMaterial, reorder_level: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Unit Price (₹)</label>
              <input
                type="number"
                value={newMaterial.unit_price}
                onChange={(e) => setNewMaterial({ ...newMaterial, unit_price: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Storage Location</label>
            <input
              type="text"
              value={newMaterial.warehouse_location}
              onChange={(e) => setNewMaterial({ ...newMaterial, warehouse_location: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddMaterialOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-slate-700 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium transition-colors"
            >
              Save Material
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Record Movement */}
      <Modal
        isOpen={isRecordMovementOpen}
        onClose={() => setIsRecordMovementOpen(false)}
        title="Record Stock Movement"
        subtitle="Post verified material receipt, issue to shop floor, inter-bay transfer or adjustment"
      >
        <form onSubmit={handleRecordMovement} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Select Material *</label>
            <select
              required
              value={newMovement.material_id}
              onChange={(e) => setNewMovement({ ...newMovement, material_id: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
            >
              <option value="">-- Choose Material --</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.material_code} - {m.material_name} (On Hand: {m.current_stock} {m.unit})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Movement Type *</label>
              <select
                value={newMovement.type}
                onChange={(e) => setNewMovement({ ...newMovement, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              >
                <option>Issue</option>
                <option>Purchase Receipt</option>
                <option>Transfer</option>
                <option>Adjustment</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Quantity *</label>
              <input
                type="number"
                required
                placeholder="e.g. 500"
                value={newMovement.quantity}
                onChange={(e) => setNewMovement({ ...newMovement, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Reference Document (PO/WO/Challan)</label>
            <input
              type="text"
              placeholder="e.g. WO-0045, PO-1023"
              value={newMovement.reference}
              onChange={(e) => setNewMovement({ ...newMovement, reference: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Remarks / Location</label>
            <input
              type="text"
              placeholder="e.g. Issued to Thermoforming Line 1 hopper"
              value={newMovement.notes}
              onChange={(e) => setNewMovement({ ...newMovement, notes: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsRecordMovementOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-slate-700 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium transition-colors"
            >
              Post Transaction
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
