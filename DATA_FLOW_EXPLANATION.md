# Complete Data Flow - DuoCore AI

## 🔄 How Everything Connects

This document explains the **complete data flow** from user input to final itinerary display, including real-time feedback.

---

## 📊 **Complete Data Flow Diagram**

```
User Input (TripInputCard)
    ↓
Real-time Preview (TripPreview) ← Updates as user types
    ↓
"Generate" Button Click
    ↓
GenerationLoader Animation
    ↓
generateItinerary() in actions.ts
    ↓
generateDynamicItinerary() - Creates personalized trip
    ↓
SessionStorage (temporary storage)
    ↓
Navigate to /itinerary
    ↓
Itinerary Page Reads from SessionStorage
    ↓
Display: Map + Timeline + Safety Widget
```

---

## 🎯 **Step-by-Step Flow**

### **1. User Input Collection** (`TripInputCard.tsx`)

**What happens:**
- User types destinations (e.g., "Paris", "Tokyo", "London")
- User selects dates
- User chooses budget (Cheap/Moderate/Luxury)
- User sets number of travelers

**Data structure:**
```typescript
TripInput {
  destinations: ["Paris", "Tokyo"]  // Array of strings
  startDate: "2024-01-15"          // YYYY-MM-DD
  endDate: "2024-01-22"            // YYYY-MM-DD
  budget: "Moderate"                // "Cheap" | "Moderate" | "Luxury"
  travelers: 2                      // Number
}
```

**Real-time updates:**
- Each keystroke/selection updates React state
- `currentInput` object is recalculated using `useMemo`
- This triggers `TripPreview` to regenerate

---

### **2. Real-time Preview** (`TripPreview.tsx`)

**What happens:**
- Component watches `input` prop changes
- Automatically calls `generateDynamicItinerary(input)` when inputs are valid
- Displays live preview card below form

**Shows:**
- Destination names
- Calculated duration (from dates)
- Number of travelers
- Budget level
- Generated trip title

**Updates:**
- ✅ Updates instantly as user types
- ✅ Only shows when minimum data is entered (destinations + dates)
- ✅ Fades in/out smoothly with animations

---

### **3. Generate Button Click** (`TripInputCard.tsx` → `page.tsx`)

**Flow:**
```
1. User clicks "Generate Itinerary"
2. handleGenerate() in TripInputCard validates inputs
3. Creates TripInput object
4. Calls onGenerate(tripInput) prop
5. page.tsx handleGenerate() receives it
```

---

### **4. Generation Process** (`page.tsx` + `actions.ts`)

**What happens:**
1. **Show Loader**: `setShowLoader(true)` - GenerationLoader appears
2. **Call API**: `generateItinerary(tripInput)` - Server action
3. **Generate Trip**: `generateDynamicItinerary()` creates personalized trip
4. **Store Data**: Save to `sessionStorage` for next page
5. **Wait**: GenerationLoader completes (~10-15 seconds)
6. **Navigate**: Redirect to `/itinerary`

**Inside `generateDynamicItinerary()`:**

```typescript
// 1. Parse user inputs
destinations: ["Paris", "Tokyo"]
startDate: "2024-01-15"
endDate: "2024-01-22"
budget: "Moderate"

// 2. Calculate duration
duration = 7 days (Jan 15-22)

// 3. Lookup destination data
- Finds "Paris" in DESTINATION_DATABASE
- Finds "Tokyo" in DESTINATION_DATABASE
- Gets coordinates, activities, safety data

// 4. Generate trip structure
tripTitle: "The Paris, Tokyo Adventure"
destination: "Paris, Tokyo"
duration: 7

// 5. Distribute activities across days
- Days 1-3: Paris activities
- Days 4-7: Tokyo activities
- Each day gets 2-3 activities
- Prices adjusted based on budget

// 6. Merge safety data
- Combines scams from both cities
- Uses primary emergency number
- Combines local laws

// 7. Return complete Trip object
```

---

### **5. Dynamic Itinerary Generator** (`dynamicItineraryGenerator.ts`)

**Key Features:**

#### **A. Destination Database**
- Pre-loaded data for: Paris, Tokyo, Barcelona, Amsterdam, London
- Each destination has:
  - GPS coordinates
  - Common activities (4-5 per city)
  - Safety information (scams, laws, emergency numbers)
  - Price ranges (cheap/moderate/luxury)

#### **B. Smart Matching**
- Fuzzy matching: "paris" matches "Paris", "paris france", etc.
- Case-insensitive lookup
- Partial name matching

#### **C. Dynamic Activity Distribution**
- Calculates days per destination
- Selects 2-3 activities per day
- Distributes evenly across trip duration
- Cycles through activities if trip is longer

#### **D. Budget-Aware Pricing**
- Adjusts prices based on selected budget
- Cheap: Lower price tier
- Moderate: Mid-range prices
- Luxury: Higher prices

#### **E. Location-Aware Currency**
- Japan → ¥ (Yen)
- UK → £ (Pounds)
- EU → € (Euros)

---

### **6. Data Storage** (SessionStorage)

**What's stored:**
```json
{
  "tripTitle": "The Paris, Tokyo Adventure",
  "destination": "Paris, Tokyo",
  "duration": 7,
  "safetyData": { ... },
  "days": [ ... ]
}
```

**Why SessionStorage:**
- Temporary (clears when browser closes)
- Available across page navigation
- No database needed for demo
- Fast and simple

---

### **7. Itinerary Display** (`itinerary/page.tsx`)

**What happens:**
1. Page loads
2. `useEffect` reads from `sessionStorage`
3. Parses Trip data
4. Displays in split-screen layout:
   - **Left**: Day-by-day timeline
   - **Right**: Map + Safety Widget

**Components:**
- **DailyView**: Shows activities organized by day
- **ItineraryMap**: Displays markers for each activity
- **SafetyWidget**: Shows safety information
- **Interactive**: Click activities to see on map

---

## 🎨 **Real-time Feedback Features**

### **1. Live Preview Card**
- ✅ Appears automatically when you have destinations + dates
- ✅ Shows trip title, duration, travelers, budget
- ✅ Updates instantly as you type/change inputs
- ✅ Visual feedback with blue glow effect

### **2. Destination Tags**
- ✅ Visual tags show added destinations
- ✅ Can remove destinations with X button
- ✅ Animations when adding/removing

### **3. Dynamic Trip Generation**
- ✅ Trip title changes based on destinations
- ✅ Duration calculated from dates
- ✅ Activities distributed based on length of trip
- ✅ Prices adjust to budget level

---

## 🔧 **How to Add More Destinations**

To add a new destination, edit `src/lib/dynamicItineraryGenerator.ts`:

```typescript
"newyork": {
  name: "New York",
  coordinates: { lat: 40.7128, lng: -74.0060 },
  country: "United States",
  emergencyNumber: "911",
  commonScams: [ ... ],
  localLaws: [ ... ],
  activities: [
    {
      title: "Statue of Liberty",
      category: "culture",
      description: "Iconic symbol of freedom.",
      coordinates: { lat: 40.6892, lng: -74.0445 },
      basePrice: { cheap: 20, moderate: 30, luxury: 50 }
    },
    // Add more activities...
  ]
}
```

The system will automatically recognize:
- "New York"
- "NYC"
- "new york city"
- "NY"

---

## 🚀 **Current Capabilities**

✅ **Real-time preview** as you type  
✅ **Dynamic trip generation** based on inputs  
✅ **Multi-city support** (distributes days across cities)  
✅ **Budget-aware pricing** (cheap/moderate/luxury)  
✅ **Location-specific safety data**  
✅ **GPS coordinates** for all activities  
✅ **Interactive maps** showing activity locations  
✅ **Responsive design** (mobile + desktop)  

---

## 🎯 **Example Flow**

**User Input:**
```
Destinations: ["Tokyo", "Paris"]
Dates: Jan 15 - Jan 22 (7 days)
Budget: Luxury
Travelers: 2
```

**Generated Output:**
```
Trip Title: "The Tokyo, Paris Adventure"
Duration: 7 days
Days 1-3: Tokyo activities (Senso-ji, Shibuya Crossing, Tsukiji Market...)
Days 4-7: Paris activities (Eiffel Tower, Louvre, Notre-Dame...)
Prices: Luxury tier (¥50-80, €40-80)
Safety: Combined scams/laws from both cities
Emergency: 112 (EU standard)
```

**Display:**
- Split-screen itinerary with Tokyo & Paris activities
- Map showing all activity locations
- Safety widget with combined safety tips
- Day-by-day timeline with prices and times

---

## 🔮 **Future Enhancements**

- [ ] Add more destinations to database
- [ ] Connect to real geocoding API for unknown cities
- [ ] Add transportation between cities
- [ ] Weather-based activity suggestions
- [ ] Save trips to database
- [ ] Share trips with friends

---

This system now provides **real-time, personalized feedback** based on every input change! 🎉

