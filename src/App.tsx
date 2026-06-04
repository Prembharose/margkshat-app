import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Eye, Info, Volume2, Landmark } from 'lucide-react';
import { Complaint, Contractor, ChatMessage } from './types';
import RoleSelector, { UserRole } from './components/RoleSelector';
import GisMap from './components/GisMap';
import ComplaintForm from './components/ComplaintForm';
import AdminPortal from './components/AdminPortal';
import ContractorPortal from './components/ContractorPortal';
import ChatbotSection from './components/ChatbotSection';
import ForumSection from './components/ForumSection';
import { useToast } from './components/Toast';
import { useLanguage } from './components/LanguageContext';
import LanguageSwitcher from './components/LanguageSwitcher';

export default function App() {
  const { success, error, warning, info } = useToast();
  const { t, language } = useLanguage();
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>('rep-001');
  const [prefilledCoords, setPrefilledCoords] = useState<{ lat: number; lng: number; address: string; city: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Notice when user changes operating terminals (citizen / official / contractor)
  useEffect(() => {
    const key = 'margakshat-init-role';
    const isFirst = !localStorage.getItem(key);
    if (isFirst) {
      localStorage.setItem(key, 'done');
      return;
    }
    
    const roleLabels: Record<string, string> = {
      citizen: t('citizenPortal'),
      official: t('municipalInspector'),
      contractor: t('contractorSpace')
    };
    info(
      t('terminalSwitched'), 
      t('terminalSwitchedDesc', { role: roleLabels[currentRole] || currentRole }), 
      3500
    );
  }, [currentRole, language]);

  // Load initial datasets from backend
  const refreshData = async () => {
    try {
      const [resComplaints, resContractors] = await Promise.all([
        fetch('/api/complaints'),
        fetch('/api/contractors')
      ]);
      const dataComplaints = await resComplaints.json();
      const dataContractors = await resContractors.json();
      
      setComplaints(dataComplaints);
      setContractors(dataContractors);
    } catch (err) {
      console.error('Error fetching data from Margakshat server:', err);
      error('Sync Error', 'Could not fetch live metadata feed from metropolitan database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // 1. Submit citizen complaint (AI Vision)
  const handleAddComplaint = async (newComplaintPayload: any) => {
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newComplaintPayload,
          // Carry map-pinned positions automatically
          location: newComplaintPayload.location || prefilledCoords
        })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Server rejected complaint registration.');
      }

      const created = await res.json();
      setComplaints(prev => [created, ...prev]);
      setSelectedComplaintId(created.id);
      setPrefilledCoords(null); // Clear map pins
      success('Report Submitted', `Pavement hazard "${created.title}" successfully recorded with ID: ${created.id}.`);
    } catch (err: any) {
      error('Report Failed', err.message || 'Server rejected complaint registration.');
      throw err;
    }
  };

  // 2. Upvote reported hazard
  const handleUpvoteComplaint = async (id: string) => {
    try {
      const res = await fetch(`/api/complaints/${id}/upvote`, {
        method: 'POST'
      });
      if (res.ok) {
        const updated = await res.json();
        setComplaints(prev => prev.map(c => c.id === id ? updated : c));
        success('Damage Report Upvoted', `Successfully recorded upvote for report ${id}. Total count: ${updated.upvotes}.`);
      } else {
        warning('Upvote Rejected', 'Unable to process action code. Try re-syncing.');
      }
    } catch (err) {
      console.error('Upvote failed:', err);
      error('Upvote Failed', 'Could not record interaction check. Server timeout.');
    }
  };

  // 3. Official inspector verify
  const handleVerifyComplaint = async (id: string, status: 'verified' | 'rejected', severity?: number, priority?: 'low' | 'medium' | 'high') => {
    try {
      const res = await fetch(`/api/complaints/${id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, severity, priority })
      });
      if (res.ok) {
        const updated = await res.json();
        setComplaints(prev => prev.map(c => c.id === id ? updated : c));
        setSelectedComplaintId(id);
        
        if (status === 'verified') {
          success('Report Verified', `Report ${id} verified (Priority: ${priority?.toUpperCase()}) & forwarded for repair dispatch.`);
        } else {
          warning('Report Rejected', `Marked report ${id} as rejected / inactive request.`);
        }
      } else {
        error('Action Failed', 'Server rejected status revision request.');
      }
    } catch (err) {
      console.error('Verification failed:', err);
      error('Verification Error', 'Failed to communicate inspector results to server.');
    }
  };

  // 4. Contractor deployment dispatch
  const handleAssignContractor = async (complaintId: string, contractorId: string) => {
    try {
      const res = await fetch(`/api/complaints/${complaintId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractorId })
      });
      if (res.ok) {
        const updated = await res.json();
        setComplaints(prev => prev.map(c => c.id === complaintId ? updated : c));
        
        // Refresh contractor workloads list
        const resContractors = await fetch('/api/contractors');
        const updatedContractors = await resContractors.json();
        setContractors(updatedContractors);

        const targetContractor = updatedContractors.find((c: Contractor) => c.id === contractorId);
        const name = targetContractor ? targetContractor.name : contractorId;
        success('Contractor Assigned', `Dispatched ${name} to begin repairs for segment ${complaintId}.`);
      } else {
        error('Deployment Failed', 'Server rejected allocation index.');
      }
    } catch (err) {
      console.error('Deployment allocation execution failed:', err);
      error('Dispatch Error', 'Failed to transmit contractor assignment payload.');
    }
  };

  // 5. Update pavement status (In-progress or Repaired)
  const handleUpdateStatus = async (id: string, status: 'in_progress' | 'repaired', notes?: string, afterImg?: string) => {
    try {
      const res = await fetch(`/api/complaints/${id}/repair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, repairNotes: notes, repairedImageUrl: afterImg })
      });
      if (res.ok) {
        const updated = await res.json();
        setComplaints(prev => prev.map(c => c.id === id ? updated : c));
        
        // Update workloads
        const resContractors = await fetch('/api/contractors');
        const updatedContractors = await resContractors.json();
        setContractors(updatedContractors);

        if (status === 'repaired') {
          success('Segment Repaired', `Excellent block work! Marked segment ${id} as fully Repaired.`, 5000);
        } else {
          info('Crew On-Site', `Work successfully initialized. Status of segment ${id} changed to In Progress.`);
        }
      } else {
        error('Status Revision Failed', 'Host rejected progress update.');
      }
    } catch (err) {
      console.error('Paving status modification failed:', err);
      error('Repair Status Error', 'Network failed to synchronized repair telemetry.');
    }
  };

  // 6. Submit a social discussion notes comment
  const handleAddComment = async (complaintId: string, userName: string, role: string, text: string) => {
    try {
      const res = await fetch(`/api/complaints/${complaintId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName, role, text })
      });
      if (res.ok) {
        const newComment = await res.json();
        setComplaints(prev => prev.map(c => {
          if (c.id === complaintId) {
            return {
              ...c,
              comments: [...c.comments, newComment]
            };
          }
          return c;
        }));
        success('Comment Posted', 'Successfully posted your comment to the metropolitan forum dashboard.');
      } else {
        error('Post Denied', 'Social commentary was filtered by the portal safety gateway.');
      }
    } catch (err) {
      console.error('Submitting comment failed:', err);
      error('Comment Failed', 'Server error. Comment could not be recorded.');
    }
  };

  // 7. Conversational Chatbot Assistant endpoint integration (Gemini / Offline simulator)
  const handleSendChatbotMessage = async (logs: ChatMessage[]): Promise<string> => {
    const res = await fetch('/api/chatbot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: logs })
    });
    if (!res.ok) {
      throw new Error('Chatbot encountered a response generation loop.');
    }
    const data = await res.json();
    return data.text;
  };

  const handleSelectCoordinates = (coords: { lat: number; lng: number; address: string; city: string }) => {
    setPrefilledCoords(coords);
    // Auto tilt Citizen role when pinning coordinates
    if (currentRole !== 'citizen') {
      setCurrentRole('citizen');
    }
  };

  // Calculate metrics for dynamic bento badges
  const totalReportsCount = complaints.length;
  const activeRepairsCount = complaints.filter(c => c.status !== 'repaired' && c.status !== 'rejected').length;
  const closedRepairsCount = complaints.filter(c => c.status === 'repaired').length;
  const activeCrewsCount = contractors.reduce((acc, curr) => acc + (curr.activeCount > 0 ? 1 : 0), 0);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans selection:bg-orange-500 selection:text-white" id="margakshat-applet-root">
      
      {/* Bento Grid Header with Orange Decorated AI Flag */}
      <header className="max-w-7xl mx-auto px-4 pt-6 pb-2" id="margakshat-header">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/60 pb-5">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Margakshat<span className="text-orange-500 underline decoration-4 underline-offset-4 ml-1">AI</span>
            </h1>
            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider">
              {t('slogan')}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />

            <div className="bg-white px-4 py-2 rounded-2xl shadow-xs border border-slate-200 flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="text-xs font-bold text-slate-700">{activeRepairsCount} {t('activeRepairs')}</span>
            </div>
            
            <div className="bg-slate-900 px-5 py-2.5 rounded-2xl text-white font-bold text-xs flex items-center shadow-lg hover:bg-slate-800 transition-colors">
              <span className="uppercase tracking-wider">
                {currentRole === 'citizen' ? t('citizenPortal') : currentRole === 'official' ? t('municipalInspector') : t('contractorSpace')}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 py-4" id="margakshat-workspace">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20 text-slate-500 space-y-3">
            <div className="h-6 w-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold font-mono tracking-widest text-slate-600">BOOTING MARGAKSHAT CORE ASSETS...</span>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Horizontal Workflow role controller toggle */}
            <RoleSelector currentRole={currentRole} onRoleChange={(role) => setCurrentRole(role)} />

            {/* Bento Grid Core Statistics Panel */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4" id="bento-stats-panel">
              
              {/* Avg Repair Time Block (Orange Card) */}
              <div className="md:col-span-4 bento-card-orange p-6 text-white flex flex-col justify-between min-h-[140px] shadow-sm transform hover:scale-[1.01] transition-all">
                <div>
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider font-mono">{t('kpiEfficiency')}</span>
                  <p className="text-sm font-bold uppercase tracking-widest opacity-90 mt-2">{t('avgPavingTime')}</p>
                </div>
                <div className="flex items-end gap-2 mt-4">
                  <h2 className="text-5xl font-black tracking-tight font-mono">3.2</h2>
                  <span className="text-base font-extrabold mb-1 pb-1">{t('daysTarget')}</span>
                </div>
              </div>

              {/* YOLOv8 Detection Preview Block (Slate Dark Card) */}
              <div className="md:col-span-5 bento-card-dark p-6 relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm transform hover:scale-[1.01] transition-all">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl pointer-events-none"></div>
                
                <div className="flex justify-between items-start">
                  <span className="bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded tracking-wider uppercase font-mono">
                    YOLOv8 + OpenCV
                  </span>
                  <span className="text-slate-400 text-[10px] font-mono font-bold">{t('confidenceLabel')}: 94%</span>
                </div>
                
                <div className="mt-3">
                  <h4 className="text-sm font-extrabold text-white">{t('aiPipeline')}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">Edge contrast enhancement, Gaussian blur filter & custom neural tensor bounding boxes.</p>
                </div>

                <div className="flex gap-2 items-center text-[10px] font-mono text-emerald-400 mt-2 font-bold animate-pulse">
                  <span className="h-2 w-2 rounded-full bg-emerald-450" />
                  <span>{t('gridCoordinatesOk')}</span>
                </div>
              </div>

              {/* Resolution Rate (Indigo Gradient) */}
              <div className="md:col-span-3 bento-card-gradient p-6 text-white flex flex-col justify-between min-h-[140px] shadow-sm transform hover:scale-[1.01] transition-all">
                <div>
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider font-mono">{t('crewsRating')}</span>
                  <p className="text-sm font-bold uppercase tracking-widest opacity-90 mt-2">{t('pavementFixIndex')}</p>
                </div>
                
                <div className="mt-2 font-mono">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-2xl font-black text-white">
                      {totalReportsCount > 0 ? ((closedRepairsCount / totalReportsCount) * 100).toFixed(1) : '98.4'}%
                    </span>
                    <span className="text-[9px] font-mono text-indigo-200">{t('resolved')} ({closedRepairsCount}/{totalReportsCount})</span>
                  </div>
                  <div className="w-full bg-indigo-950/50 h-2 rounded-full overflow-hidden animate-pulse">
                    <div 
                      className="bg-emerald-400 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${totalReportsCount > 0 ? (closedRepairsCount / totalReportsCount) * 100 : 98.4}%` }}
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Split Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="twin-scaffolding-interface">
              
              {/* Left Column Workspace - Actions, Forms & Portal states (Span 5) */}
              <div className="lg:col-span-5 space-y-6" id="action-workspace-column">
                
                {currentRole === 'citizen' && (
                  <div className="space-y-6" id="citizen-interactive-suite">
                    <ComplaintForm 
                      onAddComplaint={handleAddComplaint} 
                      prefilledCoords={prefilledCoords} 
                    />
                    <ChatbotSection onSendMessage={handleSendChatbotMessage} />
                  </div>
                )}

                {currentRole === 'official' && (
                  <AdminPortal
                    complaints={complaints}
                    contractors={contractors}
                    onVerifyComplaint={handleVerifyComplaint}
                    onAssignContractor={handleAssignContractor}
                    onSelectComplaint={(id) => setSelectedComplaintId(id)}
                  />
                )}

                {currentRole === 'contractor' && (
                  <ContractorPortal
                    complaints={complaints}
                    contractors={contractors}
                    onUpdateStatus={handleUpdateStatus}
                    onSelectComplaint={(id) => setSelectedComplaintId(id)}
                  />
                )}

              </div>

              {/* Right Column Workspace - GIS mapping Heatmaps & Forum threads (Span 7) */}
              <div className="lg:col-span-7 space-y-6" id="gis-forum-column">
                
                <div className="h-auto" id="gis-mapping-drawer">
                  <GisMap
                    complaints={complaints}
                    selectedId={selectedComplaintId}
                    onSelectComplaint={(id) => setSelectedComplaintId(id)}
                    onSelectCoordinates={handleSelectCoordinates}
                  />
                </div>

                <div id="forum-discussions-drawer">
                  <ForumSection
                    complaints={complaints}
                    selectedComplaintId={selectedComplaintId}
                    onUpvoteComplaint={handleUpvoteComplaint}
                    onAddComment={handleAddComment}
                    onSelectComplaint={(id) => setSelectedComplaintId(id)}
                  />
                </div>

              </div>

            </div>

          </div>
        )}
      </main>

      {/* Modern Bento Flat Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-10" id="margakshat-footer">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-3">
          <div className="flex justify-center items-center gap-1.5 text-slate-800">
            <Shield className="h-4 w-4 text-orange-500" />
            <span className="font-extrabold text-xs font-mono tracking-widest text-slate-900 uppercase">MARGAKSHAT ECOSYSTEMS</span>
          </div>
          <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed font-medium">
            Margakshat transforms traditional road complaint systems into a data-driven, AI-validated, and real-time smart governance solution, helping cities improve road safety, transparency, and repair efficiency.
          </p>
          <div className="text-[10px] text-slate-400 font-mono font-semibold">
            © 2026 Margakshat Smart Governance Hub • All Rights Reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}
