import React, { useState, useEffect, useRef } from 'react';
import { MapPin, AlertTriangle, Flame, Layers, Globe, Compass, Crosshair, Map as MapIcon } from 'lucide-react';
import { Complaint } from '../types';

interface GisMapProps {
  complaints: Complaint[];
  selectedId: string | null;
  onSelectComplaint: (id: string) => void;
  onSelectCoordinates?: (coords: { lat: number; lng: number; address: string; city: string }) => void;
}

export type GPSAccuracyMode = 'rtk' | 'standard' | 'low';

export default function GisMap({
  complaints,
  selectedId,
  onSelectComplaint,
  onSelectCoordinates
}: GisMapProps) {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<Complaint | null>(null);
  const [pinMode, setPinMode] = useState(false);
  const [customPin, setCustomPin] = useState<{ lat: number; lng: number } | null>(null);
  
  // Custom states matching user requirements
  const [mapMode, setMapMode] = useState<'standard' | 'satellite'>('satellite');
  const [accuracyMode, setAccuracyMode] = useState<GPSAccuracyMode>('rtk');
  const [scanBeamY, setScanBeamY] = useState(0);

  // Toggle between high-precision real word Earth maps & styled vector fallback maps
  const [mapEngineType, setMapEngineType] = useState<'real' | 'vector'>('real');
  
  // Leaflet integration states
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [leafletError, setLeafletError] = useState(false);

  const vectorMapRef = useRef<HTMLDivElement>(null);
  const leafletContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapInstance = useRef<any>(null);
  const markersLayerGroup = useRef<any>(null);
  const customPinMarker = useRef<any>(null);
  const accuracyRadiusCircle = useRef<any>(null);
  const heatCirclesGroup = useRef<any[]>([]);

  // Bounds for Parbhani, Maharashtra area:
  // Lat: 19.2400 => 19.2850
  // Lng: 76.7500 => 76.8000
  const latMin = 19.2400;
  const latMax = 19.2850;
  const lngMin = 76.7500;
  const lngMax = 76.8000;

  // Real-time animated scanning bar for "AI satellite" radar feel
  useEffect(() => {
    const interval = setInterval(() => {
      setScanBeamY((prev) => (prev >= 100 ? 0 : prev + 0.4));
    }, 40);
    return () => clearInterval(interval);
  }, []);

  // Spatial coordinate-to-screen percentage converter for VectorFallback Map
  const getXY = (lat: number, lng: number) => {
    const x = ((lng - lngMin) / (lngMax - lngMin)) * 100;
    const y = (1 - (lat - latMin) / (latMax - latMin)) * 100; // inverted Y for screen mapping
    return { x, y };
  };

  // Convert click coordinates to GPS bounds on VectorFallback Map
  const handleVectorMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!vectorMapRef.current) return;
    
    const rect = vectorMapRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    const pctX = clickX / rect.width;
    const pctY = clickY / rect.height;
    
    const clickedLng = lngMin + pctX * (lngMax - lngMin);
    const clickedLat = latMin + (1 - pctY) * (latMax - latMin);
    
    triggerCoordinatesCapture(clickedLat, clickedLng);
  };

  // Common Address generator for Parbhani locations
  const triggerCoordinatesCapture = (lat: number, lng: number) => {
    const pbStreets = [
      'Station Road', 'Basmat Road', 'Gangakhed Road', 'Jintur Road', 
      'Subhash Road', 'Kalyan Road', 'Dargah Road', 'Pedgaon Road'
    ];
    const pbIntersections = [
      'Shivaji Chowk', 'Kranti Chowk', 'Zilla Parishad Circle', 
      'Gandhi Park Chowk', 'Karanji Chowk', 'Railway Station Gate', 
      'Vidyapeeth Campus crossing', 'Collector Office block'
    ];
    
    const randomStreet = pbStreets[Math.floor((lat * 1000) % pbStreets.length)];
    const randomCross = pbIntersections[Math.floor((lng * 1000) % pbIntersections.length)];
    const estimatedAddress = `${Math.floor(((lat + lng) * 10000) % 200) + 12}, ${randomStreet}, near ${randomCross}`;

    setCustomPin({ lat, lng });
    
    if (onSelectCoordinates) {
      onSelectCoordinates({
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        address: estimatedAddress,
        city: 'Parbhani'
      });
    }
  };

  // Get Accuracy Radius based on active selection
  const getAccuracyDetail = () => {
    switch (accuracyMode) {
      case 'rtk':
        return { value: 1.2, radiusPx: 25, meters: 15, label: 'RTK Sub-Meter', color: 'border-cyan-400 bg-cyan-400/10' };
      case 'standard':
        return { value: 4.8, radiusPx: 55, meters: 65, label: 'Dual-Band GPS', color: 'border-amber-400 bg-amber-400/8' };
      case 'low':
        return { value: 18.5, radiusPx: 120, meters: 220, label: 'Cellular Triage', color: 'border-orange-500 bg-orange-500/5' };
    }
  };

  const accuracyData = getAccuracyDetail();

  // Load Leaflet dynamically on mount so it runs fully client-side without API boundaries
  useEffect(() => {
    if (mapEngineType !== 'real') return;
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    // Insert stylesheet
    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(cssLink);

    // Insert script
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      setLeafletLoaded(true);
    };
    script.onerror = () => {
      setLeafletError(true);
    };
    document.head.appendChild(script);
  }, [mapEngineType]);

  // Leaflet Map Initializer
  useEffect(() => {
    if (!leafletLoaded || !leafletContainerRef.current || mapEngineType !== 'real') return;
    const L = (window as any).L;
    if (!L) return;

    // Center map on Parbhani, Maharashtra
    const defaultLat = 19.2608;
    const defaultLng = 76.7748;

    const map = L.map(leafletContainerRef.current, {
      center: [defaultLat, defaultLng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Setup base tiles
    const roadLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    });

    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    });

    if (mapMode === 'satellite') {
      satelliteLayer.addTo(map);
    } else {
      roadLayer.addTo(map);
    }

    leafletMapInstance.current = map;
    (map as any)._roadLayer = roadLayer;
    (map as any)._satelliteLayer = satelliteLayer;

    // Create marker group
    markersLayerGroup.current = L.layerGroup().addTo(map);

    // Map Click Interceptor
    map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      // Filter bounds to stay loosely within Parbhani metropolitan sector
      if (lat > 19.20 && lat < 19.32 && lng > 76.70 && lng < 76.85) {
        triggerCoordinatesCapture(lat, lng);
      }
    });

    return () => {
      if (leafletMapInstance.current) {
        leafletMapInstance.current.remove();
        leafletMapInstance.current = null;
      }
    };
  }, [leafletLoaded, mapEngineType]);

  // Update base tiles dynamically when user changes mapMode
  useEffect(() => {
    const map = leafletMapInstance.current;
    if (!map) return;

    if (mapMode === 'satellite') {
      if (map.hasLayer(map._roadLayer)) {
        map.removeLayer(map._roadLayer);
      }
      map._satelliteLayer.addTo(map);
    } else {
      if (map.hasLayer(map._satelliteLayer)) {
        map.removeLayer(map._satelliteLayer);
      }
      map._roadLayer.addTo(map);
    }
  }, [mapMode]);

  // Synchronize complaints markers & heatmap circles on the live map
  useEffect(() => {
    const map = leafletMapInstance.current;
    const group = markersLayerGroup.current;
    if (!map || !group) return;
    const L = (window as any).L;
    if (!L) return;

    // Clear old visual sets
    group.clearLayers();
    heatCirclesGroup.current.forEach(c => map.removeLayer(c));
    heatCirclesGroup.current = [];

    // Redraw Heatmap components
    if (showHeatmap) {
      complaints.forEach((comp) => {
        if (comp.status === 'repaired') return;
        const radiusMeters = comp.severity * 25 + 50;

        const circle = L.circle([comp.location.lat, comp.location.lng], {
          radius: radiusMeters,
          fillColor: '#f97316', // tailwind orange-500
          fillOpacity: 0.38,
          stroke: false,
          interactive: false
        }).addTo(map);

        heatCirclesGroup.current.push(circle);
      });
    }

    // Place high-contrast markers
    complaints.forEach((comp) => {
      let bgPin = '#ef4444'; // Pending: Red
      if (comp.status === 'verified') bgPin = '#f97316'; // Verified: Orange
      else if (comp.status === 'assigned' || comp.status === 'in_progress') bgPin = '#fbbf24'; // Active Crew: Amber
      else if (comp.status === 'repaired') bgPin = '#10b981'; // Repaired: Emerald

      const isSelected = selectedId === comp.id;

      const markerHtml = `
        <div class="relative flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2">
          ${comp.severity >= 8 && comp.status !== 'repaired' ? `
            <div class="absolute rounded-full bg-rose-500 animate-ping opacity-35" style="width: 28px; height: 28px;"></div>
          ` : ''}
          <div class="rounded-full shadow-lg border-2 border-white flex items-center justify-center text-white transition-all duration-300 ${isSelected ? 'scale-125 ring-2 ring-orange-500 ring-offset-1' : 'hover:scale-110'}" 
               style="background-color: ${bgPin}; width: ${isSelected ? '24px' : '20px'}; height: ${isSelected ? '24px' : '20px'};">
            ${comp.damageType === 'pothole' ? `
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              </svg>
            ` : `
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            `}
          </div>
        </div>
      `;

      const icon = L.divIcon({
        html: markerHtml,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([comp.location.lat, comp.location.lng], { icon })
        .on('click', (e: any) => {
          L.DomEvent.stopPropagation(e);
          onSelectComplaint(comp.id);
        })
        .on('mouseover', () => {
          setHoveredItem(comp);
        })
        .on('mouseout', () => {
          setHoveredItem(null);
        })
        .addTo(group);
    });

    // Autocenter selected item on Map
    if (selectedId) {
      const active = complaints.find(c => c.id === selectedId);
      if (active) {
        map.setView([active.location.lat, active.location.lng], map.getZoom() || 14, { animate: true });
      }
    }
  }, [complaints, selectedId, showHeatmap, leafletLoaded, mapEngineType]);

  // Synchronize accuracy indicator lines & pinpoint locations on Leaflet
  useEffect(() => {
    const map = leafletMapInstance.current;
    if (!map) return;
    const L = (window as any).L;
    if (!L) return;

    // Remove accuracy rings
    if (accuracyRadiusCircle.current) {
      map.removeLayer(accuracyRadiusCircle.current);
      accuracyRadiusCircle.current = null;
    }

    // Remove custom marker pin
    if (customPinMarker.current) {
      map.removeLayer(customPinMarker.current);
      customPinMarker.current = null;
    }

    // Draw accuracy ring for selected complaints
    if (selectedId && !customPin) {
      const activeComp = complaints.find(c => c.id === selectedId);
      if (activeComp) {
        let radiusMeters = 15;
        let ringColor = '#22d3ee'; // cyan
        if (accuracyMode === 'standard') {
          radiusMeters = 65;
          ringColor = '#fbbf24'; // amber
        } else if (accuracyMode === 'low') {
          radiusMeters = 220;
          ringColor = '#f97316'; // orange
        }

        accuracyRadiusCircle.current = L.circle([activeComp.location.lat, activeComp.location.lng], {
          radius: radiusMeters,
          color: ringColor,
          dashArray: '5, 5',
          weight: 2.5,
          fillColor: ringColor,
          fillOpacity: 0.12
        }).addTo(map);
      }
    }

    // Draw accuracy ring & tracker tag at custom pins
    if (customPin) {
      let radiusMeters = 15;
      let ringColor = '#22d3ee';
      if (accuracyMode === 'standard') {
        radiusMeters = 65;
        ringColor = '#fbbf24';
      } else if (accuracyMode === 'low') {
        radiusMeters = 220;
        ringColor = '#f97316';
      }

      accuracyRadiusCircle.current = L.circle([customPin.lat, customPin.lng], {
        radius: radiusMeters,
        color: ringColor,
        dashArray: '5, 5',
        weight: 2.5,
        fillColor: ringColor,
        fillOpacity: 0.12
      }).addTo(map);

      const customPinHtml = `
        <div class="flex items-center gap-1 bg-orange-600 border border-orange-300 text-white font-mono text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-lg transform -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
          <span class="h-1.5 w-1.5 bg-white rounded-full animate-ping"></span>
          🎯 PIN FIX (±${accuracyData.value}m)
        </div>
      `;

      const customIcon = L.divIcon({
        html: customPinHtml,
        className: '',
        iconSize: [110, 24],
        iconAnchor: [55, 12]
      });

      customPinMarker.current = L.marker([customPin.lat, customPin.lng], { icon: customIcon }).addTo(map);
      map.setView([customPin.lat, customPin.lng], map.getZoom() || 14, { animate: true });
    }
  }, [customPin, selectedId, accuracyMode, leafletLoaded, mapEngineType]);

  // Standard Vector fallback art
  const renderVectorArt = () => {
    const isSat = mapMode === 'satellite';
    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none select-none transition-all duration-700" xmlns="http://www.w3.org/2000/svg">
        {isSat ? (
          <>
            {/* VNMKV Agricultural Bounds */}
            <rect x="2%" y="2%" width="32%" height="45%" rx="12" fill="#0c2314" opacity="0.6" className="stroke-emerald-950 stroke-1 stroke-dasharray-[3_3]" />
            <text x="4%" y="10%" fill="#10b981" fontSize="9" className="font-mono font-bold tracking-wider opacity-65">
              VNMKV AGRI RESEARCH FARM
            </text>
            
            <line x1="12%" y1="2%" x2="12%" y2="47%" stroke="#065f46" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="22%" y1="2%" x2="22%" y2="47%" stroke="#065f46" strokeWidth="1" strokeDasharray="2 2" />
            
            {/* Industrial Blocks */}
            <rect x="75%" y="45%" width="22%" height="35%" rx="8" fill="#141923" opacity="0.75" className="stroke-slate-800/40" />
            <text x="77%" y="50%" fill="#94a3b8" fontSize="8" className="font-mono font-bold opacity-60">
              INDUSTRIAL BELT
            </text>

            <path d="M 45 40 Q 55 35 65 42 L 68 55 Q 52 62 42 50 Z" className="fill-slate-800/50 stroke-slate-700/30" />
            <text x="48%" y="46%" fill="#cbd5e1" fontSize="9" className="font-mono font-bold tracking-tight opacity-55">
              SHIVAJI NAGAR RESIDENTIAL
            </text>

            {/* Pingalagad River Stream */}
            <path d="M 0 95 Q 25 85 45 90 T 80 92 T 100 87" fill="none" stroke="#0369a1" strokeWidth="3" opacity="0.5" />
            
            {/* Railway Track */}
            <g opacity="0.4">
              <line x1="0%" y1="65%" x2="100%" y2="65%" stroke="#475569" strokeWidth="2" />
              <line x1="0%" y1="65%" x2="100%" y2="65%" stroke="white" strokeWidth="1" strokeDasharray="3 3" />
            </g>

            {/* Major roads */}
            <g stroke="#1e293b" strokeLinecap="round" opacity="0.75">
              <line x1="34%" y1="0%" x2="34%" y2="100%" strokeWidth="4" />
              <line x1="0%" y1="52%" x2="100%" y2="52%" strokeWidth="4" />
              <line x1="34%" y1="52%" x2="70%" y2="85%" strokeWidth="3" />
            </g>
          </>
        ) : (
          <>
            {/* Grid Line Coordinates */}
            <g stroke="rgba(255,255,255,0.06)" strokeWidth="0.5">
              <line x1="20%" y1="0%" x2="20%" y2="100%" />
              <line x1="40%" y1="0%" x2="40%" y2="100%" />
              <line x1="60%" y1="0%" x2="60%" y2="100%" />
              <line x1="80%" y1="0%" x2="80%" y2="100%" />
            </g>

            <g stroke="rgba(251,146,60,0.15)" strokeWidth="2.5" strokeLinecap="round">
              <line x1="34%" y1="0%" x2="34%" y2="100%" />
              <line x1="0%" y1="52%" x2="100%" y2="52%" />
              <line x1="34%" y1="52%" x2="70%" y2="85%" />
            </g>
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 h-full flex flex-col" id="gis-workspace">
      {/* Header Controls */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] bg-orange-650 text-white font-extrabold px-1.5 py-0.5 rounded-md font-mono uppercase tracking-wider">
              Parbhani Live Tracker
            </span>
            <span className="text-[9px] bg-emerald-650 text-white font-extrabold px-1.5 py-0.5 rounded-md font-mono uppercase tracking-wider flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-white rounded-full animate-ping" />
              🛰️ Real GPS Core
            </span>
          </div>
          <h3 className="font-extrabold text-slate-900 text-base tracking-tight flex items-center gap-1.5 mt-1" id="gis-map-title">
            <Layers className="h-4.5 w-4.5 text-orange-500" />
            Metropolitan Pavement GIS Live Index
          </h3>
          <p className="text-xs text-slate-500 font-medium">High-resolution earth mapping on live Parbhani Sector</p>
        </div>
        
        {/* Interactive Controls Panel */}
        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto text-[11px]" id="gis-map-controls">
          
          {/* Map Engine Toggle */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 mr-1.5">
            <button
              onClick={() => {
                setMapEngineType('real');
                setCustomPin(null);
              }}
              className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                mapEngineType === 'real' 
                  ? 'bg-orange-600 text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Real Earth
            </button>
            <button
              onClick={() => {
                setMapEngineType('vector');
                setCustomPin(null);
              }}
              className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                mapEngineType === 'vector' 
                  ? 'bg-slate-900 text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Vector
            </button>
          </div>

          {/* Map Style Mode Switcher */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setMapMode('standard')}
              className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                mapMode === 'standard' 
                  ? 'bg-white text-slate-900 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🗺️ Standard
            </button>
            <button
              onClick={() => setMapMode('satellite')}
              className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                mapMode === 'satellite' 
                  ? 'bg-slate-950 text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🛰️ Satellite
            </button>
          </div>

          {/* GPS Accuracy Selection */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 items-center gap-0.5">
            <span className="text-[10px] text-slate-500 px-0.5 font-bold uppercase font-mono">Accuracy:</span>
            <button
              onClick={() => setAccuracyMode('rtk')}
              className={`px-1.5 py-0.5 rounded-lg font-extrabold font-mono transition-all cursor-pointer ${
                accuracyMode === 'rtk' 
                  ? 'bg-cyan-500 text-white' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Real-Time Kinematic DGPS"
            >
              RTK
            </button>
            <button
              onClick={() => setAccuracyMode('standard')}
              className={`px-1.5 py-0.5 rounded-lg font-extrabold font-mono transition-all cursor-pointer ${
                accuracyMode === 'standard' 
                  ? 'bg-amber-500 text-white' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Dual-Band GPS"
            >
              GPS
            </button>
            <button
              onClick={() => setAccuracyMode('low')}
              className={`px-1.5 py-0.5 rounded-lg font-extrabold font-mono transition-all cursor-pointer ${
                accuracyMode === 'low' 
                  ? 'bg-orange-500 text-white' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Cellular Triangulation"
            >
              Cell
            </button>
          </div>

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-2.5 py-1 font-bold rounded-xl cursor-pointer transition-all flex items-center gap-1 ${
              showHeatmap
                ? 'bg-orange-100 text-orange-900 border border-orange-200'
                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
            id="heatmap-toggle-btn"
          >
            <Flame className={`h-3.5 w-3.5 ${showHeatmap ? 'animate-pulse text-orange-500' : ''}`} />
            {showHeatmap ? 'No Heat' : 'Heat'}
          </button>

          <button
            onClick={() => {
              setPinMode(!pinMode);
              if (pinMode) setCustomPin(null);
            }}
            className={`px-2.5 py-1 font-bold rounded-xl cursor-pointer transition-all ${
              pinMode
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
            id="pin-mode-btn"
          >
            {pinMode ? '📍 Map Click' : '🎯 Pin'}
          </button>
        </div>
      </div>

      {/* Interactive Map Surface */}
      <div className={`flex-1 min-h-[410px] relative rounded-2xl overflow-hidden border transition-all duration-75 select-none ${
        mapMode === 'satellite' 
          ? 'bg-[#06140e] border-emerald-950 shadow-inner' 
          : 'bg-slate-950 border-slate-800'
      }`}>
        
        {/* Underlay textures in vector mode */}
        {mapEngineType === 'vector' && mapMode === 'satellite' && (
          <div className="absolute inset-0 pointer-events-none opacity-[0.25] bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-teal-900 via-[#0a2012] to-emerald-950" />
        )}

        {/* Global grid background points */}
        <div className={`absolute inset-0 opacity-[0.08] pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]`} />
        
        {/* Mode 1: REAL WORLD INTERACTIVE EARTH MAP */}
        {mapEngineType === 'real' ? (
          <div className="absolute inset-0 z-0">
            {leafletError ? (
              <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                <AlertTriangle className="h-10 w-10 text-orange-500 mb-2" />
                <h4 className="font-bold text-white mb-1">Leaflet Load Blocked</h4>
                <p className="text-xs max-w-sm">Unable to contact the open-street tile engine. Switch to "Vector Style" for local simulated testing.</p>
              </div>
            ) : !leafletLoaded ? (
              <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-2">
                <div className="h-5 w-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                <span className="text-[10px] font-mono tracking-widest uppercase">Syncing Parbhani Earth Coordinates...</span>
              </div>
            ) : null}
            <div ref={leafletContainerRef} className="w-full h-full" style={{ minHeight: '410px' }} />
          </div>
        ) : (
          /* Mode 2: VECTOR DECORATION FALLBACK MAP */
          <>
            {renderVectorArt()}
            
            {/* Interactive Interception Box for simulated map clicks */}
            <div 
              ref={vectorMapRef}
              onClick={handleVectorMapClick}
              className={`absolute inset-0 z-10 ${pinMode ? 'cursor-crosshair' : 'cursor-default'}`}
            />

            {/* Dynamic Satellite continuous scanning sweep bar */}
            {mapMode === 'satellite' && (
              <div 
                className="absolute left-0 w-full h-[1.5px] bg-emerald-400/35 pointer-events-none mix-blend-screen shadow-[0_0_8px_#34d399] z-10"
                style={{ top: `${scanBeamY}%` }}
              />
            )}

            {/* Simulated Heatmap overlay */}
            {showHeatmap && (
              <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70 z-10">
                {complaints.map((comp) => {
                  if (comp.status === 'repaired') return null;
                  const { x, y } = getXY(comp.location.lat, comp.location.lng);
                  const intensityWidth = comp.severity * 6 + 18; 
                  return (
                    <div
                      key={`heat-${comp.id}`}
                      className="absolute rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 animate-pulse"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${intensityWidth * 2}px`,
                        height: `${intensityWidth * 2}px`,
                        background: `radial-gradient(circle, rgba(239,68,68,0.75) 0%, rgba(249,115,22,0.25) 50%, rgba(0,0,0,0) 100%)`
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* Visual GPS Accuracy ring around selected vector files */}
            {complaints.map((comp) => {
              const isSelected = selectedId === comp.id;
              if (!isSelected) return null;
              const { x, y } = getXY(comp.location.lat, comp.location.lng);
              return (
                <div
                  key={`selected-accuracy-ring-${comp.id}`}
                  className={`absolute border-2 border-dashed ${accuracyData.color} rounded-full pointer-events-none z-10 transform -translate-x-1/2 -translate-y-1/2 animate-pulse`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${accuracyData.radiusPx * 2}px`,
                    height: `${accuracyData.radiusPx * 2}px`
                  }}
                >
                  <span className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-[8px] font-mono whitespace-nowrap bg-slate-900 border border-slate-700 px-1 py-0.5 rounded text-cyan-400 font-bold opacity-80">
                    ±{accuracyData.value}m Precision Circle
                  </span>
                </div>
              );
            })}

            {/* Simulated Pins */}
            {complaints.map((comp) => {
              const { x, y } = getXY(comp.location.lat, comp.location.lng);
              const isSelected = selectedId === comp.id;
              
              let bgPin = 'bg-rose-500';
              let borderPin = 'border-rose-300';
              if (comp.status === 'verified') {
                bgPin = 'bg-orange-500';
                borderPin = 'border-orange-300';
              } else if (comp.status === 'assigned' || comp.status === 'in_progress') {
                bgPin = 'bg-amber-400';
                borderPin = 'border-amber-200';
              } else if (comp.status === 'repaired') {
                bgPin = 'bg-emerald-500';
                borderPin = 'border-emerald-300';
              }

              return (
                <div
                  key={comp.id}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all ${
                    isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                  }`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  onMouseEnter={() => setHoveredItem(comp)}
                  onMouseLeave={() => setHoveredItem(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectComplaint(comp.id);
                  }}
                >
                  <div className="relative group cursor-pointer">
                    {comp.severity >= 8 && comp.status !== 'repaired' && (
                      <div className="absolute inset-0 rounded-full bg-rose-500 animate-ping opacity-35 h-5 w-5 -m-0.5" />
                    )}

                    <div className={`p-1.5 rounded-full ${bgPin} border-2 ${borderPin} shadow-md`}>
                      {comp.damageType === 'pothole' ? (
                        <AlertTriangle className="h-3 w-3 text-white" />
                      ) : (
                        <MapPin className="h-3 w-3 text-white" />
                      )}
                    </div>

                    {isSelected && (
                      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white text-slate-900 border border-slate-300 rounded shadow-lg px-2 py-0.5 text-[9px] font-bold whitespace-nowrap z-30">
                        ID: {comp.id}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Custom Pin drop representation on vector map layout */}
            {customPin && (
              <>
                <div 
                  className="absolute pointer-events-none border border-cyan-400/40 opacity-75 transform -translate-x-1/2 -translate-y-1/2 z-25"
                  style={{
                    left: `${getXY(customPin.lat, customPin.lng).x}%`,
                    top: `${getXY(customPin.lat, customPin.lng).y}%`,
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%'
                  }}
                />
                <div 
                  className="absolute pointer-events-none border-t border-cyan-300/60 w-32 transform -translate-x-1/2 -translate-y-1/2 z-25"
                  style={{
                    left: `${getXY(customPin.lat, customPin.lng).x}%`,
                    top: `${getXY(customPin.lat, customPin.lng).y}%`
                  }}
                />
                <div 
                  className="absolute pointer-events-none border-l border-cyan-300/60 h-32 transform -translate-x-1/2 -translate-y-1/2 z-25"
                  style={{
                    left: `${getXY(customPin.lat, customPin.lng).x}%`,
                    top: `${getXY(customPin.lat, customPin.lng).y}%`
                  }}
                />

                <div
                  className={`absolute border border-cyan-400 rounded-full bg-cyan-500/10 pointer-events-none z-20 transform -translate-x-1/2 -translate-y-1/2 animate-pulse`}
                  style={{
                    left: `${getXY(customPin.lat, customPin.lng).x}%`,
                    top: `${getXY(customPin.lat, customPin.lng).y}%`,
                    width: `${accuracyData.radiusPx * 2}px`,
                    height: `${accuracyData.radiusPx * 2}px`
                  }}
                />

                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-30 scale-125 animate-bounce shadow-md"
                  style={{
                    left: `${getXY(customPin.lat, customPin.lng).x}%`,
                    top: `${getXY(customPin.lat, customPin.lng).y}%`
                  }}
                >
                  <div className="p-1 px-2.5 rounded-full bg-orange-600 border border-orange-300 shadow-lg flex items-center gap-1.5">
                    <Crosshair className="h-3 w-3 text-white animate-spin [animation-duration:6s]" />
                    <span className="text-[9px] text-white font-extrabold font-mono uppercase tracking-wider">
                      ±{accuracyData.value}m FIX
                    </span>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Global absolute overlay labels for region & precision */}
        <div className="absolute bottom-2 left-3 bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[9px] font-mono text-slate-350 pointer-events-none space-y-0.5 z-20">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <Globe className="h-3 w-3 text-emerald-400" />
            <span>REGION: PARBHANI MH, IN</span>
          </div>
          <div>BOUNDS: {latMin.toFixed(4)}N - {latMax.toFixed(4)}N | {lngMin.toFixed(4)}E - {lngMax.toFixed(4)}E</div>
          <div className="text-cyan-400 font-extrabold">ACCURACY RATING: {accuracyData.label} (±{accuracyData.value}m)</div>
        </div>

        <div className="absolute top-2 right-3 pointer-events-none bg-slate-900/80 border border-slate-800 rounded px-2 py-1 text-[9px] font-mono text-emerald-400 flex items-center gap-1 z-20">
          <Compass className="h-3.5 w-3.5 animate-spin [animation-duration:10s]" />
          HD GPS FIX
        </div>

        {/* Floating tooltip hover context drawer */}
        {hoveredItem && (
          <div
            className="absolute z-40 bg-slate-900/95 border border-slate-800 text-slate-100 rounded-2xl p-4 shadow-2xl w-64 text-xs select-none pointer-events-none"
            style={{
              left: `${getXY(hoveredItem.location.lat, hoveredItem.location.lng).x > 70 ? '10%' : 'auto'}`,
              right: `${getXY(hoveredItem.location.lat, hoveredItem.location.lng).x > 70 ? 'auto' : '10%'}`,
              bottom: '12%'
            }}
            id="map-hover-drawer"
          >
            <div className="flex justify-between items-start mb-1.5 gap-2">
              <span className="font-extrabold text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-mono">
                {hoveredItem.id}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider font-mono uppercase ${
                hoveredItem.status === 'repaired'
                  ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/30'
                  : hoveredItem.status === 'pending'
                  ? 'bg-rose-900/40 text-rose-400 border border-rose-500/30'
                  : 'bg-amber-900/40 text-amber-350 border border-amber-500/30'
              }`}>
                {hoveredItem.status.replace('_', ' ')}
              </span>
            </div>
            
            <h4 className="font-extrabold text-white line-clamp-1 mb-1">{hoveredItem.title}</h4>
            <p className="text-[11px] text-slate-350 truncate mb-1.5">{hoveredItem.location.address}</p>
            
            <div className="grid grid-cols-2 gap-2 border-t border-slate-850 pt-2 mt-2 text-[10px] font-mono text-slate-400">
              <div>
                Severity: <span className="text-orange-400 font-extrabold">{hoveredItem.severity}/10</span>
              </div>
              <div>
                Upvotes: <span className="text-white font-extrabold">{hoveredItem.upvotes}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Map Action Guide / Legend */}
      <div className="mt-3 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-wrap gap-x-4 gap-y-1 items-center justify-between text-xs text-slate-500 font-semibold" id="gis-legend-guide">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
            Triage Node
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Active Crew
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Layed Hot-Mix
          </span>
        </div>
        <span className="text-[10.5px] font-mono text-slate-500">
          📍 Stream Latency: <span className="text-emerald-600 font-extrabold">±0.2s</span> | Mode: <span className="text-orange-600 font-extrabold">{mapEngineType.toUpperCase()} EARTH</span>
        </span>
      </div>
    </div>
  );
}
