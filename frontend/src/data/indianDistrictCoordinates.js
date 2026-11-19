/**
 * High-accuracy coordinates mapping for Indian Districts & Cities.
 * Used for lively real-time map panning and marker placement when
 * district, state, or address is typed or selected across the GST portal.
 */

export const DISTRICT_COORDINATES = {
  // --- ANDHRA PRADESH (All 26+ Districts) ---
  'ntr': { lat: 16.5062, lng: 80.6480, name: 'NTR (Vijayawada)', state: 'Andhra Pradesh', zoom: 13 },
  'vijayawada': { lat: 16.5062, lng: 80.6480, name: 'Vijayawada', state: 'Andhra Pradesh', zoom: 13 },
  'krishna': { lat: 16.1875, lng: 81.1389, name: 'Krishna', state: 'Andhra Pradesh', zoom: 12 },
  'guntur': { lat: 16.3067, lng: 80.4365, name: 'Guntur', state: 'Andhra Pradesh', zoom: 13 },
  'visakhapatnam': { lat: 17.6868, lng: 83.2185, name: 'Visakhapatnam', state: 'Andhra Pradesh', zoom: 13 },
  'vizag': { lat: 17.6868, lng: 83.2185, name: 'Visakhapatnam', state: 'Andhra Pradesh', zoom: 13 },
  'alluri sitharama raju': { lat: 18.0673, lng: 82.5290, name: 'Alluri Sitharama Raju', state: 'Andhra Pradesh', zoom: 11 },
  'anakapalli': { lat: 17.6913, lng: 83.0039, name: 'Anakapalli', state: 'Andhra Pradesh', zoom: 12 },
  'ananthapuramu': { lat: 14.6819, lng: 77.6006, name: 'Ananthapuramu', state: 'Andhra Pradesh', zoom: 12 },
  'anantapur': { lat: 14.6819, lng: 77.6006, name: 'Ananthapuramu', state: 'Andhra Pradesh', zoom: 12 },
  'annamayya': { lat: 14.1772, lng: 78.9669, name: 'Annamayya', state: 'Andhra Pradesh', zoom: 12 },
  'bapatla': { lat: 15.9056, lng: 80.4682, name: 'Bapatla', state: 'Andhra Pradesh', zoom: 12 },
  'chittoor': { lat: 13.2172, lng: 79.1003, name: 'Chittoor', state: 'Andhra Pradesh', zoom: 12 },
  'dr. b.r. ambedkar konaseema': { lat: 16.5772, lng: 81.9965, name: 'Dr. B.R. Ambedkar Konaseema', state: 'Andhra Pradesh', zoom: 12 },
  'konaseema': { lat: 16.5772, lng: 81.9965, name: 'Dr. B.R. Ambedkar Konaseema', state: 'Andhra Pradesh', zoom: 12 },
  'east godavari': { lat: 17.0005, lng: 81.8040, name: 'East Godavari (Rajahmundry)', state: 'Andhra Pradesh', zoom: 12 },
  'rajahmundry': { lat: 17.0005, lng: 81.8040, name: 'Rajahmundry', state: 'Andhra Pradesh', zoom: 13 },
  'eluru': { lat: 16.7107, lng: 81.0952, name: 'Eluru', state: 'Andhra Pradesh', zoom: 12 },
  'kakinada': { lat: 16.9891, lng: 82.2475, name: 'Kakinada', state: 'Andhra Pradesh', zoom: 13 },
  'kurnool': { lat: 15.8281, lng: 78.0373, name: 'Kurnool', state: 'Andhra Pradesh', zoom: 12 },
  'markapuram': { lat: 15.7358, lng: 79.2713, name: 'Markapuram', state: 'Andhra Pradesh', zoom: 12 },
  'nandyal': { lat: 15.4886, lng: 78.4836, name: 'Nandyal', state: 'Andhra Pradesh', zoom: 12 },
  'palnadu': { lat: 16.2361, lng: 80.0528, name: 'Palnadu', state: 'Andhra Pradesh', zoom: 12 },
  'parvathipuram manyam': { lat: 18.7796, lng: 83.4287, name: 'Parvathipuram Manyam', state: 'Andhra Pradesh', zoom: 12 },
  'prakasam': { lat: 15.5057, lng: 80.0499, name: 'Prakasam (Ongole)', state: 'Andhra Pradesh', zoom: 12 },
  'ongole': { lat: 15.5057, lng: 80.0499, name: 'Ongole', state: 'Andhra Pradesh', zoom: 13 },
  'sri potti sriramulu nellore': { lat: 14.4426, lng: 79.9865, name: 'Nellore', state: 'Andhra Pradesh', zoom: 12 },
  'nellore': { lat: 14.4426, lng: 79.9865, name: 'Nellore', state: 'Andhra Pradesh', zoom: 13 },
  'sri sathya sai': { lat: 14.1652, lng: 77.8105, name: 'Sri Sathya Sai (Puttaparthi)', state: 'Andhra Pradesh', zoom: 12 },
  'srikakulam': { lat: 18.2949, lng: 83.8938, name: 'Srikakulam', state: 'Andhra Pradesh', zoom: 12 },
  'tirupati': { lat: 13.6288, lng: 79.4192, name: 'Tirupati', state: 'Andhra Pradesh', zoom: 13 },
  'vizianagaram': { lat: 18.1067, lng: 83.3956, name: 'Vizianagaram', state: 'Andhra Pradesh', zoom: 12 },
  'west godavari': { lat: 16.5449, lng: 81.5212, name: 'West Godavari (Bhimavaram)', state: 'Andhra Pradesh', zoom: 12 },
  'bhimavaram': { lat: 16.5449, lng: 81.5212, name: 'Bhimavaram', state: 'Andhra Pradesh', zoom: 13 },
  'ysr kadapa': { lat: 14.4673, lng: 78.8242, name: 'YSR Kadapa', state: 'Andhra Pradesh', zoom: 12 },
  'kadapa': { lat: 14.4673, lng: 78.8242, name: 'Kadapa', state: 'Andhra Pradesh', zoom: 13 },

  // --- TELANGANA ---
  'hyderabad': { lat: 17.3850, lng: 78.4867, name: 'Hyderabad', state: 'Telangana', zoom: 13 },
  'secunderabad': { lat: 17.4399, lng: 78.4983, name: 'Secunderabad', state: 'Telangana', zoom: 13 },
  'rangareddy': { lat: 17.2000, lng: 78.3000, name: 'Rangareddy', state: 'Telangana', zoom: 12 },
  'medchal malkajgiri': { lat: 17.6297, lng: 78.4814, name: 'Medchal', state: 'Telangana', zoom: 12 },
  'warangal': { lat: 17.9689, lng: 79.5941, name: 'Warangal', state: 'Telangana', zoom: 13 },
  'karimnagar': { lat: 18.4386, lng: 79.1288, name: 'Karimnagar', state: 'Telangana', zoom: 13 },
  'nizamabad': { lat: 18.6725, lng: 78.0941, name: 'Nizamabad', state: 'Telangana', zoom: 13 },
  'khammam': { lat: 17.2473, lng: 80.1514, name: 'Khammam', state: 'Telangana', zoom: 13 },
  'nalgonda': { lat: 17.0575, lng: 79.2684, name: 'Nalgonda', state: 'Telangana', zoom: 12 },
  'mahbubnagar': { lat: 16.7488, lng: 77.9856, name: 'Mahbubnagar', state: 'Telangana', zoom: 12 },

  // --- KARNATAKA ---
  'bengaluru': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru Urban', state: 'Karnataka', zoom: 13 },
  'bangalore': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru Urban', state: 'Karnataka', zoom: 13 },
  'bengaluru urban': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru Urban', state: 'Karnataka', zoom: 13 },
  'bengaluru rural': { lat: 13.2385, lng: 77.5786, name: 'Bengaluru Rural', state: 'Karnataka', zoom: 11 },
  'mysuru': { lat: 12.2958, lng: 76.6394, name: 'Mysuru', state: 'Karnataka', zoom: 13 },
  'mysore': { lat: 12.2958, lng: 76.6394, name: 'Mysuru', state: 'Karnataka', zoom: 13 },
  'mangaluru': { lat: 12.9141, lng: 74.8560, name: 'Mangaluru', state: 'Karnataka', zoom: 13 },
  'dakshina kannada': { lat: 12.9141, lng: 74.8560, name: 'Dakshina Kannada', state: 'Karnataka', zoom: 12 },
  'hubballi': { lat: 15.3647, lng: 75.1240, name: 'Hubballi-Dharwad', state: 'Karnataka', zoom: 13 },
  'dharwad': { lat: 15.4589, lng: 75.0078, name: 'Dharwad', state: 'Karnataka', zoom: 12 },
  'belagavi': { lat: 15.8497, lng: 74.4977, name: 'Belagavi', state: 'Karnataka', zoom: 12 },

  // --- TAMIL NADU ---
  'chennai': { lat: 13.0827, lng: 80.2707, name: 'Chennai', state: 'Tamil Nadu', zoom: 13 },
  'coimbatore': { lat: 11.0168, lng: 76.9558, name: 'Coimbatore', state: 'Tamil Nadu', zoom: 13 },
  'madurai': { lat: 9.9252, lng: 78.1198, name: 'Madurai', state: 'Tamil Nadu', zoom: 13 },
  'tiruchirappalli': { lat: 10.7905, lng: 78.7047, name: 'Tiruchirappalli', state: 'Tamil Nadu', zoom: 13 },
  'salem': { lat: 11.6643, lng: 78.1460, name: 'Salem', state: 'Tamil Nadu', zoom: 13 },
  'tirunelveli': { lat: 8.7139, lng: 77.7567, name: 'Tirunelveli', state: 'Tamil Nadu', zoom: 13 },
  'kancheepuram': { lat: 12.8342, lng: 79.7036, name: 'Kancheepuram', state: 'Tamil Nadu', zoom: 12 },
  'tiruvallur': { lat: 13.1432, lng: 79.9083, name: 'Tiruvallur', state: 'Tamil Nadu', zoom: 12 },

  // --- MAHARASHTRA ---
  'mumbai': { lat: 19.0760, lng: 72.8777, name: 'Mumbai', state: 'Maharashtra', zoom: 13 },
  'mumbai suburban': { lat: 19.1307, lng: 72.8797, name: 'Mumbai Suburban', state: 'Maharashtra', zoom: 12 },
  'pune': { lat: 18.5204, lng: 73.8567, name: 'Pune', state: 'Maharashtra', zoom: 13 },
  'nagpur': { lat: 21.1458, lng: 79.0882, name: 'Nagpur', state: 'Maharashtra', zoom: 13 },
  'thane': { lat: 19.2183, lng: 72.9781, name: 'Thane', state: 'Maharashtra', zoom: 13 },
  'nashik': { lat: 19.9975, lng: 73.7898, name: 'Nashik', state: 'Maharashtra', zoom: 13 },
  'aurangabad': { lat: 19.8762, lng: 75.3433, name: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', zoom: 13 },
  'chhatrapati sambhajinagar': { lat: 19.8762, lng: 75.3433, name: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', zoom: 13 },

  // --- DELHI ---
  'delhi': { lat: 28.6139, lng: 77.2090, name: 'New Delhi', state: 'Delhi', zoom: 13 },
  'new delhi': { lat: 28.6139, lng: 77.2090, name: 'New Delhi', state: 'Delhi', zoom: 13 },
  'central delhi': { lat: 28.6448, lng: 77.2167, name: 'Central Delhi', state: 'Delhi', zoom: 13 },
  'south delhi': { lat: 28.5355, lng: 77.2410, name: 'South Delhi', state: 'Delhi', zoom: 13 },
  'north delhi': { lat: 28.7183, lng: 77.1610, name: 'North Delhi', state: 'Delhi', zoom: 13 },
  'east delhi': { lat: 28.6280, lng: 77.2950, name: 'East Delhi', state: 'Delhi', zoom: 13 },
  'west delhi': { lat: 28.6562, lng: 77.1000, name: 'West Delhi', state: 'Delhi', zoom: 13 },

  // --- GUJARAT ---
  'ahmedabad': { lat: 23.0225, lng: 72.5714, name: 'Ahmedabad', state: 'Gujarat', zoom: 13 },
  'surat': { lat: 21.1702, lng: 72.8311, name: 'Surat', state: 'Gujarat', zoom: 13 },
  'vadodara': { lat: 22.3072, lng: 73.1812, name: 'Vadodara', state: 'Gujarat', zoom: 13 },
  'rajkot': { lat: 22.3039, lng: 70.8022, name: 'Rajkot', state: 'Gujarat', zoom: 13 },
  'gandhinagar': { lat: 23.2156, lng: 72.6369, name: 'Gandhinagar', state: 'Gujarat', zoom: 13 },

  // --- WEST BENGAL ---
  'kolkata': { lat: 22.5726, lng: 88.3639, name: 'Kolkata', state: 'West Bengal', zoom: 13 },
  'howrah': { lat: 22.5958, lng: 88.2636, name: 'Howrah', state: 'West Bengal', zoom: 13 },
  'north 24 parganas': { lat: 22.6916, lng: 88.4552, name: 'North 24 Parganas', state: 'West Bengal', zoom: 12 },
  'south 24 parganas': { lat: 22.1812, lng: 88.3585, name: 'South 24 Parganas', state: 'West Bengal', zoom: 11 },

  // --- UTTAR PRADESH ---
  'lucknow': { lat: 26.8467, lng: 80.9462, name: 'Lucknow', state: 'Uttar Pradesh', zoom: 13 },
  'noida': { lat: 28.5355, lng: 77.3910, name: 'Noida (Gautam Buddha Nagar)', state: 'Uttar Pradesh', zoom: 13 },
  'gautam buddha nagar': { lat: 28.5355, lng: 77.3910, name: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', zoom: 12 },
  'kanpur': { lat: 26.4499, lng: 80.3319, name: 'Kanpur Nagar', state: 'Uttar Pradesh', zoom: 13 },
  'varanasi': { lat: 25.3176, lng: 82.9739, name: 'Varanasi', state: 'Uttar Pradesh', zoom: 13 },
  'agra': { lat: 27.1767, lng: 78.0081, name: 'Agra', state: 'Uttar Pradesh', zoom: 13 },
  'prayagraj': { lat: 25.4358, lng: 81.8463, name: 'Prayagraj', state: 'Uttar Pradesh', zoom: 13 },
  'ghaziabad': { lat: 28.6692, lng: 77.4538, name: 'Ghaziabad', state: 'Uttar Pradesh', zoom: 13 },

  // --- RAJASTHAN ---
  'jaipur': { lat: 26.9124, lng: 75.7873, name: 'Jaipur', state: 'Rajasthan', zoom: 13 },
  'jodhpur': { lat: 26.2389, lng: 73.0243, name: 'Jodhpur', state: 'Rajasthan', zoom: 13 },
  'udaipur': { lat: 24.5854, lng: 73.7125, name: 'Udaipur', state: 'Rajasthan', zoom: 13 },
  'kota': { lat: 25.2138, lng: 75.8648, name: 'Kota', state: 'Rajasthan', zoom: 13 },

  // --- KERALA ---
  'thiruvananthapuram': { lat: 8.5241, lng: 76.9366, name: 'Thiruvananthapuram', state: 'Kerala', zoom: 13 },
  'kochi': { lat: 9.9312, lng: 76.2673, name: 'Ernakulam (Kochi)', state: 'Kerala', zoom: 13 },
  'ernakulam': { lat: 9.9312, lng: 76.2673, name: 'Ernakulam', state: 'Kerala', zoom: 13 },
  'kozhikode': { lat: 11.2588, lng: 75.7804, name: 'Kozhikode', state: 'Kerala', zoom: 13 },

  // --- MADHYA PRADESH ---
  'bhopal': { lat: 23.2599, lng: 77.4126, name: 'Bhopal', state: 'Madhya Pradesh', zoom: 13 },
  'indore': { lat: 22.7196, lng: 75.8577, name: 'Indore', state: 'Madhya Pradesh', zoom: 13 },
  'gwalior': { lat: 26.2183, lng: 78.1828, name: 'Gwalior', state: 'Madhya Pradesh', zoom: 13 },
  'jabalpur': { lat: 23.1815, lng: 79.9864, name: 'Jabalpur', state: 'Madhya Pradesh', zoom: 13 },

  // --- BIHAR ---
  'patna': { lat: 25.5941, lng: 85.1376, name: 'Patna', state: 'Bihar', zoom: 13 },
  'gaya': { lat: 24.7914, lng: 85.0002, name: 'Gaya', state: 'Bihar', zoom: 13 },

  // --- PUNJAB & HARYANA ---
  'chandigarh': { lat: 30.7333, lng: 76.7794, name: 'Chandigarh', state: 'Chandigarh', zoom: 13 },
  'ludhiana': { lat: 30.9010, lng: 75.8573, name: 'Ludhiana', state: 'Punjab', zoom: 13 },
  'amritsar': { lat: 31.6340, lng: 74.8723, name: 'Amritsar', state: 'Punjab', zoom: 13 },
  'gurugram': { lat: 28.4595, lng: 77.0266, name: 'Gurugram', state: 'Haryana', zoom: 13 },
  'gurgaon': { lat: 28.4595, lng: 77.0266, name: 'Gurugram', state: 'Haryana', zoom: 13 },
  'faridabad': { lat: 28.4089, lng: 77.3178, name: 'Faridabad', state: 'Haryana', zoom: 13 },

  // --- ODISHA ---
  'bhubaneswar': { lat: 20.2961, lng: 85.8245, name: 'Bhubaneswar (Khurda)', state: 'Odisha', zoom: 13 },
  'cuttack': { lat: 20.4625, lng: 85.8828, name: 'Cuttack', state: 'Odisha', zoom: 13 },

  // --- ASSAM ---
  'guwahati': { lat: 26.1445, lng: 91.7362, name: 'Guwahati (Kamrup Metro)', state: 'Assam', zoom: 13 },

  // --- GOA ---
  'north goa': { lat: 15.5439, lng: 73.8340, name: 'North Goa', state: 'Goa', zoom: 12 },
  'south goa': { lat: 15.2832, lng: 73.9862, name: 'South Goa', state: 'Goa', zoom: 12 },
  'panaji': { lat: 15.4909, lng: 73.8278, name: 'Panaji', state: 'Goa', zoom: 13 }
};

/**
 * Normalizes input string to look up coordinates
 */
export function lookupDistrictCoordinates(text) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.toLowerCase().trim();
  
  // Exact match
  if (DISTRICT_COORDINATES[clean]) {
    return DISTRICT_COORDINATES[clean];
  }

  // Partial match / contains
  for (const [key, value] of Object.entries(DISTRICT_COORDINATES)) {
    if (clean.includes(key) || key.includes(clean)) {
      return value;
    }
  }

  return null;
}

export default DISTRICT_COORDINATES;
