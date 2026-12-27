import { useEffect } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { divIcon } from 'leaflet';
import type { Point } from '../types';

export type MapPin = Point & { id: string; letter: string; color: string; label: string };

const SARAJEVO: [number, number] = [43.8575, 18.418];

function makeIcon(pin: MapPin) {
  return divIcon({
    className: '',
    html: `<div style="background:${pin.color};color:white;border:2px solid white;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;font-weight:bold;font-size:16px">${pin.letter}</div>`,
    iconSize: [32, 32],
  });
}

// Zooms the map so the whole route is visible.
function FitToPath({ path }: { path: Point[] }) {
  const map = useMap();
  useEffect(() => {
    if (path.length > 1) map.fitBounds(path.map((p) => [p.lat, p.lng]), { padding: [40, 40] });
  }, [map, path]);
  return null;
}

// The map is extra help for people with some sight. Everything on it is also in a list on the page.
export function MapView({ pins, path = [] }: { pins: MapPin[]; path?: Point[] }) {
  return (
    <div className="h-80 overflow-hidden rounded-lg border-2 border-ink lg:h-[32rem]">
      <MapContainer center={SARAJEVO} zoom={14} className="z-0 h-full" scrollWheelZoom={false}>
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {path.length > 1 && <Polyline positions={path.map((p) => [p.lat, p.lng])} pathOptions={{ color: '#1d6fe0', weight: 7 }} />}
        {pins.map((pin) => (
          <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={makeIcon(pin)} title={pin.label} alt={pin.label}>
            <Popup>{pin.label}</Popup>
          </Marker>
        ))}
        <FitToPath path={path} />
      </MapContainer>
    </div>
  );
}
