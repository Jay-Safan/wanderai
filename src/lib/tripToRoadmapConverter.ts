/**
 * Converts Trip data to Roadmap format for display
 * 
 * Now works with AI-generated trips for ANY city in the world
 */

import { Trip } from './actions';
import { getCityImageUrl } from './cityImageHelper';
import { convertToRM, formatRM, getCurrencyForCity } from './currencyConverter';

export interface RoadmapCity {
  type: "city";
  id: string;
  name: string;
  days: number;
  image: string;
  stats: { stay: string; food: string; activity: string };
}

export interface RoadmapTransport {
  type: "transport";
  mode: string;
  duration: string;
  cost: string;
  icon: string;
}

export type RoadmapItem = RoadmapCity | RoadmapTransport;

/**
 * Extract city name from activity coordinates or descriptions
 */
function getCityFromCoordinates(lat: number, lng: number): string {
  // Rough geographic regions (you could enhance this with a geocoding API)
  // Tokyo area
  if (lat > 35 && lat < 36 && lng > 139 && lng < 140) return "tokyo";
  // Paris area
  if (lat > 48.7 && lat < 49 && lng > 2.2 && lng < 2.5) return "paris";
  // Barcelona area
  if (lat > 41.3 && lat < 41.5 && lng > 2.1 && lng < 2.3) return "barcelona";
  // Amsterdam area
  if (lat > 52.3 && lat < 52.4 && lng > 4.8 && lng < 5) return "amsterdam";
  // London area
  if (lat > 51.4 && lat < 51.6 && lng > -0.2 && lng < 0.1) return "london";
  
  return "unknown";
}

/**
 * Calculate estimated costs for a city based on activities
 */
function calculateCityStats(activities: Trip['days'][0]['activities'], budget: string): { stay: string; food: string; activity: string } {
  let totalFood = 0;
  let totalActivity = 0;
  
  activities.forEach(activity => {
    const priceStr = activity.priceEstimate.replace(/[^0-9]/g, '');
    const price = parseInt(priceStr) || 0;
    
    if (activity.category === "food") {
      totalFood += price;
    } else if (activity.category !== "transport") {
      totalActivity += price;
    }
  });
  
  // Estimate accommodation based on budget
  const accommodationMultiplier = budget === "Luxury" ? 100 : budget === "Moderate" ? 60 : 30;
  const estimatedStay = activities.length * accommodationMultiplier;
  
  return {
    stay: `€${estimatedStay}`,
    food: `€${totalFood}`,
    activity: `€${totalActivity}`
  };
}

/**
 * Convert Trip to Roadmap format
 */
export function convertTripToRoadmap(trip: Trip): RoadmapItem[] {
  const roadmap: RoadmapItem[] = [];
  const cities: Map<string, { name: string; days: number; activities: Trip['days'][0]['activities']; image: string }> = new Map();
  
  // Group activities by city (based on coordinates)
  trip.days.forEach(day => {
    day.activities.forEach(activity => {
      if (activity.coordinates) {
        const cityKey = getCityFromCoordinates(activity.coordinates.lat, activity.coordinates.lng);
        const cityName = cityKey.charAt(0).toUpperCase() + cityKey.slice(1);
        
        if (!cities.has(cityKey)) {
          cities.set(cityKey, {
            name: cityName,
            days: 0,
            activities: [],
            image: getCityImageUrl(cityName)
          });
        }
        
        const city = cities.get(cityKey)!;
        city.activities.push(activity);
      }
    });
  });
  
  // Count days per city (simplified: assume activities on same day are in same city)
  const cityDays: Map<string, number> = new Map();
  trip.days.forEach(day => {
    if (day.activities.length > 0 && day.activities[0].coordinates) {
      const cityKey = getCityFromCoordinates(
        day.activities[0].coordinates.lat,
        day.activities[0].coordinates.lng
      );
      cityDays.set(cityKey, (cityDays.get(cityKey) || 0) + 1);
    }
  });
  
  // Create roadmap items
  const cityEntries = Array.from(cities.entries());
  cityEntries.forEach(([cityKey, cityData], index) => {
    // Add city
    const days = cityDays.get(cityKey) || 1;
    const budget = "Moderate"; // Could extract from trip if stored
    const stats = calculateCityStats(cityData.activities, budget);
    
    roadmap.push({
      type: "city",
      id: cityKey,
      name: cityData.name,
      days,
      image: cityData.image,
      stats
    });
    
    // Add transport between cities (except after last city)
    if (index < cityEntries.length - 1) {
      const transportModes = ["train", "plane"];
      const mode = Math.random() > 0.5 ? "train" : "plane";
      const durations = mode === "train" ? ["2h 30m", "3h 20m", "4h 15m"] : ["1h 30m", "2h 10m", "2h 45m"];
      const costs = mode === "train" ? ["€65", "€85", "€120"] : ["€90", "€120", "€150"];
      
      roadmap.push({
        type: "transport",
        mode: mode === "train" ? `High-Speed Train` : `Flight`,
        duration: durations[Math.floor(Math.random() * durations.length)],
        cost: costs[Math.floor(Math.random() * costs.length)],
        icon: mode
      });
    }
  });
  
  return roadmap;
}

/**
 * Enhanced version: Extract cities from destination string
 * Now works with AI-generated trips for any city in the world
 * 
 * CALCULATION FLOW:
 * 1. AI provides prices in LOCAL CURRENCY (USD, EUR, JPY, etc.) based on destination country
 * 2. Each activity price is converted to RM using currencyConverter
 * 3. Food costs: Sum of all "food" category activities (converted to RM)
 * 4. Activity costs: Sum of all non-food, non-transport activities (converted to RM)
 * 5. Accommodation: Estimated based on city's local currency rates, converted to RM
 * 6. Roadmap totals = Sum of all activities for that city (matches daily itinerary totals)
 */
export function convertTripToRoadmapFromDestination(trip: Trip): RoadmapItem[] {
  const roadmap: RoadmapItem[] = [];
  
  // Parse destinations from trip.destination string
  const destinationList = trip.destination.split(',').map(d => d.trim());
  
  // Use AI-provided cityDays if available (more accurate)
  if (trip.cityDays && trip.cityDays.length > 0) {
    trip.cityDays.forEach((cityInfo, index) => {
      // Calculate stats from activities for this city
      // Match activities by city name in day.city field or by destination
      const cityActivities = trip.days
        .filter(day => {
          if (day.city) {
            return day.city.toLowerCase() === cityInfo.city.toLowerCase();
          }
          // If no city field, check if this day's activities belong to this city
          // by checking if destination matches
          const destinationList = trip.destination.split(',').map(d => d.trim().toLowerCase());
          const cityIndex = destinationList.findIndex(d => 
            d.includes(cityInfo.city.toLowerCase()) || 
            cityInfo.city.toLowerCase().includes(d)
          );
          return cityIndex === index || (index === 0 && !day.city);
        })
        .flatMap(day => day.activities);
      
      // Get local currency for this city
      const localCurrency = getCurrencyForCity(cityInfo.city);
      
      // Calculate costs in local currency first, then convert to RM
      let totalFoodRM = 0;
      let totalActivityRM = 0;
      
      cityActivities.forEach(act => {
        // Skip "Free" or "N/A" prices
        if (act.priceEstimate === 'Free' || act.priceEstimate === 'N/A') {
          return;
        }
        const priceInRM = convertToRM(act.priceEstimate);
        if (act.category === "food") {
          totalFoodRM += priceInRM;
        } else if (act.category !== "transport") {
          totalActivityRM += priceInRM;
        }
      });
      
      // Estimate accommodation based on days (using local currency rates)
      // Convert typical daily rates to RM - these are moderate budget estimates
      const accommodationRatesRM: Record<string, number> = {
        'USD': 70 * 4.7,      // ~$70/day = ~RM329
        'EUR': 60 * 5.1,      // ~€60/day = ~RM306
        'GBP': 50 * 5.9,      // ~£50/day = ~RM295
        'JPY': 8000 * 0.031,  // ~¥8000/day = ~RM248
        'INR': 3000 * 0.057,  // ~₹3000/day = ~RM171
        'SGD': 80 * 3.5,      // ~S$80/day = ~RM280
        'THB': 1500 * 0.13,   // ~฿1500/day = ~RM195
        'AUD': 80 * 3.1,      // ~A$80/day = ~RM248
        'CNY': 400 * 0.66,    // ~¥400/day = ~RM264
        'KRW': 80000 * 0.0035, // ~₩80000/day = ~RM280
        'IDR': 800000 * 0.00029, // ~Rp800000/day = ~RM232
        'PHP': 3000 * 0.084,  // ~₱3000/day = ~RM252
        'VND': 1500000 * 0.00019, // ~₫1500000/day = ~RM285
        'AED': 250 * 1.28,    // ~د.إ250/day = ~RM320
        'QAR': 250 * 1.29,    // ~ر.ق250/day = ~RM323
        'NZD': 80 * 2.9,      // ~NZ$80/day = ~RM232
        'HKD': 500 * 0.6,     // ~HK$500/day = ~RM300
        'CAD': 80 * 3.5,      // ~C$80/day = ~RM280
      };
      
      const estimatedStayPerDayRM = accommodationRatesRM[localCurrency] || 300; // Default RM300/day
      const stayTotalRM = cityInfo.days * estimatedStayPerDayRM;
      
      const stats = {
        stay: formatRM(stayTotalRM),
        food: formatRM(totalFoodRM),
        activity: formatRM(totalActivityRM)
      };
      
      // Use pre-fetched image if available, otherwise fallback to helper
      let cityImage: string;
      if (trip.cityDays && (trip as any).cityImages && (trip as any).cityImages[cityInfo.city]) {
        cityImage = (trip as any).cityImages[cityInfo.city];
      } else {
        cityImage = getCityImageUrl(cityInfo.city);
      }
      
      roadmap.push({
        type: "city",
        id: cityInfo.city.toLowerCase().replace(/\s+/g, '-'),
        name: cityInfo.city,
        days: cityInfo.days,
        image: cityImage,
        stats
      });
      
      // Add transport between cities (except after last city)
      if (trip.cityDays && index < trip.cityDays.length - 1) {
        // Determine transport mode based on distance (simplified logic)
        const nextCity = trip.cityDays[index + 1];
        const distance = calculateDistance(
          cityInfo.coordinates || { lat: 0, lng: 0 },
          nextCity.coordinates || { lat: 0, lng: 0 }
        );
        
        const transportMode = distance > 1000 ? 'plane' : 'train';
        const transport = getTransportInfo(transportMode, distance);
        
        roadmap.push({
          type: "transport",
          mode: transport.mode,
          duration: transport.duration,
          cost: transport.cost,
          icon: transportMode
        });
      }
    });
    
    return roadmap;
  }
  
  // Fallback: Extract cities from trip days (AI didn't provide cityDays)
  const cityData: Map<string, {
    days: number;
    activities: Trip['days'][0]['activities'];
    displayName: string;
  }> = new Map();
  
  // Group days by city (using day.city field if available, or infer from destination list)
  trip.days.forEach(day => {
    let cityName: string;
    
    // Check if AI provided city info for this day
    if (day.city) {
      cityName = day.city;
    } else if (day.activities.length > 0) {
      // Infer city from first destination if available
      cityName = destinationList[0] || 'Unknown';
    } else {
      return; // Skip days with no activities
    }
    
    const cityKey = cityName.toLowerCase().replace(/\s+/g, '-');
    
    if (!cityData.has(cityKey)) {
      cityData.set(cityKey, {
        days: 0,
        activities: [],
        displayName: cityName
      });
    }
    
    const city = cityData.get(cityKey)!;
    city.days++;
    city.activities.push(...day.activities);
  });
  
  // Create roadmap items from grouped data
  const cityEntries = Array.from(cityData.entries());
  cityEntries.forEach(([cityKey, cityInfo], index) => {
    // Get local currency for this city
    const localCurrency = getCurrencyForCity(cityInfo.displayName);
    
    // Calculate costs in local currency first, then convert to RM
    let totalFoodRM = 0;
    let totalActivityRM = 0;
    
    cityInfo.activities.forEach(act => {
      // Skip "Free" or "N/A" prices
      if (act.priceEstimate === 'Free' || act.priceEstimate === 'N/A') {
        return;
      }
      const priceInRM = convertToRM(act.priceEstimate);
      if (act.category === "food") {
        totalFoodRM += priceInRM;
      } else if (act.category !== "transport") {
        totalActivityRM += priceInRM;
      }
    });
    
    // Estimate accommodation based on days (using local currency rates)
    // Same rates as above for consistency
    const accommodationRatesRM: Record<string, number> = {
      'USD': 70 * 4.7, 'EUR': 60 * 5.1, 'GBP': 50 * 5.9, 'JPY': 8000 * 0.031,
      'INR': 3000 * 0.057, 'SGD': 80 * 3.5, 'THB': 1500 * 0.13, 'AUD': 80 * 3.1,
      'CNY': 400 * 0.66, 'KRW': 80000 * 0.0035, 'IDR': 800000 * 0.00029,
      'PHP': 3000 * 0.084, 'VND': 1500000 * 0.00019, 'AED': 250 * 1.28,
      'QAR': 250 * 1.29, 'NZD': 80 * 2.9, 'HKD': 500 * 0.6, 'CAD': 80 * 3.5,
    };
    
    const estimatedStayPerDayRM = accommodationRatesRM[localCurrency] || 300;
    const stayTotalRM = cityInfo.days * estimatedStayPerDayRM;
    
    const stats = {
      stay: formatRM(stayTotalRM),
      food: formatRM(totalFoodRM),
      activity: formatRM(totalActivityRM)
    };
    
    roadmap.push({
      type: "city",
      id: cityKey,
      name: cityInfo.displayName,
      days: cityInfo.days,
      image: getCityImageUrl(cityInfo.displayName),
      stats
    });
    
    // Add transport between cities
    if (index < cityEntries.length - 1) {
      const transport = getTransportInfo('train', 500); // Default to train for unknown distance
      roadmap.push({
        type: "transport",
        mode: transport.mode,
        duration: transport.duration,
        cost: transport.cost,
        icon: 'train'
      });
    }
  });
  
  return roadmap;
}

/**
 * Calculate approximate distance between two coordinates (in km)
 */
function calculateDistance(
  coord1: { lat: number; lng: number },
  coord2: { lat: number; lng: number }
): number {
  const R = 6371; // Earth's radius in km
  const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
  const dLon = (coord2.lng - coord1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Get transport information based on mode and distance
 */
function getTransportInfo(mode: 'train' | 'plane', distance: number): {
  mode: string;
  duration: string;
  cost: string;
} {
  if (mode === 'plane') {
    const durations = ['1h 30m', '2h 10m', '2h 45m', '3h 20m'];
    // Costs in various currencies (will be converted to RM)
    const costs = ['$90', '€120', '£100', '¥15000'];
    const selectedCost = costs[Math.floor(Math.random() * costs.length)];
    return {
      mode: 'Flight',
      duration: durations[Math.floor(Math.random() * durations.length)],
      cost: formatRM(convertToRM(selectedCost))
    };
  } else {
    // Train
    const durations = distance > 500 
      ? ['3h 20m', '4h 15m', '5h 30m']
      : ['1h 30m', '2h 15m', '3h 00m'];
    const costs = ['€65', '€85', '€120', '$70', '£60'];
    const selectedCost = costs[Math.floor(Math.random() * costs.length)];
    return {
      mode: 'High-Speed Train',
      duration: durations[Math.floor(Math.random() * durations.length)],
      cost: formatRM(convertToRM(selectedCost))
    };
  }
}

