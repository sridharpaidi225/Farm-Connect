import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useVehicles } from '@/hooks/useVehicles';
import { Header } from '@/components/Header';
import { StatsCard } from '@/components/StatsCard';
import { AddVehicleModal } from '@/components/AddVehicleModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Truck, CheckCircle, Phone, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Vehicle } from '@/types/vehicle';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getOwnerVehicles, addVehicle, updateVehicle, deleteVehicle, getCallCount } = useVehicles();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'owner') { navigate('/login'); return; }
    setVehicles(getOwnerVehicles(user.id));
  }, [user]);

  const refresh = () => { if (user) setVehicles(getOwnerVehicles(user.id)); };

  const handleAdd = (data: any) => {
    addVehicle({ ...data, owner_id: user!.id });
    refresh();
    toast({ title: 'Vehicle added!' });
  };

  const handleToggle = (id: string, current: boolean) => {
    updateVehicle(id, { availability: !current });
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteVehicle(id);
    refresh();
    toast({ title: 'Vehicle removed' });
  };

  const totalCalls = vehicles.reduce((s, v) => s + getCallCount(v.id, v.call_count), 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Manage your vehicles</p>
          </div>
          <Button onClick={() => setShowAddModal(true)}><Plus className="h-4 w-4 mr-2" />Add Vehicle</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatsCard title="Total Vehicles" value={vehicles.length} icon={Truck} />
          <StatsCard title="Available" value={vehicles.filter(v => v.availability).length} icon={CheckCircle} />
          <StatsCard title="Total Calls" value={totalCalls} icon={Phone} />
        </div>

        {vehicles.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-card rounded-xl border">
            <Truck className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Add Your First Vehicle</h2>
            <p className="text-muted-foreground mb-4">List vehicles for farmers to rent</p>
            <Button onClick={() => setShowAddModal(true)}><Plus className="h-4 w-4 mr-2" />Add Vehicle</Button>
          </motion.div>
        ) : (
          <div className="bg-card rounded-xl border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    {['Vehicle', 'Type', 'Price', 'Location', 'Calls', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left p-4 text-sm font-medium text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((v, i) => (
                    <motion.tr key={v.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-t">
                      <td className="p-4 font-medium">{v.vehicle_name}</td>
                      <td className="p-4 text-muted-foreground">{v.vehicle_type}</td>
                      <td className="p-4 text-muted-foreground">₹{v.price_per_hour}/hr</td>
                      <td className="p-4 text-muted-foreground">{v.location}</td>
                      <td className="p-4"><Badge variant="outline">📞 {getCallCount(v.id, v.call_count)}</Badge></td>
                      <td className="p-4"><Switch checked={v.availability} onCheckedChange={() => handleToggle(v.id, v.availability)} /></td>
                      <td className="p-4"><Button variant="ghost" size="sm" onClick={() => handleDelete(v.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <AddVehicleModal open={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAdd} ownerName={user?.name || ''} />
    </div>
  );
}
