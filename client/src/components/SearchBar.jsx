import React, { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin, Tag, Sparkles, Building, ArrowRight } from 'lucide-react';

const CATEGORIES = ['All', 'Administrative', 'Academic', 'Facilities', 'Hostels'];

const POPULAR_QUERIES = [
  { label: 'Admission Cell', target: 'D-BLOCK', query: 'Admission' },
  { label: 'ERP & Registrar', target: 'D-BLOCK', query: 'ERP' },
  { label: 'GBS Digital Library', target: 'GBS', query: 'Library' },
  { label: 'CSE & IT Coding Labs', target: 'C-BLOCK', query: 'CSE' },
  { label: 'Cafeteria & Dining', target: 'CAFETERIA', query: 'Cafeteria' },
  { label: 'First Year (Applied Sci)', target: 'A-BLOCK', query: 'First Year' },
  { label: 'Boys Hostel', target: 'BOYS-HOSTEL', query: 'Boys Hostel' },
];

export default function SearchBar({
  locations,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onSelectDestination,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef(null);

  // Filter matching suggestions
  const suggestions = searchQuery.trim()
    ? locations.filter((loc) => {
        const q = searchQuery.toLowerCase();
        const nameMatch = loc.name.toLowerCase().includes(q);
        const codeMatch = loc.code.toLowerCase().includes(q);
        const descMatch = (loc.description || '').toLowerCase().includes(q);
        const officeMatch = (loc.offices || []).some((off) => off.toLowerCase().includes(q));
        return nameMatch || codeMatch || descMatch || officeMatch;
      })
    : [];

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-3 shadow-xs space-y-3" ref={containerRef}>
      {/* Search Input Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4 text-slate-500" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search by block (e.g. 'D Block') or office ('Admission', 'ERP', 'Registrar', 'Library', 'Food')..."
          className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-gcet-blue/30 focus:border-gcet-blue transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            title="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Live Auto-Suggest Dropdown */}
        {isFocused && searchQuery.trim() && (
          <div className="absolute z-20 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg max-h-72 overflow-y-auto divide-y divide-slate-100">
            {suggestions.length > 0 ? (
              suggestions.map((loc) => {
                // Find matching offices
                const matchedOffices = (loc.offices || []).filter((off) =>
                  off.toLowerCase().includes(searchQuery.toLowerCase())
                );

                return (
                  <button
                    key={loc.code}
                    onClick={() => {
                      onSelectDestination(loc);
                      setIsFocused(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors flex items-start justify-between gap-3 group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-800 group-hover:text-gcet-blue">
                          {loc.name}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {loc.category}
                        </span>
                      </div>
                      {matchedOffices.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 text-xs text-emerald-700 font-medium">
                          <Tag className="w-3 h-3 text-emerald-600" />
                          <span>Matched Office:</span>
                          <span className="underline decoration-emerald-400">{matchedOffices.join(', ')}</span>
                        </div>
                      )}
                      <p className="text-xs text-slate-500 line-clamp-1">{loc.description}</p>
                    </div>
                    <div className="shrink-0 flex items-center gap-1 text-xs text-gcet-blue font-semibold group-hover:translate-x-0.5 transition-transform">
                      <span>Navigate</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-sm text-slate-500">
                No campus block or office matching <span className="font-semibold text-slate-700">"{searchQuery}"</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-400 font-medium mr-1 shrink-0">Filter:</span>
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-3 py-1 rounded-full font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-gcet-navy text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200/80'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Quick Search Chips for Common Student & Visitor Inquiries */}
      <div className="pt-1 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span className="flex items-center gap-1 text-slate-400 font-medium">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Popular:
        </span>
        {POPULAR_QUERIES.map((item) => (
          <button
            key={item.label}
            onClick={() => {
              onSearchChange(item.query);
              const targetLoc = locations.find((l) => l.code === item.target);
              if (targetLoc) {
                onSelectDestination(targetLoc);
              }
            }}
            className="px-2 py-0.5 rounded bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
