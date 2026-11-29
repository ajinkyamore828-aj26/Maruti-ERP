import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Search, 
  Check, 
  XCircle, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { getInspections, createInspection, releaseQualityHold } from '../../../api/client';

interface QualityViewProps {
  globalSearch?: string;
}

export const QualityView: React.FC<QualityViewProps> = ({ globalSearch }) => {
  const [inspections, setInspections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Sync with global header search
  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Modals
  const [isLogInspectionOpen, setIsLogInspectionOpen] = useState(false);
  const [isReleaseHoldOpen, setIsReleaseHoldOpen] = useState(false);
  const [selectedHoldBatch, setSelectedHoldBatch] = useState<string>('B-0015');

  // Form states
  const [newInspection, setNewInspection] = useState({
    inspection_type: 'Finished Goods Batch',
    reference_id: 'Batch B-0018',
    inspector_name: 'Priya Sharma',
    sample_size: '20',
    wall_thickness_mm: '0.45',
    weight_g: '4.35',
    visual_defect_rate_pct: '0.0',
    drop_test_result: 'Passed',
    result: 'Pass',
    hold_reason: '',
    corrective_action: ''
  });

  const [releaseNotes, setReleaseNotes] = useState('Zone 3 temperature stabilized. Re-sampled 50 units with wall thickness verified within 0.44mm - 0.47mm tolerance.');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getInspections({ status: statusFilter, search });
      setInspections(res);
    } catch (err) {
      console.error('Failed to load quality inspections', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, search]);

  const handleCreateInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInspection(newInspection);
      setIsLogInspectionOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error logging inspection: ${err.message}`);
    }
  };

  const handleReleaseHold = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await releaseQualityHold(selectedHoldBatch, {
        corrective_notes: releaseNotes,
        released_by: 'Priya Sharma'
      });
      setIsReleaseHoldOpen(false);
      alert(`Quality Hold on ${selectedHoldBatch} released successfully! Status updated in batch registry.`);
      loadData();
    } catch (err: any) {
      alert(`Error releasing quality hold: ${err.message}`);
    }
  };

  const filtered = inspections.filter((i) => {
    const matchesSearch = !search ||
      i.reference_id?.toLowerCase().includes(search.toLowerCase()) ||
      i.inspector_name?.toLowerCase().includes(search.toLowerCase()) ||
      i.inspection_type?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || statusFilter === 'All Inspection Results' || i.result === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] pb-3 gap-2.5">
        <div>
          <h2 className="text-base font-bold text-neutral-900">Quality Assurance & Compliance</h2>
          <p className="text-xs text-neutral-500">ISO 9001:2015 / FSSAI Food-Grade Standard Verification</p>
        </div>

        <button
          onClick={() => setIsLogInspectionOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs self-start sm:self-auto shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Log Inspection</span>
        </button>
      </div>

      {/* 2. Top Banner: Active Quality Hold Alert */}
      <div className="bg-[#FFF7E8] border border-[#F6E3B8] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FCE8BD] text-[#8C5E14] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-[#8C5E14]">ACTIVE QUALITY HOLD: Batch B-0015</span>
              <span className="text-[10px] bg-[#FCE8BD] text-[#8C5E14] font-semibold px-2 py-0.5 rounded">
                Thermoforming M-02
              </span>
            </div>
            <p className="text-xs text-neutral-700 mt-0.5">
              Reason: Wall thickness deviation below 0.42mm tolerance at rim. Quarantined from dispatch.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setSelectedHoldBatch('B-0015');
            setIsReleaseHoldOpen(true);
          }}
          className="px-3 py-1.5 bg-[#181B1F] text-white rounded font-medium text-xs hover:bg-[#2C3138] transition-colors shrink-0 shadow-sm"
        >
          Review & Release Hold
        </button>
      </div>

      {/* 3. Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reference lot or batch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option value="All">All Inspection Results</option>
            <option value="Pass">Pass</option>
            <option value="Hold">Hold / Quarantined</option>
            <option value="Fail">Fail</option>
          </select>
        </div>
      </div>

      {/* 4. Inspections Table */}
      <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <table className="w-full min-w-[640px] text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
              <th className="py-3 px-4">Inspection Type</th>
              <th className="py-3 px-4">Reference ID</th>
              <th className="py-3 px-4">Inspector</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Wall Thickness</th>
              <th className="py-3 px-4">Drop Test</th>
              <th className="py-3 px-4 text-center">Result</th>
              <th className="py-3 px-4">Notes / Corrective Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E3] text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-500">
                  No inspection logs found matching the selected result filter.
                </td>
              </tr>
            ) : (
              filtered.map((qi) => (
              <tr key={qi.id} className="hover:bg-[#FAFAF9] transition-colors">
                <td className="py-3 px-4 font-semibold text-neutral-900">{qi.inspection_type}</td>
                <td className="py-3 px-4 font-mono font-bold text-neutral-900">{qi.reference_id}</td>
                <td className="py-3 px-4 text-neutral-700">{qi.inspector_name}</td>
                <td className="py-3 px-4 text-neutral-600">{qi.inspection_date}</td>
                <td className="py-3 px-4 font-mono text-neutral-700">
                  {qi.wall_thickness_mm ? `${qi.wall_thickness_mm} mm` : '—'}
                </td>
                <td className="py-3 px-4 text-neutral-700">{qi.drop_test_result || 'Passed'}</td>
                <td className="py-3 px-4 text-center">
                  <StatusBadge status={qi.result} />
                </td>
                <td className="py-3 px-4 text-neutral-500 max-w-[200px] truncate">
                  {qi.hold_reason || qi.corrective_action || 'Conforms to food-grade packaging tolerance'}
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>

      {/* Modal: Log Inspection */}
      <Modal
        isOpen={isLogInspectionOpen}
        onClose={() => setIsLogInspectionOpen(false)}
        title="Record Quality Inspection"
        subtitle="Perform mandatory QA checklist and dimensional wall thickness measurement"
      >
        <form onSubmit={handleCreateInspection} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Inspection Type *</label>
              <select
                value={newInspection.inspection_type}
                onChange={(e) => setNewInspection({ ...newInspection, inspection_type: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              >
                <option>Finished Goods Batch</option>
                <option>Incoming Material</option>
                <option>In-Process Production</option>
              </select>
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Reference ID / Batch No. *</label>
              <input
                type="text"
                required
                value={newInspection.reference_id}
                onChange={(e) => setNewInspection({ ...newInspection, reference_id: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Sample Size</label>
              <input
                type="number"
                value={newInspection.sample_size}
                onChange={(e) => setNewInspection({ ...newInspection, sample_size: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Wall Thickness (mm)</label>
              <input
                type="number"
                step="0.01"
                value={newInspection.wall_thickness_mm}
                onChange={(e) => setNewInspection({ ...newInspection, wall_thickness_mm: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Unit Weight (g)</label>
              <input
                type="number"
                step="0.01"
                value={newInspection.weight_g}
                onChange={(e) => setNewInspection({ ...newInspection, weight_g: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Drop Test Result</label>
              <select
                value={newInspection.drop_test_result}
                onChange={(e) => setNewInspection({ ...newInspection, drop_test_result: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              >
                <option>Passed</option>
                <option>Failed</option>
              </select>
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Inspection Verdict *</label>
              <select
                value={newInspection.result}
                onChange={(e) => setNewInspection({ ...newInspection, result: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              >
                <option value="Pass">Pass (Authorize Release)</option>
                <option value="Hold">Hold (Place in Quarantine)</option>
                <option value="Fail">Fail (Scrap / Reject)</option>
              </select>
            </div>
          </div>

          {newInspection.result === 'Hold' && (
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Reason for Hold *</label>
              <input
                type="text"
                required
                placeholder="e.g. Wall thickness variance or lip sealing defect"
                value={newInspection.hold_reason}
                onChange={(e) => setNewInspection({ ...newInspection, hold_reason: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          )}

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsLogInspectionOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Save Inspection
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Release Hold */}
      <Modal
        isOpen={isReleaseHoldOpen}
        onClose={() => setIsReleaseHoldOpen(false)}
        title={`Release Quality Hold: ${selectedHoldBatch}`}
        subtitle="Authorized supervisor signoff with verified corrective calibration"
      >
        <form onSubmit={handleReleaseHold} className="space-y-4 text-xs">
          <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3] space-y-1 text-neutral-700">
            <p className="font-semibold text-neutral-900">Quality Inspection Record:</p>
            <p className="text-[11px] text-neutral-600">Batch: B-0015 (100ml Curd Cup on Thermoforming Line 2)</p>
            <p className="text-[11px] text-[#8C5E14]">Flagged Issue: Wall thickness deviation below 0.42mm tolerance at rim</p>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Corrective Action & Re-test Notes *</label>
            <textarea
              required
              rows={3}
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsReleaseHoldOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#2D5A27] text-white rounded-md hover:bg-[#23471f] font-medium"
            >
              Sign Off & Release Batch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
