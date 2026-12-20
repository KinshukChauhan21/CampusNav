import React, { useState, useRef, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Image as ImageIcon,
  AlertTriangle,
  MapPin,
  Compass,
  Layers,
  Sparkles,
  Info,
  CheckCircle,
  Navigation,
  X,
} from 'lucide-react';
import { GCET_WAYPOINT_NODES } from '../utils/campusGraph';

export default function CampusMap({
  locations,
  walkways = [],
  routeData = null,
  selectedDestination = null,
  startNode = null,
  onSelectBlock = () => {},
  onSetAsStart = () => {},
  highlightedCategory = 'All',
  searchQuery = '',
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredBlock, setHoveredBlock] = useState(null);
  const [selectedBlockAction, setSelectedBlockAction] = useState(null);
  const [showCustomBackground, setShowCustomBackground] = useState(false);
  const [customBgUrl, setCustomBgUrl] = useState(null);
  const [bgOpacity, setBgOpacity] = useState(0.85);

  // Automatic walking pedestrian avatar along route (Google Maps style)
  const [walkerProgress, setWalkerProgress] = useState(0);

  useEffect(() => {
    if (!routeData || !routeData.found || !routeData.pathCoordinates || routeData.pathCoordinates.length < 2) {
      setWalkerProgress(0);
      return;
    }
    setWalkerProgress(0);
    const interval = setInterval(() => {
      setWalkerProgress((prev) => (prev >= 100 ? 0 : prev + 0.6));
    }, 40);
    return () => clearInterval(interval);
  }, [routeData, startNode?.id, selectedDestination?.code]);

  // Calculate live walker position & directional angle along the path
  const walkerPos = React.useMemo(() => {
    if (!routeData || !routeData.found || !routeData.pathCoordinates || routeData.pathCoordinates.length < 2) {
      return null;
    }
    const coords = routeData.pathCoordinates;
    const segments = [];
    let totalLength = 0;

    for (let i = 0; i < coords.length - 1; i++) {
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      segments.push({ p1, p2, dist, cumDist: totalLength });
      totalLength += dist;
    }

    if (totalLength === 0) return { x: coords[0].x, y: coords[0].y, angle: 0 };

    const targetDist = (walkerProgress / 100) * totalLength;
    let seg = segments[segments.length - 1];

    for (let i = 0; i < segments.length; i++) {
      if (targetDist <= segments[i].cumDist + segments[i].dist || i === segments.length - 1) {
        seg = segments[i];
        break;
      }
    }

    const segRatio = seg.dist > 0 ? Math.max(0, Math.min(1, (targetDist - seg.cumDist) / seg.dist)) : 0;
    const x = seg.p1.x + (seg.p2.x - seg.p1.x) * segRatio;
    const y = seg.p1.y + (seg.p2.y - seg.p1.y) * segRatio;
    const angle = Math.atan2(seg.p2.y - seg.p1.y, seg.p2.x - seg.p1.x) * (180 / Math.PI);

    return { x, y, angle };
  }, [routeData, walkerProgress]);

  const containerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Reset zoom & pan
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Zoom handlers
  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 2.8));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.7));

  // Mouse pan handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // primary click only
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Wheel zoom
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Math.min(Math.max(z + zoomFactor, 0.7), 2.8));
  };

  // Image upload handler
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCustomBgUrl(url);
      setShowCustomBackground(true);
    }
  };

  // Check if a block matches current search or category
  const isBlockHighlighted = (loc) => {
    if (selectedDestination?.code === loc.code) return true;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const nameMatch = loc.name.toLowerCase().includes(q);
      const codeMatch = loc.code.toLowerCase().includes(q);
      const officeMatch = (loc.offices || []).some((off) => off.toLowerCase().includes(q));
      return nameMatch || codeMatch || officeMatch;
    }
    if (highlightedCategory && highlightedCategory !== 'All') {
      return loc.category.toLowerCase() === highlightedCategory.toLowerCase();
    }
    return true;
  };

  // Coordinates helper for walkways
  const getWalkwayCoords = (edge) => {
    const sNode = GCET_WAYPOINT_NODES[edge.sourceNodeId];
    const tNode = GCET_WAYPOINT_NODES[edge.targetNodeId];
    if (!sNode || !tNode) return null;
    return { x1: sNode.x, y1: sNode.y, x2: tNode.x, y2: tNode.y };
  };

  return (
    <div className="relative w-full h-[580px] bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col select-none">
      {/* Top Map Toolbar */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
          <Compass className="w-4 h-4 text-gcet-blue" />
          <span>GCET 2D Campus Layout</span>
        </div>
        <span className="text-slate-300">|</span>
        <span className="text-slate-500 hidden sm:inline">Scale: 800 × 600m</span>

        {/* Custom Map Toggle */}
        <span className="text-slate-300">|</span>
        <button
          onClick={() => {
            if (!customBgUrl) {
              fileInputRef.current?.click();
            } else {
              setShowCustomBackground(!showCustomBackground);
            }
          }}
          className={`flex items-center gap-1 px-2 py-1 rounded font-medium transition-colors cursor-pointer ${
            showCustomBackground
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
          title="Toggle or upload custom campus map aerial photo/blueprint"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{showCustomBackground ? 'Custom Image: ON' : 'Upload Aerial Map'}</span>
        </button>

        {showCustomBackground && customBgUrl && (
          <div className="hidden md:flex items-center gap-1 text-[11px] text-slate-600 pl-1">
            <span>Opacity:</span>
            <input
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={bgOpacity}
              onChange={(e) => setBgOpacity(parseFloat(e.target.value))}
              className="w-16 h-1 bg-slate-200 rounded cursor-pointer"
            />
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
      </div>

      {/* Floating Zoom & Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-xs p-1.5 rounded-xl border border-slate-200 shadow-sm">
        <button
          onClick={handleZoomIn}
          className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetView}
          className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Floating Legend / Maintenance Alert */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-2 max-w-[85%] pointer-events-none">
        {walkways.some((w) => w.isBlocked) && (
          <div className="bg-amber-50/95 backdrop-blur-xs border border-amber-300 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm pointer-events-auto">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Active Walkway Maintenance Closure (Pathfinding will auto-reroute)</span>
          </div>
        )}
        <div className="bg-white/90 backdrop-blur-xs border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-3 shadow-2xs">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block"></span> Admin
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block"></span> Academic
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block"></span> Facilities
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-purple-600 inline-block"></span> Hostels
          </span>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing overflow-hidden flex items-center justify-center bg-slate-50"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <svg
          viewBox="0 0 800 600"
          className="w-full h-full transition-transform duration-75 ease-out select-none"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <defs>
            {/* Custom Drop Shadows */}
            <filter id="building-shadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.12" floodColor="#0f172a" />
            </filter>
            <filter id="active-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.25" floodColor="#2563eb" />
            </filter>

            {/* Linear Gradients for Lawns */}
            <linearGradient id="lawn-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="100%" stopColor="#D1FAE5" />
            </linearGradient>

            <linearGradient id="academic-lawn" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F0FDF4" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>

            {/* Pattern for Walkway Pavers */}
            <pattern id="walkway-pattern" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M 0 0 L 8 0 M 0 4 L 8 4" stroke="#E2E8F0" strokeWidth="0.5" />
            </pattern>
          </defs>

          {/* Background Map Image Overlay if enabled */}
          {showCustomBackground && customBgUrl && (
            <image
              href={customBgUrl}
              x="0"
              y="0"
              width="800"
              height="600"
              preserveAspectRatio="xMidYMid slice"
              opacity={bgOpacity}
            />
          )}

          {/* Campus Base Grounds & Roads (rendered if custom bg not opaque) */}
          {(!showCustomBackground || bgOpacity < 0.95) && (
            <g id="campus-base-layer">
              {/* Perimeter Boundary Road */}
              <rect
                x="30"
                y="30"
                width="740"
                height="540"
                rx="24"
                fill="#F8FAFC"
                stroke="#E2E8F0"
                strokeWidth="4"
              />
              <rect
                x="44"
                y="44"
                width="712"
                height="512"
                rx="18"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1.5"
                strokeDasharray="10 8"
              />

              {/* Green Lawn Zones (Manicured GCET Grounds) */}
              {/* 1. Central Fountain Park Lawn */}
              <path
                d="M 280,240 C 330,225 370,225 420,240 C 440,290 440,340 420,380 C 370,395 330,395 280,380 C 260,340 260,290 280,240 Z"
                fill="url(#lawn-gradient)"
                stroke="#A7F3D0"
                strokeWidth="1.5"
              />
              {/* 2. South-East Library Lawn */}
              <rect
                x="480"
                y="410"
                width="140"
                height="100"
                rx="14"
                fill="url(#academic-lawn)"
                stroke="#BBF7D0"
                strokeWidth="1.5"
              />
              {/* 3. West Academic Quadrangle Lawn */}
              <rect
                x="140"
                y="210"
                width="110"
                height="130"
                rx="14"
                fill="url(#academic-lawn)"
                stroke="#BBF7D0"
                strokeWidth="1.5"
              />
              {/* 4. North Hostel Green Lawn */}
              <rect
                x="370"
                y="70"
                width="100"
                height="80"
                rx="12"
                fill="url(#lawn-gradient)"
                stroke="#A7F3D0"
                strokeWidth="1.5"
              />

              {/* Decorative Tree Clusters */}
              {[
                [310, 260],
                [390, 260],
                [310, 350],
                [390, 350],
                [510, 430],
                [580, 480],
                [170, 240],
                [160, 310],
                [380, 450],
                [320, 450],
              ].map(([tx, ty], i) => (
                <g key={`tree-${i}`} transform={`translate(${tx}, ${ty})`}>
                  <circle r="9" fill="#86EFAC" opacity="0.9" />
                  <circle r="6" fill="#4ADE80" />
                  <circle r="3" fill="#22C55E" />
                </g>
              ))}

              {/* Central Fountain Roundabout at (350, 370) */}
              <g id="central-fountain">
                <circle cx="350" cy="370" r="26" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
                <circle cx="350" cy="370" r="18" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1" />
                <circle cx="350" cy="370" r="8" fill="#0284C7" />
                {/* Water Spray Rays */}
                <line x1="350" y1="360" x2="350" y2="354" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
                <line x1="350" y1="380" x2="350" y2="386" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
                <line x1="340" y1="370" x2="334" y2="370" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
                <line x1="360" y1="370" x2="366" y2="370" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
                <text x="350" y="405" textAnchor="middle" className="text-[9px] font-bold fill-sky-800 pointer-events-none">
                  Central Plaza Fountain
                </text>
              </g>

              {/* North Garden Rotary at (350, 270) */}
              <g id="north-rotary">
                <circle cx="350" cy="270" r="20" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
                <circle cx="350" cy="270" r="10" fill="#FDE68A" />
                <text x="350" y="273" textAnchor="middle" className="text-[8px] font-semibold fill-amber-900 pointer-events-none">
                  Rotary
                </text>
              </g>

              {/* Campus Main Gate Banner / Arch at Bottom (350, 545) */}
              <g id="main-entry-arch">
                <rect x="290" y="535" width="120" height="18" rx="4" fill="#002B49" />
                <text x="350" y="547" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-bold tracking-wider">
                  GCET MAIN GATEWAY
                </text>
              </g>
            </g>
          )}

          {/* Campus Walkways Network (Base Pavers) */}
          <g id="walkways-base-layer">
            {walkways.map((w) => {
              const coords = getWalkwayCoords(w);
              if (!coords) return null;
              return (
                <g key={`walkway-${w.edgeId}`}>
                  {/* Outer Paver Track */}
                  <line
                    x1={coords.x1}
                    y1={coords.y1}
                    x2={coords.x2}
                    y2={coords.y2}
                    stroke={w.isBlocked ? '#FDE68A' : '#E2E8F0'}
                    strokeWidth={w.isBlocked ? '12' : '10'}
                    strokeLinecap="round"
                  />
                  {/* Inner Track */}
                  <line
                    x1={coords.x1}
                    y1={coords.y1}
                    x2={coords.x2}
                    y2={coords.y2}
                    stroke={w.isBlocked ? '#F59E0B' : '#FFFFFF'}
                    strokeWidth="4"
                    strokeDasharray={w.isBlocked ? '6 6' : 'none'}
                    strokeLinecap="round"
                  />
                  {/* Maintenance Barricade Warning Marker */}
                  {w.isBlocked && (
                    <g
                      transform={`translate(${(coords.x1 + coords.x2) / 2}, ${(coords.y1 + coords.y2) / 2})`}
                      className="cursor-pointer"
                    >
                      <circle r="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                      <text x="0" y="4" textAnchor="middle" className="text-[10px] font-bold fill-amber-900 pointer-events-none">
                        ⚠️
                      </text>
                      <title>{`CLOSED: ${w.name} (${w.blockedReason || 'Maintenance in progress'})`}</title>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Active Navigation Route (Animated Polyline) */}
          {routeData && routeData.found && routeData.svgPointsString && (
            <g id="active-route-layer">
              {/* Outer Glow Halo */}
              <polyline
                points={routeData.svgPointsString}
                fill="none"
                stroke="#60A5FA"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.5"
              />
              {/* Animated Dashed Polyline */}
              <polyline
                points={routeData.svgPointsString}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="route-dash-animated"
              />

              {/* Waypoint Breadcrumbs */}
              {routeData.pathCoordinates.map((pt, idx) => (
                <g key={`pt-${pt.id}-${idx}`}>
                  <circle cx={pt.x} cy={pt.y} r="5" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
                  {idx > 0 && idx < routeData.pathCoordinates.length - 1 && (
                    <circle cx={pt.x} cy={pt.y} r="2" fill="#1D4ED8" />
                  )}
                </g>
              ))}

              {/* Pulsing Beacon at Destination Node */}
              {routeData.pathCoordinates.length > 0 && (
                <g
                  transform={`translate(${
                    routeData.pathCoordinates[routeData.pathCoordinates.length - 1].x
                  }, ${routeData.pathCoordinates[routeData.pathCoordinates.length - 1].y})`}
                >
                  <circle cx="0" cy="0" r="16" fill="#3B82F6" className="beacon-pulse" />
                  <circle cx="0" cy="0" r="7" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              )}
            </g>
          )}

          {/* Campus Buildings / Blocks (Strictly matching specified coordinates) */}
          <g id="campus-blocks-layer">
            {locations.map((loc) => {
              const isSelected = selectedDestination?.code === loc.code;
              const isStart = startNode?.id === loc.walkwayNodeId || (!startNode && loc.code === 'ENTRY-GATE');
              const isHighlighted = isBlockHighlighted(loc);
              const isHovered = hoveredBlock?.code === loc.code;

              // Building dimensions based on block type
              let width = 110;
              let height = 55;
              if (loc.code === 'ENTRY-GATE') {
                width = 100;
                height = 40;
              } else if (loc.code === 'D-BLOCK') {
                width = 130;
                height = 65;
              } else if (loc.code === 'GBS') {
                width = 120;
                height = 60;
              } else if (loc.code === 'CAFETERIA') {
                width = 95;
                height = 50;
              }

              const rectX = loc.x - width / 2;
              const rectY = loc.y - height / 2;

              // Color accents based on category
              let accentColor = '#2563EB'; // Academic
              let bgFill = '#FFFFFF';
              if (loc.category === 'Administrative') accentColor = '#D97706';
              else if (loc.category === 'Facilities') accentColor = '#059669';
              else if (loc.category === 'Hostels') accentColor = '#7C3AED';

              return (
                <g
                  key={loc.code}
                  className="cursor-pointer transition-transform duration-150"
                  onMouseEnter={() => setHoveredBlock(loc)}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBlockAction(loc);
                  }}
                  onDoubleClick={() => onSelectBlock(loc)}
                  filter={isSelected ? 'url(#active-shadow)' : 'url(#building-shadow)'}
                  opacity={isHighlighted ? 1 : 0.45}
                >
                  {/* Building Base Card */}
                  <rect
                    x={rectX}
                    y={rectY}
                    width={width}
                    height={height}
                    rx="10"
                    fill={bgFill}
                    stroke={isSelected ? '#1D4ED8' : isHovered ? accentColor : '#CBD5E1'}
                    strokeWidth={isSelected ? '3' : isHovered ? '2' : '1.5'}
                  />

                  {/* Top Color Accent Strip */}
                  <path
                    d={`M ${rectX + 10} ${rectY} L ${rectX + width - 10} ${rectY} Q ${rectX + width} ${rectY} ${
                      rectX + width
                    } ${rectY + 5} L ${rectX + width} ${rectY + 5} L ${rectX} ${rectY + 5} L ${rectX} ${
                      rectY + 5
                    } Q ${rectX} ${rectY} ${rectX + 10} ${rectY} Z`}
                    fill={accentColor}
                  />

                  {/* Building Title & Code */}
                  <text
                    x={loc.x}
                    y={loc.y - 4}
                    textAnchor="middle"
                    className="text-[11px] font-bold fill-slate-900 tracking-tight select-none pointer-events-none"
                  >
                    {loc.name.length > 18 ? loc.name.substring(0, 16) + '...' : loc.name}
                  </text>

                  {/* Secondary Label / Key Offices */}
                  <text
                    x={loc.x}
                    y={loc.y + 11}
                    textAnchor="middle"
                    className="text-[9px] font-medium fill-slate-600 select-none pointer-events-none"
                  >
                    {loc.code === 'D-BLOCK'
                      ? 'Admission • ERP • Registrar'
                      : loc.code === 'GBS'
                      ? 'Central Library'
                      : loc.category}
                  </text>

                  {/* Floor or Purpose Badge */}
                  <g transform={`translate(${rectX + width - 18}, ${rectY + height - 16})`}>
                    <circle r="7" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
                    <text x="0" y="3" textAnchor="middle" className="text-[8px] font-bold fill-slate-600 pointer-events-none">
                      {loc.floorCount ? `${loc.floorCount}F` : '•'}
                    </text>
                  </g>

                  {/* Starting Point Pin Badge */}
                  {isStart && (
                    <g transform={`translate(${loc.x - 38}, ${loc.y - height / 2 - 12})`}>
                      <rect x="0" y="0" width="76" height="18" rx="9" fill="#059669" />
                      <text x="38" y="12" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-bold">
                        ★ START GATE
                      </text>
                    </g>
                  )}

                  {/* Destination Pin Beacon */}
                  {isSelected && (
                    <g transform={`translate(${loc.x}, ${rectY - 14})`}>
                      <circle cx="0" cy="0" r="12" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                      <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-black">
                        DEST
                      </text>
                      {/* Triangle Pointer */}
                      <polygon points="-4,10 4,10 0,15" fill="#1D4ED8" />
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Topmost Pedestrian Avatar Layer (Rendered on top of all buildings & paths) */}
          {walkerPos && (
            <g
              id="route-pedestrian-avatar"
              transform={`translate(${walkerPos.x}, ${walkerPos.y})`}
              className="pointer-events-none"
            >
              {/* Pulsing Radar Aura */}
              <circle cx="0" cy="0" r="18" fill="#10B981" opacity="0.35" className="beacon-pulse" />

              {/* Directional Heading Cone / Arrow Pointer */}
              <g transform={`rotate(${walkerPos.angle})`}>
                <polygon points="18,0 7,-6 9,0 7,6" fill="#047857" />
              </g>

              {/* Walker Avatar Circle */}
              <circle cx="0" cy="0" r="12" fill="#059669" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#building-shadow)" />

              {/* Pedestrian Silhouette Icon */}
              <circle cx="0" cy="-3.5" r="2.8" fill="#FFFFFF" />
              <path d="M -3 3.5 Q 0 1 3 3.5" stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinecap="round" />

              {/* Floating '🚶 YOU' Badge Pin */}
              <g transform="translate(0, -20)">
                <rect
                  x="-28"
                  y="-14"
                  width="56"
                  height="16"
                  rx="8"
                  fill="#064E3B"
                  stroke="#34D399"
                  strokeWidth="1"
                  filter="url(#building-shadow)"
                />
                <text x="0" y="-3" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-bold tracking-tight">
                  🚶 YOU
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Block Click Action Popup Card */}
      {selectedBlockAction && (
        <div className="absolute top-14 left-4 z-30 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-300 shadow-xl max-w-xs sm:max-w-sm w-full animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-gcet-blue border border-blue-200">
                {selectedBlockAction.category}
              </span>
              <h4 className="font-bold text-base text-slate-900 mt-1">{selectedBlockAction.name}</h4>
              <p className="text-[11px] text-slate-400 font-mono">Code: {selectedBlockAction.code}</p>
            </div>
            <button
              onClick={() => setSelectedBlockAction(null)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{selectedBlockAction.description}</p>

          {selectedBlockAction.offices?.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Offices / Facilities:
              </span>
              <div className="flex flex-wrap gap-1">
                {selectedBlockAction.offices.slice(0, 4).map((off, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200"
                  >
                    {off}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => {
                onSetAsStart(selectedBlockAction);
                setSelectedBlockAction(null);
              }}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              title="Set this block as your starting point"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Set as Start</span>
            </button>

            <button
              onClick={() => {
                onSelectBlock(selectedBlockAction);
                setSelectedBlockAction(null);
              }}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-gcet-blue hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition-colors shadow-xs cursor-pointer"
              title="Set this block as your destination"
            >
              <Navigation className="w-3.5 h-3.5 text-white" />
              <span>Navigate Here</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Hover Card Detail */}
      {hoveredBlock && !selectedBlockAction && (
        <div className="absolute bottom-14 right-4 z-20 bg-white/95 backdrop-blur-xs p-3.5 rounded-xl border border-slate-200 shadow-lg max-w-xs transition-opacity duration-150 animate-in fade-in">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-bold text-sm text-slate-900">{hoveredBlock.name}</h4>
              <span className="text-[11px] font-semibold text-gcet-blue bg-blue-50 px-1.5 py-0.5 rounded">
                {hoveredBlock.category}
              </span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              x:{hoveredBlock.x}, y:{hoveredBlock.y}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1 line-clamp-2">{hoveredBlock.description}</p>
          {hoveredBlock.offices?.length > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Offices / Facilities
              </span>
              <div className="flex flex-wrap gap-1">
                {hoveredBlock.offices.slice(0, 4).map((off, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200"
                  >
                    {off}
                  </span>
                ))}
                {hoveredBlock.offices.length > 4 && (
                  <span className="text-[10px] text-slate-400 self-center">
                    +{hoveredBlock.offices.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="mt-2.5 text-[11px] text-gcet-blue font-semibold flex items-center gap-1">
            <span>Click to navigate here</span>
            <span>→</span>
          </div>
        </div>
      )}
    </div>
  );
}
