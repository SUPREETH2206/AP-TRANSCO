import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import api from '../lib/api';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Navigation, Map as MapIcon, Layers, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

// Fix for default marker icons in Leaflet
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIconRetina,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const AP_BOUNDS: L.LatLngBoundsExpression = [
    [12.6, 76.7], // Southwest
    [19.2, 84.8]  // Northeast
];

const AP_CENTER: [number, number] = [15.9129, 79.7400];

function HeatmapLayer({ points }: { points: any[] }) {
    const map = useMap();

    useEffect(() => {
        if (!points || points.length === 0) return;

        const heatPoints = points.map(p => [p.lat, p.lng, (p.intensity || 50) / 100]);
        const heatLayer = (L as any).heatLayer(heatPoints, {
            radius: 40,
            blur: 25,
            maxZoom: 12,
            gradient: { 0.2: 'yellow', 0.4: 'orange', 0.6: 'red', 0.9: 'darkred' }
        }).addTo(map);

        return () => {
            map.removeLayer(heatLayer);
        };
    }, [map, points]);

    return null;
}

function MapResizer() {
    const map = useMap();
    useEffect(() => {
        setTimeout(() => {
            map.invalidateSize();
        }, 500);
    }, [map]);
    return null;
}

function ResetButton() {
    const map = useMap();
    return (
        <Button size="sm" variant="outline" onClick={() => map.fitBounds(AP_BOUNDS)} className="h-8 gap-2 font-semibold">
            <Navigation className="w-4 h-4" /> Reset View
        </Button>
    );
}

export default function CommandCenter() {
    const [cases, setCases] = useState<any[]>([]);
    const [hotspots, setHotspots] = useState<any[]>([]);
    const [consumers, setConsumers] = useState<any[]>([]);
    const [viewMode, setViewMode] = useState<'markers' | 'heatmap'>('markers');
    const [mapError, setMapError] = useState(false);
    const { token } = useAuthStore();

    useEffect(() => {
        const fetchData = async () => {
            if (!token) return;
            try {
                const [casesRes, consumersRes, hotspotsRes] = await Promise.all([
                    api.get('/cases'),
                    api.get('/consumers'),
                    api.get('/analytics/hotspots')
                ]);
                setCases(casesRes.data);
                setConsumers(consumersRes.data);
                setHotspots(hotspotsRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [token]);

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4 max-w-7xl mx-auto pb-4">
            <div className="flex items-center justify-between bg-card p-4 rounded-xl border shadow-sm">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">Spatial Command Center</h2>
                    <p className="text-muted-foreground text-xs font-medium mt-1">Geospatial tracking of anomalous grids and vigilance teams.</p>
                </div>
                <div className="flex items-center gap-2 bg-muted/50 p-1.5 rounded-lg border">
                    <Button
                        size="sm"
                        variant={viewMode === 'markers' ? 'default' : 'ghost'}
                        onClick={() => setViewMode('markers')}
                        className="h-8 px-3 gap-2"
                    >
                        <MapIcon className="w-4 h-4" /> Live Assets
                    </Button>
                    <Button
                        size="sm"
                        variant={viewMode === 'heatmap' ? 'default' : 'ghost'}
                        onClick={() => setViewMode('heatmap')}
                        className="h-8 px-3 gap-2"
                    >
                        <Layers className="w-4 h-4" /> Threat Heatmap
                    </Button>
                    <div className="w-px h-6 bg-border mx-1"></div>
                </div>
            </div>

            <Card className="flex-1 overflow-hidden border shadow-sm relative rounded-xl">
                {mapError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/20 backdrop-blur-sm z-50">
                        <AlertTriangle className="w-12 h-12 text-destructive mb-4 animate-bounce" />
                        <h3 className="text-xl font-bold">Map Loading Failed</h3>
                        <p className="text-muted-foreground">Unable to fetch map tiles. Please check your connection.</p>
                        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>Retry Connection</Button>
                    </div>
                ) : (
                    <MapContainer
                        center={AP_CENTER}
                        zoom={7}
                        style={{ height: '100%', width: '100%' }}
                        attributionControl={false}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            eventHandlers={{
                                tileerror: () => setMapError(true)
                            }}
                        />
                        <MapResizer />

                        {viewMode === 'markers' ? (
                            <>
                                <Marker position={[16.5062, 80.6480]}>
                                    <Popup>
                                        <div className="px-3 py-2 font-sans rounded-md">
                                            <h4 className="font-extrabold text-sm text-blue-700">AP TRANSCO Head Office</h4>
                                            <p className="text-xs text-slate-600 font-semibold uppercase mt-0.5">Vijayawada Circle Command</p>
                                        </div>
                                    </Popup>
                                </Marker>

                                {consumers.map(conn => (
                                    conn.coordinates && conn.coordinates.length === 2 && (
                                        <Marker
                                            key={conn.id || conn._id}
                                            position={[conn.coordinates[0], conn.coordinates[1]]}
                                            icon={L.divIcon({
                                                className: '',
                                                html: `<div class="w-3 h-3 rounded-full border border-white/50 bg-blue-400/80 shadow-sm"></div>`
                                            })}
                                        >
                                            <Popup>
                                                <div className="p-3 min-w-[200px] font-sans">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-black">{conn.consumerNumber || conn.consumerNo}</span>
                                                        <span className="text-[10px] text-slate-400 font-bold">ASSET</span>
                                                    </div>
                                                    <h4 className="font-bold text-sm text-slate-900 leading-tight">{conn.name}</h4>
                                                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">{conn.address}</p>
                                                    <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-slate-100">
                                                        <div>
                                                            <div className="text-[9px] text-slate-400 uppercase font-bold">Pincode</div>
                                                            <div className="text-xs font-bold text-slate-700">{conn.pincode || 'N/A'}</div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[9px] text-slate-400 uppercase font-bold">Risk Score</div>
                                                            <div className={`text-xs font-black ${conn.riskScore > 70 ? 'text-red-600' : 'text-green-600'}`}>{conn.riskScore || 0}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Popup>
                                        </Marker>
                                    )
                                ))}

                                {cases.map(c => (
                                    c.consumer?.coordinates && c.consumer.coordinates.length === 2 && (
                                        <Marker
                                            key={c.id || c._id}
                                            position={[c.consumer.coordinates[0], c.consumer.coordinates[1]]}
                                            icon={L.divIcon({
                                                className: '',
                                                html: `<div class="w-6 h-6 rounded-full border-2 border-white shadow-xl animate-pulse flex items-center justify-center" style="background-color: ${c.severity === 'CRITICAL' ? '#ef4444' : c.severity === 'HIGH' ? '#f59e0b' : '#3b82f6'}">
                                                    <div class="w-2 h-2 rounded-full bg-white"></div>
                                                </div>`
                                            })}
                                        >
                                            <Popup>
                                                <div className="p-3 min-w-[220px] font-sans">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-black">{c.caseNumber}</span>
                                                        <span className={`text-[10px] font-black uppercase tracking-tighter ${c.severity === 'CRITICAL' ? 'text-red-600' :
                                                            c.severity === 'HIGH' ? 'text-orange-500' : 'text-blue-500'
                                                            }`}>{c.severity}</span>
                                                    </div>
                                                    <h4 className="font-black text-xs text-slate-500 uppercase tracking-widest leading-tight">{c.anomalyType?.replace(/_/g, ' ')}</h4>
                                                    <div className="mt-2.5">
                                                        <div className="text-xs font-bold text-slate-900">{c.consumer.name}</div>
                                                        <div className="text-[10px] text-slate-500 mt-0.5">{c.consumer.address}</div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-3 mt-3 pt-2.5 border-t border-slate-100">
                                                        <div>
                                                            <div className="text-[9px] text-slate-400 uppercase font-bold">Threat Score</div>
                                                            <div className="text-sm font-black text-slate-900">{c.score}</div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[9px] text-slate-400 uppercase font-bold">Status</div>
                                                            <div className="text-[10px] font-black text-blue-600 bg-blue-50 px-1 rounded inline-block mt-0.5">{c.status}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Popup>
                                        </Marker>
                                    )
                                ))}
                            </>
                        ) : (
                            <HeatmapLayer points={hotspots} />
                        )}

                        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                            <ResetButton />
                        </div>
                    </MapContainer>
                )}

                <div className="absolute bottom-6 left-6 z-[1000] w-80 space-y-4 shadow-2xl">
                    <Card className="bg-slate-900/80 dark:bg-slate-950/90 backdrop-blur-xl border border-slate-700/50 text-slate-200 overflow-hidden shadow-2xl rounded-2xl relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-red-500/10 pointer-events-none"></div>
                        <div className="p-4 border-b border-slate-700/50 bg-slate-800/50 relative z-10">
                            <h4 className="font-extrabold text-xs uppercase tracking-widest text-blue-400 flex items-center gap-2">
                                <Navigation className="w-4 h-4" /> Live Map Legend
                            </h4>
                        </div>
                        <div className="p-4 relative z-10">
                            {viewMode === 'markers' ? (
                                <div className="space-y-3.5 text-xs font-semibold tracking-wide">
                                    <div className="flex items-center gap-3">
                                        <span className="w-3.5 h-3.5 rounded-sm bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.8)] border border-blue-400"></span>
                                        <span className="text-white">AP TRANSCO Headquarters</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="w-3.5 h-3.5 rounded-full bg-red-800 shadow-[0_0_10px_rgba(153,27,27,0.8)] border border-red-500"></span>
                                        <span className="text-red-200">CRITICAL Anomaly (Priority 1)</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="w-3.5 h-3.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] border border-red-300"></span>
                                        <span className="text-red-300">HIGH Severity Open Case</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="w-3.5 h-3.5 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)] border border-orange-300"></span>
                                        <span className="text-orange-200">Under Review / Field Assigned</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3 text-xs font-semibold">
                                    <div className="flex items-center gap-3">
                                        <div className="w-24 h-3.5 rounded-full shadow-inner bg-gradient-to-r from-blue-500/20 via-orange-400 to-red-600 border border-slate-700"></div>
                                        <span className="text-slate-300">Intensity Gradient</span>
                                    </div>
                                    <p className="text-slate-400 mt-2 leading-relaxed">Hotspots weigh case frequency multiplied by historical severity scores, emitting predictive threat signals.</p>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            </Card>
        </div>
    );
}
