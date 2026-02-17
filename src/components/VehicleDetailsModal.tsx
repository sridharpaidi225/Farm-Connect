import { Vehicle } from '@/types/vehicle';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Phone, MapPin, Fuel, Star, User } from 'lucide-react';

interface Props {
  vehicle: Vehicle | null;
  open: boolean;
  onClose: () => void;
  onCall: (vehicle: Vehicle) => void;
}

export function VehicleDetailsModal({ vehicle, open, onClose, onCall }: Props) {
  if (!vehicle) return null;

  const handleCall = () => {
    onCall(vehicle);
    window.open(`tel:${vehicle.contact_number}`, '_self');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {vehicle.vehicle_name}
            <Badge variant={vehicle.availability ? 'default' : 'secondary'}>
              {vehicle.availability ? 'Available' : 'Not Available'}
            </Badge>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /><span className="font-medium">{vehicle.owner_name}</span></div>
          <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /><span>{vehicle.contact_number}</span></div>
          <div className="flex items-center gap-2"><span className="text-muted-foreground text-sm">₹{vehicle.price_per_hour}/hr · ₹{vehicle.cost}/day</span></div>
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /><span>{vehicle.location}</span></div>
          <div className="flex items-center gap-2"><Fuel className="h-4 w-4 text-muted-foreground" /><span>{vehicle.fuel_type} · {vehicle.vehicle_condition}</span></div>
          <div className="flex items-center gap-2"><Star className="h-4 w-4 text-secondary" /><span>{vehicle.owner_rating}/5 rating</span></div>
          <Button className="w-full mt-4" size="lg" onClick={handleCall}>
            <Phone className="h-5 w-5 mr-2" /> Call Owner
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
