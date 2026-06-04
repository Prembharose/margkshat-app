import React, { useState } from 'react';
import { Sliders, Wrench, ShieldAlert, CheckCircle2, XCircle, ThumbsUp, Landmark, Flame } from 'lucide-react';
import { Complaint, Contractor } from '../types';

interface AdminPortalProps {
  complaints: Complaint[];
  contractors: Contractor[];
  onVerifyComplaint: (id: string, status: 'verified' | 'rejected', severity?: number, priority?: 'low' | 'medium' | 'high') => Promise<void>;
  onAssignContractor: (complaintId: string, contractorId: string) => Promise<void>;
  onSelectComplaint: (id: string) => void;
}

export default function AdminPortal({
  complaints,
  contractors,
  onVerifyComplaint,
  onAssignContractor,
  onSelectComplaint
}: AdminPortalProps) {
  const [selectedContractorId, setSelectedContractorId] = useState<string>('');
  const [editingSeverity, setEditingSeverity] = useState<{ [key: string]: number }>({});
  const [editingPriority, setEditingPriority] = useState<{ [key: string]: 'low' | 'medium' | 'high' }>({});

  const pendingVerifiedComplaints = complaints.filter(
    c => c.status === 'pending' || c.status === 'verified'
  );

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress' || c.status === 'assigned').length,
    repaired: complaints.filter(c => c.status === 'repaired').length
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4" id="municipal-admin-panel">
      {/* Admin Title Banner */}
      <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100">
        <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl">
          <Landmark className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">Admin Inspection Dashboard</h3>
          <p className="text-xs text-slate-500 font-medium font-sans">Official verification, Priority scoring & Contractor management</p>
        </div>
      </div>

      {/* Aggregate Statistics Overview */}
      <div className="grid grid-cols-4 gap-2 text-center text-slate-900" id="admin-stats-summary">
        <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-205">
          <div className="text-sm font-extrabold text-slate-900">{stats.total}</div>
          <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider">Total Reports</div>
        </div>
        <div className="bg-orange-50/45 rounded-xl p-2.5 border border-orange-105">
          <div className="text-sm font-extrabold text-orange-605">{stats.pending}</div>
          <div className="text-[9px] text-orange-500 font-extrabold uppercase tracking-wider">Triage Queue</div>
        </div>
        <div className="bg-amber-50/50 rounded-xl p-2.5 border border-amber-105">
          <div className="text-sm font-extrabold text-amber-705">{stats.inProgress}</div>
          <div className="text-[9px] text-amber-500 font-extrabold uppercase tracking-wider">Active Crews</div>
        </div>
        <div className="bg-emerald-50/50 rounded-xl p-2.5 border border-emerald-105">
          <div className="text-sm font-extrabold text-emerald-705">{stats.repaired}</div>
          <div className="text-[9px] text-emerald-500 font-extrabold uppercase tracking-wider">Paved Spots</div>
        </div>
      </div>

      {/* Verification Queue Map List */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-widest flex items-center gap-1.5 pt-2">
          <ShieldAlert className="h-4 w-4 text-orange-500" />
          Incoming Damage Verification Channel ({pendingVerifiedComplaints.length})
        </h4>

        {pendingVerifiedComplaints.length === 0 ? (
          <div className="text-center py-6 border border-stone-100 rounded-xl bg-stone-50/50 text-stone-400 text-xs text-stone-500">
            All reports have been assigned and dispatched! Excellent state.
          </div>
        ) : (
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1" id="verification-queue-row">
            {pendingVerifiedComplaints.map((comp) => {
              const severityVal = editingSeverity[comp.id] ?? comp.severity;
              const priorityVal = editingPriority[comp.id] ?? comp.priority;
              
              // Calculated formula layout
              const dynamicScore = (severityVal * 0.6 + (comp.upvotes > 30 ? 4 : comp.upvotes * 0.1)).toFixed(1);

              return (
                <div
                  key={comp.id}
                  onClick={() => onSelectComplaint(comp.id)}
                  className="p-3 border border-stone-150 bg-stone-50/40 rounded-xl hover:bg-stone-50/80 hover:border-stone-300 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 cursor-pointer"
                >
                  <div className="space-y-1 md:max-w-md">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[10px] bg-stone-850 text-stone-200 px-1.5 py-0.5 rounded font-mono">
                        {comp.id}
                      </span>
                      <span className={`text-[9px] font-bold uppercase px-2 rounded-full ${
                        comp.status === 'verified' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {comp.status}
                      </span>
                      {comp.severity >= 8 && (
                        <span className="text-[9px] font-bold bg-amber-500 text-stone-900 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Flame className="h-2.5 w-2.5 animate-pulse" /> Critical
                        </span>
                      )}
                    </div>
                    <h5 className="font-bold text-xs text-stone-800 line-clamp-1">{comp.title}</h5>
                    <p className="text-[11px] text-stone-400 truncate mb-1">{comp.location.address}</p>
                    
                    {comp.aiAnalysis && (
                      <p className="text-[10px] text-emerald-800 bg-emerald-50/60 p-1.5 rounded-lg border border-emerald-100 font-mono">
                        <strong>YOLOv8 Assessment:</strong> "{comp.aiAnalysis.details}" (Confidence {(comp.aiAnalysis.confidence * 100).toFixed(0)}%)
                      </p>
                    )}
                  </div>

                  {/* Actions Area */}
                  <div className="flex flex-col gap-2 items-end shrink-0 w-full sm:w-auto border-t sm:border-t-0 border-stone-100 pt-2 sm:pt-0">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span>Severity (1-10):</span>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={severityVal}
                        onChange={(e) => {
                          const val = Math.min(10, Math.max(1, parseInt(e.target.value) || 1));
                          setEditingSeverity(prev => ({ ...prev, [comp.id]: val }));
                        }}
                        className="w-10 border border-stone-250 text-center rounded text-xs bg-white text-stone-800 font-bold"
                        onClick={(e) => e.stopPropagation()}
                      />

                      <span>Class Priority:</span>
                      <select
                        value={priorityVal}
                        onChange={(e) => {
                          const val = e.target.value as 'low' | 'medium' | 'high';
                          setEditingPriority(prev => ({ ...prev, [comp.id]: val }));
                        }}
                        className="border border-stone-250 rounded text-[11px] bg-white text-stone-800 font-semibold"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>

                    <div className="text-[10px] font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-2 py-0.5 w-max">
                      Dynamic Pave Score: {dynamicScore} (Severity + upvotes)
                    </div>

                    {/* Official Verify Decisions */}
                    {comp.status === 'pending' ? (
                      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onVerifyComplaint(comp.id, 'verified', severityVal, priorityVal)}
                          className="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Approve Report
                        </button>
                        <button
                          onClick={() => onVerifyComplaint(comp.id, 'rejected')}
                          className="px-2.5 py-1 text-[11px] font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <XCircle className="h-3 w-3 text-stone-500" /> Dismiss
                        </button>
                      </div>
                    ) : (
                      // Display assignment module once verified
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={selectedContractorId}
                          onChange={(e) => setSelectedContractorId(e.target.value)}
                          className="text-[11px] border border-stone-200 rounded px-2 py-1 bg-white"
                        >
                          <option value="">-- Choose Contractor --</option>
                          {contractors.map(c => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.company} - Active Tasks: {c.activeCount})
                            </option>
                          ))}
                        </select>
                        <button
                          disabled={!selectedContractorId}
                          onClick={() => {
                            if (selectedContractorId) {
                              onAssignContractor(comp.id, selectedContractorId);
                              setSelectedContractorId('');
                            }
                          }}
                          className="p-1 px-2.5 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 cursor-pointer flex items-center gap-1"
                        >
                          <Wrench className="h-3.5 w-3.5" /> Deploy
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Contractor Roster list details */}
      <div className="border-t border-stone-100 pt-3">
        <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
          <Wrench className="h-4 w-4 text-indigo-500" />
          Deployed Municipal Contractor Teams
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {contractors.map((c) => (
            <div key={c.id} className="p-3 border border-stone-150 rounded-xl bg-stone-50/50 flex flex-col justify-between text-xs">
              <div>
                <h5 className="font-bold text-stone-800">{c.name}</h5>
                <p className="text-[10px] text-stone-500 mb-1">{c.company}</p>
                <div className="text-[10px] font-mono text-stone-600 space-y-0.5">
                  <div>Spec: <span className="font-semibold text-stone-800">{c.specialization}</span></div>
                  <div>Rating: <span className="font-black text-amber-600">★ {c.rating}</span></div>
                </div>
              </div>
              <div className="flex justify-between items-center mt-3 border-t border-stone-200/55 pt-2 text-[10px] font-bold">
                <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">Completed: {c.completedCount}</span>
                <span className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">Active: {c.activeCount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
