import React from 'react';
import {
  Clock,
  Footprints,
  Navigation,
  ShieldAlert,
  AlertTriangle,
  QrCode,
  MapPin,
  CheckCircle2,
  Building,
  RotateCcw,
  Sparkles,
  Share2,
} from 'lucide-react';

export default function DirectionsPanel({
  routeData,
  destination,
  startNode,
  onResetRoute,
  onOpenQR,
  onSetAsStart,
  isLoadingRoute = false,
}) {
  if (!destination) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col items-center justify-center text-center space-y-3 h-full min-h-[320px]">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-gcet-blue flex items-center justify-center">
          <Navigation className="w-7 h-7 text-gcet-blue animate-bounce" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-base text-slate-800">Select a Destination</h3>
          <p className="text-xs text-slate-500 max-w-xs">
            Choose any campus block from the map above or search for an office (e.g. Admission Cell, ERP, GBS Library, Cafeteria) to calculate your walking route.
          </p>
        </div>
        <div className="pt-2 text-xs text-slate-400 flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          <span>Starting from: {startNode?.name || 'Main Entry Gate'}</span>
        </div>
      </div>
    );
  }

  const {
    found,
    message,
    totalDistanceMeters = 0,
    walkingDurationMinutes = 0,
    steps = [],
    isRerouted = false,
    securityNotice,
  } = routeData || {};

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* Destination Header Banner */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-gcet-blue border border-blue-200">
              {destination.category}
            </span>
            <span className="text-xs font-mono text-slate-400">[{destination.code}]</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">{destination.name}</h2>
          <p className="text-xs text-slate-600 line-clamp-2">{destination.description}</p>
        </div>

        {/* Clear & QR Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onOpenQR(destination)}
            className="p-2 text-slate-600 hover:text-gcet-blue hover:bg-blue-50 rounded-lg transition-colors border border-slate-200 cursor-pointer"
            title="Generate QR code for this destination"
          >
            <QrCode className="w-4 h-4" />
          </button>
          <button
            onClick={onResetRoute}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Clear route"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Offices / Facilities Inside this Block */}
      {destination.offices?.length > 0 && (
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Offices & Facilities Housed Here:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {destination.offices.map((office, idx) => (
              <span
                key={idx}
                className="text-xs bg-white text-slate-700 px-2.5 py-0.5 rounded-md border border-slate-200 font-medium shadow-2xs"
              >
                {office}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoadingRoute && (
        <div className="p-6 text-center text-xs text-slate-500 animate-pulse">
          Calculating optimal pedestrian route via Dijkstra algorithm...
        </div>
      )}

      {/* Reroute Alert if active */}
      {isRerouted && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Dynamic Reroute Active:</strong> Standard walkway is currently closed for maintenance. Pathfinding has computed an alternate detour around the obstruction.
          </div>
        </div>
      )}

      {/* Route Metrics Banner */}
      {found ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-blue-700 font-semibold block uppercase">Est. Walking Time</span>
              <span className="text-base font-bold text-slate-900 leading-tight">
                {walkingDurationMinutes} {walkingDurationMinutes === 1 ? 'min' : 'mins'}
              </span>
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Footprints className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-emerald-700 font-semibold block uppercase">Walk Distance</span>
              <span className="text-base font-bold text-slate-900 leading-tight">{totalDistanceMeters} meters</span>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-slate-100 border border-slate-200 rounded-xl p-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-700 text-white flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-600 font-semibold block uppercase">Turn Steps</span>
              <span className="text-base font-bold text-slate-900 leading-tight">{steps.length} segments</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center text-xs text-rose-800">
          {message || 'Unable to find an open walking route to this destination.'}
        </div>
      )}

      {/* Numbered Step-by-Step Directions */}
      {found && steps.length > 0 && (
        <div className="space-y-2 pt-1">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-gcet-blue" />
            <span>Turn-by-Turn Wayfinding Guidance:</span>
          </h3>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1 divide-y divide-slate-100">
            {steps.map((step) => (
              <div key={step.stepNumber} className="pt-2 flex items-start gap-2.5 text-xs">
                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                  {step.stepNumber}
                </span>
                <div className="space-y-0.5 flex-1">
                  <p className="text-slate-800 leading-relaxed font-medium">{step.instruction}</p>
                  <span className="text-[11px] text-slate-400">
                    Segment: {step.distanceMeters}m (Cumulative: {step.cumulativeDistanceMeters}m)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Friendly Constraint Notice */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-start gap-2.5 text-[11px] text-slate-600">
        <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <p className="leading-snug">
          <strong className="font-semibold text-slate-800">Campus Safety Constraint:</strong> Showing block-level exteriors, perimeter pathways, and main entrances only. Detailed internal floor plans are restricted for university security.
        </p>
      </div>

      {/* Quick Action Footer */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => onOpenQR(destination)}
          className="flex-1 bg-gcet-navy hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
        >
          <QrCode className="w-3.5 h-3.5 text-gcet-gold" />
          <span>Generate Shareable QR</span>
        </button>
        <button
          onClick={() => onSetAsStart(destination)}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2 px-3 rounded-lg transition-colors border border-slate-200 cursor-pointer"
          title="Set this block as your new starting point"
        >
          Set as Start
        </button>
      </div>
    </div>
  );
}
