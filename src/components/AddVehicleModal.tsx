import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const VEHICLE_NAMES = ['Tractor', 'Harvester', 'Cultivator', 'Plough', 'Rotavator', 'Seeder', 'Sprayer', 'Sprayer Van', 'Water Tanker', 'Thresher', 'Leveler', 'JCB', 'Trolley', 'Trailer', 'Truck', 'Auto'];
const VEHICLE_TYPES = ['Farming', 'Traveling'];
const FUEL_TYPES = ['Diesel', 'Petrol', 'Electric'];
const CONDITIONS = ['Excellent', 'Good', 'Average', 'Poor'];

interface AddVehicleModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (vehicle: any) => void;
  ownerName: string;
}

export function AddVehicleModal({ open, onClose, onAdd, ownerName }: AddVehicleModalProps) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    vehicle_name: '', vehicle_type: 'Farming', cost: '', price_per_hour: '',
    location: '', contact_number: '', availability: true, description: '',
    fuel_type: 'Diesel', vehicle_condition: 'Good',
  });

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, location: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}` }));
        toast({ title: 'Location detected!' });
      },
      () => toast({ title: 'Could not detect location', variant: 'destructive' })
    );
  };

  const handleSubmit = () => {
    if (!form.vehicle_name || !form.cost || !form.price_per_hour || !form.location || !form.contact_number) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    onAdd({
      vehicle_name: form.vehicle_name, vehicle_type: form.vehicle_type,
      cost: Number(form.cost), price_per_hour: Number(form.price_per_hour),
      location: form.location, contact_number: form.contact_number,
      availability: form.availability, owner_name: ownerName,
      fuel_type: form.fuel_type, vehicle_condition: form.vehicle_condition,
      owner_rating: 5, description: form.description,
    });
    setForm({ vehicle_name: '', vehicle_type: 'Farming', cost: '', price_per_hour: '', location: '', contact_number: '', availability: true, description: '', fuel_type: 'Diesel', vehicle_condition: 'Good' });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Add New Vehicle</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Vehicle Name *</Label>
            <Select value={form.vehicle_name} onValueChange={v => setForm(f => ({ ...f, vehicle_name: v }))}>
              <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
              <SelectContent>{VEHICLE_NAMES.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Type *</Label>
            <Select value={form.vehicle_type} onValueChange={v => setForm(f => ({ ...f, vehicle_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{VEHICLE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Price/Hour (₹) *</Label><Input type="number" value={form.price_per_hour} onChange={e => setForm(f => ({ ...f, price_per_hour: e.target.value }))} placeholder="500" /></div>
            <div><Label>Price/Day (₹) *</Label><Input type="number" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} placeholder="3000" /></div>
          </div>
          <div>
            <Label>Location *</Label>
            <div className="flex gap-2">
              <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Village/District" className="flex-1" />
              <Button variant="outline" size="sm" onClick={detectLocation} type="button"><MapPin className="h-4 w-4 mr-1" />Detect</Button>
            </div>
          </div>
          <div><Label>Contact Number *</Label><Input value={form.contact_number} onChange={e => setForm(f => ({ ...f, contact_number: e.target.value }))} placeholder="9876543210" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Fuel Type</Label>
              <Select value={form.fuel_type} onValueChange={v => setForm(f => ({ ...f, fuel_type: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{FUEL_TYPES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent></Select>
            </div>
            <div><Label>Condition</Label>
              <Select value={form.vehicle_condition} onValueChange={v => setForm(f => ({ ...f, vehicle_condition: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CONDITIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
            </div>
          </div>
          <div className="flex items-center gap-3"><Label>Available</Label><Switch checked={form.availability} onCheckedChange={v => setForm(f => ({ ...f, availability: v }))} /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Well-maintained, ready for use..." /></div>
          <Button className="w-full" onClick={handleSubmit}>Add Vehicle</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
