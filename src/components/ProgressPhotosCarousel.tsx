import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Camera, CheckSquare, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Complaint, ProgressPhoto } from '../types';
import { useLanguage } from './LanguageContext';

interface ProgressPhotosCarouselProps {
  complaint: Complaint;
}

export default function ProgressPhotosCarousel({ complaint }: ProgressPhotosCarouselProps) {
  const { language } = useLanguage();
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Localized texts
  const labels: Record<string, Record<string, string>> = {
    en: {
      title: 'Structural Repair Timeline',
      currentStage: 'Current Active Photo',
      of: 'of',
      noPhotos: 'No progress photos captured yet.',
      initial: 'Initial Report',
      verified: 'Tech Verification',
      in_progress: 'In Progress Work',
      repaired: 'Paving Finished',
      stageLabel: 'Stage',
      dateTaken: 'Recorded On',
      technicalAudit: 'Official Audit'
    },
    mr: {
      title: 'रस्ता दुरुस्ती प्रगती कालरेषा',
      currentStage: 'पहा चालू छायाचित्र',
      of: 'पैकी',
      noPhotos: 'प्रगती छायाचित्रे उपलब्ध नाहीत.',
      initial: 'सुरुवातीची नोंद',
      verified: 'तांत्रिक पडताळणी',
      in_progress: 'दुरुस्ती चालू',
      repaired: 'डामरीकरण पूर्ण',
      stageLabel: 'टप्पा',
      dateTaken: 'नोंद तारीख',
      technicalAudit: 'शासकीय पडताळणी'
    },
    hi: {
      title: 'सड़क मरम्मत प्रगति समयरेखा',
      currentStage: 'सक्रिय फोटो',
      of: 'में से',
      noPhotos: 'प्रगति तस्वीरें उपलब्ध नहीं हैं।',
      initial: 'प्रारंभिक रिपोर्ट',
      verified: 'तकनीकी सत्यापन',
      in_progress: 'कार्य प्रगति पर',
      repaired: 'डामरीकरण पूर्ण',
      stageLabel: 'चरण',
      dateTaken: 'रिकॉर्ड तिथि',
      technicalAudit: 'सरकारी लेखा परीक्षण'
    }
  };

  const t = labels[language] || labels['en'];

  // 1. Generate dynamic progress photos list if not present, ensuring flawless compatibility
  const getProgressList = (): ProgressPhoto[] => {
    if (complaint.progressPhotos && complaint.progressPhotos.length > 0) {
      return complaint.progressPhotos;
    }

    const fallbackPhotos: ProgressPhoto[] = [];

    // Always Initial Photo
    fallbackPhotos.push({
      id: `photo-${complaint.id}-1`,
      url: complaint.imageUrl,
      stage: 'initial',
      label: t.initial,
      description: complaint.description || 'Pavement damage captured and registered on live Parbhani sector maps.',
      createdAt: complaint.createdAt
    });

    // Verified Stage
    if (['verified', 'assigned', 'in_progress', 'repaired'].includes(complaint.status)) {
      fallbackPhotos.push({
        id: `photo-${complaint.id}-2`,
        url: complaint.imageUrl,
        stage: 'verified',
        label: t.verified,
        description: complaint.aiAnalysis?.details || 'Computer Vision filtering complete. Verified structural hazard and assigned appropriate severity ranking.',
        createdAt: complaint.verifiedAt || complaint.createdAt
      });
    }

    // In Progress Stage
    if (['in_progress', 'repaired'].includes(complaint.status)) {
      fallbackPhotos.push({
        id: `photo-${complaint.id}-3`,
        url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
        stage: 'in_progress',
        label: t.in_progress,
        description: `Excavation crew deployed to coordinates. Site prepped, loose ballast swept and emulsion tacky-base course laid.`,
        createdAt: complaint.assignedAt || complaint.createdAt
      });
    }

    // Repaired Stage
    if (complaint.status === 'repaired') {
      fallbackPhotos.push({
        id: `photo-${complaint.id}-4`,
        url: complaint.repairedImageUrl || 'https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=600',
        stage: 'repaired',
        label: t.repaired,
        description: complaint.repairNotes || 'Completed laying continuous hot bituminous asphalt overlays. Compacted and ready for traffic lanes reopening.',
        createdAt: complaint.repairedAt || complaint.createdAt
      });
    }

    return fallbackPhotos;
  };

  const photoList = getProgressList();

  if (photoList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 border border-dashed border-stone-200 rounded-xl bg-stone-50/20" id="carousel-empty-view">
        <Camera className="h-6 w-6 text-stone-300 animate-pulse" />
        <span className="text-xs text-stone-400 font-bold tracking-wider mt-2 uppercase">{t.noPhotos}</span>
      </div>
    );
  }

  // Ensure valid index bounds
  const activePhoto = photoList[activeIndex] || photoList[0];

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % photoList.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + photoList.length) % photoList.length);
  };

  // Helper colors for different progress stages
  const getStageBadgeColor = (stage: string) => {
    switch (stage) {
      case 'repaired':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'in_progress':
        return 'bg-amber-100 text-amber-850 border border-amber-250';
      case 'verified':
        return 'bg-indigo-100 text-indigo-800 border border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-800 border border-slate-200';
    }
  };

  return (
    <div className="flex flex-col space-y-3.5 border border-slate-150 rounded-2xl bg-white p-3 shadow-xs" id={`pavement-photo-carousel-${complaint.id}`}>
      
      {/* Structural Heading Indicator */}
      <div className="flex items-center justify-between" id="carousel-header">
        <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs uppercase tracking-wider">
          <Camera className="h-4 w-4 text-orange-500 animate-pulse" />
          <span>{t.title}</span>
        </div>
        <div className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
          {activeIndex + 1} {t.of} {photoList.length}
        </div>
      </div>

      {/* Interactive Main Image Display Box */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 group" id="carousel-image-frame">
        
        {/* Animated image transition */}
        <AnimatePresence mode="wait">
          <motion.img
            key={activePhoto.id}
            src={activePhoto.url}
            alt={activePhoto.label}
            className="w-full h-full object-cover select-none"
            initial={{ opacity: 0, scale: 1.01 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.25 }}
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>

        {/* Dynamic Dark overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 opacity-90 pointer-events-none" />

        {/* Floating Top-Left Stage Badge */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md uppercase shadow-md ${getStageBadgeColor(activePhoto.stage)}`}>
            {activePhoto.label}
          </span>
        </div>

        {/* Image Coordinates Annotation (Overlay HUD) */}
        <div className="absolute top-2.5 right-2.5 z-10 text-[9px] font-mono font-bold text-white bg-slate-950/70 border border-white/15 px-2 py-0.5 rounded backdrop-blur-xs flex items-center gap-1">
          <Clock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
          <span>GPS TETHERED</span>
        </div>

        {/* Overlay Sliders Control Buttons */}
        {photoList.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl bg-slate-950/50 hover:bg-slate-950/80 text-white border border-white/10 hover:border-white/20 transition-all cursor-pointer backdrop-blur-xs"
              aria-label="Previous Slide"
              id="carousel-arrow-prev"
            >
              <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl bg-slate-950/50 hover:bg-slate-950/80 text-white border border-white/10 hover:border-white/20 transition-all cursor-pointer backdrop-blur-xs"
              aria-label="Next Slide"
              id="carousel-arrow-next"
            >
              <ChevronRight className="h-4 w-4 stroke-[2.5]" />
            </button>
          </>
        )}

        {/* Thumbnail micro progress bar tracking dot HUD overlays */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10" id="carousel-dots-nav">
          {photoList.map((photo, pIdx) => (
            <button
              key={photo.id}
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(pIdx);
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeIndex === pIdx 
                  ? 'w-6 bg-orange-500 border border-orange-400' 
                  : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Horizontal Phase Timeline Tracker */}
      {photoList.length > 1 && (
        <div className="border border-slate-100 bg-slate-50/40 p-2.5 rounded-xl flex items-center justify-between text-[9px] font-mono tracking-tight font-bold" id="carousel-phase-timeline">
          {photoList.map((photo, pIdx) => {
            const isActive = activeIndex === pIdx;
            const isPassed = pIdx < activeIndex;
            return (
              <React.Fragment key={`frag-${photo.id}`}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(pIdx);
                  }}
                  className={`flex flex-col items-center gap-1 cursor-pointer select-none transition-all ${
                    isActive 
                      ? 'text-orange-600 scale-[1.03]' 
                      : isPassed 
                        ? 'text-emerald-600' 
                        : 'text-slate-400 hover:text-slate-650'
                  }`}
                >
                  <div className={`h-3.5 w-3.5 rounded-full flex items-center justify-center border font-sans text-[8px] font-black leading-none ${
                    isActive 
                      ? 'bg-orange-500 border-orange-400 text-white animate-pulseRing' 
                      : isPassed 
                        ? 'bg-emerald-550 border-emerald-400 text-white' 
                        : 'bg-white border-slate-200 text-slate-500'
                  }`}>
                    {pIdx + 1}
                  </div>
                  <span className="uppercase text-[8px] tracking-wider">{photo.label.split(' ')[0]}</span>
                </button>
                {pIdx < photoList.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 transition-all rounded ${
                    isPassed 
                      ? 'bg-emerald-500' 
                      : 'bg-slate-220/80'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Active Photo Metadata Capture Card (Description details) */}
      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-stone-800" id="carousel-meta-card">
        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-450 mb-1 border-b border-dashed border-slate-200/65 pb-1">
          <div className="flex items-center gap-1">
            <CheckSquare className="w-3.5 h-3.5 text-orange-500" />
            <span>{t.stageLabel}: <strong className="text-slate-700 uppercase">{activePhoto.stage.replace('_', ' ')}</strong></span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t.dateTaken}: <strong className="text-slate-700">{new Date(activePhoto.createdAt).toLocaleDateString()}</strong></span>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-600 font-sans font-medium select-text">
          {activePhoto.description}
        </p>
      </div>

    </div>
  );
}
