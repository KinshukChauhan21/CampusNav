import React from 'react';
import { Building2, Navigation, ArrowRight, Tag, Shield, FileText, Wrench, Cpu, Radio, GraduationCap, Coffee, Home, HeartHandshake, BookOpen } from 'lucide-react';

const ICON_MAP = {
  Shield: Shield,
  FileText: FileText,
  Wrench: Wrench,
  Cpu: Cpu,
  Radio: Radio,
  GraduationCap: GraduationCap,
  Coffee: Coffee,
  Home: Home,
  HeartHandshake: HeartHandshake,
  BookOpen: BookOpen,
};

export default function LocationDirectory({
  locations,
  selectedCategory,
  onSelectDestination,
  selectedDestination,
}) {
  const filtered = locations.filter((loc) => {
    if (selectedCategory && selectedCategory !== 'All') {
      return loc.category.toLowerCase() === selectedCategory.toLowerCase();
    }
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-gcet-blue" />
            <span>Campus Blocks Directory ({filtered.length})</span>
          </h3>
          <p className="text-xs text-slate-500">Quickly browse departments and services across GCET campus</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
        {filtered.map((loc) => {
          const isSelected = selectedDestination?.code === loc.code;
          const IconComponent = ICON_MAP[loc.icon] || Building2;

          return (
            <div
              key={loc.code}
              onClick={() => onSelectDestination(loc)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 group ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-500/20 shadow-xs'
                  : 'bg-slate-50/70 hover:bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-gcet-blue flex items-center justify-center shrink-0 shadow-2xs">
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 group-hover:text-gcet-blue transition-colors">
                        {loc.name}
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400">[{loc.code}]</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                    {loc.category}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {loc.description}
                </p>

                {loc.offices?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {loc.offices.slice(0, 3).map((office, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-white text-slate-600 px-1.5 py-0.5 rounded border border-slate-200/80"
                      >
                        {office}
                      </span>
                    ))}
                    {loc.offices.length > 3 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{loc.offices.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-gcet-blue">
                <span className="text-[11px] text-slate-400 font-normal">
                  Coordinates: x:{loc.x}, y:{loc.y}
                </span>
                <span className="flex items-center gap-1 group-hover:translate-x-0.5 transition-transform text-xs">
                  <span>{isSelected ? 'Active Route' : 'Route Here'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
