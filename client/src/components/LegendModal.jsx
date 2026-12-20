import React from 'react';
import { X, Layers, MapPin, Footprints, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function LegendModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-gcet-navy text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-gcet-gold" />
            <h3 className="font-bold text-sm">GCET Campus Map Legend</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Building Categories */}
          <div>
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
              Building Color Categories
            </h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-md bg-amber-500 shrink-0"></span>
                <div>
                  <strong className="text-slate-900">Administrative</strong>
                  <p className="text-[11px] text-slate-500">D Block (Admission, ERP, Registrar, Accounts)</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-md bg-blue-600 shrink-0"></span>
                <div>
                  <strong className="text-slate-900">Academic Blocks</strong>
                  <p className="text-[11px] text-slate-500">A Block, B Block, C Block, E Block (Classrooms & Labs)</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-md bg-emerald-600 shrink-0"></span>
                <div>
                  <strong className="text-slate-900">Campus Facilities</strong>
                  <p className="text-[11px] text-slate-500">GBS Central Library, Cafeteria & Student Center, Main Gate</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-md bg-purple-600 shrink-0"></span>
                <div>
                  <strong className="text-slate-900">Hostel Accommodations</strong>
                  <p className="text-[11px] text-slate-500">Boys Hostel (North), Girls Hostel (East residential area)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Map Wayfinding Symbols */}
          <div className="pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
              Map Pathways & Symbols
            </h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-2 rounded bg-blue-600 border border-blue-400"></div>
                <div>
                  <strong className="text-slate-900">Active Navigation Route</strong>
                  <p className="text-[11px] text-slate-500">Animated dashed polyline showing Dijkstra shortest walking path</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-2 rounded bg-slate-200 border border-slate-300"></div>
                <div>
                  <strong className="text-slate-900">Open Pedestrian Walkway</strong>
                  <p className="text-[11px] text-slate-500">Smooth paved campus paths linking plazas and buildings</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-2 rounded bg-amber-400 border border-amber-600"></div>
                <div>
                  <strong className="text-slate-900">Walkway Under Maintenance (⚠️)</strong>
                  <p className="text-[11px] text-slate-500">Temporarily closed paths; auto-rerouted by pathfinding</p>
                </div>
              </div>
            </div>
          </div>

          {/* Scale & Safety */}
          <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-slate-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Map scale: 800 × 600m canvas. Walk time calibrated at standard 1.2 m/s.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
