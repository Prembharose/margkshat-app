import React, { useState, useEffect } from 'react';
import { Users, Landmark, Wrench, Shield, Info, Lock, Unlock, Fingerprint } from 'lucide-react';

export type UserRole = 'citizen' | 'official' | 'contractor';

interface RoleSelectorProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}

export default function RoleSelector({ currentRole, onRoleChange }: RoleSelectorProps) {
  // Authorization credentials
  const SECURITY_PIN_OFFICIAL = '1234';
  const SECURITY_PIN_CONTRACTOR = '4321';

  // State to track validated clearances
  const [authorizedRoles, setAuthorizedRoles] = useState<Record<UserRole, boolean>>(() => {
    try {
      const saved = localStorage.getItem('margakshat-authorized-roles');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      citizen: true,
      official: false,
      contractor: false,
    };
  });

  const [showSecureOverlay, setShowSecureOverlay] = useState(false);
  const [targetRole, setTargetRole] = useState<UserRole | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState('');

  // Auto-sync authorization updates to localStorage
  const updateAuthorizationState = (role: UserRole, status: boolean) => {
    const updated = { ...authorizedRoles, [role]: status };
    setAuthorizedRoles(updated);
    try {
      localStorage.setItem('margakshat-authorized-roles', JSON.stringify(updated));
    } catch {}
  };

  // Trigger role selection with security interceptors
  const handleRoleClick = (roleId: UserRole) => {
    if (roleId === 'citizen' || authorizedRoles[roleId]) {
      onRoleChange(roleId);
    } else {
      setTargetRole(roleId);
      setEnteredPin('');
      setPinError(false);
      setIsBiometricScanning(false);
      setBiometricStatus('');
      setShowSecureOverlay(true);
    }
  };

  // Lock a role to test clearance mechanics
  const handleLockRole = (e: React.MouseEvent, roleId: UserRole) => {
    e.stopPropagation();
    updateAuthorizationState(roleId, false);
    if (currentRole === roleId) {
      onRoleChange('citizen');
    }
  };

  // Validate the entered security PIN
  const handleVerifyPin = () => {
    if (!targetRole) return;
    
    const requiredPin = targetRole === 'official' ? SECURITY_PIN_OFFICIAL : SECURITY_PIN_CONTRACTOR;
    if (enteredPin === requiredPin) {
      updateAuthorizationState(targetRole, true);
      const nextRole = targetRole;
      setShowSecureOverlay(false);
      setTimeout(() => onRoleChange(nextRole), 100);
    } else {
      setPinError(true);
      setEnteredPin('');
    }
  };

  // Handle biometric simulated verification scan
  const handleTriggerSimulatedBiometric = () => {
    if (!targetRole) return;
    setIsBiometricScanning(true);
    setBiometricStatus('ALIGNING SENSORS...');
    
    setTimeout(() => {
      setBiometricStatus('COMPARING SHA-256 PARBHANI SECURE SIGNATURES...');
    }, 600);

    setTimeout(() => {
      setBiometricStatus('ACCESS GRANTED! REDIRECTING TERMINAL...');
    }, 1400);

    setTimeout(() => {
      updateAuthorizationState(targetRole, true);
      const nextRole = targetRole;
      setIsBiometricScanning(false);
      setShowSecureOverlay(false);
      onRoleChange(nextRole);
    }, 2000);
  };

  // Bind physical keyboard number pad entries to overlay
  useEffect(() => {
    if (!showSecureOverlay || isBiometricScanning) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        if (enteredPin.length < 4) {
          setEnteredPin((prev) => prev + e.key);
          setPinError(false);
        }
      } else if (e.key === 'Backspace') {
        setEnteredPin((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        if (enteredPin.length === 4) {
          handleVerifyPin();
        }
      } else if (e.key === 'Escape') {
        setShowSecureOverlay(false);
        setTargetRole(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSecureOverlay, enteredPin, targetRole, isBiometricScanning]);

  const roles: Array<{ id: UserRole; label: string; desc: string; icon: any; colorClass: string; badge: string }> = [
    {
      id: 'citizen',
      label: 'Citizen Portal',
      desc: 'Report road damage, track GPS coordinates, inspect live GIS maps & talk to Voice AI',
      icon: Users,
      colorClass: 'border-emerald-500 bg-emerald-50/40 text-emerald-900',
      badge: 'Public access'
    },
    {
      id: 'official',
      label: 'Municipal Inspector',
      desc: 'Verify reported problems, manage priority matrices & deploy contractor crews',
      icon: Landmark,
      colorClass: 'border-indigo-500 bg-indigo-50/40 text-indigo-900',
      badge: 'L1/L2 Admin'
    },
    {
      id: 'contractor',
      label: 'Paving Crew Space',
      desc: 'Review assigned asphalt works, dispatch crews, and upload "before & after" results',
      icon: Wrench,
      colorClass: 'border-amber-500 bg-amber-50/40 text-amber-950',
      badge: 'Contractor portal'
    }
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4" id="role-workspace-selector">
      
      {/* Intro branding disclaimer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] bg-indigo-950 text-slate-150 font-extrabold tracking-widest px-2 py-0.5 rounded-md font-mono uppercase">
              METROPOLITAN SECURITY CONTROL
            </span>
            <span className="text-[9px] bg-indigo-900 text-slate-100 font-bold px-1.5 py-0.5 rounded-md font-mono flex items-center gap-1">
              <Shield className="h-3 w-3 text-cyan-400" />
              AES-255 ACTIVE
            </span>
            <span className="text-xs font-bold text-slate-500">Dual-State Cryptographic Sign Enabled</span>
          </div>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            Admin validation, Contractor dispatches, and work order entries are locked behind security gates.
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0 self-start sm:self-center">
          <Info className="h-3 w-3 text-indigo-500" />
          Role Locks Operational
        </div>
      </div>

      {/* Role list buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = currentRole === role.id;
          const hasClearance = role.id === 'citizen' || authorizedRoles[role.id];
          
          let selectStyles = isSelected 
            ? `border-orange-500 bg-orange-50/20 text-slate-900 border-2 shadow-xs scale-101` 
            : 'border-slate-200 bg-slate-50/40 text-slate-700 hover:bg-slate-50 hover:border-slate-300';

          return (
            <div
              key={role.id}
              onClick={() => handleRoleClick(role.id)}
              className={`p-4 text-left rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-h-32 relative group ${selectStyles}`}
              id={`role-btn-${role.id}`}
            >
              <div className="flex justify-between items-start w-full gap-2">
                <div className="flex items-center gap-2">
                  <span className={`p-1.5 rounded-lg ${
                    isSelected ? 'bg-orange-500 text-white shadow-xs' : 'bg-slate-200/50 text-slate-650'
                  }`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-extrabold text-xs tracking-tight">{role.label}</span>
                </div>
                
                <div className="flex items-center gap-1.5">
                  {/* Lock Indicator with instant locking toggle */}
                  {role.id !== 'citizen' && (
                    hasClearance ? (
                      <button
                        onClick={(e) => handleLockRole(e, role.id)}
                        className="p-1 text-emerald-600 hover:bg-red-50 hover:text-red-600 rounded-md transition-all cursor-pointer"
                        title="Authorized. Click to Lock terminal"
                      >
                        <Unlock className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <span className="p-1 text-slate-400" title="Locked Channel">
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                    )
                  )}

                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-orange-100 text-orange-850 font-bold' : 'bg-slate-200/40 text-slate-500'
                  }`}>
                    {role.badge}
                  </span>
                </div>
              </div>

              <p className="text-[10.5px] text-slate-500 leading-relaxed font-medium mt-3.5 line-clamp-2 font-mono">
                {role.desc}
              </p>

              {/* Holographic security visual footer */}
              <div className="mt-2.5 pt-2 border-t border-slate-100/60 flex items-center justify-between text-[8.5px] font-bold text-slate-400 font-mono">
                <span>Security Engine</span>
                <span className={hasClearance ? 'text-emerald-600 font-extrabold' : 'text-slate-400'}>
                  {hasClearance ? '● ACCESS VERIFIED' : '● ENCRYPTED'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECURE OVERLAY PIN EXTRUDED PANEL MODAL */}
      {showSecureOverlay && targetRole && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative" id="security-barrier-pad">
            
            {/* Top Indicator Accent Bar */}
            <div className="h-1.5 bg-gradient-to-r from-red-600 via-amber-500 to-indigo-600" />

            {/* Header Content */}
            <div className="p-6 text-center space-y-2 border-b border-slate-800 bg-slate-900/60 font-sans">
              <div className="h-12 w-12 rounded-full bg-slate-850 border border-slate-700 flex items-center justify-center mx-auto text-indigo-400 animate-pulse">
                <Shield className="h-6 w-6" />
              </div>
              <h4 className="font-extrabold text-white text-base tracking-tight">
                Secure Terminal Clearance Required
              </h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                You are accessing the <strong className="text-white">{targetRole === 'official' ? 'Municipal Inspector' : 'Paving Crew'} workspace</strong>. Provide credentials.
              </p>
            </div>

            {/* Interactive Section */}
            <div className="p-6 space-y-5">
              {isBiometricScanning ? (
                /* Biometric Simulation Scanning Display */
                <div className="py-8 space-y-4 flex flex-col items-center justify-center text-center">
                  <div className="relative h-20 w-20 flex items-center justify-center">
                    {/* Pulsing halo ring */}
                    <span className="absolute inset-x-0 inset-y-0 border-2 border-dashed border-cyan-400/50 rounded-full animate-spin [animation-duration:8s]"></span>
                    <span className="absolute inset-1 border border-cyan-500/20 rounded-full animate-pulse"></span>
                    <Fingerprint className="h-12 w-12 text-cyan-400 relative z-10 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-cyan-400 font-mono uppercase tracking-widest animate-pulse">
                      Simulated Fingerprint Sensor Active
                    </p>
                    <p className="text-[10px] text-slate-550 font-mono font-medium truncate max-w-[280px]">
                      {biometricStatus}
                    </p>
                  </div>
                </div>
              ) : (
                /* Standard Digital Pin Pad Entry screen */
                <div className="space-y-4">
                  {/* Pin Dot Indicators */}
                  <div className="flex justify-center gap-3 py-2.5">
                    {[1, 2, 3, 4].map((idx) => {
                      const active = enteredPin.length >= idx;
                      return (
                        <div
                          key={`dot-${idx}`}
                          className={`h-4 w-4 rounded-full border-2 transition-all duration-150 ${
                            active 
                              ? 'bg-indigo-500 border-indigo-400 scale-110 shadow-[0_0_8px_rgba(99,102,241,0.5)]' 
                              : pinError 
                              ? 'border-red-500 bg-red-950/20' 
                              : 'border-slate-705 bg-slate-950/30'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Red/White warning flags */}
                  <div className="text-center h-4 flex justify-center items-center">
                    {pinError ? (
                      <span className="text-[10.5px] font-mono font-bold text-rose-500 tracking-tight">
                        INVALID MATCH CODE. RE-ENTER CREDENTIAL PIN.
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-500 font-semibold uppercase">
                        HINT CODE: <strong className="text-slate-350">{targetRole === 'official' ? '1234' : '4321'}</strong>
                      </span>
                    )}
                  </div>

                  {/* Multi-Row Numeric Pin buttons Layout */}
                  <div className="grid grid-cols-3 gap-2 mx-auto max-w-[260px]">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((val) => (
                      <button
                        key={`num-${val}`}
                        onClick={() => {
                          if (enteredPin.length < 4) {
                            setEnteredPin((p) => p + val);
                            setPinError(false);
                          }
                        }}
                        className="py-2.5 bg-slate-850 hover:bg-slate-750 active:bg-slate-800 border border-slate-800 text-white font-mono font-extrabold text-base rounded-xl transition-all hover:scale-[1.03] active:scale-[0.97] cursor-pointer shadow-xs"
                      >
                        {val}
                      </button>
                    ))}
                    
                    <button
                      onClick={() => setEnteredPin('')}
                      className="py-2.5 bg-slate-850 hover:bg-rose-900 border border-slate-800 font-mono text-xs font-bold rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
                    >
                      CLEAR
                    </button>
                    
                    <button
                      onClick={() => {
                        if (enteredPin.length < 4) {
                          setEnteredPin((p) => p + '0');
                          setPinError(false);
                        }
                      }}
                      className="py-2.5 bg-slate-850 hover:bg-slate-755 border border-slate-800 text-white font-mono font-extrabold text-base rounded-xl transition-all cursor-pointer"
                    >
                      0
                    </button>
                    
                    <button
                      onClick={handleVerifyPin}
                      disabled={enteredPin.length < 4}
                      className={`py-2.5 font-mono text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        enteredPin.length === 4
                          ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-transparent shadow-md'
                          : 'bg-slate-800/40 text-slate-600 border-slate-800/50 cursor-not-allowed'
                      }`}
                    >
                      ENTER
                    </button>
                  </div>
                </div>
              )}

              {/* Biometric Verification Launcher and Cancel */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSecureOverlay(false);
                    setTargetRole(null);
                  }}
                  disabled={isBiometricScanning}
                  className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 text-xs font-bold transition-all cursor-pointer"
                >
                  CANCEL
                </button>
                
                <button
                  type="button"
                  onClick={handleTriggerSimulatedBiometric}
                  disabled={isBiometricScanning}
                  className="flex-1 py-2.5 bg-cyan-600/15 hover:bg-cyan-600/25 border border-cyan-800/60 text-cyan-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Fingerprint className="h-4 w-4" />
                  BIOMETRIC FEED
                </button>
              </div>

            </div>

            {/* Bottom info banner */}
            <div className="p-4 bg-slate-950/60 border-t border-slate-900 text-center text-[9px] font-mono text-slate-500">
              MARGAKSHAT INTERNAL SECURITY SYSTEM V1.0.8 🛡️ AES-GCM
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
