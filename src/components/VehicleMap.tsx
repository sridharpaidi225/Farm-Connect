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

// Comprehensive Indian cities geocode database
const LOCATION_MAP: Record<string, { lat: number; lng: number }> = {
  // Andhra Pradesh
  'visakhapatnam': { lat: 17.6868, lng: 83.2185 }, 'guntur': { lat: 16.3067, lng: 80.4365 },
  'anantapur': { lat: 14.6819, lng: 77.6006 }, 'kurnool': { lat: 15.8281, lng: 78.0373 },
  'vizianagaram': { lat: 18.1067, lng: 83.3956 }, 'vijayawada': { lat: 16.5062, lng: 80.6480 },
  'srikakulam': { lat: 18.2949, lng: 83.8938 }, 'nellore': { lat: 14.4426, lng: 79.9865 },
  'tirupati': { lat: 13.6288, lng: 79.4192 }, 'rajahmundry': { lat: 17.0005, lng: 81.8040 },
  'kakinada': { lat: 16.9891, lng: 82.2475 }, 'eluru': { lat: 16.7107, lng: 81.0952 },
  'ongole': { lat: 15.5057, lng: 80.0499 }, 'chittoor': { lat: 13.2172, lng: 79.1003 },
  'kadapa': { lat: 14.4674, lng: 78.8241 }, 'machilipatnam': { lat: 16.1875, lng: 81.1389 },
  'tenali': { lat: 16.2380, lng: 80.6400 }, 'proddatur': { lat: 14.7502, lng: 78.5481 },
  'adoni': { lat: 15.6300, lng: 77.2800 }, 'madanapalle': { lat: 13.5500, lng: 78.5000 },
  // Telangana
  'hyderabad': { lat: 17.3850, lng: 78.4867 }, 'warangal': { lat: 17.9784, lng: 79.5941 },
  'karimnagar': { lat: 18.4386, lng: 79.1288 }, 'nizamabad': { lat: 18.6725, lng: 78.0940 },
  'khammam': { lat: 17.2473, lng: 80.1514 }, 'mahbubnagar': { lat: 16.7488, lng: 77.9854 },
  'nalgonda': { lat: 17.0500, lng: 79.2700 }, 'adilabad': { lat: 19.6667, lng: 78.5333 },
  'medak': { lat: 18.0500, lng: 78.2700 }, 'rangareddy': { lat: 17.2543, lng: 78.3314 },
  'suryapet': { lat: 17.1400, lng: 79.6300 }, 'siddipet': { lat: 18.1019, lng: 78.8520 },
  // Tamil Nadu
  'chennai': { lat: 13.0827, lng: 80.2707 }, 'coimbatore': { lat: 11.0168, lng: 76.9558 },
  'madurai': { lat: 9.9252, lng: 78.1198 }, 'salem': { lat: 11.6643, lng: 78.1460 },
  'trichy': { lat: 10.7905, lng: 78.7047 }, 'tiruchirappalli': { lat: 10.7905, lng: 78.7047 },
  'tirunelveli': { lat: 8.7139, lng: 77.7567 }, 'erode': { lat: 11.3410, lng: 77.7172 },
  'vellore': { lat: 12.9165, lng: 79.1325 }, 'thoothukudi': { lat: 8.7642, lng: 78.1348 },
  'dindigul': { lat: 10.3624, lng: 77.9695 }, 'thanjavur': { lat: 10.7870, lng: 79.1378 },
  'tirupur': { lat: 11.1085, lng: 77.3411 }, 'cuddalore': { lat: 11.7480, lng: 79.7714 },
  'kanchipuram': { lat: 12.8342, lng: 79.7036 }, 'nagapattinam': { lat: 10.7672, lng: 79.8449 },
  'kumbakonam': { lat: 10.9617, lng: 79.3881 }, 'ramanathapuram': { lat: 9.3639, lng: 78.8395 },
  'hosur': { lat: 12.7409, lng: 77.8253 }, 'nagercoil': { lat: 8.1833, lng: 77.4119 },
  // Karnataka
  'bengaluru': { lat: 12.9716, lng: 77.5946 }, 'bangalore': { lat: 12.9716, lng: 77.5946 },
  'mysuru': { lat: 12.2958, lng: 76.6394 }, 'mysore': { lat: 12.2958, lng: 76.6394 },
  'hubballi': { lat: 15.3647, lng: 75.1240 }, 'hubli': { lat: 15.3647, lng: 75.1240 },
  'mangaluru': { lat: 12.9141, lng: 74.8560 }, 'mangalore': { lat: 12.9141, lng: 74.8560 },
  'belgaum': { lat: 15.8497, lng: 74.4977 }, 'belagavi': { lat: 15.8497, lng: 74.4977 },
  'gulbarga': { lat: 17.3297, lng: 76.8343 }, 'kalaburagi': { lat: 17.3297, lng: 76.8343 },
  'davangere': { lat: 14.4644, lng: 75.9218 }, 'bellary': { lat: 15.1394, lng: 76.9214 },
  'shimoga': { lat: 13.9299, lng: 75.5681 }, 'tumkur': { lat: 13.3379, lng: 77.1173 },
  'raichur': { lat: 16.2120, lng: 77.3439 }, 'bidar': { lat: 17.9104, lng: 77.5199 },
  'hospet': { lat: 15.2689, lng: 76.3909 }, 'hassan': { lat: 13.0072, lng: 76.0962 },
  'udupi': { lat: 13.3409, lng: 74.7421 }, 'chitradurga': { lat: 14.2226, lng: 76.3980 },
  'mandya': { lat: 12.5218, lng: 76.8951 }, 'chikmagalur': { lat: 13.3161, lng: 75.7720 },
  'dharwad': { lat: 15.4589, lng: 75.0078 }, 'bagalkot': { lat: 16.1691, lng: 75.6615 },
  // Kerala
  'thiruvananthapuram': { lat: 8.5241, lng: 76.9366 }, 'kochi': { lat: 9.9312, lng: 76.2673 },
  'kozhikode': { lat: 11.2588, lng: 75.7804 }, 'thrissur': { lat: 10.5276, lng: 76.2144 },
  'kollam': { lat: 8.8932, lng: 76.6141 }, 'palakkad': { lat: 10.7867, lng: 76.6548 },
  'alappuzha': { lat: 9.4981, lng: 76.3388 }, 'kannur': { lat: 11.8745, lng: 75.3704 },
  'kottayam': { lat: 9.5916, lng: 76.5222 }, 'malappuram': { lat: 11.0510, lng: 76.0711 },
  'ernakulam': { lat: 9.9816, lng: 76.2999 }, 'idukki': { lat: 9.8500, lng: 76.9700 },
  'pathanamthitta': { lat: 9.2648, lng: 76.7870 }, 'wayanad': { lat: 11.6854, lng: 76.1320 },
  'kasaragod': { lat: 12.4996, lng: 74.9869 },
  // Maharashtra
  'mumbai': { lat: 19.0760, lng: 72.8777 }, 'pune': { lat: 18.5204, lng: 73.8567 },
  'nashik': { lat: 19.9975, lng: 73.7898 }, 'nagpur': { lat: 21.1458, lng: 79.0882 },
  'aurangabad': { lat: 19.8762, lng: 75.3433 }, 'solapur': { lat: 17.6599, lng: 75.9064 },
  'kolhapur': { lat: 16.7050, lng: 74.2433 }, 'satara': { lat: 17.6805, lng: 74.0183 },
  'sangli': { lat: 16.8524, lng: 74.5815 }, 'jalgaon': { lat: 21.0077, lng: 75.5626 },
  'ahmednagar': { lat: 19.0948, lng: 74.7480 }, 'latur': { lat: 18.3968, lng: 76.5604 },
  'beed': { lat: 18.9890, lng: 75.7531 }, 'osmanabad': { lat: 18.1860, lng: 76.0410 },
  'parbhani': { lat: 19.2610, lng: 76.7748 }, 'nanded': { lat: 19.1383, lng: 77.3210 },
  'hingoli': { lat: 19.7170, lng: 77.1500 }, 'washim': { lat: 20.1120, lng: 77.1320 },
  'buldhana': { lat: 20.5293, lng: 76.1845 }, 'amravati': { lat: 20.9320, lng: 77.7523 },
  'akola': { lat: 20.7002, lng: 77.0082 }, 'yavatmal': { lat: 20.3899, lng: 78.1307 },
  'chandrapur': { lat: 19.9615, lng: 79.2961 }, 'gadchiroli': { lat: 20.1809, lng: 80.0000 },
  'bhandara': { lat: 21.1669, lng: 79.6500 }, 'gondia': { lat: 21.4624, lng: 80.1920 },
  'wardha': { lat: 20.7453, lng: 78.6022 }, 'ratnagiri': { lat: 16.9944, lng: 73.3000 },
  'sindhudurg': { lat: 16.3489, lng: 73.7557 }, 'thane': { lat: 19.2183, lng: 72.9781 },
  'raigad': { lat: 18.5158, lng: 73.1822 }, 'dhule': { lat: 20.9042, lng: 74.7749 },
  'nandurbar': { lat: 21.3700, lng: 74.2400 }, 'jalna': { lat: 19.8347, lng: 75.8816 },
  // Gujarat
  'ahmedabad': { lat: 23.0225, lng: 72.5714 }, 'surat': { lat: 21.1702, lng: 72.8311 },
  'vadodara': { lat: 22.3072, lng: 73.1812 }, 'rajkot': { lat: 22.3039, lng: 70.8022 },
  'bhavnagar': { lat: 21.7645, lng: 72.1519 }, 'jamnagar': { lat: 22.4707, lng: 70.0577 },
  'junagadh': { lat: 21.5222, lng: 70.4579 }, 'gandhinagar': { lat: 23.2156, lng: 72.6369 },
  'anand': { lat: 22.5645, lng: 72.9289 }, 'navsari': { lat: 20.9467, lng: 72.9520 },
  'morbi': { lat: 22.8173, lng: 70.8370 }, 'mehsana': { lat: 23.5880, lng: 72.3693 },
  'bharuch': { lat: 21.7051, lng: 72.9959 }, 'valsad': { lat: 20.5992, lng: 72.9342 },
  'porbandar': { lat: 21.6417, lng: 69.6293 }, 'godhra': { lat: 22.7788, lng: 73.6143 },
  'palanpur': { lat: 24.1725, lng: 72.4381 }, 'surendranagar': { lat: 22.7201, lng: 71.6369 },
  // Rajasthan
  'jaipur': { lat: 26.9124, lng: 75.7873 }, 'jodhpur': { lat: 26.2389, lng: 73.0243 },
  'udaipur': { lat: 24.5854, lng: 73.7125 }, 'kota': { lat: 25.2138, lng: 75.8648 },
  'ajmer': { lat: 26.4499, lng: 74.6399 }, 'bikaner': { lat: 28.0229, lng: 73.3119 },
  'alwar': { lat: 27.5530, lng: 76.6346 }, 'bhilwara': { lat: 25.3407, lng: 74.6313 },
  'sikar': { lat: 27.6094, lng: 75.1399 }, 'pali': { lat: 25.7711, lng: 73.3234 },
  'bharatpur': { lat: 27.2152, lng: 77.4890 }, 'tonk': { lat: 26.1665, lng: 75.7885 },
  'chittorgarh': { lat: 24.8887, lng: 74.6269 }, 'nagaur': { lat: 27.2024, lng: 73.7340 },
  'barmer': { lat: 25.7532, lng: 71.3967 }, 'jaisalmer': { lat: 26.9157, lng: 70.9083 },
  'churu': { lat: 28.3254, lng: 74.9683 }, 'jhunjhunu': { lat: 28.1286, lng: 75.3983 },
  'sawai madhopur': { lat: 26.0233, lng: 76.3461 }, 'bundi': { lat: 25.4305, lng: 75.6499 },
  // Madhya Pradesh
  'bhopal': { lat: 23.2599, lng: 77.4126 }, 'indore': { lat: 22.7196, lng: 75.8577 },
  'jabalpur': { lat: 23.1815, lng: 79.9864 }, 'gwalior': { lat: 26.2183, lng: 78.1828 },
  'ujjain': { lat: 23.1765, lng: 75.7885 }, 'sagar': { lat: 23.8388, lng: 78.7378 },
  'dewas': { lat: 22.9676, lng: 76.0534 }, 'satna': { lat: 24.5804, lng: 80.8322 },
  'ratlam': { lat: 23.3315, lng: 75.0367 }, 'rewa': { lat: 24.5373, lng: 81.3042 },
  'murwara': { lat: 23.8500, lng: 80.4000 }, 'singrauli': { lat: 24.1997, lng: 82.6755 },
  'burhanpur': { lat: 21.3100, lng: 76.2300 }, 'khandwa': { lat: 21.8240, lng: 76.3520 },
  'vidisha': { lat: 23.5251, lng: 77.8081 }, 'chhindwara': { lat: 22.0574, lng: 78.9382 },
  'damoh': { lat: 23.8364, lng: 79.4415 }, 'mandsaur': { lat: 24.0667, lng: 75.0833 },
  'khargone': { lat: 21.8200, lng: 75.6200 }, 'neemuch': { lat: 24.4600, lng: 74.8700 },
  // Uttar Pradesh
  'lucknow': { lat: 26.8467, lng: 80.9462 }, 'kanpur': { lat: 26.4499, lng: 80.3319 },
  'agra': { lat: 27.1767, lng: 78.0081 }, 'varanasi': { lat: 25.3176, lng: 82.9739 },
  'meerut': { lat: 28.9845, lng: 77.7064 }, 'allahabad': { lat: 25.4358, lng: 81.8463 },
  'prayagraj': { lat: 25.4358, lng: 81.8463 }, 'bareilly': { lat: 28.3670, lng: 79.4304 },
  'aligarh': { lat: 27.8974, lng: 78.0880 }, 'moradabad': { lat: 28.8386, lng: 78.7733 },
  'saharanpur': { lat: 29.9680, lng: 77.5510 }, 'gorakhpur': { lat: 26.7606, lng: 83.3732 },
  'noida': { lat: 28.5355, lng: 77.3910 }, 'firozabad': { lat: 27.1591, lng: 78.3957 },
  'jhansi': { lat: 25.4484, lng: 78.5685 }, 'muzaffarnagar': { lat: 29.4727, lng: 77.7085 },
  'mathura': { lat: 27.4924, lng: 77.6737 }, 'budaun': { lat: 28.0400, lng: 79.1200 },
  'rampur': { lat: 28.8100, lng: 79.0300 }, 'shahjahanpur': { lat: 27.8800, lng: 79.9100 },
  'farrukhabad': { lat: 27.3900, lng: 79.5800 }, 'ayodhya': { lat: 26.7922, lng: 82.1998 },
  'sultanpur': { lat: 26.2600, lng: 82.0700 }, 'jaunpur': { lat: 25.7500, lng: 82.6800 },
  'azamgarh': { lat: 26.0600, lng: 83.1900 }, 'mirzapur': { lat: 25.1500, lng: 82.5800 },
  'ghaziabad': { lat: 28.6692, lng: 77.4538 }, 'etawah': { lat: 26.7900, lng: 79.0200 },
  'fatehpur': { lat: 25.9300, lng: 80.8100 }, 'rae bareli': { lat: 26.2300, lng: 81.2300 },
  'unnao': { lat: 26.5500, lng: 80.4900 }, 'sitapur': { lat: 27.5700, lng: 80.6800 },
  'lakhimpur': { lat: 27.9500, lng: 80.7800 }, 'bahraich': { lat: 27.5700, lng: 81.6000 },
  'basti': { lat: 26.8000, lng: 82.7300 }, 'deoria': { lat: 26.5000, lng: 83.7900 },
  'gonda': { lat: 27.1400, lng: 81.9600 }, 'ballia': { lat: 25.7600, lng: 84.1500 },
  'banda': { lat: 25.4800, lng: 80.3400 }, 'hamirpur': { lat: 25.9500, lng: 80.1500 },
  'pratapgarh': { lat: 25.9000, lng: 81.9400 }, 'mainpuri': { lat: 27.2300, lng: 79.0200 },
  'etah': { lat: 27.5600, lng: 78.6600 }, 'hathras': { lat: 27.6000, lng: 78.0500 },
  // Bihar
  'patna': { lat: 25.6093, lng: 85.1376 }, 'gaya': { lat: 24.7955, lng: 84.9994 },
  'muzaffarpur': { lat: 26.1209, lng: 85.3647 }, 'bhagalpur': { lat: 25.2425, lng: 86.9842 },
  'darbhanga': { lat: 26.1542, lng: 85.8918 }, 'purnia': { lat: 25.7771, lng: 87.4753 },
  'arrah': { lat: 25.5500, lng: 84.6600 }, 'begusarai': { lat: 25.4200, lng: 86.1300 },
  'katihar': { lat: 25.5300, lng: 87.5700 }, 'munger': { lat: 25.3800, lng: 86.4700 },
  'chhapra': { lat: 25.7800, lng: 84.7500 }, 'samastipur': { lat: 25.8600, lng: 85.7800 },
  'sasaram': { lat: 24.9500, lng: 84.0300 }, 'hajipur': { lat: 25.6900, lng: 85.2100 },
  'jehanabad': { lat: 25.2100, lng: 84.9900 }, 'siwan': { lat: 26.2200, lng: 84.3600 },
  'nawada': { lat: 24.8900, lng: 85.5400 }, 'buxar': { lat: 25.5600, lng: 84.0000 },
  'aurangabad bihar': { lat: 24.7500, lng: 84.3700 }, 'nalanda': { lat: 25.1300, lng: 85.4500 },
  // West Bengal
  'kolkata': { lat: 22.5726, lng: 88.3639 }, 'howrah': { lat: 22.5958, lng: 88.2636 },
  'durgapur': { lat: 23.5204, lng: 87.3119 }, 'asansol': { lat: 23.6889, lng: 86.9661 },
  'siliguri': { lat: 26.7271, lng: 88.3953 }, 'bardhaman': { lat: 23.2324, lng: 87.8615 },
  'malda': { lat: 25.0108, lng: 88.1411 }, 'baharampur': { lat: 24.1024, lng: 88.2502 },
  'kharagpur': { lat: 22.3460, lng: 87.2320 }, 'haldia': { lat: 22.0257, lng: 88.0583 },
  'raiganj': { lat: 25.6200, lng: 88.1200 }, 'krishnanagar': { lat: 23.4000, lng: 88.5000 },
  'jalpaiguri': { lat: 26.5230, lng: 88.7296 }, 'bankura': { lat: 23.2300, lng: 87.0700 },
  'midnapore': { lat: 22.4200, lng: 87.3200 }, 'balurghat': { lat: 25.2200, lng: 88.7700 },
  'purulia': { lat: 23.3300, lng: 86.3700 }, 'cooch behar': { lat: 26.3200, lng: 89.4500 },
  // Odisha
  'bhubaneswar': { lat: 20.2961, lng: 85.8245 }, 'cuttack': { lat: 20.4625, lng: 85.8830 },
  'rourkela': { lat: 22.2604, lng: 84.8536 }, 'berhampur': { lat: 19.3150, lng: 84.7941 },
  'sambalpur': { lat: 21.4669, lng: 83.9812 }, 'puri': { lat: 19.8135, lng: 85.8312 },
  'balasore': { lat: 21.4942, lng: 86.9317 }, 'baripada': { lat: 21.9300, lng: 86.7200 },
  'jharsuguda': { lat: 21.8600, lng: 84.0100 }, 'koraput': { lat: 18.8100, lng: 82.7100 },
  // Assam
  'guwahati': { lat: 26.1445, lng: 91.7362 }, 'silchar': { lat: 24.8333, lng: 92.7789 },
  'dibrugarh': { lat: 27.4728, lng: 94.9120 }, 'jorhat': { lat: 26.7509, lng: 94.2037 },
  'nagaon': { lat: 26.3500, lng: 92.6800 }, 'tinsukia': { lat: 27.4900, lng: 95.3600 },
  'tezpur': { lat: 26.6338, lng: 92.8006 }, 'bongaigaon': { lat: 26.4800, lng: 90.5600 },
  'karimganj': { lat: 24.8700, lng: 92.3500 }, 'goalpara': { lat: 26.1700, lng: 90.6300 },
  'dhubri': { lat: 26.0200, lng: 89.9800 }, 'sibsagar': { lat: 26.9800, lng: 94.6300 },
  // Punjab
  'ludhiana': { lat: 30.9010, lng: 75.8573 }, 'amritsar': { lat: 31.6340, lng: 74.8723 },
  'jalandhar': { lat: 31.3260, lng: 75.5762 }, 'patiala': { lat: 30.3398, lng: 76.3869 },
  'bathinda': { lat: 30.2110, lng: 74.9455 }, 'mohali': { lat: 30.7046, lng: 76.7179 },
  'pathankot': { lat: 32.2746, lng: 75.6522 }, 'hoshiarpur': { lat: 31.5143, lng: 75.9115 },
  'moga': { lat: 30.8100, lng: 75.1700 }, 'barnala': { lat: 30.3800, lng: 75.5500 },
  'sangrur': { lat: 30.2500, lng: 75.8400 }, 'firozpur': { lat: 30.9200, lng: 74.6200 },
  'kapurthala': { lat: 31.3800, lng: 75.3800 }, 'mansa': { lat: 29.9900, lng: 75.3900 },
  'muktsar': { lat: 30.4700, lng: 74.5100 }, 'fazilka': { lat: 30.4000, lng: 74.0300 },
  // Haryana
  'faridabad': { lat: 28.4089, lng: 77.3178 }, 'gurugram': { lat: 28.4595, lng: 77.0266 },
  'gurgaon': { lat: 28.4595, lng: 77.0266 }, 'panipat': { lat: 29.3909, lng: 76.9635 },
  'ambala': { lat: 30.3782, lng: 76.7767 }, 'yamunanagar': { lat: 30.1290, lng: 77.2674 },
  'rohtak': { lat: 28.8955, lng: 76.5796 }, 'hisar': { lat: 29.1492, lng: 75.7217 },
  'karnal': { lat: 29.6857, lng: 76.9905 }, 'sonipat': { lat: 28.9931, lng: 77.0151 },
  'panchkula': { lat: 30.6942, lng: 76.8606 }, 'bhiwani': { lat: 28.7900, lng: 76.1300 },
  'sirsa': { lat: 29.5300, lng: 75.0300 }, 'jind': { lat: 29.3200, lng: 76.3100 },
  'rewari': { lat: 28.1900, lng: 76.6200 }, 'kaithal': { lat: 29.8000, lng: 76.4000 },
  'kurukshetra': { lat: 29.9695, lng: 76.8783 },
  // Others
  'delhi': { lat: 28.7041, lng: 77.1025 }, 'new delhi': { lat: 28.6139, lng: 77.2090 },
  'chandigarh': { lat: 30.7333, lng: 76.7794 },
  // Jharkhand
  'ranchi': { lat: 23.3441, lng: 85.3096 }, 'jamshedpur': { lat: 22.8046, lng: 86.2029 },
  'dhanbad': { lat: 23.7957, lng: 86.4304 }, 'bokaro': { lat: 23.6693, lng: 86.1511 },
  'deoghar': { lat: 24.4764, lng: 86.6917 }, 'hazaribag': { lat: 23.9921, lng: 85.3637 },
  'giridih': { lat: 24.1900, lng: 86.3000 }, 'dumka': { lat: 24.2700, lng: 87.2500 },
  // Chhattisgarh
  'raipur': { lat: 21.2514, lng: 81.6296 }, 'bhilai': { lat: 21.2096, lng: 81.3789 },
  'bilaspur': { lat: 22.0797, lng: 82.1409 }, 'korba': { lat: 22.3595, lng: 82.7501 },
  'durg': { lat: 21.1900, lng: 81.2800 }, 'rajnandgaon': { lat: 21.1000, lng: 81.0300 },
  'jagdalpur': { lat: 19.0900, lng: 82.0200 }, 'ambikapur': { lat: 23.1200, lng: 83.2000 },
  // Uttarakhand
  'dehradun': { lat: 30.3165, lng: 78.0322 }, 'haridwar': { lat: 29.9457, lng: 78.1642 },
  'roorkee': { lat: 29.8543, lng: 77.8880 }, 'haldwani': { lat: 29.2183, lng: 79.5130 },
  'rudrapur': { lat: 28.9740, lng: 79.4040 }, 'kashipur': { lat: 29.2104, lng: 78.9619 },
  'rishikesh': { lat: 30.0869, lng: 78.2676 }, 'nainital': { lat: 29.3803, lng: 79.4636 },
  // Goa
  'panaji': { lat: 15.4909, lng: 73.8278 }, 'vasco': { lat: 15.3982, lng: 73.8113 },
  'margao': { lat: 15.2832, lng: 73.9862 }, 'mapusa': { lat: 15.5916, lng: 73.8087 },
  // NE India
  'imphal': { lat: 24.8170, lng: 93.9368 }, 'shillong': { lat: 25.5788, lng: 91.8933 },
  'aizawl': { lat: 23.7271, lng: 92.7176 }, 'agartala': { lat: 23.8315, lng: 91.2868 },
  'kohima': { lat: 25.6751, lng: 94.1086 }, 'itanagar': { lat: 27.0844, lng: 93.6053 },
  'gangtok': { lat: 27.3389, lng: 88.6065 },
  // J&K
  'srinagar': { lat: 34.0837, lng: 74.7973 }, 'jammu': { lat: 32.7266, lng: 74.8570 },
  // Himachal Pradesh
  'shimla': { lat: 31.1048, lng: 77.1734 }, 'dharamshala': { lat: 32.2190, lng: 76.3234 },
  'mandi': { lat: 31.7100, lng: 76.9300 }, 'solan': { lat: 30.9100, lng: 77.1000 },
  'kullu': { lat: 31.9579, lng: 77.1095 }, 'manali': { lat: 32.2396, lng: 77.1887 },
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

    const bounds: L.LatLngExpression[] = [];
    // Use marker clustering approach - group nearby vehicles
    const markersByLocation = new Map<string, { loc: { lat: number; lng: number }; vehicles: Vehicle[] }>();
    
    vehicles.forEach(v => {
      const loc = geocodeLocation(v.location);
      if (!loc) return;
      // Round to ~1km grid to cluster nearby markers
      const key = `${(loc.lat * 20).toFixed(0)}_${(loc.lng * 20).toFixed(0)}`;
      if (!markersByLocation.has(key)) {
        markersByLocation.set(key, { loc, vehicles: [] });
      }
      markersByLocation.get(key)!.vehicles.push(v);
    });

    markersByLocation.forEach(({ loc, vehicles: vList }) => {
      bounds.push([loc.lat, loc.lng]);
      const availCount = vList.filter(v => v.availability).length;
      const color = availCount > 0 ? '#2D8B4E' : '#999';
      const label = vList.length === 1 
        ? vList[0].vehicle_name 
        : `${vList.length} vehicles`;
      
      const icon = L.divIcon({
        html: `<div style="background:${color};color:white;padding:2px 8px;border-radius:8px;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);cursor:pointer">${label}</div>`,
        className: '',
        iconAnchor: [25, 10],
      });

      L.marker([loc.lat, loc.lng], { icon })
        .addTo(map)
        .on('click', () => onSelectVehicle(vList[0]))
        .bindPopup(
          vList.slice(0, 5).map(v => 
            `<b>${v.vehicle_name}</b> - ₹${v.price_per_hour}/hr ${v.availability ? '✅' : '❌'}`
          ).join('<br>') + (vList.length > 5 ? `<br><i>+${vList.length - 5} more</i>` : '')
        );
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [30, 30], maxZoom: 10 });
    }
  }, [vehicles, userLocation, onSelectVehicle]);

  return (
    <div
      ref={mapRef}
      className="w-full h-[500px] rounded-xl border border-border shadow-sm z-0"
    />
  );
}
