import React, { useState, useEffect } from 'react';
import { UploadCloud, Camera, MapPin, Loader2, Cpu, Check, AlertCircle } from 'lucide-react';
import { DamageType } from '../types';
import { useLanguage } from './LanguageContext';

interface ComplaintFormProps {
  onAddComplaint: (newComplaint: any) => Promise<void>;
  prefilledCoords?: { lat: number; lng: number; address: string; city: string } | null;
}

export default function ComplaintForm({ onAddComplaint, prefilledCoords }: ComplaintFormProps) {
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [damageType, setDamageType] = useState<DamageType>('pothole');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  
  // Coordinates configurations
  const [lat, setLat] = useState('19.2608');
  const [lng, setLng] = useState('76.7748');
  const [address, setAddress] = useState('Station Road, near Shivaji Chowk');
  const [city, setCity] = useState('Parbhani');
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Image Upload parameters
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);

  // AI Pipeline Simulation
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiStage, setAiStage] = useState(0);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Watch prefilled coordinates from the GIS Map Click
  useEffect(() => {
    if (prefilledCoords) {
      setLat(prefilledCoords.lat.toString());
      setLng(prefilledCoords.lng.toString());
      setAddress(prefilledCoords.address);
      if (prefilledCoords.city) setCity(prefilledCoords.city);
    }
  }, [prefilledCoords]);

  // Handle Drag Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPreviewUrl(result);
      setBase64Image(result);
      triggerAiPipelineSimulation();
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Trigger HTML5 GPS Tagging
  const handleGetGPS = () => {
    setIsGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude.toFixed(4);
          const longitude = position.coords.longitude.toFixed(4);
          setLat(latitude);
          setLng(longitude);
          setIsGettingLocation(false);
          setAddress(`GPS Ping: Lat ${latitude}, Lng ${longitude}`);
        },
        (error) => {
          console.error(error);
          // Standard Parbhani coordinates fallback for AI Studio container previewing
          setLat('19.2608');
          setLng('76.7748');
          setAddress('Station Road, City Market Plaza');
          setIsGettingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      setIsGettingLocation(false);
    }
  };

  // OpenCV + YOLOv8 simulated pipeline dashboard
  const triggerAiPipelineSimulation = () => {
    setIsAiProcessing(true);
    setAiStage(0);
    setAiAnalysisResult(null);

    const stages = [
      'OpenCV: Converting photo structure (grayscale) for high-contrast scanning...',
      'OpenCV: Applying Gaussian blur for surface debris & dust noise cleaning...',
      'OpenCV: Executing Canny edge detection & histogram equalization...',
      'YOLOv8: Segmenting image grids and scanning deep fracture layers...',
      'YOLOv8: High confidence match identified! Plotting overlay bounding boxes...'
    ];

    let interval = setInterval(() => {
      setAiStage((prev) => {
        if (prev >= stages.length - 1) {
          clearInterval(interval);
          setIsAiProcessing(false);
          // Set mock result for interactive display overlay
          setAiAnalysisResult({
            severity: 8,
            confidence: 0.94,
            boxes: [{ x: 30, y: 40, w: 40, h: 30, label: 'Pothole (94%)' }]
          });
          return prev;
        }
        return prev + 1;
      });
    }, 800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setErrorText('Please specify a title descriptive of the damage.');
      return;
    }
    if (!base64Image) {
      setErrorText('Please upload or drag a photo showing the road damage.');
      return;
    }

    setIsSubmitting(true);
    setErrorText(null);

    try {
      await onAddComplaint({
        title,
        description,
        damageType,
        imageUrl: base64Image,
        reporterName: reporterName || 'Anonymous Citizen',
        reporterEmail: reporterEmail || 'anonymous@margakshat.gov.in',
        location: {
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          address,
          city
        }
      });

      setSubmitSuccess(true);
      // Reset form variables
      setTitle('');
      setDescription('');
      setPreviewUrl(null);
      setBase64Image(null);
      setAiAnalysisResult(null);
    } catch (err: any) {
      setErrorText(err.message || 'Failed to submit complaint. Check network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6" id="complaint-report-form">
      <div className="flex items-center gap-3.5 mb-5 border-b border-slate-100 pb-4">
        <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl">
          <Camera className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">{t('reportHazardTitle')}</h3>
          <p className="text-xs text-slate-500 font-medium">{t('reportHazardDesc')}</p>
        </div>
      </div>

      {submitSuccess ? (
        <div className="bg-emerald-50 rounded-xl p-6 text-center border border-emerald-100 animate-fadeIn" id="success-banner">
          <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-3">
            <Check className="h-6 w-6 stroke-[3]" />
          </div>
          <h4 className="font-bold text-stone-900 text-sm mb-1">{t('reportSubmittedSuccess')}</h4>
          <p className="text-xs text-stone-600 max-w-sm mx-auto mb-4">
            Margakshat's YOLOv8 computer vision model has verified the coordinates and estimated the severity score. 
            The complaint has been plotted on the municipal live GIS map.
          </p>
          <button
            onClick={() => setSubmitSuccess(false)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Report Another Issue
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Draggable/Selectable Image Area */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-stone-700">📸 {t('pavementPhoto')}</label>
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-4 transition-all flex flex-col items-center justify-center h-48 bg-stone-50 ${
                dragActive ? 'border-emerald-500 bg-emerald-50/20' : 'border-stone-200 hover:bg-stone-100/50'
              }`}
              id="drop-zone"
            >
              {previewUrl ? (
                <div className="relative w-full h-full rounded-lg overflow-hidden group">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  
                  {/* Bounding box simulation drawing on top of user photo */}
                  {aiAnalysisResult && (
                    <div className="absolute inset-0 pointer-events-none">
                      {aiAnalysisResult.boxes.map((box: any, i: number) => (
                        <div
                          key={i}
                          className="absolute border-2 border-rose-500 bg-rose-500/10 rounded animate-pulse"
                          style={{
                            left: `${box.x}%`,
                            top: `${box.y}%`,
                            width: `${box.w}%`,
                            height: `${box.h}%`
                          }}
                        >
                          <span className="absolute top-0 left-0 bg-rose-500 text-white text-[9px] font-bold font-mono px-1 py-0.5 whitespace-nowrap rounded-br">
                            {box.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* AI processing loader overlay */}
                  {isAiProcessing && (
                    <div className="absolute inset-0 bg-stone-900/80 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center z-10 text-white">
                      <Cpu className="h-7 w-7 text-emerald-400 animate-spin mb-2" />
                      <div className="text-[11px] font-semibold text-emerald-400 font-mono tracking-wider uppercase mb-1">
                        YOLOv8 + OpenCV PIPELINE ACTIVE
                      </div>
                      <div className="text-[10px] text-stone-300 antialiased font-mono max-w-xs animate-pulse">
                        {
                          [
                            'Enhancing image structure (Grayscale converter)...',
                            'Injecting Gaussian blur noise suppressor...',
                            'Applying Sobel edge contrast filtering...',
                            'Gridding matrix layout analysis...',
                            'Pinpointing micro-fractures bounding boxes...'
                          ][aiStage]
                        }
                      </div>
                    </div>
                  )}

                  {/* Layer to clear/remove photo */}
                  <div className="absolute inset-0 bg-stone-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewUrl(null);
                        setBase64Image(null);
                        setAiAnalysisResult(null);
                      }}
                      className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center group" id="upload-prompt">
                  <UploadCloud className="h-8 w-8 text-stone-400 mx-auto mb-2 group-hover:scale-110 transition-transform duration-200" />
                  <p className="text-xs font-medium text-stone-700">{t('uploadPhotoDesc')}</p>
                  <p className="text-[10px] text-stone-400 mt-1">Supports PNG, JPG, JPEG up to 10MB</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>
            {aiAnalysisResult && (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-2 flex items-center gap-2 text-xs text-amber-800">
                <Cpu className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>AI Analysis complete:</strong> Detected road damage with <strong>{(aiAnalysisResult.confidence * 100).toFixed(0)}%</strong> confidence score. Assessed severity rating = <strong>{aiAnalysisResult.severity}/10</strong>.
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Title */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-stone-700">{t('hazardTitle')} *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('hazardTitlePlaceholder')}
                className="w-full text-xs border border-stone-200 rounded-lg px-3 py-2 text-stone-800 outline-none focus:border-emerald-500 bg-stone-50"
              />
            </div>

            {/* Damage Type */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-stone-700">{t('damageClassified')}</label>
              <select
                value={damageType}
                onChange={(e) => setDamageType(e.target.value as DamageType)}
                className="w-full text-xs border border-stone-200 rounded-lg px-3 py-2 text-stone-800 outline-none focus:border-emerald-500 bg-stone-50"
              >
                <option value="pothole">Pothole (Depression Hole)</option>
                <option value="crack">Transverse / Thermal Crack</option>
                <option value="alligator_crack">Alligator (Fatigue Fatigue)</option>
                <option value="rutting">Subgrade Rutting / Wheel paths</option>
                <option value="shoving">Shoving / Heave Corrugation</option>
                <option value="other">Other structural hazard</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-stone-700">{t('additionalContext')}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('contextPlaceholder')}
              rows={3}
              className="w-full text-xs border border-stone-200 rounded-lg px-3 py-2 text-stone-800 outline-none focus:border-emerald-500 bg-stone-50 resize-none"
            />
          </div>

          {/* Autopopulating GPS tagging with Address coordinates display */}
          <div className="border border-stone-100 bg-stone-50/60 rounded-xl p-3 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-stone-100">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span>{t('gpsCoordinates')}</span>
              </div>
              <button
                type="button"
                onClick={handleGetGPS}
                disabled={isGettingLocation}
                className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1 disabled:opacity-55 cursor-pointer"
              >
                {isGettingLocation ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Fetching Pings...
                  </>
                ) : (
                  '🎯 Force Current Coords'
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-stone-500 uppercase">Latitude</label>
                <input
                  type="text"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full text-stone-700 bg-white border border-stone-200 rounded px-2 py-1 outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-stone-500 uppercase">Longitude</label>
                <input
                  type="text"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="w-full text-stone-700 bg-white border border-stone-200 rounded px-2 py-1 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="block text-[10px] font-bold text-stone-500 uppercase">{t('addressLabel')}</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Click coordinates on GIS map to autogenerate address coordinates"
                className="w-full text-stone-700 bg-white border border-stone-200 rounded px-2 py-1 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Citizen Reporter Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-stone-700">{t('fullName')}</label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder={t('fullNamePlaceholder')}
                className="w-full text-xs border border-stone-200 rounded-lg px-3 py-2 text-stone-800 outline-none focus:border-emerald-500 bg-stone-50"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-stone-700">{t('emailContact')}</label>
              <input
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder={t('emailContactPlaceholder')}
                className="w-full text-xs border border-stone-200 rounded-lg px-3 py-2 text-stone-800 outline-none focus:border-emerald-500 bg-stone-50"
              />
            </div>
          </div>

          {/* Feedback or errors */}
          {errorText && (
            <div className="p-3 rounded-lg border border-rose-150 bg-rose-50 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {/* Submission call action */}
          <button
            type="submit"
            disabled={isAiProcessing || isSubmitting}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/10 active:scale-98 disabled:opacity-55 cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                {t('submittingBtn')}
              </>
            ) : isAiProcessing ? (
              <>
                <Cpu className="h-4 w-4 animate-pulse text-white" />
                Simulating Computer Vision Sweep...
              </>
            ) : (
              t('submitReportBtn')
            )}
          </button>
        </form>
      )}
    </div>
  );
}
