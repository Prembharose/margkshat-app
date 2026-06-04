import React, { useState } from 'react';
import { Wrench, CheckCircle2, Clock, UploadCloud, FileText, AlertCircle, Sparkles, UserCheck } from 'lucide-react';
import { Complaint, Contractor } from '../types';

interface ContractorPortalProps {
  complaints: Complaint[];
  contractors: Contractor[];
  onUpdateStatus: (id: string, status: 'in_progress' | 'repaired', notes?: string, afterImg?: string) => Promise<void>;
  onSelectComplaint: (id: string) => void;
}

export default function ContractorPortal({
  complaints,
  contractors,
  onUpdateStatus,
  onSelectComplaint
}: ContractorPortalProps) {
  const [activeContractorId, setActiveContractorId] = useState<string>('c1');
  const [repairNotes, setRepairNotes] = useState<string>('');
  const [afterImgStr, setAfterImgStr] = useState<string>('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const selectedContractor = contractors.find(c => c.id === activeContractorId);
  
  // Filter assigned and in-progress tasks for this specific contractor
  const assignedJobs = complaints.filter(
    c => c.contractorId === activeContractorId && (c.status === 'assigned' || c.status === 'in_progress')
  );
  
  const completedJobs = complaints.filter(
    c => c.contractorId === activeContractorId && c.status === 'repaired'
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, compId: string) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAfterImgStr(reader.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleUpdateStatus = async (compId: string, nextStatus: 'in_progress' | 'repaired') => {
    setSubmittingId(compId);
    try {
      if (nextStatus === 'repaired' && !repairNotes) {
        alert("Please enter physical patch notes and compaction logs.");
        setSubmittingId(null);
        return;
      }
      await onUpdateStatus(compId, nextStatus, repairNotes, afterImgStr || undefined);
      // reset states
      setRepairNotes('');
      setAfterImgStr('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4" id="contractor-portal-body">
      {/* Selector banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">Contractor Action Hub</h3>
            <p className="text-xs text-slate-500 font-medium">Acknowledge assignments, update before/after repair files</p>
          </div>
        </div>

        {/* Impersonation controller to select contractors profile */}
        <div className="flex items-center gap-1.5 text-xs bg-stone-50 border border-stone-200/60 p-1 rounded-lg">
          <span className="text-[10px] uppercase font-bold text-stone-400 pl-1.5 flex items-center gap-1">
            <UserCheck className="h-3.5 w-3.5 text-stone-500" /> Crew Profile:
          </span>
          <select
            value={activeContractorId}
            onChange={(e) => {
              setActiveContractorId(e.target.value);
              setRepairNotes('');
              setAfterImgStr('');
            }}
            className="text-xs border border-transparent rounded px-2 py-0.5 font-bold text-stone-700 bg-white shadow-xs focus:outline-none"
            id="choose-contractor-profile"
          >
            {contractors.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Crew Details Card */}
      {selectedContractor && (
        <div className="bg-gradient-to-br from-stone-900 to-stone-800 rounded-xl p-4 text-white flex flex-col sm:flex-row justify-between gap-3 text-xs">
          <div>
            <div className="text-[10px] text-amber-400 font-bold tracking-wider font-mono uppercase mb-0.5">Municipal Contractor Profile</div>
            <h4 className="text-sm font-extrabold">{selectedContractor.name}</h4>
            <p className="text-stone-300 font-medium text-[11px]">{selectedContractor.company} • {selectedContractor.phone}</p>
            <p className="text-stone-400 text-[10px] mt-1.5">Speciality: {selectedContractor.specialization}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center border-t sm:border-t-0 sm:border-l border-stone-700/60 pt-2 sm:pt-0 sm:pl-4 min-w-[140px]">
            <div>
              <div className="text-lg font-black text-amber-400">{selectedContractor.completedCount}</div>
              <div className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">Jobs Paved</div>
            </div>
            <div>
              <div className="text-lg font-black text-amber-400">{selectedContractor.activeCount}</div>
              <div className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">Active Loads</div>
            </div>
          </div>
        </div>
      )}

      {/* Assigned Task Queue */}
      <div className="space-y-4">
        <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-widest flex items-center gap-1 mb-2">
          <Clock className="h-4 w-4 text-amber-500" />
          Assigned Repair Work orders ({assignedJobs.length})
        </h4>

        {assignedJobs.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-stone-200 rounded-xl bg-stone-50/50 text-stone-400 text-xs">
            No pending repairs assigned to your crew. All pristine!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4" id="contractor-assigned-reps">
            {assignedJobs.map((comp) => (
              <div
                key={comp.id}
                onClick={() => onSelectComplaint(comp.id)}
                className="border border-stone-200/90 rounded-xl p-4 bg-white shadow-xs hover:border-stone-400 transition-all flex flex-col space-y-3 cursor-pointer"
              >
                {/* Header tag */}
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-stone-100 rounded text-stone-600 font-bold mr-1.5">
                      {comp.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono uppercase ${
                      comp.status === 'assigned'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                    }`}>
                      {comp.status === 'assigned' ? 'DISPATCHED' : 'IN PROGRESS'}
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-stone-400 font-mono">
                    Severity: <span className="text-stone-900">{comp.severity}/10</span>
                  </div>
                </div>

                {/* Complaint Core Info (Landscape block) */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <img
                    src={comp.imageUrl}
                    alt="Road before repair"
                    className="w-full sm:w-24 h-24 sm:h-20 object-cover rounded-lg border border-stone-200/60 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1">
                    <h5 className="font-bold text-xs text-stone-800 line-clamp-1">{comp.title}</h5>
                    <p className="text-[11px] text-stone-500 font-mono italic">{comp.location.address}</p>
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">{comp.description}</p>
                  </div>
                </div>

                {/* Action Controls Section */}
                <div className="border-t border-stone-100 pt-3 flex flex-col space-y-3" onClick={(e) => e.stopPropagation()}>
                  
                  {comp.status === 'assigned' ? (
                    <button
                      disabled={submittingId === comp.id}
                      onClick={() => handleUpdateStatus(comp.id, 'in_progress')}
                      className="w-full sm:w-max px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      Acknowledge Work Order & Dispatch Crew
                    </button>
                  ) : (
                    <div className="bg-stone-50/70 border border-stone-100 rounded-xl p-3 space-y-3">
                      <div className="flex items-center gap-1 text-xs font-bold text-stone-800">
                        <Sparkles className="h-4 w-4 text-emerald-600" />
                        <span>Logging Repair Completion Parameters (Paving Release)</span>
                      </div>
                      
                      {/* Before / After comparison visual upload */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase">"Before" Image Reference</label>
                          <img src={comp.imageUrl} alt="Before" className="h-28 w-full object-cover rounded-lg border border-stone-200" referrerPolicy="no-referrer" />
                        </div>
                        
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase">📸 "After" Image File Upload</label>
                          {afterImgStr ? (
                            <div className="relative h-28 rounded-lg overflow-hidden border border-stone-300">
                              <img src={afterImgStr} alt="After Preview" className="h-full w-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setAfterImgStr('')}
                                className="absolute bottom-2 right-2 bg-stone-900/80 hover:bg-stone-900 text-white text-[10px] px-2 py-0.5 rounded cursor-pointer"
                              >
                                Clear Photo
                              </button>
                            </div>
                          ) : (
                            <div className="h-28 rounded-lg border border-dashed border-stone-300 flex flex-col items-center justify-center text-center bg-white hover:bg-stone-50 transition-colors relative cursor-pointer">
                              <UploadCloud className="h-6 w-6 text-stone-400 mb-1" />
                              <span className="text-[10px] font-semibold text-stone-600">Select repair photo</span>
                              <span className="text-[9px] text-stone-400">Continuous hot asphalt patch</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, comp.id)}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Engineering materials laid / contractor patch notes */}
                      <div className="space-y-1.5">
                        <label className="block text-[10.5px] font-semibold text-stone-700">Bituminous Hot Mix & Roller Compactor Logs *</label>
                        <textarea
                          rows={2}
                          value={repairNotes}
                          onChange={(e) => setRepairNotes(e.target.value)}
                          placeholder="e.g., Cleaned loose ballast gravel from pothole margins. Primed with emulsified asphalt tack coat. Filled with hot bituminous asphalt mix and compacted to 95% density using a walk-behind roller compactor."
                          className="w-full p-2 border border-stone-200 rounded-lg text-xs bg-white text-stone-850 outline-none focus:border-emerald-600 resize-none font-sans"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          disabled={submittingId === comp.id}
                          onClick={() => handleUpdateStatus(comp.id, 'repaired')}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-600/10 active:scale-98 cursor-pointer flex items-center gap-1"
                        >
                          Submit Repair Update & Close File
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historically completed jobs references */}
      {completedJobs.length > 0 && (
        <div className="border-t border-stone-100 pt-4">
          <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-widest flex items-center gap-1 mb-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Your Historically Restored Pavements ({completedJobs.length})
          </h4>
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {completedJobs.map(comp => (
              <div
                key={comp.id}
                onClick={() => onSelectComplaint(comp.id)}
                className="p-2.5 border border-stone-100 rounded-lg bg-stone-50/40 hover:bg-stone-50 transition-colors flex justify-between items-center text-xs cursor-pointer"
              >
                <div className="space-y-0.5 max-w-sm">
                  <h5 className="font-bold text-stone-800 line-clamp-1">{comp.title}</h5>
                  <p className="text-[10px] text-stone-500 truncate">{comp.location.address}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 rounded-full border border-emerald-100">
                    COMPLETED
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
