import React, { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Marker,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import {
  AlertTriangle,
  Flame,
  Droplets,
  ShieldAlert,
  Filter,
  ExternalLink,
  Clock,
  MapPin,
  CheckCircle,
  Activity,
  Sun,
  PlusCircle,
  Radio,
  Send,
  X,
  Compass,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { SystemDistinctionBanner } from '../components/SystemDistinctionBanner';

// Custom icons for Leaflet markers
const createHazardIcon = (color: string, emoji: string) => {
  return L.divIcon({
    className: 'custom-hazard-div-icon',
    html: `<div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 13px; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">${emoji}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

const MapController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

export const AlertsPage: React.FC = () => {
  // Navigation / Filter Tab
  const [activeTab, setActiveTab] = useState<'ALL' | 'EARTHQUAKES' | 'FLOODS' | 'DROUGHTS' | 'FIRES' | 'WARNINGS'>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');

  // Real-time Hazard Datasets
  const [earthquakes, setEarthquakes] = useState<any[]>([]);
  const [floods, setFloods] = useState<any[]>([]);
  const [droughts, setDroughts] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [hazards, setHazards] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Map view state
  const [mapCenter, setMapCenter] = useState<[number, number]>([22.5, 82.0]);
  const [mapZoom, setMapZoom] = useState<number>(5);

  // Reporter Modal State
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [reportDistrict, setReportDistrict] = useState<string>('IND_OD_KEN');
  const [reportType, setReportType] = useState<string>('Flood');
  const [reportSeverity, setReportSeverity] = useState<string>('Severe');
  const [reportLocation, setReportLocation] = useState<string>('');
  const [reportLat, setReportLat] = useState<string>('20.54');
  const [reportLng, setReportLng] = useState<string>('86.60');
  const [reportNotes, setReportNotes] = useState<string>('');
  const [reportSubmitting, setReportSubmitting] = useState<boolean>(false);
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  // Current user info from localStorage
  const currentUserRole = localStorage.getItem('climate_role') || 'PUBLIC_USER';
  const currentUserName = localStorage.getItem('climate_user') || 'Field Correspondent';

  const loadAllHazardData = () => {
    setLoading(true);
    Promise.all([
      api.getEarthquakes(),
      api.getFloods(),
      api.getDroughts(),
      api.getAlerts({ severity: selectedSeverity !== 'ALL' ? selectedSeverity : undefined }),
      api.getHazards()
    ])
      .then(([eqRes, floodRes, droughtRes, alertRes, hazardRes]) => {
        setEarthquakes(eqRes || []);
        setFloods(floodRes || []);
        setDroughts(droughtRes || []);
        setAlerts(alertRes || []);
        setHazards(hazardRes || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load real-time alerts:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadAllHazardData();
  }, [selectedSeverity]);

  const handleReporterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportSubmitting(true);
    try {
      await api.reportHazard({
        district_id: reportDistrict,
        hazard_type: reportType,
        severity: reportSeverity,
        location_detail: reportLocation || 'Field observation reported by correspondent',
        latitude: parseFloat(reportLat) || 20.54,
        longitude: parseFloat(reportLng) || 86.60,
        reporter_name: `${currentUserName} (${currentUserRole})`,
        reporter_notes: reportNotes
      });
      setReportStatus('Hazard incident reported successfully and added to live map!');
      setTimeout(() => {
        setShowReportModal(false);
        setReportStatus(null);
        loadAllHazardData();
      }, 1200);
    } catch (err: any) {
      console.error('Failed to report hazard:', err);
      setReportStatus('Error submitting report. Please try again.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev?.toLowerCase()) {
      case 'red':
      case 'extreme':
        return 'bg-red-100 text-red-950 border-red-300 font-bold';
      case 'orange':
      case 'severe':
        return 'bg-orange-100 text-orange-950 border-orange-300 font-bold';
      case 'yellow':
      case 'moderate':
        return 'bg-amber-100 text-amber-950 border-amber-300 font-bold';
      default:
        return 'bg-emerald-100 text-emerald-950 border-emerald-300 font-bold';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Title & Reporter CTA Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-rose-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Multi-Agency Real-Time Hazard Observation Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Live Earthquakes, Floods, Droughts & Warnings
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-3xl">
            Real-time seismic telemetry (USGS), river basin flood stages (CWC / Open-Meteo), soil moisture drought monitoring, and satellite thermal detections (NASA FIRMS).
          </p>
        </div>

        {/* Reporter Action Button */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#4D6D53] to-[#7DA683] hover:from-[#3E5643] hover:to-[#628B68] text-white text-xs font-bold shadow-md hover:shadow-lg transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit Ground Hazard Report</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* 1. Earthquakes */}
        <div
          onClick={() => setActiveTab('EARTHQUAKES')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer shadow-xs ${
            activeTab === 'EARTHQUAKES' ? 'bg-rose-50 border-rose-300' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-rose-600 mb-1">
            <span className="text-xs font-bold">Earthquakes</span>
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-xl font-mono font-extrabold text-slate-900">{earthquakes.length} Events</div>
          <div className="text-[10px] text-slate-500 mt-0.5">USGS Live (M2.5+ South Asia)</div>
        </div>

        {/* 2. River Floods */}
        <div
          onClick={() => setActiveTab('FLOODS')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer shadow-xs ${
            activeTab === 'FLOODS' ? 'bg-sky-50 border-sky-300' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-sky-600 mb-1">
            <span className="text-xs font-bold">Floods & Inundation</span>
            <Droplets className="w-4 h-4" />
          </div>
          <div className="text-xl font-mono font-extrabold text-slate-900">{floods.length} River Basins</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Discharge & Spillover Alerts</div>
        </div>

        {/* 3. Drought Areas */}
        <div
          onClick={() => setActiveTab('DROUGHTS')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer shadow-xs ${
            activeTab === 'DROUGHTS' ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-amber-600 mb-1">
            <span className="text-xs font-bold">Drought Belts</span>
            <Sun className="w-4 h-4" />
          </div>
          <div className="text-xl font-mono font-extrabold text-slate-900">{droughts.length} Arid Zones</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Topsoil Moisture &lt; 0.12 m³/m³</div>
        </div>

        {/* 4. Active Fires */}
        <div
          onClick={() => setActiveTab('FIRES')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer shadow-xs ${
            activeTab === 'FIRES' ? 'bg-orange-50 border-orange-300' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-orange-600 mb-1">
            <span className="text-xs font-bold">Thermal Fires</span>
            <Flame className="w-4 h-4" />
          </div>
          <div className="text-xl font-mono font-extrabold text-slate-900">{hazards.length} Hotspots</div>
          <div className="text-[10px] text-slate-500 mt-0.5">NASA FIRMS Satellite VIIRS</div>
        </div>

        {/* 5. Official Warnings */}
        <div
          onClick={() => setActiveTab('WARNINGS')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer shadow-xs ${
            activeTab === 'WARNINGS' ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-600 mb-1">
            <span className="text-xs font-bold">Official Warnings</span>
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div className="text-xl font-mono font-extrabold text-slate-900">{alerts.length} Warnings</div>
          <div className="text-[10px] text-slate-500 mt-0.5">IMD / NDMA Bulletins</div>
        </div>
      </div>

      {/* Real-time Interactive Leaflet Map */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Compass className="w-4 h-4 text-emerald-700" />
            <h2 className="text-sm font-bold text-slate-900 m-0">
              Interactive Live Hazard Geospatial Map (India & South Asia)
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            {[
              { id: 'ALL', label: 'All Live Incidents', color: 'bg-slate-800 text-white' },
              { id: 'EARTHQUAKES', label: '⚡ Earthquakes', color: 'bg-rose-100 text-rose-900 border-rose-300' },
              { id: 'FLOODS', label: '🌊 River Floods', color: 'bg-sky-100 text-sky-900 border-sky-300' },
              { id: 'DROUGHTS', label: '☀️ Drought Arid Belts', color: 'bg-amber-100 text-amber-900 border-amber-300' },
              { id: 'FIRES', label: '🔥 Wildfires', color: 'bg-orange-100 text-orange-900 border-orange-300' },
              { id: 'WARNINGS', label: '📢 IMD Warnings', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`px-2.5 py-1 rounded-lg border transition ${
                  activeTab === t.id
                    ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Map Container */}
        <div className="h-[420px] w-full rounded-xl overflow-hidden border border-slate-200 relative bg-slate-100">
          <MapContainer center={mapCenter} zoom={mapZoom} scrollWheelZoom={true} className="w-full h-full z-10">
            <MapController center={mapCenter} zoom={mapZoom} />
            <TileLayer
              attribution='&copy; Esri, Maxar, Earthstar Geographics'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={18}
            />
            <TileLayer
              attribution='&copy; Esri'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
              maxZoom={18}
            />

            {/* Earthquakes Markers (USGS) */}
            {(activeTab === 'ALL' || activeTab === 'EARTHQUAKES') &&
              earthquakes.map((eq) => (
                <Marker
                  key={eq.id}
                  position={[eq.latitude, eq.longitude]}
                  icon={createHazardIcon('#E11D48', '⚡')}
                >
                  <Popup>
                    <div className="text-xs space-y-1 p-1">
                      <div className="font-bold text-rose-700 flex items-center justify-between">
                        <span>Magnitude {eq.magnitude} Earthquake</span>
                        <span className="text-[10px] bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 font-mono">
                          {eq.severity}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-900">{eq.place}</div>
                      <div className="text-slate-600 text-[11px]">
                        <b>Depth:</b> {eq.depth_km} km • <b>Tectonic Region:</b> {eq.region}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(eq.event_timestamp).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">Source: {eq.source}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}

            {/* River Floods Markers */}
            {(activeTab === 'ALL' || activeTab === 'FLOODS') &&
              floods.map((fl) => (
                <Marker
                  key={fl.id}
                  position={[fl.latitude, fl.longitude]}
                  icon={createHazardIcon('#0284C7', '🌊')}
                >
                  <Popup>
                    <div className="text-xs space-y-1 p-1">
                      <div className="font-bold text-sky-700 flex items-center justify-between">
                        <span>{fl.river_name}</span>
                        <span className="text-[10px] bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200 font-mono">
                          {fl.severity}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">{fl.warning_headline}</div>
                      <div className="text-slate-700 text-[11px]">
                        <b>Discharge:</b> {fl.current_discharge_m3s.toLocaleString()} m³/s (Danger: {fl.danger_level_m3s.toLocaleString()} m³/s)
                      </div>
                      <div className="text-slate-600 text-[11px]">
                        <b>24h Rainfall:</b> {fl.precipitation_24h_mm} mm • <b>Inundated:</b> {fl.inundated_area_sqkm} km²
                      </div>
                      <div className="text-slate-500 text-[10px] italic">{fl.advisory}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}

            {/* Drought Markers */}
            {(activeTab === 'ALL' || activeTab === 'DROUGHTS') &&
              droughts.map((dr) => (
                <Marker
                  key={dr.id}
                  position={[dr.latitude, dr.longitude]}
                  icon={createHazardIcon('#D97706', '☀️')}
                >
                  <Popup>
                    <div className="text-xs space-y-1 p-1">
                      <div className="font-bold text-amber-700 flex items-center justify-between">
                        <span>{dr.region_name}</span>
                        <span className="text-[10px] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-mono">
                          {dr.severity} Drought
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">{dr.headline}</div>
                      <div className="text-slate-700 text-[11px]">
                        <b>Topsoil Moisture:</b> {dr.soil_moisture_m3m3} m³/m³ (Normal: {dr.normal_soil_moisture_m3m3} m³/m³)
                      </div>
                      <div className="text-slate-600 text-[11px]">
                        <b>Rainfall Deficit:</b> {dr.rainfall_deficit_pct}% • <b>Dry Days:</b> {dr.consecutive_dry_days} days
                      </div>
                      <div className="text-slate-500 text-[10px] italic">{dr.advisory}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}

            {/* Wildfires Markers (NASA FIRMS) */}
            {(activeTab === 'ALL' || activeTab === 'FIRES') &&
              hazards.map((h) => (
                <Marker
                  key={`fire-${h.id}`}
                  position={[h.latitude, h.longitude]}
                  icon={createHazardIcon('#EA580C', '🔥')}
                >
                  <Popup>
                    <div className="text-xs space-y-1 p-1">
                      <div className="font-bold text-orange-700">{h.hazard_type}</div>
                      <div className="font-semibold text-slate-900">{h.location_detail}</div>
                      <div className="text-[11px] text-slate-600">
                        {h.district_name} ({h.state_name}) • Coords: {h.latitude}°, {h.longitude}°
                      </div>
                      <div className="text-[10px] text-slate-400">Source: {h.source_name}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
          </MapContainer>
        </div>
      </div>

      {/* SECTION 1: Real-Time Earthquakes (USGS) */}
      {(activeTab === 'ALL' || activeTab === 'EARTHQUAKES') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-rose-600" />
              <h2 className="text-base font-bold text-slate-900 m-0">Real-Time Earthquakes (USGS Live Network)</h2>
            </div>
            <span className="text-xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded">
              {earthquakes.length} Events Detected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {earthquakes.map((eq) => (
              <div
                key={eq.id}
                onClick={() => {
                  setMapCenter([eq.latitude, eq.longitude]);
                  setMapZoom(7);
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-rose-400 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-2 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      Magnitude {eq.magnitude}
                    </span>
                    <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded border ${getSeverityBadge(eq.severity)}`}>
                      {eq.severity}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-rose-700 transition line-clamp-2">
                    {eq.place}
                  </h3>
                </div>

                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 space-y-1">
                  <div className="flex justify-between">
                    <span>Focal Depth:</span>
                    <span className="font-mono font-semibold text-slate-800">{eq.depth_km} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tectonic Zone:</span>
                    <span className="font-semibold text-slate-700">{eq.region}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
                    <span>{new Date(eq.event_timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-emerald-700 font-semibold flex items-center space-x-1">
                      <span>Locate</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: Live River Floods & Inundations */}
      {(activeTab === 'ALL' || activeTab === 'FLOODS') && (
        <div className="space-y-3 pt-3 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Droplets className="w-4 h-4 text-sky-600" />
              <h2 className="text-base font-bold text-slate-900 m-0">Live River Floods & Inundation Hazards</h2>
            </div>
            <span className="text-xs font-mono font-bold bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded">
              {floods.length} Active River Basins
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {floods.map((fl) => (
              <div
                key={fl.id}
                onClick={() => {
                  setMapCenter([fl.latitude, fl.longitude]);
                  setMapZoom(8);
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-sky-400 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-600 animate-pulse"></span>
                      <span className="font-bold text-xs text-sky-900">{fl.basin}</span>
                    </div>
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded border ${getSeverityBadge(fl.severity)}`}>
                      {fl.water_level_status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 transition">
                    {fl.warning_headline}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{fl.advisory}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Discharge</div>
                    <div className="text-xs font-mono font-bold text-slate-800">
                      {fl.current_discharge_m3s.toLocaleString()} m³/s
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">24h Rainfall</div>
                    <div className="text-xs font-mono font-bold text-sky-700">{fl.precipitation_24h_mm} mm</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Inundation</div>
                    <div className="text-xs font-mono font-bold text-slate-800">{fl.inundated_area_sqkm} km²</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <div>
                    <b>Districts: </b>
                    <span>{fl.affected_districts.join(', ')}</span>
                  </div>
                  <span className="text-emerald-700 font-bold group-hover:underline">Locate on Map →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: Live Drought & Soil Moisture Monitoring */}
      {(activeTab === 'ALL' || activeTab === 'DROUGHTS') && (
        <div className="space-y-3 pt-3 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sun className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-bold text-slate-900 m-0">Real-Time Drought & Topsoil Moisture Deficit</h2>
            </div>
            <span className="text-xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
              {droughts.length} Monitored Belts
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {droughts.map((dr) => (
              <div
                key={dr.id}
                onClick={() => {
                  setMapCenter([dr.latitude, dr.longitude]);
                  setMapZoom(7);
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-amber-400 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <span className="font-bold text-xs text-amber-900">{dr.region_name} ({dr.state_name})</span>
                    </div>
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded border ${getSeverityBadge(dr.severity)}`}>
                      {dr.severity} Drought
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition">
                    {dr.headline}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{dr.advisory}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Soil Moisture</div>
                    <div className="text-xs font-mono font-bold text-rose-700">
                      {dr.soil_moisture_m3m3} m³/m³
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Rain Deficit</div>
                    <div className="text-xs font-mono font-bold text-amber-700">{dr.rainfall_deficit_pct}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Dry Run</div>
                    <div className="text-xs font-mono font-bold text-slate-800">{dr.consecutive_dry_days} days</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <div>
                    <b>Affected: </b>
                    <span>{dr.affected_districts.join(', ')}</span>
                  </div>
                  <span className="text-emerald-700 font-bold group-hover:underline">Locate on Map →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: Official Statutory Government Alerts */}
      {(activeTab === 'ALL' || activeTab === 'WARNINGS') && (
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-bold text-slate-900 m-0">Official District Meteorological Warnings</h2>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
              {alerts.length} Warnings Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] border uppercase ${getSeverityBadge(a.severity)}`}>
                      {a.severity} Warning
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Valid: {new Date(a.valid_until).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2">{a.headline}</h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">{a.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Location:</span>
                    <span className="font-bold text-slate-800">{a.district_name}, {a.state_name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Authority:</span>
                    <span className="font-semibold text-emerald-800">{a.issuing_authority}</span>
                  </div>
                  <div className="pt-1 flex justify-end">
                    <a
                      href={a.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-900 font-semibold"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Field Reporter Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Radio className="w-5 h-5 text-[#4D6D53]" />
                <h3 className="text-base font-bold text-slate-900">Submit Real-Time Ground Hazard Report</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Logged in as <b className="text-slate-800">{currentUserName}</b> ({currentUserRole}). Your ground telemetry will be recorded directly into the platform's live database.
            </p>

            {reportStatus && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold">
                {reportStatus}
              </div>
            )}

            <form onSubmit={handleReporterSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Hazard Type</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#4D6D53]"
                  >
                    <option value="Flood">🌊 Flood / Inundation</option>
                    <option value="Earthquake">⚡ Earthquake Tremor</option>
                    <option value="Drought">☀️ Severe Drought</option>
                    <option value="Forest Fire">🔥 Wildfire / Crop Burn</option>
                    <option value="Landslide">⛰️ Slope Failure / Landslide</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Severity Tier</label>
                  <select
                    value={reportSeverity}
                    onChange={(e) => setReportSeverity(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#4D6D53]"
                  >
                    <option value="Minor">Minor Incident</option>
                    <option value="Moderate">Moderate Alert</option>
                    <option value="Severe">Severe Emergency</option>
                    <option value="Extreme">Extreme Disaster</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Location Details / Landmark</label>
                <input
                  type="text"
                  required
                  value={reportLocation}
                  onChange={(e) => setReportLocation(e.target.value)}
                  placeholder="e.g. Near Kendrapara River Embankment Km 14"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#4D6D53]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={reportLat}
                    onChange={(e) => setReportLat(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#4D6D53]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={reportLng}
                    onChange={(e) => setReportLng(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#4D6D53]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Reporter Notes & Observations</label>
                <textarea
                  rows={2}
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="Describe road blockage, evacuation needs, or structural damage..."
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#4D6D53]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="px-4 py-1.5 rounded-lg bg-[#4D6D53] hover:bg-[#3E5643] text-white text-xs font-bold flex items-center space-x-1.5 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{reportSubmitting ? 'Submitting...' : 'Record Incident'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
