// Mock data matching the new Trip interface with safety data and coordinates
import { Trip } from "@/lib/actions";

export const MOCK_TRIP_WITH_SAFETY: Trip = {
  tripTitle: "The European Grand Tour",
  destination: "Paris, Amsterdam, Barcelona",
  duration: 9,
  safetyData: {
    scams: [
      "Beware of pickpockets in crowded tourist areas",
      "Avoid street vendors selling fake tickets near monuments",
      "Watch out for distraction techniques (petition signing, spilled drink)",
      "Don't exchange money with street vendors - use official exchange offices"
    ],
    emergencyNumber: "112",
    localLaws: [
      "Smoking is banned in all public places in France",
      "It's illegal to take photos of the Eiffel Tower at night for commercial use",
      "Jaywalking can result in fines up to €135",
      "Public intoxication is strictly prohibited in Amsterdam"
    ]
  },
  days: [
    {
      dayLabel: "Day 1",
      activities: [
        {
          time: "14:00",
          title: "Check-in Hotel",
          category: "transport",
          description: "Drop bags at Montmartre View Hotel.",
          coordinates: { lat: 48.8867, lng: 2.3431 }, // Montmartre area
          priceEstimate: "N/A"
        },
        {
          time: "17:30",
          title: "Eiffel Tower Sunset",
          category: "culture",
          description: "Skip-the-line tickets to 2nd floor.",
          coordinates: { lat: 48.8584, lng: 2.2945 }, // Eiffel Tower
          priceEstimate: "€25"
        },
        {
          time: "20:00",
          title: "Dinner at Le Relais",
          category: "food",
          description: "Famous steak frites.",
          coordinates: { lat: 48.8534, lng: 2.3488 }, // Central Paris
          priceEstimate: "€40"
        }
      ]
    },
    {
      dayLabel: "Day 2",
      activities: [
        {
          time: "09:00",
          title: "Louvre Museum",
          category: "culture",
          description: "See Mona Lisa early.",
          coordinates: { lat: 48.8606, lng: 2.3376 }, // Louvre
          priceEstimate: "€17"
        },
        {
          time: "13:00",
          title: "Lunch in Marais",
          category: "food",
          description: "Best Falafel in town.",
          coordinates: { lat: 48.8576, lng: 2.3608 }, // Le Marais
          priceEstimate: "€25"
        }
      ]
    },
    {
      dayLabel: "Day 3",
      activities: [
        {
          time: "10:00",
          title: "Palace of Versailles",
          category: "culture",
          description: "Hall of Mirrors tour.",
          coordinates: { lat: 48.8049, lng: 2.1204 }, // Versailles
          priceEstimate: "€30"
        }
      ]
    },
    {
      dayLabel: "Day 4",
      activities: [
        {
          time: "11:00",
          title: "Canal Cruise",
          category: "culture",
          description: "1-hour boat tour with cheese tasting.",
          coordinates: { lat: 52.3676, lng: 4.9041 }, // Amsterdam canals
          priceEstimate: "€20"
        },
        {
          time: "15:00",
          title: "Van Gogh Museum",
          category: "culture",
          description: "Pre-booked slot required.",
          coordinates: { lat: 52.3584, lng: 4.8811 }, // Van Gogh Museum
          priceEstimate: "€22"
        }
      ]
    },
    {
      dayLabel: "Day 5",
      activities: [
        {
          time: "10:00",
          title: "Vondelpark Bike Ride",
          category: "adventure",
          description: "Rent bikes near entrance.",
          coordinates: { lat: 52.3579, lng: 4.8686 }, // Vondelpark
          priceEstimate: "€10"
        }
      ]
    },
    {
      dayLabel: "Day 6",
      activities: [
        {
          time: "10:00",
          title: "Sagrada Familia",
          category: "culture",
          description: "Tower access included.",
          coordinates: { lat: 41.4036, lng: 2.1744 }, // Sagrada Familia
          priceEstimate: "€26"
        },
        {
          time: "14:00",
          title: "Park Güell",
          category: "culture",
          description: "Walk the monumental zone.",
          coordinates: { lat: 41.4145, lng: 2.1527 }, // Park Güell
          priceEstimate: "€10"
        }
      ]
    },
    {
      dayLabel: "Day 7",
      activities: [
        {
          time: "16:00",
          title: "Walking Tour - Gothic Quarter",
          category: "culture",
          description: "Explore hidden alleys.",
          coordinates: { lat: 41.3833, lng: 2.1767 }, // Gothic Quarter
          priceEstimate: "Free"
        }
      ]
    }
  ]
};

