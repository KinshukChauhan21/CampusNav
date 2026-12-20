import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import CampusMap from './components/CampusMap';
import DirectionsPanel from './components/DirectionsPanel';
import LocationDirectory from './components/LocationDirectory';
import QRModal from './components/QRModal';
import AdminPanel from './components/AdminPanel';
import LegendModal from './components/LegendModal';
import VisitorRegistrationModal from './components/VisitorRegistrationModal';
import {
  fetchLocations,
  fetchWalkways,
  fetchRoute,
  toggleWalkway,
  createLocation,
  updateLocation,
  deleteLocation,
  resetCampusDefaults,
  fetchSystemStatus,
} from './utils/api';
import { DEFAULT_LOCATIONS, DEFAULT_WALKWAYS, GCET_WAYPOINT_NODES } from './utils/campusGraph';
import { Layers, MapPin, Compass, AlertCircle } from 'lucide-react';

export default function App() {
  const [locations, setLocations] = useState(DEFAULT_LOCATIONS);
  const [walkways, setWalkways] = useState(DEFAULT_WALKWAYS);
  const [startNode, setStartNode] = useState({ id: 'gate', name: 'Main Entry Gate' });
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [routeData, setRouteData] = useState(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dbStatus, setDbStatus] = useState(null);

  // 12-Hour Single-Day Visitor Gate Pass Expiry Logic
  const getValidStoredPass = () => {
    try {
      const saved = localStorage.getItem('gcet_visitor_pass');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const checkIn = parsed.checkInTime ? new Date(parsed.checkInTime).getTime() : 0;
      const expiry = parsed.expiresAt || (checkIn > 0 ? checkIn + 12 * 60 * 60 * 1000 : 0);

      // If within 12 hours, pass is active and valid
      if (Date.now() < expiry) {
        return parsed;
      } else {
        // Expired after 12 hours -> auto reset for a new visit
        localStorage.removeItem('gcet_visitor_pass');
        return null;
      }
    } catch (e) {
      return null;
    }
  };

  const [visitorPass, setVisitorPass] = useState(getValidStoredPass);
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(() => !getValidStoredPass());

  // Periodically check if pass expired (after 10-12 hours)
  useEffect(() => {
    const checkExpiry = () => {
      const valid = getValidStoredPass();
      if (!valid && visitorPass) {
        setVisitorPass(null);
        setIsVisitorModalOpen(true);
      }
    };
    const interval = setInterval(checkExpiry, 60000); // every 1 min
    return () => clearInterval(interval);
  }, [visitorPass]);

  // Modals
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [qrTargetDestination, setQrTargetDestination] = useState(null);

  // Initial Data Fetch
  const loadInitialData = useCallback(async () => {
    try {
      const [locRes, walkRes, statusRes] = await Promise.all([
        fetchLocations().catch(() => ({ data: DEFAULT_LOCATIONS })),
        fetchWalkways().catch(() => ({ data: DEFAULT_WALKWAYS })),
        fetchSystemStatus(),
      ]);

      const locList = locRes?.data && locRes.data.length > 0 ? locRes.data : DEFAULT_LOCATIONS;
      const walkList = walkRes?.data && walkRes.data.length > 0 ? walkRes.data : DEFAULT_WALKWAYS;

      setLocations(locList);
      setWalkways(walkList);
      setDbStatus(statusRes);

      // Check URL Query Parameters for Checkpoint Deep-Linking (e.g. /?dest=D-BLOCK&from=cafeteria)
      const urlParams = new URLSearchParams(window.location.search);
      const destParam = urlParams.get('dest');
      const fromParam = urlParams.get('from');

      let currentStart = { id: 'gate', name: 'Main Entry Gate' };
      if (fromParam) {
        const matchedStartLoc = locList.find(
          (l) => l.code.toUpperCase() === fromParam.toUpperCase() || l.walkwayNodeId === fromParam
        );
        if (matchedStartLoc) {
          currentStart = { id: matchedStartLoc.walkwayNodeId, name: matchedStartLoc.name };
        } else if (GCET_WAYPOINT_NODES[fromParam]) {
          currentStart = { id: fromParam, name: GCET_WAYPOINT_NODES[fromParam].name };
        }
        setStartNode(currentStart);
      }

      if (destParam) {
        const matched = locList.find(
          (l) =>
            l.code.toUpperCase() === destParam.toUpperCase() ||
            l.name.toLowerCase().includes(destParam.toLowerCase())
        );
        if (matched) {
          handleSelectDestination(matched, currentStart.id, walkList);
        }
      }
    } catch (err) {
      console.warn('Using client-side campus graph data:', err.message);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Route Calculation Function
  const calculateNavigationRoute = async (targetLoc, fromNodeId = startNode.id) => {
    if (!targetLoc) {
      setRouteData(null);
      return;
    }

    setIsLoadingRoute(true);
    try {
      const res = await fetchRoute(fromNodeId, targetLoc.code);
      if (res.success && res.data) {
        setRouteData(res.data);
      }
    } catch (err) {
      console.error('Route calculation error:', err);
    } finally {
      setIsLoadingRoute(false);
    }
  };

  // Handle destination selection
  const handleSelectDestination = (loc, fromNodeId = startNode.id, customWalkways = walkways) => {
    setSelectedDestination(loc);
    calculateNavigationRoute(loc, fromNodeId);

    // Update URL query string without reloading page
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('dest', loc.code);
      if (fromNodeId && fromNodeId !== 'gate') {
        url.searchParams.set('from', fromNodeId);
      } else {
        url.searchParams.delete('from');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Reset route
  const handleResetRoute = () => {
    setSelectedDestination(null);
    setRouteData(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('dest');
      url.searchParams.delete('from');
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Reset starting point back to Main Entry Gate
  const handleResetStart = () => {
    const gateStart = { id: 'gate', name: 'Main Entry Gate' };
    setStartNode(gateStart);
    if (selectedDestination) {
      calculateNavigationRoute(selectedDestination, 'gate');
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('from');
        window.history.replaceState({}, '', url.toString());
      }
    }
  };

  // Set selected block as start point
  const handleSetAsStart = (loc) => {
    const newStart = { id: loc.walkwayNodeId, name: loc.name };
    setStartNode(newStart);
    if (selectedDestination && selectedDestination.code !== loc.code) {
      calculateNavigationRoute(selectedDestination, loc.walkwayNodeId);
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('from', loc.walkwayNodeId);
        window.history.replaceState({}, '', url.toString());
      }
    } else {
      handleResetRoute();
    }
  };

  // Handle scanned QR code checkpoint deep-link
  const handleApplyScannedRoute = (destCode, fromNodeId = 'gate') => {
    let currentStart = { id: 'gate', name: 'Main Entry Gate' };
    if (fromNodeId && fromNodeId !== 'gate') {
      const matchedStartLoc = locations.find(
        (l) => l.code.toUpperCase() === fromNodeId.toUpperCase() || l.walkwayNodeId === fromNodeId
      );
      if (matchedStartLoc) {
        currentStart = { id: matchedStartLoc.walkwayNodeId, name: matchedStartLoc.name };
      } else if (GCET_WAYPOINT_NODES[fromNodeId]) {
        currentStart = { id: fromNodeId, name: GCET_WAYPOINT_NODES[fromNodeId].name };
      }
    }
    setStartNode(currentStart);

    const matched = locations.find(
      (l) =>
        l.code.toUpperCase() === destCode.toUpperCase() ||
        l.name.toLowerCase().includes(destCode.toLowerCase())
    );
    if (matched) {
      handleSelectDestination(matched, currentStart.id);
    }
  };

  // Open QR Generator Modal
  const handleOpenQR = (target = null) => {
    setQrTargetDestination(target || selectedDestination);
    setIsQRModalOpen(true);
  };

  // Admin Location CRUD Handlers
  const handleCreateLocation = async (formData) => {
    const res = await createLocation(formData);
    await loadInitialData();
    return res;
  };

  const handleUpdateLocation = async (code, formData) => {
    const res = await updateLocation(code, formData);
    await loadInitialData();
    if (selectedDestination?.code === code) {
      handleSelectDestination({ ...selectedDestination, ...formData });
    }
    return res;
  };

  const handleDeleteLocation = async (code) => {
    const res = await deleteLocation(code);
    await loadInitialData();
    if (selectedDestination?.code === code) {
      handleResetRoute();
    }
    return res;
  };

  // Admin Walkway Toggle Handler (Dynamic Rerouting)
  const handleToggleWalkway = async (edgeId, isBlocked, reason) => {
    const res = await toggleWalkway(edgeId, isBlocked, reason);
    const updatedWalkways = walkways.map((w) =>
      w.edgeId === edgeId ? { ...w, isBlocked, blockedReason: reason } : w
    );
    setWalkways(updatedWalkways);

    // If an active destination exists, re-calculate route to immediately show rerouting!
    if (selectedDestination) {
      calculateNavigationRoute(selectedDestination, startNode.id);
    }
    return res;
  };

  // Admin Factory Reset
  const handleResetDefaults = async () => {
    await resetCampusDefaults();
    await loadInitialData();
    handleResetRoute();
    handleResetStart();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Header */}
      <Header
        startNode={startNode}
        onResetStart={handleResetStart}
        onOpenQR={() => handleOpenQR(null)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenLegend={() => setIsLegendOpen(true)}
        onOpenVisitorModal={() => setIsVisitorModalOpen(true)}
        visitorPass={visitorPass}
        dbStatus={dbStatus}
        destination={selectedDestination}
      />

      {/* Main Wayfinder Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Search & Filter Component */}
        <SearchBar
          locations={locations}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectDestination={handleSelectDestination}
        />

        {/* 2-Column Responsive Layout: Map Canvas + Turn-by-Turn Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG Campus Map Canvas (8 Columns on desktop) */}
          <div className="lg:col-span-8 w-full space-y-2">
            <CampusMap
              locations={locations}
              walkways={walkways}
              routeData={routeData}
              selectedDestination={selectedDestination}
              startNode={startNode}
              onSelectBlock={handleSelectDestination}
              onSetAsStart={handleSetAsStart}
              highlightedCategory={selectedCategory}
              searchQuery={searchQuery}
            />
            <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-slate-400" />
                <span>Pan: Click & Drag | Zoom: Mouse Wheel or Controls</span>
              </span>
              <span>Coordinates aligned to 800×600m GCET Layout</span>
            </div>
          </div>

          {/* Turn-by-Turn Wayfinding & Metrics Panel (4 Columns on desktop) */}
          <div className="lg:col-span-4 w-full">
            <DirectionsPanel
              routeData={routeData}
              destination={selectedDestination}
              startNode={startNode}
              onResetRoute={handleResetRoute}
              onOpenQR={handleOpenQR}
              onSetAsStart={handleSetAsStart}
              isLoadingRoute={isLoadingRoute}
            />
          </div>
        </div>

        {/* Campus Blocks Catalog / Directory */}
        <LocationDirectory
          locations={locations}
          selectedCategory={selectedCategory}
          onSelectDestination={handleSelectDestination}
          selectedDestination={selectedDestination}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium text-slate-700">
            CampusNav – QR-Based Interactive Campus Navigation Application
          </p>
          <p className="text-slate-400">
            Galgotias College of Engineering and Technology (GCET) • 1, Knowledge Park-II, Greater Noida
          </p>
        </div>
      </footer>

      {/* Visitor Registration Gate Pass Modal */}
      <VisitorRegistrationModal
        isOpen={isVisitorModalOpen}
        onClose={() => setIsVisitorModalOpen(false)}
        locations={locations}
        preselectedDest={selectedDestination}
        currentPass={visitorPass}
        onRegistered={(pass, loc) => {
          setVisitorPass(pass);
          if (loc) {
            handleSelectDestination(loc);
          }
        }}
      />

      {/* QR Code Wayfinder Modal */}
      <QRModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        locations={locations}
        initialDestination={qrTargetDestination}
        startNode={startNode}
        onApplyScannedRoute={handleApplyScannedRoute}
      />

      {/* Admin Panel Modal */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        locations={locations}
        walkways={walkways}
        onCreateLocation={handleCreateLocation}
        onUpdateLocation={handleUpdateLocation}
        onDeleteLocation={handleDeleteLocation}
        onToggleWalkway={handleToggleWalkway}
        onResetDefaults={handleResetDefaults}
      />

      {/* Map Legend Modal */}
      <LegendModal isOpen={isLegendOpen} onClose={() => setIsLegendOpen(false)} />
    </div>
  );
}
