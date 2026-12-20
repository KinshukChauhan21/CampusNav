import React from 'react';
import { Compass, QrCode, Lock, RotateCcw, MapPin, Building2, ShieldCheck, UserCheck } from 'lucide-react';

export default function Header({
  startNode,
  onResetStart,
  onOpenQR,
  onOpenAdmin,
  onOpenLegend,
  onOpenVisitorModal,
  visitorPass,
  dbStatus,
  destination,
}) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* College Info Top Bar */}
      <div className="bg-gcet-navy text-white text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2 font-medium">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Galgotias College of Engineering & Technology (GCET)</span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline text-slate-300">Knowledge Park-II, Greater Noida, UP - 201306</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-300">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Verified Campus Map
          </span>
          {dbStatus && (
            <span className="bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700 text-slate-200">
              DB: {dbStatus.database?.mode || 'Active'}
            </span>
          )}
        </div>
      </div>

      {/* Main Header Navigation */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Title & Branding */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-10 h-10 rounded-xl bg-gcet-navy text-white flex items-center justify-center shadow-sm">
            <Compass className="w-6 h-6 text-gcet-gold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-tight">
                CampusNav <span className="text-gcet-blue font-semibold text-base sm:text-lg">– GCET Campus Wayfinder</span>
              </h1>
            </div>
            <p className="text-xs text-slate-500 font-normal">
              Interactive 2D Pedestrian Wayfinding & Smart QR Navigation
            </p>
          </div>
        </div>

        {/* Starting Point & Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2 w-full md:w-auto">
          {/* Starting Point Badge */}
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Starting Point: <strong className="font-bold text-emerald-900">{startNode?.name || 'Main Entry Gate'}</strong></span>
            {startNode?.id !== 'gate' && (
              <button
                onClick={onResetStart}
                title="Reset start point to Main Entry Gate"
                className="text-emerald-700 hover:text-emerald-900 ml-1 p-0.5 hover:bg-emerald-100 rounded"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Visitor Gate Pass / Check-In Button */}
          <button
            onClick={onOpenVisitorModal}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border cursor-pointer ${
              visitorPass
                ? 'bg-blue-50 border-blue-200 text-gcet-blue hover:bg-blue-100 shadow-2xs'
                : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100 shadow-2xs animate-pulse'
            }`}
            title={visitorPass ? 'View your Digital Gate Pass' : 'Register your visit at GCET gate'}
          >
            <UserCheck className="w-3.5 h-3.5 text-gcet-blue" />
            <span>{visitorPass ? `Pass: ${visitorPass.passId}` : 'Visitor Check-In'}</span>
          </button>

          {/* QR Generator Button */}
          <button
            onClick={onOpenQR}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border border-slate-200 cursor-pointer"
            title="Generate QR code for mobile scanning"
          >
            <QrCode className="w-4 h-4 text-gcet-blue" />
            <span>QR Code</span>
          </button>

          {/* Map Legend Button */}
          <button
            onClick={onOpenLegend}
            className="hidden sm:flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors border border-slate-200 cursor-pointer"
            title="View map color legend"
          >
            <Building2 className="w-3.5 h-3.5 text-slate-600" />
            <span>Legend</span>
          </button>

          {/* Admin Panel Button */}
          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 bg-gcet-navy hover:bg-slate-800 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors shadow-2xs cursor-pointer"
            title="Admin portal for locations and walkway maintenance"
          >
            <Lock className="w-3.5 h-3.5 text-gcet-gold" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>
    </header>
  );
}
