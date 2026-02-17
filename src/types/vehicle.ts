export interface Vehicle {
  id: string;
  vehicle_type: string;
  vehicle_name: string;
  cost: number;
  owner_name: string;
  contact_number: string;
  availability: boolean;
  location: string;
  vehicle_condition: string;
  fuel_type: string;
  price_per_hour: number;
  owner_rating: number;
  description?: string;
  owner_id?: string;
  call_count: number;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  phone: string;
  role: 'owner' | 'farmer';
}
