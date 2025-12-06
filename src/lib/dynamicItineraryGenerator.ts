/**
 * Dynamic Itinerary Generator
 * 
 * Generates personalized trip itineraries based on user inputs
 * Uses destination data, calculates duration, and creates activities dynamically
 */

import { Trip, TripInput } from './actions';

// Destination database with coordinates and common activities
interface DestinationData {
  name: string;
  coordinates: { lat: number; lng: number };
  country: string;
  emergencyNumber: string;
  commonScams: string[];
  localLaws: string[];
  activities: {
    title: string;
    category: "food" | "culture" | "transport" | "adventure";
    description: string;
    coordinates: { lat: number; lng: number };
    basePrice: { cheap: number; moderate: number; luxury: number };
  }[];
}

const DESTINATION_DATABASE: Record<string, DestinationData> = {
  "paris": {
    name: "Paris",
    coordinates: { lat: 48.8566, lng: 2.3522 },
    country: "France",
    emergencyNumber: "112",
    commonScams: [
      "Beware of pickpockets in crowded tourist areas like the Eiffel Tower and Louvre",
      "Avoid street vendors selling fake tickets near monuments",
      "Watch out for distraction techniques (petition signing, spilled drink)",
      "Don't exchange money with street vendors - use official exchange offices"
    ],
    localLaws: [
      "Smoking is banned in all public places",
      "It's illegal to take photos of the Eiffel Tower at night for commercial use",
      "Jaywalking can result in fines up to €135"
    ],
    activities: [
      {
        title: "Eiffel Tower",
        category: "culture",
        description: "Visit the iconic Iron Lady. Skip-the-line tickets recommended.",
        coordinates: { lat: 48.8584, lng: 2.2945 },
        basePrice: { cheap: 15, moderate: 25, luxury: 45 }
      },
      {
        title: "Louvre Museum",
        category: "culture",
        description: "See the Mona Lisa and world-famous art collections.",
        coordinates: { lat: 48.8606, lng: 2.3376 },
        basePrice: { cheap: 12, moderate: 17, luxury: 30 }
      },
      {
        title: "Notre-Dame Cathedral",
        category: "culture",
        description: "Gothic masterpiece (exterior viewing recommended).",
        coordinates: { lat: 48.8530, lng: 2.3499 },
        basePrice: { cheap: 0, moderate: 0, luxury: 15 }
      },
      {
        title: "Seine River Cruise",
        category: "adventure",
        description: "1-hour boat tour along the Seine River.",
        coordinates: { lat: 48.8566, lng: 2.3522 },
        basePrice: { cheap: 12, moderate: 20, luxury: 35 }
      },
      {
        title: "Traditional Bistro Dinner",
        category: "food",
        description: "Authentic French cuisine - steak frites and wine.",
        coordinates: { lat: 48.8534, lng: 2.3488 },
        basePrice: { cheap: 20, moderate: 40, luxury: 80 }
      }
    ]
  },
  "tokyo": {
    name: "Tokyo",
    coordinates: { lat: 35.6762, lng: 139.6503 },
    country: "Japan",
    emergencyNumber: "110",
    commonScams: [
      "Be cautious of 'hostess clubs' and overpriced drinks",
      "Watch out for fake taxi drivers at airports",
      "Some restaurants may add hidden charges - check menus carefully"
    ],
    localLaws: [
      "No smoking on the streets - designated areas only",
      "Tipping is not customary and can be considered rude",
      "Remove shoes when entering homes, temples, and some restaurants"
    ],
    activities: [
      {
        title: "Senso-ji Temple",
        category: "culture",
        description: "Tokyo's oldest temple in Asakusa district.",
        coordinates: { lat: 35.7148, lng: 139.7967 },
        basePrice: { cheap: 0, moderate: 0, luxury: 5 }
      },
      {
        title: "Shibuya Crossing",
        category: "culture",
        description: "World's busiest pedestrian crossing.",
        coordinates: { lat: 35.6598, lng: 139.7006 },
        basePrice: { cheap: 0, moderate: 0, luxury: 0 }
      },
      {
        title: "Tsukiji Outer Market",
        category: "food",
        description: "Fresh sushi and traditional Japanese street food.",
        coordinates: { lat: 35.6654, lng: 139.7706 },
        basePrice: { cheap: 10, moderate: 25, luxury: 50 }
      },
      {
        title: "Tokyo Skytree",
        category: "culture",
        description: "Tallest tower in Japan with panoramic views.",
        coordinates: { lat: 35.7101, lng: 139.8107 },
        basePrice: { cheap: 15, moderate: 25, luxury: 45 }
      }
    ]
  },
  "barcelona": {
    name: "Barcelona",
    coordinates: { lat: 41.3851, lng: 2.1734 },
    country: "Spain",
    emergencyNumber: "112",
    commonScams: [
      "Pickpockets are common on La Rambla and public transport",
      "Beware of 'spilled drink' distraction techniques",
      "Watch out for fake petitions and friendship bracelets scam"
    ],
    localLaws: [
      "Beach nudity is illegal in most areas",
      "No drinking alcohol in public streets",
      "Smoking is banned in indoor public places"
    ],
    activities: [
      {
        title: "Sagrada Familia",
        category: "culture",
        description: "Gaudi's unfinished masterpiece with tower access.",
        coordinates: { lat: 41.4036, lng: 2.1744 },
        basePrice: { cheap: 20, moderate: 26, luxury: 40 }
      },
      {
        title: "Park Güell",
        category: "culture",
        description: "Colorful park with Gaudi's unique architecture.",
        coordinates: { lat: 41.4145, lng: 2.1527 },
        basePrice: { cheap: 8, moderate: 10, luxury: 15 }
      },
      {
        title: "La Rambla",
        category: "culture",
        description: "Famous tree-lined pedestrian street.",
        coordinates: { lat: 41.3800, lng: 2.1740 },
        basePrice: { cheap: 0, moderate: 0, luxury: 0 }
      },
      {
        title: "Tapas Tour",
        category: "food",
        description: "Traditional Spanish tapas and sangria experience.",
        coordinates: { lat: 41.3851, lng: 2.1734 },
        basePrice: { cheap: 15, moderate: 30, luxury: 60 }
      }
    ]
  },
  "amsterdam": {
    name: "Amsterdam",
    coordinates: { lat: 52.3676, lng: 4.9041 },
    country: "Netherlands",
    emergencyNumber: "112",
    commonScams: [
      "Beware of fake tour operators near Central Station",
      "Watch out for bicycle rental scams - check bikes before renting",
      "Avoid street dealers selling fake goods"
    ],
    localLaws: [
      "Public intoxication is strictly prohibited",
      "Cycling has right of way - be careful crossing bike paths",
      "Smoking cannabis is only allowed in licensed coffee shops"
    ],
    activities: [
      {
        title: "Van Gogh Museum",
        category: "culture",
        description: "World's largest collection of Van Gogh's works.",
        coordinates: { lat: 52.3584, lng: 4.8811 },
        basePrice: { cheap: 18, moderate: 22, luxury: 30 }
      },
      {
        title: "Canal Cruise",
        category: "adventure",
        description: "1-hour boat tour with cheese tasting.",
        coordinates: { lat: 52.3676, lng: 4.9041 },
        basePrice: { cheap: 15, moderate: 20, luxury: 35 }
      },
      {
        title: "Anne Frank House",
        category: "culture",
        description: "Historic house where Anne Frank hid during WWII.",
        coordinates: { lat: 52.3752, lng: 4.8840 },
        basePrice: { cheap: 12, moderate: 16, luxury: 25 }
      },
      {
        title: "Vondelpark Bike Ride",
        category: "adventure",
        description: "Rent bikes and explore the largest city park.",
        coordinates: { lat: 52.3579, lng: 4.8686 },
        basePrice: { cheap: 8, moderate: 10, luxury: 20 }
      }
    ]
  },
  "london": {
    name: "London",
    coordinates: { lat: 51.5074, lng: -0.1278 },
    country: "United Kingdom",
    emergencyNumber: "999",
    commonScams: [
      "Beware of fake 'charity' collectors",
      "Watch out for distraction thefts on public transport",
      "Avoid street games and three-card monte scams"
    ],
    localLaws: [
      "Drinking alcohol on public transport is illegal",
      "Jaywalking is legal but be careful crossing roads",
      "Smoking is banned in all enclosed public places"
    ],
    activities: [
      {
        title: "Big Ben & Westminster",
        category: "culture",
        description: "Iconic clock tower and Houses of Parliament.",
        coordinates: { lat: 51.4994, lng: -0.1245 },
        basePrice: { cheap: 0, moderate: 0, luxury: 20 }
      },
      {
        title: "British Museum",
        category: "culture",
        description: "World-famous museum with free entry.",
        coordinates: { lat: 51.5194, lng: -0.1270 },
        basePrice: { cheap: 0, moderate: 5, luxury: 15 }
      },
      {
        title: "Tower Bridge",
        category: "culture",
        description: "Historic bridge with glass walkway experience.",
        coordinates: { lat: 51.5055, lng: -0.0754 },
        basePrice: { cheap: 8, moderate: 12, luxury: 20 }
      },
      {
        title: "Fish & Chips",
        category: "food",
        description: "Traditional British meal in a local pub.",
        coordinates: { lat: 51.5074, lng: -0.1278 },
        basePrice: { cheap: 10, moderate: 18, luxury: 35 }
      }
    ]
  },
  "new york": {
    name: "New York",
    coordinates: { lat: 40.7128, lng: -74.0060 },
    country: "United States",
    emergencyNumber: "911",
    commonScams: [
      "Beware of fake designer goods sold on streets",
      "Watch out for 'free' CD scams in Times Square",
      "Avoid overpriced tour packages from street vendors",
      "Be cautious of three-card monte games"
    ],
    localLaws: [
      "Smoking is banned in all indoor public places and parks",
      "Jaywalking is illegal but rarely enforced - use crosswalks",
      "Alcohol cannot be consumed in public parks or streets"
    ],
    activities: [
      {
        title: "Statue of Liberty & Ellis Island",
        category: "culture",
        description: "Iconic symbol of freedom with ferry ride.",
        coordinates: { lat: 40.6892, lng: -74.0445 },
        basePrice: { cheap: 18, moderate: 24, luxury: 40 }
      },
      {
        title: "Empire State Building",
        category: "culture",
        description: "102-story Art Deco skyscraper with observation decks.",
        coordinates: { lat: 40.7484, lng: -73.9857 },
        basePrice: { cheap: 38, moderate: 50, luxury: 80 }
      },
      {
        title: "Central Park",
        category: "adventure",
        description: "843-acre urban park with walking trails and attractions.",
        coordinates: { lat: 40.7829, lng: -73.9654 },
        basePrice: { cheap: 0, moderate: 10, luxury: 25 }
      },
      {
        title: "Times Square",
        category: "culture",
        description: "Famous intersection known as 'The Crossroads of the World'.",
        coordinates: { lat: 40.7580, lng: -73.9855 },
        basePrice: { cheap: 0, moderate: 0, luxury: 0 }
      },
      {
        title: "Brooklyn Bridge Walk",
        category: "adventure",
        description: "Historic suspension bridge connecting Manhattan and Brooklyn.",
        coordinates: { lat: 40.7061, lng: -73.9969 },
        basePrice: { cheap: 0, moderate: 0, luxury: 0 }
      },
      {
        title: "Broadway Show",
        category: "culture",
        description: "World-famous theater district performance.",
        coordinates: { lat: 40.7614, lng: -73.9776 },
        basePrice: { cheap: 50, moderate: 120, luxury: 250 }
      },
      {
        title: "NYC Pizza & Deli",
        category: "food",
        description: "Classic New York slice and pastrami sandwich.",
        coordinates: { lat: 40.7505, lng: -73.9934 },
        basePrice: { cheap: 8, moderate: 15, luxury: 30 }
      },
      {
        title: "Metropolitan Museum of Art",
        category: "culture",
        description: "One of the world's largest and finest art museums.",
        coordinates: { lat: 40.7794, lng: -73.9632 },
        basePrice: { cheap: 0, moderate: 25, luxury: 50 }
      }
    ]
  },
  "nyc": {
    name: "New York",
    coordinates: { lat: 40.7128, lng: -74.0060 },
    country: "United States",
    emergencyNumber: "911",
    commonScams: [
      "Beware of fake designer goods sold on streets",
      "Watch out for 'free' CD scams in Times Square",
      "Avoid overpriced tour packages from street vendors",
      "Be cautious of three-card monte games"
    ],
    localLaws: [
      "Smoking is banned in all indoor public places and parks",
      "Jaywalking is illegal but rarely enforced - use crosswalks",
      "Alcohol cannot be consumed in public parks or streets"
    ],
    activities: [
      {
        title: "Statue of Liberty & Ellis Island",
        category: "culture",
        description: "Iconic symbol of freedom with ferry ride.",
        coordinates: { lat: 40.6892, lng: -74.0445 },
        basePrice: { cheap: 18, moderate: 24, luxury: 40 }
      },
      {
        title: "Empire State Building",
        category: "culture",
        description: "102-story Art Deco skyscraper with observation decks.",
        coordinates: { lat: 40.7484, lng: -73.9857 },
        basePrice: { cheap: 38, moderate: 50, luxury: 80 }
      },
      {
        title: "Central Park",
        category: "adventure",
        description: "843-acre urban park with walking trails and attractions.",
        coordinates: { lat: 40.7829, lng: -73.9654 },
        basePrice: { cheap: 0, moderate: 10, luxury: 25 }
      },
      {
        title: "Times Square",
        category: "culture",
        description: "Famous intersection known as 'The Crossroads of the World'.",
        coordinates: { lat: 40.7580, lng: -73.9855 },
        basePrice: { cheap: 0, moderate: 0, luxury: 0 }
      },
      {
        title: "Brooklyn Bridge Walk",
        category: "adventure",
        description: "Historic suspension bridge connecting Manhattan and Brooklyn.",
        coordinates: { lat: 40.7061, lng: -73.9969 },
        basePrice: { cheap: 0, moderate: 0, luxury: 0 }
      },
      {
        title: "Broadway Show",
        category: "culture",
        description: "World-famous theater district performance.",
        coordinates: { lat: 40.7614, lng: -73.9776 },
        basePrice: { cheap: 50, moderate: 120, luxury: 250 }
      },
      {
        title: "NYC Pizza & Deli",
        category: "food",
        description: "Classic New York slice and pastrami sandwich.",
        coordinates: { lat: 40.7505, lng: -73.9934 },
        basePrice: { cheap: 8, moderate: 15, luxury: 30 }
      },
      {
        title: "Metropolitan Museum of Art",
        category: "culture",
        description: "One of the world's largest and finest art museums.",
        coordinates: { lat: 40.7794, lng: -73.9632 },
        basePrice: { cheap: 0, moderate: 25, luxury: 50 }
      }
    ]
  }
};

/**
 * Normalize destination name for lookup
 */
function normalizeDestination(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Find destination data by name (fuzzy matching)
 */
function findDestinationData(destinationName: string): DestinationData | null {
  const normalized = normalizeDestination(destinationName);
  
  // Try exact match first
  for (const [key, data] of Object.entries(DESTINATION_DATABASE)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return data;
    }
    if (normalized.includes(data.name.toLowerCase()) || data.name.toLowerCase().includes(normalized)) {
      return data;
    }
  }
  
  return null;
}

/**
 * Generate dynamic itinerary based on user inputs
 */
export function generateDynamicItinerary(input: TripInput): Trip {
  // Calculate duration
  const startDate = new Date(input.startDate);
  const endDate = new Date(input.endDate);
  const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Process destinations
  const destinationList = input.destinations.map(d => normalizeDestination(d));
  const destinationDataList = destinationList
    .map(d => findDestinationData(d))
    .filter((d): d is DestinationData => d !== null);
  
  // If no destinations found, try to create a basic entry or use a default
  if (destinationDataList.length === 0) {
    console.warn(`[Dynamic Generator] Destination not found in database: ${destinationList.join(', ')}`);
    // Try to match partial names
    for (const dest of destinationList) {
      for (const [key, data] of Object.entries(DESTINATION_DATABASE)) {
        if (dest.includes(key) || key.includes(dest) || 
            dest.includes(data.name.toLowerCase()) || data.name.toLowerCase().includes(dest)) {
          destinationDataList.push(data);
          break;
        }
      }
    }
    // If still no match, use a generic fallback but log it
    if (destinationDataList.length === 0) {
      console.warn(`[Dynamic Generator] No match found, using New York as default`);
      destinationDataList.push(DESTINATION_DATABASE["new york"] || DESTINATION_DATABASE.paris);
    }
  }
  
  // Generate trip title
  const destinationNames = destinationDataList.map(d => d.name).join(", ");
  const tripTitle = destinationDataList.length === 1
    ? `Discover ${destinationNames}`
    : `The ${destinationNames} Adventure`;
  
  // Merge safety data from all destinations
  const allScams = [...new Set(destinationDataList.flatMap(d => d.commonScams))];
  const allLaws = [...new Set(destinationDataList.flatMap(d => d.localLaws))];
  const emergencyNumbers = [...new Set(destinationDataList.map(d => d.emergencyNumber))];
  
  // Calculate days per destination (distribute evenly)
  const daysPerDestination = Math.max(1, Math.floor(duration / destinationDataList.length));
  
  // Generate days
  const days: Trip['days'] = [];
  let currentDay = 1;
  let destinationIndex = 0;
  let activityIndex = 0; // Track which activities we've used
  
  while (currentDay <= duration) {
    // Cycle through destinations
    const destination = destinationDataList[destinationIndex % destinationDataList.length];
    const activities = destination.activities;
    
    // Select 2-3 activities per day
    const numActivities = Math.min(3, Math.max(2, Math.ceil(Math.random() * 2) + 1));
    const dayActivities: typeof activities = [];
    
    // Get activities for this day
    for (let i = 0; i < numActivities && i < activities.length; i++) {
      const activityIdx = (activityIndex + i) % activities.length;
      dayActivities.push(activities[activityIdx]);
    }
    
    // If we've gone through all activities for this destination, reset
    if (dayActivities.length === 0) {
      activityIndex = 0;
      destinationIndex++;
      continue;
    }
    
    // Move to next batch of activities
    activityIndex = (activityIndex + dayActivities.length) % activities.length;
    
    // Move to next destination after using daysPerDestination days
    if ((currentDay - 1) % daysPerDestination === 0 && currentDay > 1) {
      destinationIndex++;
      activityIndex = 0;
    }
    
    // Generate activities for this day
    const formattedActivities = dayActivities.map((activity, idx) => {
      const price = activity.basePrice[input.budget.toLowerCase() as keyof typeof activity.basePrice];
      const priceSymbol = destination.country === "Japan" ? "¥" : destination.country === "United Kingdom" ? "£" : "€";
      
      // Time distribution: 9 AM, 1 PM, 5 PM
      const times = ["09:00", "13:00", "17:00"];
      const time = times[idx] || "10:00";
      
      // Determine currency symbol based on destination
      let currencySymbol = "$"; // Default to USD
      if (destination.country === "France" || destination.country === "Spain" || destination.country === "Netherlands") {
        currencySymbol = "€";
      } else if (destination.country === "United Kingdom") {
        currencySymbol = "£";
      } else if (destination.country === "Japan") {
        currencySymbol = "¥";
      }
      
      return {
        time,
        title: activity.title,
        category: activity.category,
        description: activity.description,
        coordinates: activity.coordinates,
        priceEstimate: price === 0 ? "Free" : `${currencySymbol}${price}`
      };
    });
    
    days.push({
      dayLabel: `Day ${currentDay}`,
      activities: formattedActivities
    });
    
    currentDay++;
  }
  
  return {
    tripTitle,
    destination: destinationNames,
    duration,
    safetyData: {
      scams: allScams.slice(0, 5), // Limit to 5 scams
      emergencyNumber: emergencyNumbers[0] || "112",
      localLaws: allLaws.slice(0, 5) // Limit to 5 laws
    },
    days
  };
}

