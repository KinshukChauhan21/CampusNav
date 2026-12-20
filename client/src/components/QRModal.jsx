import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import jsQR from 'jsqr';
import {
  X,
  Download,
  Copy,
  Check,
  QrCode,
  Upload,
  ArrowRight,
  ScanLine,
  Smartphone,
} from 'lucide-react';

export default function QRModal({
  isOpen,
  onClose,
  locations = [],
  initialDestination = null,
  startNode = null,
  onApplyScannedRoute = () => {},
}) {
  const [activeTab, setActiveTab] = useState('generate'); // 'generate' | 'scan'
  const [selectedOriginCode, setSelectedOriginCode] = useState(startNode?.id || 'gate');
  const [selectedDestCode, setSelectedDestCode] = useState(initialDestination?.code || 'D-BLOCK');
  const [baseUrl, setBaseUrl] = useState(
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
  );
  const [copied, setCopied] = useState(false);
  const [scannerStatus, setScannerStatus] = useState('');
  const qrRef = useRef(null);
  const fileInputRef = useRef(null);

  // Sync when initialDestination changes
  useEffect(() => {
    if (initialDestination) {
      setSelectedDestCode(initialDestination.code);
    }
  }, [initialDestination]);

  useEffect(() => {
    if (startNode?.id) {
      setSelectedOriginCode(startNode.id);
    }
  }, [startNode]);

  if (!isOpen) return null;

  // Build final URL with from & dest parameters
  const originPart = selectedOriginCode && selectedOriginCode !== 'gate'
    ? `&from=${encodeURIComponent(selectedOriginCode)}`
    : '';
  const finalUrl = selectedDestCode
    ? `${baseUrl.replace(/\/$/, '')}/?dest=${encodeURIComponent(selectedDestCode)}${originPart}`
    : `${baseUrl.replace(/\/$/, '')}/`;

  // Copy link
  const handleCopyLink = () => {
    navigator.clipboard.writeText(finalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download QR Code as PNG Signboard
  const handleDownloadQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = 440;
      canvas.height = 480;

      // Card Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header Navy Banner
      ctx.fillStyle = '#002B49';
      ctx.fillRect(0, 0, canvas.width, 60);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GCET CAMPUS WAYFINDER', canvas.width / 2, 28);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('Point Smartphone Camera to Navigate', canvas.width / 2, 48);

      // Draw QR image
      ctx.drawImage(img, 60, 80, 320, 320);

      // Footer labels
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 14px sans-serif';
      const destLabel = locations.find((l) => l.code === selectedDestCode)?.name || selectedDestCode;
      ctx.fillText(`Target: ${destLabel}`, canvas.width / 2, 430);

      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#64748B';
      const fromLabel = selectedOriginCode === 'gate' ? 'Main Entry Gate' : selectedOriginCode;
      ctx.fillText(`From Checkpoint: ${fromLabel}`, canvas.width / 2, 452);

      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `GCET-QR-${selectedDestCode || 'Campus'}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  // Upload & decode QR image file with jsQR
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScannerStatus('Decoding QR code from image...');
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
          });
          if (code && code.data) {
            handleProcessScannedUrl(code.data);
          } else {
            setScannerStatus('No QR code detected in this image. Please ensure the QR is clearly visible.');
          }
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Process any QR URL (scanned, uploaded, or simulated)
  const handleProcessScannedUrl = (scannedUrl) => {
    try {
      const url = new URL(scannedUrl, window.location.origin);
      const dest = url.searchParams.get('dest');
      const from = url.searchParams.get('from');

      if (dest) {
        onApplyScannedRoute(dest, from || 'gate');
        onClose();
      } else {
        setScannerStatus('QR Scanned: No destination found in QR code. Defaulting to Main Gate.');
      }
    } catch (e) {
      // If plain code string e.g. "D-BLOCK"
      onApplyScannedRoute(scannedUrl, 'gate');
      onClose();
    }
  };

  // Simulate scanning physical checkpoint
  const handleSimulateScan = (destCode, fromNodeId = 'gate') => {
    onApplyScannedRoute(destCode, fromNodeId);
    onClose();
  };

  const selectedLoc = locations.find((l) => l.code === selectedDestCode);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden space-y-0 my-auto">
        {/* Header */}
        <div className="bg-gcet-navy text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <QrCode className="w-4 h-4 text-gcet-gold" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight">QR Checkpoint System</h3>
              <p className="text-[11px] text-slate-300">Generate signboards or test checkpoint routing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('generate')}
            className={`flex-1 py-2.5 text-center transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'generate'
                ? 'bg-white text-gcet-navy border-b-2 border-gcet-navy'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Generate & Export QR</span>
          </button>

          <button
            onClick={() => setActiveTab('scan')}
            className={`flex-1 py-2.5 text-center transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'scan'
                ? 'bg-white text-gcet-blue border-b-2 border-gcet-blue'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5 text-gcet-blue" />
            <span>Test Checkpoint QR</span>
          </button>
        </div>

        {/* Tab 1: Generate & Export */}
        {activeTab === 'generate' && (
          <div className="p-5 space-y-4 text-xs">
            {/* Origin & Destination Selectors */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Origin Checkpoint:
                </label>
                <select
                  value={selectedOriginCode}
                  onChange={(e) => setSelectedOriginCode(e.target.value)}
                  className="w-full py-1.5 px-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium text-xs cursor-pointer"
                >
                  <option value="gate">Main Entry Gate</option>
                  <option value="cafeteria">Cafeteria / Food Court</option>
                  <option value="gbs">GBS Digital Library</option>
                  <option value="c_block">C-Block Lobby</option>
                  <option value="b_block">B-Block Lobby</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Target Destination:
                </label>
                <select
                  value={selectedDestCode}
                  onChange={(e) => setSelectedDestCode(e.target.value)}
                  className="w-full py-1.5 px-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium text-xs cursor-pointer"
                >
                  {locations.map((loc) => (
                    <option key={loc.code} value={loc.code}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* QR Card Preview */}
            <div
              ref={qrRef}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center space-y-3"
            >
              <div className="bg-white p-3 rounded-xl shadow-xs border border-slate-200">
                <QRCodeSVG
                  value={finalUrl}
                  size={180}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="text-center space-y-0.5">
                <span className="font-bold text-slate-900 text-xs">
                  {selectedLoc ? selectedLoc.name : 'GCET Wayfinder'}
                </span>
                <p className="font-mono text-[10px] text-slate-500 break-all px-2 max-w-xs">
                  {finalUrl}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleDownloadQR}
                className="flex items-center justify-center gap-1.5 bg-gcet-navy hover:bg-slate-800 text-white font-semibold py-2 px-3 rounded-xl transition-colors shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Signboard PNG</span>
              </button>
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2 px-3 rounded-xl transition-colors border border-slate-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
                <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Test / Simulate Checkpoint QR */}
        {activeTab === 'scan' && (
          <div className="p-5 space-y-4 text-xs">
            {/* Real World Smartphone Info Banner */}
            <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3.5 text-blue-900 space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-xs text-gcet-blue">
                <Smartphone className="w-4 h-4 text-gcet-blue shrink-0" />
                <span>How Campus Visitors Use QR Codes</span>
              </p>
              <p className="text-[11px] text-blue-800 leading-relaxed">
                In real life, visitors simply point their smartphone camera or Google Lens at physical signboards installed across GCET. The phone browser directly opens the route with origin and destination waypoints pre-loaded.
              </p>
            </div>

            {/* File Upload Box */}
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 bg-slate-50 flex flex-col items-center justify-center text-center space-y-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <div className="w-10 h-10 rounded-full bg-slate-200/80 text-slate-700 flex items-center justify-center">
                <Upload className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-xs">Upload QR Code Image / Screenshot</p>
                <p className="text-[10px] text-slate-500">Test decoding by uploading any QR image file</p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-white hover:bg-slate-100 text-slate-800 font-semibold py-1.5 px-3 rounded-lg border border-slate-300 shadow-2xs transition-colors cursor-pointer"
              >
                Choose QR Image
              </button>

              {scannerStatus && (
                <p className="text-[10px] text-slate-600 font-medium mt-1">
                  {scannerStatus}
                </p>
              )}
            </div>

            {/* Quick 1-Click Checkpoint Simulation (For Live Demos & Evaluators) */}
            <div className="space-y-1.5 pt-1">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Simulate Physical Signboard Scan (Viva / Live Demo):
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  onClick={() => handleSimulateScan('D-BLOCK', 'gate')}
                  className="flex items-center justify-between px-3 py-2 bg-slate-100 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl transition-all cursor-pointer text-left"
                >
                  <div>
                    <span className="font-bold text-slate-900 block">Scan Main Gate Checkpoint QR</span>
                    <span className="text-[10px] text-slate-500">Origin: Main Gate ➔ Target: Admission & ERP (D-Block)</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
                </button>

                <button
                  onClick={() => handleSimulateScan('GBS', 'cafeteria')}
                  className="flex items-center justify-between px-3 py-2 bg-slate-100 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-xl transition-all cursor-pointer text-left"
                >
                  <div>
                    <span className="font-bold text-slate-900 block">Scan Cafeteria Checkpoint QR</span>
                    <span className="text-[10px] text-slate-500">Origin: Cafeteria ➔ Target: Central Library (GBS)</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gcet-blue shrink-0" />
                </button>

                <button
                  onClick={() => handleSimulateScan('A-BLOCK', 'c_block')}
                  className="flex items-center justify-between px-3 py-2 bg-slate-100 hover:bg-amber-50 hover:border-amber-300 border border-slate-200 rounded-xl transition-all cursor-pointer text-left"
                >
                  <div>
                    <span className="font-bold text-slate-900 block">Scan C-Block Rotary QR</span>
                    <span className="text-[10px] text-slate-500">Origin: C-Block ➔ Target: Block A Coding Labs</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-600 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
