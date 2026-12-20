import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  RotateCcw,
  Check,
  X,
  Building,
  Footprints,
  ShieldAlert,
  Info,
  Users,
  Search,
  RefreshCw,
} from 'lucide-react';
import { GCET_WAYPOINT_NODES } from '../utils/campusGraph';
import { fetchVisitorsApi, deleteVisitorApi } from '../utils/api';

export default function AdminPanel({
  isOpen,
  onClose,
  locations = [],
  walkways = [],
  onCreateLocation,
  onUpdateLocation,
  onDeleteLocation,
  onToggleWalkway,
  onResetDefaults,
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('locations'); // 'locations' | 'walkways' | 'visitors'
  const [visitors, setVisitors] = useState([]);
  const [visitorSearch, setVisitorSearch] = useState('');
  const [isLoadingVisitors, setIsLoadingVisitors] = useState(false);

  // Load visitors from API
  const loadVisitors = async () => {
    setIsLoadingVisitors(true);
    try {
      const res = await fetchVisitorsApi();
      if (res.success && res.data) {
        setVisitors(res.data);
      }
    } catch (err) {
      console.warn('Could not load visitors from API:', err.message);
      // Fallback: check localStorage for pass
      const localPass = localStorage.getItem('gcet_visitor_pass');
      if (localPass) {
        try {
          setVisitors([JSON.parse(localPass)]);
        } catch (e) {}
      }
    } finally {
      setIsLoadingVisitors(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && activeTab === 'visitors') {
      loadVisitors();
    }
  }, [isAuthenticated, activeTab]);

  const handleDeleteVisitor = async (id) => {
    if (!window.confirm('Are you sure you want to remove this visitor record?')) return;
    try {
      await deleteVisitorApi(id);
      setVisitors((prev) => prev.filter((v) => (v._id || v.passId) !== id));
      setStatusMessage('Visitor record removed successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err) {
      // remove locally
      setVisitors((prev) => prev.filter((v) => (v._id || v.passId) !== id));
    }
  };

  // Location Form Modal State
  const [isEditingLoc, setIsEditingLoc] = useState(false);
  const [locFormData, setLocFormData] = useState({
    name: '',
    code: '',
    category: 'Academic',
    offices: '',
    description: '',
    x: 400,
    y: 300,
    walkwayNodeId: 'central_plaza',
    floorCount: 4,
  });
  const [editTargetCode, setEditTargetCode] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  // Handle Demo Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === 'gcet123') {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials. Use demo login: admin / gcet123');
    }
  };

  const handleFillDemoCredentials = () => {
    setUsername('admin');
    setPassword('gcet123');
  };

  // Open Form to Add New Block
  const handleOpenAddModal = () => {
    setEditTargetCode(null);
    setLocFormData({
      name: '',
      code: '',
      category: 'Academic',
      offices: '',
      description: '',
      x: 350,
      y: 300,
      walkwayNodeId: 'central_plaza',
      floorCount: 4,
    });
    setIsEditingLoc(true);
  };

  // Open Form to Edit Block
  const handleOpenEditModal = (loc) => {
    setEditTargetCode(loc.code);
    setLocFormData({
      name: loc.name,
      code: loc.code,
      category: loc.category,
      offices: (loc.offices || []).join(', '),
      description: loc.description || '',
      x: loc.x,
      y: loc.y,
      walkwayNodeId: loc.walkwayNodeId || 'central_plaza',
      floorCount: loc.floorCount || 4,
    });
    setIsEditingLoc(true);
  };

  // Submit Location Form
  const handleSubmitLocationForm = async (e) => {
    e.preventDefault();
    try {
      if (editTargetCode) {
        await onUpdateLocation(editTargetCode, locFormData);
        setStatusMessage(`Successfully updated ${locFormData.name}`);
      } else {
        await onCreateLocation(locFormData);
        setStatusMessage(`Successfully created ${locFormData.name}`);
      }
      setIsEditingLoc(false);
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err) {
      alert(`Error saving location: ${err.message}`);
    }
  };

  // Delete Location
  const handleDelete = async (code) => {
    if (window.confirm(`Are you sure you want to delete campus block '${code}'?`)) {
      try {
        await onDeleteLocation(code);
        setStatusMessage(`Deleted block '${code}'.`);
        setTimeout(() => setStatusMessage(''), 3000);
      } catch (err) {
        alert(`Error deleting: ${err.message}`);
      }
    }
  };

  // Toggle Walkway Blocked
  const handleToggle = async (edgeId, currentBlocked) => {
    try {
      const reason = !currentBlocked ? 'Maintenance / Concrete Paver Repair Work' : '';
      await onToggleWalkway(edgeId, !currentBlocked, reason);
      setStatusMessage(`Walkway '${edgeId}' status updated.`);
      setTimeout(() => setStatusMessage(''), 2500);
    } catch (err) {
      alert(`Error updating walkway: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gcet-navy text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Lock className="w-4 h-4 text-gcet-gold" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">CampusNav Administration Portal</h3>
              <p className="text-xs text-slate-300">
                Manage Campus Locations & Pedestrian Walkway Maintenance Closures
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!isAuthenticated ? (
          /* Login Screen Gate */
          <div className="p-8 max-w-md mx-auto w-full my-auto space-y-5">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-gcet-blue flex items-center justify-center mx-auto">
                <Unlock className="w-6 h-6 text-gcet-blue" />
              </div>
              <h4 className="font-bold text-lg text-slate-800">Admin Authentication Required</h4>
              <p className="text-xs text-slate-500">Sign in to manage blocks, offices, and path closures.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-gcet-blue/30 focus:border-gcet-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-gcet-blue/30 focus:border-gcet-blue"
                  required
                />
              </div>

              {loginError && <p className="text-xs text-rose-600 font-medium">{loginError}</p>}

              <button
                type="submit"
                className="w-full bg-gcet-navy hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-lg text-xs transition-colors shadow-2xs cursor-pointer"
              >
                Sign In to Admin Panel
              </button>

              {/* Demo Helper */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleFillDemoCredentials}
                  className="text-xs text-gcet-blue hover:underline font-medium cursor-pointer"
                >
                  ⚡ Auto-fill Demo Credentials (admin / gcet123)
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tab Navigation & Reset */}
            <div className="px-6 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('locations')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'locations'
                      ? 'bg-white text-gcet-navy shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Campus Blocks ({locations.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('walkways')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'walkways'
                      ? 'bg-white text-gcet-navy shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  <span>Walkways & Maintenance ({walkways.filter((w) => w.isBlocked).length} closed)</span>
                </button>

                <button
                  onClick={() => setActiveTab('visitors')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'visitors'
                      ? 'bg-white text-gcet-navy shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-gcet-blue" />
                  <span>Visitor Pass Log ({visitors.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {statusMessage && (
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 animate-in fade-in">
                    {statusMessage}
                  </span>
                )}
                <button
                  onClick={async () => {
                    if (window.confirm('Reset all GCET campus blocks and walkways to factory defaults?')) {
                      await onResetDefaults();
                      setStatusMessage('Reset to factory defaults completed.');
                      setTimeout(() => setStatusMessage(''), 2500);
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1.5 rounded-lg font-medium transition-colors cursor-pointer"
                  title="Reset campus data"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Factory Reset</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Campus Locations CRUD */}
            {activeTab === 'locations' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">Campus Locations & Buildings</h4>
                    <p className="text-xs text-slate-500">
                      Manage campus blocks, categories, associated administrative offices, and coordinates.
                    </p>
                  </div>
                  <button
                    onClick={handleOpenAddModal}
                    className="flex items-center gap-1.5 bg-gcet-blue hover:bg-blue-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Block</span>
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">Block Name</th>
                        <th className="py-2.5 px-3">Code</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Key Offices / Tags</th>
                        <th className="py-2.5 px-3">Coordinates</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {locations.map((loc) => (
                        <tr key={loc.code} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-3 font-semibold text-slate-900">{loc.name}</td>
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-600">{loc.code}</td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                              {loc.category}
                            </span>
                          </td>
                          <td className="py-2 px-3 max-w-xs truncate text-slate-500">
                            {(loc.offices || []).join(', ') || '—'}
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-500">
                            x:{loc.x}, y:{loc.y}
                          </td>
                          <td className="py-2 px-3 text-right space-x-1 shrink-0">
                            <button
                              onClick={() => handleOpenEditModal(loc)}
                              className="p-1 text-slate-600 hover:text-gcet-blue rounded hover:bg-slate-100 cursor-pointer"
                              title="Edit block"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(loc.code)}
                              className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 cursor-pointer"
                              title="Delete block"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Walkways & Maintenance Control */}
            {activeTab === 'walkways' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-slate-800">Campus Walkway Network & Closures</h4>
                  <p className="text-xs text-slate-500">
                    Toggle walkway status between Open and Blocked for Maintenance. The Dijkstra pathfinding algorithm will dynamically reroute navigation paths around blocked walkways in real time.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {walkways.map((w) => {
                    const isClosed = w.isBlocked;
                    return (
                      <div
                        key={w.edgeId}
                        className={`p-3.5 rounded-xl border transition-all ${
                          isClosed
                            ? 'bg-amber-50/70 border-amber-300 shadow-xs'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-xs text-slate-900">{w.name}</span>
                              <span className="font-mono text-[10px] text-slate-400">[{w.edgeId}]</span>
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {w.sourceNodeId} ⟷ {w.targetNodeId} ({w.distanceMeters}m)
                            </p>
                          </div>

                          {/* Toggle Switch */}
                          <button
                            onClick={() => handleToggle(w.edgeId, isClosed)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                              isClosed
                                ? 'bg-amber-600 text-white shadow-2xs'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {isClosed ? (
                              <>
                                <AlertTriangle className="w-3 h-3" />
                                <span>BLOCKED</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span>OPEN</span>
                              </>
                            )}
                          </button>
                        </div>

                        {isClosed && (
                          <div className="mt-2 pt-2 border-t border-amber-200/80 text-[11px] text-amber-800 font-medium flex items-center gap-1">
                            <span>Closure Reason:</span>
                            <span className="italic">{w.blockedReason || 'Maintenance in progress'}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: VISITOR GATE PASS LOG */}
            {activeTab === 'visitors' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {/* Header & Search */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Users className="w-4 h-4 text-gcet-blue" />
                      <span>Registered Visitor Gate Passes</span>
                      <span className="text-xs bg-blue-100 text-gcet-blue font-semibold px-2 py-0.5 rounded-full">
                        {visitors.length} Total
                      </span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Live visitor check-ins logged at campus gates with contact details & destinations
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={visitorSearch}
                        onChange={(e) => setVisitorSearch(e.target.value)}
                        placeholder="Search name, phone, pass..."
                        className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-gcet-blue"
                      />
                    </div>
                    <button
                      onClick={loadVisitors}
                      disabled={isLoadingVisitors}
                      className="p-1.5 text-slate-600 hover:text-gcet-navy bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                      title="Refresh visitors"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingVisitors ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Visitor Log Table */}
                {visitors.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No Visitor Passes Registered Yet</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      Visitors who complete check-in at the gate will automatically show up here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Pass ID</th>
                            <th className="py-2.5 px-3">Visitor Name</th>
                            <th className="py-2.5 px-3">Contact</th>
                            <th className="py-2.5 px-3">Address / City</th>
                            <th className="py-2.5 px-3">Purpose</th>
                            <th className="py-2.5 px-3">Destination</th>
                            <th className="py-2.5 px-3">Check-In Time</th>
                            <th className="py-2.5 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {visitors
                            .filter((v) => {
                              if (!visitorSearch.trim()) return true;
                              const q = visitorSearch.toLowerCase();
                              return (
                                v.fullName?.toLowerCase().includes(q) ||
                                v.passId?.toLowerCase().includes(q) ||
                                v.phone?.includes(q) ||
                                v.address?.toLowerCase().includes(q) ||
                                v.purpose?.toLowerCase().includes(q) ||
                                v.destinationName?.toLowerCase().includes(q)
                              );
                            })
                            .map((v) => {
                              const vId = v._id || v.passId;
                              const timeStr = v.checkInTime
                                ? new Date(v.checkInTime).toLocaleString('en-IN', {
                                    dateStyle: 'medium',
                                    timeStyle: 'short',
                                  })
                                : 'Just now';
                              return (
                                <tr key={vId} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="py-3 px-3 font-mono font-bold text-gcet-blue">
                                    {v.passId}
                                  </td>
                                  <td className="py-3 px-3 font-semibold text-slate-900">
                                    {v.fullName}
                                    {v.email && (
                                      <span className="block text-[11px] font-normal text-slate-400">
                                        {v.email}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 font-mono text-slate-600">
                                    {v.phone}
                                  </td>
                                  <td className="py-3 px-3 text-slate-600 max-w-[150px] truncate" title={v.address}>
                                    {v.address}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      {v.purpose}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-medium text-slate-800">
                                    {v.destinationName || v.destinationBlock}
                                  </td>
                                  <td className="py-3 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                                    {timeStr}
                                  </td>
                                  <td className="py-3 px-3 text-right">
                                    <button
                                      onClick={() => handleDeleteVisitor(vId)}
                                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                      title="Delete visitor record"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Location Edit/Create Sub-Modal */}
        {isEditingLoc && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-bold text-base text-slate-800">
                  {editTargetCode ? `Edit Block: ${locFormData.name}` : 'Add New Campus Block'}
                </h4>
                <button
                  onClick={() => setIsEditingLoc(false)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitLocationForm} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Block Name</label>
                    <input
                      type="text"
                      value={locFormData.name}
                      onChange={(e) => setLocFormData({ ...locFormData, name: e.target.value })}
                      placeholder="e.g. Innovation Hub"
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Block Code</label>
                    <input
                      type="text"
                      value={locFormData.code}
                      onChange={(e) => setLocFormData({ ...locFormData, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. INNO-HUB"
                      disabled={Boolean(editTargetCode)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg uppercase disabled:opacity-60"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={locFormData.category}
                      onChange={(e) => setLocFormData({ ...locFormData, category: e.target.value })}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                    >
                      <option value="Administrative">Administrative</option>
                      <option value="Academic">Academic</option>
                      <option value="Facilities">Facilities</option>
                      <option value="Hostels">Hostels</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Connecting Node</label>
                    <select
                      value={locFormData.walkwayNodeId}
                      onChange={(e) => setLocFormData({ ...locFormData, walkwayNodeId: e.target.value })}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[11px]"
                    >
                      {Object.keys(GCET_WAYPOINT_NODES).map((nId) => (
                        <option key={nId} value={nId}>
                          {nId} ({GCET_WAYPOINT_NODES[nId].name})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">X Coordinate (0-800)</label>
                    <input
                      type="number"
                      value={locFormData.x}
                      onChange={(e) => setLocFormData({ ...locFormData, x: Number(e.target.value) })}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Y Coordinate (0-600)</label>
                    <input
                      type="number"
                      value={locFormData.y}
                      onChange={(e) => setLocFormData({ ...locFormData, y: Number(e.target.value) })}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Floors</label>
                    <input
                      type="number"
                      value={locFormData.floorCount}
                      onChange={(e) => setLocFormData({ ...locFormData, floorCount: Number(e.target.value) })}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                      min="1"
                      max="10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Offices & Facilities (Comma-separated for search matching)
                  </label>
                  <input
                    type="text"
                    value={locFormData.offices}
                    onChange={(e) => setLocFormData({ ...locFormData, offices: e.target.value })}
                    placeholder="e.g. Robotics Lab, Incubation Cell, IoT Workshop"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={locFormData.description}
                    onChange={(e) => setLocFormData({ ...locFormData, description: e.target.value })}
                    placeholder="Brief description of the facility"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsEditingLoc(false)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-gcet-blue text-white rounded-lg font-semibold hover:bg-blue-700 shadow-2xs"
                  >
                    Save Location
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
