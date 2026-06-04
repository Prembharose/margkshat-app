import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useLanguage, LANGUAGES, LanguageCode } from './LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  // Close dropdown on outside clicks
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef} id="language-switcher-container">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white hover:bg-slate-50 text-slate-800 font-semibold px-4 py-2.5 rounded-2xl shadow-xs border border-slate-200 flex items-center gap-2.5 transition-all text-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20 active:scale-98"
        id="language-switcher-btn"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <Globe className="h-4 w-4 text-orange-500 animate-[spin_8s_linear_infinite]" />
        <span className="flex items-center gap-1.5 font-bold">
          <span className="text-sm">{activeLang.flag}</span>
          <span className="hidden sm:inline font-mono text-slate-800">{activeLang.name}</span>
          <span className="sm:hidden font-mono text-slate-850 uppercase">{activeLang.code}</span>
        </span>
        <ChevronDown className={`h-3 w-3 text-slate-450 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-44 rounded-2xl bg-white border border-slate-150/80 shadow-xl py-1.5 z-[9999] origin-top-right animate-in fade-in slide-in-from-top-2 duration-150"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="language-switcher-btn"
        >
          <div className="px-3 py-1 pb-1.5 border-b border-slate-100 mb-1">
            <span className="text-[9px] font-extrabold text-slate-400 font-mono tracking-widest uppercase">
              SELECT LANGUAGE
            </span>
          </div>
          
          <div className="space-y-0.5 px-1.5">
            {LANGUAGES.map((lang) => {
              const isSelected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-all cursor-pointer text-xs ${
                    isSelected
                      ? 'bg-orange-50/75 text-orange-950 font-bold'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
                  }`}
                  role="menuitem"
                >
                  <span className="flex items-center gap-2 font-mono">
                    <span className="text-sm select-none">{lang.flag}</span>
                    <span>{lang.name}</span>
                  </span>
                  
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-orange-600 stroke-[3]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 pt-1.5 border-t border-slate-100 px-3 text-center">
            <span className="text-[8px] font-extrabold font-mono text-slate-400 tracking-wide">
              MARGAKSHAT L10N
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
