import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Vehicle } from '@/types/vehicle';

// Fix default marker icon issue with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface VehicleMapProps {
  vehicles: Vehicle[];
  onSelectVehicle: (vehicle: Vehicle) => void;
  userLocation?: { lat: number; lng: number } | null;
}

// Parse location string to coordinates - tries "lat, lng" format
function parseLocation(location: string): { lat: number; lng: number } | null {
  const parts = location.split(',').map(s => parseFloat(s.trim()));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    // Validate reasonable lat/lng ranges
    if (Math.abs(parts[0]) <= 90 && Math.abs(parts[1]) <= 180) {
      return { lat: parts[0], lng: parts[1] };
    }
  }
  return null;
}

// Known Indian locations mapping for text-based locations
const LOCATION_MAP: Record<string, { lat: number; lng: number }> = {
  'pune': { lat: 18.5204, lng: 73.8567 },
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'nashik': { lat: 19.9975, lng: 73.7898 },
  'nagpur': { lat: 21.1458, lng: 79.0882 },
  'aurangabad': { lat: 19.8762, lng: 75.3433 },
  'solapur': { lat: 17.6599, lng: 75.9064 },
  'kolhapur': { lat: 16.7050, lng: 74.2433 },
  'satara': { lat: 17.6805, lng: 74.0183 },
  'sangli': { lat: 16.8524, lng: 74.5815 },
  'jalgaon': { lat: 21.0077, lng: 75.5626 },
  'ahmednagar': { lat: 19.0948, lng: 74.7480 },
  'latur': { lat: 18.3968, lng: 76.5604 },
  'beed': { lat: 18.9890, lng: 75.7531 },
  'osmanabad': { lat: 18.1860, lng: 76.0410 },
  'parbhani': { lat: 19.2610, lng: 76.7748 },
  'nanded': { lat: 19.1383, lng: 77.3210 },
  'hingoli': { lat: 19.7170, lng: 77.1500 },
  'washim': { lat: 20.1120, lng: 77.1320 },
  'buldhana': { lat: 20.5293, lng: 76.1845 },
  'amravati': { lat: 20.9320, lng: 77.7523 },
  'akola': { lat: 20.7002, lng: 77.0082 },
  'yavatmal': { lat: 20.3899, lng: 78.1307 },
  'chandrapur': { lat: 19.9615, lng: 79.2961 },
  'gadchiroli': { lat: 20.1809, lng: 80.0000 },
  'bhandara': { lat: 21.1669, lng: 79.6500 },
  'gondia': { lat: 21.4624, lng: 80.1920 },
  'wardha': { lat: 20.7453, lng: 78.6022 },
  'ratnagiri': { lat: 16.9944, lng: 73.3000 },
  'sindhudurg': { lat: 16.3489, lng: 73.7557 },
  'thane': { lat: 19.2183, lng: 72.9781 },
  'raigad': { lat: 18.5158, lng: 73.1822 },
  'delhi': { lat: 28.7041, lng: 77.1025 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'lucknow': { lat: 26.8467, lng: 80.9462 },
  'indore': { lat: 22.7196, lng: 75.8577 },
  'bhopal': { lat: 23.2599, lng: 77.4126 },
};

function geocodeLocation(location: string): { lat: number; lng: number } | null {
  // Try coordinate format first
  const coords = parseLocation(location);
  if (coords) return coords;

  // Try known location names
  const lower = location.toLowerCase();
  for (const [key, val] of Object.entries(LOCATION_MAP)) {
    if (lower.includes(key)) return val;
  }

  return null;
}

export function VehicleMap({ vehicles, onSelectVehicle, userLocation }: VehicleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const center: L.LatLngExpression = userLocation
      ? [userLocation.lat, userLocation.lng]
      : [19.0760, 72.8777]; // Default: Mumbai

    const map = L.map(mapRef.current).setView(center, 7);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      maxZoom: 18,
    }).addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing markers
    map.eachLayer(layer => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });

    // Add user location marker
    if (userLocation) {
      const userIcon = L.divIcon({
        html: '<div style="background:#2D8B4E;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 0 6px rgba(0,0,0,0.3)"></div>',
        iconSize: [14, 14],
        className: '',
      });
      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup('<b>📍 Your Location</b>');
    }

    // Add vehicle markers
    const bounds: L.LatLngExpression[] = [];
    vehicles.forEach(v => {
      const loc = geocodeLocation(v.location);
      if (!loc) return;
      bounds.push([loc.lat, loc.lng]);

      const color = v.availability ? '#2D8B4E' : '#999';
      const icon = L.divIcon({
        html: `<div style="background:${color};color:white;padding:2px 6px;border-radius:6px;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.2)">${v.vehicle_name}</div>`,
        className: '',
        iconAnchor: [20, 10],
      });

      L.marker([loc.lat, loc.lng], { icon })
        .addTo(map)
        .on('click', () => onSelectVehicle(v));
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [30, 30], maxZoom: 10 });
    }
  }, [vehicles, userLocation, onSelectVehicle]);

  return (
    <div
      ref={mapRef}
      className="w-full h-[350px] rounded-xl border border-border shadow-sm z-0"
    />
  );
}
