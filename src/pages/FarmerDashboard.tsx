import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useVehicles } from '@/hooks/useVehicles';
import { Vehicle } from '@/types/vehicle';
import { Header } from '@/components/Header';
import { VehicleCard } from '@/components/VehicleCard';
import { VehicleDetailsModal } from '@/components/VehicleDetailsModal';
import { VehicleMap } from '@/components/VehicleMap';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, MapPin, Loader2, Map, LayoutGrid } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['All', 'Tractor', 'Harvester', 'Cultivator', 'Plough', 'Rotavator', 'Seeder', 'Sprayer', 'Water Tanker', 'Thresher', 'JCB', 'Truck', 'Auto'];

export default function FarmerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { vehicles, loading, incrementCallCount } = useVehicles();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priceSort, setPriceSort] = useState('');
  const [availFilter, setAvailFilter] = useState('all');
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const handleSelectFromMap = useCallback((v: Vehicle) => setSelected(v), []);
  useEffect(() => {
    if (!user || user.role !== 'farmer') navigate('/login');
  }, [user]);

  const filtered = useMemo(() => {
    let r = vehicles;
    if (search) { const s = search.toLowerCase(); r = r.filter(v => v.location.toLowerCase().includes(s) || v.vehicle_name.toLowerCase().includes(s)); }
    if (category !== 'All') r = r.filter(v => v.vehicle_name === category);
    if (availFilter === 'available') r = r.filter(v => v.availability);
    else if (availFilter === 'unavailable') r = r.filter(v => !v.availability);
    if (priceSort === 'low') r = [...r].sort((a, b) => a.price_per_hour - b.price_per_hour);
    if (priceSort === 'high') r = [...r].sort((a, b) => b.price_per_hour - a.price_per_hour);
    return r;
  }, [vehicles, search, category, priceSort, availFilter]);

  const handleCall = (v: Vehicle) => {
    incrementCallCount(v.id);
    toast({ title: 'Calling owner...', description: `Dialing ${v.contact_number}` });
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Find Vehicles</h1>
          <p className="text-muted-foreground">Search and rent farm vehicles near you</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by location or vehicle..." className="pl-10" />
          </div>
          <Button variant="outline" onClick={() => {
            navigator.geolocation?.getCurrentPosition(
              (pos) => {
                setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                toast({ title: 'Location detected!' });
              },
              () => toast({ title: 'Location error', variant: 'destructive' })
            );
          }}>
            <MapPin className="h-4 w-4 mr-2" />Detect Location
          </Button>
          <div className="flex border rounded-lg overflow-hidden">
            <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('grid')}>
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button variant={viewMode === 'map' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('map')}>
              <Map className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map(c => (
            <Badge key={c} variant={category === c ? 'default' : 'outline'} className="cursor-pointer px-3 py-1" onClick={() => setCategory(c)}>{c}</Badge>
          ))}
        </div>

        <div className="flex gap-3 mb-6">
          <Select value={priceSort} onValueChange={setPriceSort}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Sort by price" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Price: Low → High</SelectItem>
              <SelectItem value="high">Price: High → Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={availFilter} onValueChange={setAvailFilter}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Availability" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="unavailable">Not Available</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {viewMode === 'map' ? (
          <VehicleMap vehicles={filtered.slice(0, 500)} onSelectVehicle={handleSelectFromMap} userLocation={userLocation} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.slice(0, 60).map((v, i) => (
              <VehicleCard key={v.id} vehicle={v} onBookNow={setSelected} index={i} />
            ))}
          </div>
        )}

        {viewMode === 'grid' && filtered.length === 0 && <div className="text-center py-20"><p className="text-muted-foreground text-lg">No vehicles found</p></div>}
        {viewMode === 'grid' && filtered.length > 60 && <p className="text-center text-muted-foreground mt-6">Showing 60 of {filtered.length} vehicles</p>}
      </main>
      <VehicleDetailsModal vehicle={selected} open={!!selected} onClose={() => setSelected(null)} onCall={handleCall} />
    </div>
  );
}
