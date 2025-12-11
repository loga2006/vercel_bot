import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Report, Ward, WardStats } from '../types';
import { Layers, Eye, EyeOff } from 'lucide-react';

interface MapViewProps {
  reports: Report[];
  wards: Ward[];
  wardStats: WardStats[];
  onToggleGate: (wardName: string) => void;
  onReportClick: (report: Report) => void;
}

const MapView: React.FC<MapViewProps> = ({ reports, wards, wardStats, onToggleGate, onReportClick }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const wardsLayerRef = useRef<L.LayerGroup | null>(null);
  const gatesLayerRef = useRef<L.LayerGroup | null>(null);
  const wardLayersMapRef = useRef<Map<string, L.Circle>>(new Map());
  
  const [showGates, setShowGates] = useState(true);

  // Chennai Coordinates - Centered to view all new zones
  const CHENNAI_CENTER: [number, number] = [13.0600, 80.2400];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f97316';
      case 'MODERATE': return '#eab308';
      default: return '#22c55e';
    }
  };

  const getStatusColor = (report: Report) => {
    if (report.status === 'RESOLVED') return '#22c55e';
    if (report.severity === 'CRITICAL') return '#ef4444';
    if (report.severity === 'HIGH') return '#f97316';
    return '#eab308';
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
    }).setView(CHENNAI_CENTER, 11);

    // Dark/Light mode compatible tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    L.control.attribution({ position: 'bottomright' }).addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Initialize Layers
    wardsLayerRef.current = L.layerGroup().addTo(map);
    gatesLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    // Cleanup
    return () => {
        map.remove();
        mapInstanceRef.current = null;
    };
  }, []);

  // Update Ward Layers and Popups
  useEffect(() => {
    if (!mapInstanceRef.current || !wardsLayerRef.current) return;

    const currentWardNames = new Set(wards.map(w => w.name));

    // Remove old layers
    wardLayersMapRef.current.forEach((layer, name) => {
        if (!currentWardNames.has(name)) {
            wardsLayerRef.current?.removeLayer(layer);
            wardLayersMapRef.current.delete(name);
        }
    });

    // Update or Create layers
    wards.forEach(ward => {
        // Find stats for this ward to determine risk level dynamically
        const stats = wardStats.find(s => s.name === ward.name);
        const currentRisk = stats ? stats.riskLevel : ward.risk;
        const color = getRiskColor(currentRisk);
        
        let circle = wardLayersMapRef.current.get(ward.name);

        // Create popup content DOM
        const container = document.createElement('div');
        container.className = "font-sans min-w-[180px]";
        
        const content = document.createElement('div');
        content.innerHTML = `
            <h3 class="font-bold text-sm border-b pb-1 mb-2">${ward.name}</h3>
            <div class="space-y-2 text-xs mb-3">
                <div class="flex justify-between items-center">
                    <span class="text-slate-500 font-medium">Flood Risk:</span> 
                    <span style="color:${color}" class="font-bold">${currentRisk}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-slate-500 font-medium">Drain Gates:</span> 
                    <span class="font-bold text-slate-700 bg-slate-100 px-1 rounded">${ward.gateStatus}</span>
                </div>
            </div>
        `;
        container.appendChild(content);

        // Add Toggle Button
        const btn = document.createElement('button');
        btn.className = "w-full py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded shadow-sm transition-colors flex items-center justify-center gap-1 active:scale-95";
        btn.innerHTML = '<span>⚙️ Update Gate Status</span>';
        btn.onclick = (e) => {
            e.stopPropagation(); // Prevent map click propagation
            onToggleGate(ward.name);
        };
        container.appendChild(btn);

        if (!circle) {
            // Create new circle if it doesn't exist
            circle = L.circle([ward.lat, ward.lng], {
                color: color,
                fillColor: color,
                fillOpacity: 0.1,
                weight: 2,
                radius: ward.radius,
                dashArray: '5, 10'
            });
            circle.addTo(wardsLayerRef.current!);
            wardLayersMapRef.current.set(ward.name, circle);
        } else {
            // Update existing circle properties
            circle.setStyle({ color, fillColor: color });
        }

        // Bind or update popup
        circle.bindPopup(container);
        
        // If popup is currently open, update its content immediately
        if (circle.isPopupOpen()) {
            circle.setPopupContent(container);
        }
    });

  }, [wards, wardStats, onToggleGate]);

  // Handle Gate Status Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !gatesLayerRef.current) return;

    gatesLayerRef.current.clearLayers();

    if (showGates) {
        wards.forEach(ward => {
            const emoji = ward.gateStatus.split(' ')[0] || '❓';
            
            const icon = L.divIcon({
                className: 'bg-transparent border-none',
                html: `<div class="text-2xl drop-shadow-md transform hover:scale-125 transition-transform cursor-pointer">${emoji}</div>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            });

            const marker = L.marker([ward.lat, ward.lng], { icon });
            
            // Allow clicking the icon to open the ward popup
            marker.on('click', () => {
                const circle = wardLayersMapRef.current.get(ward.name);
                if (circle) {
                    circle.openPopup();
                }
            });

            marker.addTo(gatesLayerRef.current!);
        });
    }

  }, [wards, showGates]);

  // Update Reports Markers
  useEffect(() => {
     if (!mapInstanceRef.current || !markersLayerRef.current) return;
     
     markersLayerRef.current.clearLayers();

     reports.forEach(report => {
        const color = getStatusColor(report);
        
        const marker = L.circleMarker([report.location.lat, report.location.lng], {
            radius: 8,
            fillColor: color,
            color: '#ffffff',
            weight: 2,
            opacity: 1,
            fillOpacity: 1
        });

        const popupContent = `
            <div class="font-sans min-w-[150px]">
                <div class="flex items-center gap-2 mb-1">
                    <span class="w-2 h-2 rounded-full" style="background-color: ${color}"></span>
                    <h3 class="font-bold text-sm text-slate-800">${report.category.replace('_', ' ')}</h3>
                </div>
                <p class="text-xs text-slate-600 mb-2 line-clamp-2">${report.description}</p>
                <div class="flex justify-between items-center text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                    <span>${report.status}</span>
                    <span>${report.severity}</span>
                </div>
            </div>
        `;
        
        marker.bindPopup(popupContent);
        
        marker.on('click', () => {
            onReportClick(report);
        });

        marker.addTo(markersLayerRef.current!);
     });

  }, [reports, onReportClick]);

  return (
    <div className="h-full w-full relative z-0">
      <div ref={mapContainerRef} className="h-full w-full bg-slate-100" />

      {/* Map Controls Overlay */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-[400]">
         <div className="bg-white/90 backdrop-blur p-3 rounded-xl shadow-lg border border-white/20 min-w-[160px]">
            <h1 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-200 pb-1">Live Monitor</h1>
            
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                {reports.length} Active Reports
            </div>

            <button
                onClick={() => setShowGates(!showGates)}
                className={`w-full text-xs flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium transition-all ${
                    showGates 
                    ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
                {showGates ? <Eye size={14} /> : <EyeOff size={14} />}
                {showGates ? 'Gate Status: ON' : 'Gate Status: OFF'}
            </button>
         </div>
      </div>

      {/* Legend Overlay */}
      <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur p-4 rounded-xl shadow-xl max-w-xs z-[400] border border-slate-100/50">
        <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-500" />
            Zone Status
        </h3>
        <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-red-500 border-2 border-white shadow-sm"></span>
                <span className="text-slate-600 font-medium">Critical / Blocked Gates</span>
            </div>
            <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-orange-500 border-2 border-white shadow-sm"></span>
                <span className="text-slate-600 font-medium">High Risk / Silt Alert</span>
            </div>
            <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-green-500 border-2 border-white shadow-sm"></span>
                <span className="text-slate-600 font-medium">Operational Gates</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;