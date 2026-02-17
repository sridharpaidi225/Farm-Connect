import { Vehicle } from '@/types/vehicle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Fuel, Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface VehicleCardProps {
  vehicle: Vehicle;
  onBookNow: (vehicle: Vehicle) => void;
  index: number;
}

export function VehicleCard({ vehicle, onBookNow, index }: VehicleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-lg text-foreground">{vehicle.vehicle_name}</h3>
          <p className="text-sm text-muted-foreground">{vehicle.vehicle_type}</p>
        </div>
        <Badge variant={vehicle.availability ? 'default' : 'secondary'}>
          {vehicle.availability ? 'Available' : 'Not Available'}
        </Badge>
      </div>
      <div className="space-y-2 mb-4">
        <p className="text-sm text-muted-foreground">₹{vehicle.price_per_hour}/hr · ₹{vehicle.cost}/day</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          <span className="truncate">{vehicle.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Fuel className="h-3.5 w-3.5" />
          <span>{vehicle.fuel_type} · {vehicle.vehicle_condition}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Star className="h-3.5 w-3.5 text-secondary" />
          <span className="text-muted-foreground">{vehicle.owner_rating}/5</span>
        </div>
      </div>
      <Button className="w-full" onClick={() => onBookNow(vehicle)} disabled={!vehicle.availability}>
        Book Now
      </Button>
    </motion.div>
  );
}
