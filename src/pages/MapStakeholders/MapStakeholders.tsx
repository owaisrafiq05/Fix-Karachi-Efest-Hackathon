import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import PageMeta from "../../components/common/PageMeta";
import { useI18n } from "../../context/I18nContext";
import { API_URL } from "../../config/api";

const icons: Record<string, L.Icon> = {
  "end-user": new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/25/25694.png",
    iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30],
  }),
  pickup: new L.Icon({
    iconUrl: "ke.png", iconSize: [60, 60], iconAnchor: [15, 30], popupAnchor: [0, -30],
  }),
  recycling: new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/1048/1048941.png",
    iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30],
  }),
};

const stakeholders = [
  { name: "Karachi Civic Hub", role: "end-user", position: [24.8607, 67.0011] as [number, number] },
  { name: "Pickup Truck - DHA", role: "pickup", position: [24.8138, 67.0645] as [number, number] },
  { name: "Pickup Truck - Gulshan", role: "pickup", position: [24.9177, 67.0997] as [number, number] },
  { name: "Recycling Center", role: "recycling", position: [24.8900, 67.0150] as [number, number] },
];

interface HeatPoint {
  lat: number; lng: number; intensity: number; category: string; status: string;
}

const MapStakeholders = () => {
  const { t } = useI18n();
  const [heatmap, setHeatmap] = useState<HeatPoint[]>([]);
  const [showHeatmap, setShowHeatmap] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/civic/heatmap`)
      .then((r) => r.json())
      .then(setHeatmap)
      .catch(() => {});
    const iv = setInterval(() => {
      fetch(`${API_URL}/civic/heatmap`).then((r) => r.json()).then(setHeatmap).catch(() => {});
    }, 20000);
    return () => clearInterval(iv);
  }, []);

  const homePosition = stakeholders[0].position;
  const truckPosition = stakeholders[1].position;

  return (
    <>
      <PageMeta title={`${t('civicMap')} | Fix Karachi`} description={t('tagline')} />
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">
              {t('civicMap')} — Karachi
            </h2>
            <p className="text-sm text-gray-500">{t('heatmap')} + live stakeholder tracking</p>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showHeatmap} onChange={(e) => setShowHeatmap(e.target.checked)} />
            Show Issue Heatmap ({heatmap.length})
          </label>
        </div>
        <MapContainer
          center={[24.8607, 67.0011]}
          zoom={12}
          scrollWheelZoom={true}
          className="h-[75vh] w-full rounded-2xl shadow-md z-0"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {showHeatmap && heatmap.map((p, i) => (
            <CircleMarker
              key={`heat-${i}`}
              center={[p.lat, p.lng]}
              radius={Math.max(8, p.intensity / 2)}
              pathOptions={{
                color: '#ef4444', fillColor: '#f59e0b',
                fillOpacity: 0.45, weight: 1,
              }}
            >
              <Popup>
                {t(`categories.${p.category}`)}<br />
                Priority: {p.intensity} — {t(`statuses.${p.status}`)}
              </Popup>
            </CircleMarker>
          ))}

          {homePosition && truckPosition && (
            <Polyline
              pathOptions={{ color: 'green', weight: 3, dashArray: '10, 10' }}
              positions={[homePosition, truckPosition]}
            />
          )}

          {stakeholders.map((s, index) => (
            <Marker key={index} position={s.position} icon={icons[s.role]}>
              <Popup><span className="font-semibold">{s.name}</span></Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </>
  );
};

export default MapStakeholders;
