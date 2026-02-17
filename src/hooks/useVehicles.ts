import { useState, useEffect } from 'react';
import { Vehicle } from '@/types/vehicle';
import { parseCSV } from '@/lib/csvParser';

const OWNER_VEHICLES_KEY = 'krushirent_owner_vehicles';

export function useVehicles() {
  const [csvVehicles, setCsvVehicles] = useState<Vehicle[]>([]);
  const [ownerVehicles, setOwnerVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/vehicles.csv')
      .then(r => r.text())
      .then(text => {
        const parsed = parseCSV(text);
        setCsvVehicles(parsed.map((row, i) => ({
          id: `csv-${i}`,
          vehicle_type: row.vehicle_type || '',
          vehicle_name: row.vehicle_name || '',
          cost: Number(row.cost) || 0,
          owner_name: row.owner_name || '',
          contact_number: row.contact_number || '',
          availability: row.availability === 'Yes',
          location: row.location || '',
          vehicle_condition: row.vehicle_condition || '',
          fuel_type: row.fuel_type || '',
          price_per_hour: Number(row.price_per_hour) || 0,
          owner_rating: Number(row.owner_rating) || 0,
          call_count: Number(row.past_bookings_count) || 0,
        })));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(OWNER_VEHICLES_KEY);
    setOwnerVehicles(stored ? JSON.parse(stored) : []);
  }, []);

  const saveOwner = (vehicles: Vehicle[]) => {
    localStorage.setItem(OWNER_VEHICLES_KEY, JSON.stringify(vehicles));
    setOwnerVehicles(vehicles);
  };

  const getOwnerVehicles = (ownerId: string) => ownerVehicles.filter(v => v.owner_id === ownerId);

  const addVehicle = (vehicle: Omit<Vehicle, 'id' | 'call_count'>) => {
    const nv: Vehicle = { ...vehicle, id: `owner-${Date.now()}`, call_count: 0 };
    saveOwner([...ownerVehicles, nv]);
    return nv;
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    saveOwner(ownerVehicles.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const deleteVehicle = (id: string) => {
    saveOwner(ownerVehicles.filter(v => v.id !== id));
  };

  const incrementCallCount = (id: string) => {
    const key = `call_count_${id}`;
    localStorage.setItem(key, String(Number(localStorage.getItem(key) || '0') + 1));
  };

  const getCallCount = (id: string, base: number) =>
    base + Number(localStorage.getItem(`call_count_${id}`) || '0');

  return {
    vehicles: [...csvVehicles, ...ownerVehicles],
    loading,
    getOwnerVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    incrementCallCount,
    getCallCount,
  };
}
