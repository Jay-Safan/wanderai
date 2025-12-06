# Destination Selection Flow - Complete Logic Explanation

## Overview
The app uses a **3-tier fallback system** to select and generate itineraries for cities:

1. **Claude API** (AI-generated, if API key available)
2. **Dynamic Generator** (database lookup with fuzzy matching)
3. **Mock Data** (final fallback)

---

## 📋 Complete Flow Diagram

```
User Inputs: "New York" + Dates + Budget
         │
         ▼
┌────────────────────────────────────┐
│  generateItinerary(input)          │
│  in src/lib/actions.ts             │
└────────────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ Check ANTHROPIC_API_KEY     │
    │ in .env.local               │
    └─────────────────────────────┘
         │
         ├─ Yes (valid key) ────────────┐
         │                               │
         ▼                               │
┌──────────────────────────┐            │
│ TRY CLAUDE API           │            │
│ (Claude 3.5 Sonnet)      │            │
└──────────────────────────┘            │
         │                               │
         ├─ Success ────────────────────┐│
         │                               ││
         │ Extract JSON from response    ││
         │ Validate structure            ││
         │ Check destination matches     ││
         │                               ││
         ├─ Destination Validation ──────┤│
         │                               ││
         │ • Does response.destination   ││
         │   match user input?           ││
         │ • If not, log warning         ││
         │ • Use city-specific defaults  ││
         │   for missing coordinates     ││
         │                               ││
         └─ Return Trip ──────────────────┼─┐
         │                               ││ │
         └─ Error/Timeout ───────────────┘│ │
                                          │ │
         ┌────────────────────────────────┘ │
         │                                  │
         ▼                                  │
┌──────────────────────────┐               │
│ FALLBACK: Dynamic        │               │
│ Generator                │               │
└──────────────────────────┘               │
         │                                  │
         ▼                                  │
┌──────────────────────────────────────┐   │
│ generateDynamicItinerary(input)      │   │
│ in src/lib/dynamicItineraryGenerator │   │
└──────────────────────────────────────┘   │
         │                                  │
         ▼                                  │
┌──────────────────────────────────────┐   │
│ STEP 1: Normalize Destination Names  │   │
│                                       │   │
│ "New York" → "new york"              │   │
│ "NYC" → "nyc"                        │   │
│ "Paris, France" → "paris, france"    │   │
└──────────────────────────────────────┘   │
         │                                  │
         ▼                                  │
┌──────────────────────────────────────┐   │
│ STEP 2: Find Destination in Database │   │
│ findDestinationData()                │   │
│                                       │   │
│ Matching Logic:                      │   │
│ 1. Loop through DESTINATION_DATABASE │   │
│ 2. Check if normalized input:        │   │
│    - includes(key) OR                │   │
│    - key.includes(input) OR          │   │
│    - includes(data.name) OR          │   │
│    - data.name.includes(input)       │   │
└──────────────────────────────────────┘   │
         │                                  │
         ├─ Match Found ────────────────────┤
         │                                  │
         │ "new york" matches:              │
         │   • key: "new york" ✓           │
         │   • key: "nyc" ✓                │
         │                                  │
         └─ No Match ───────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────┐
│ STEP 3: Retry Partial Matching       │
│                                       │
│ For each destination input:          │
│   For each database entry:           │
│     Try substring matching again     │
└──────────────────────────────────────┘
         │
         ├─ Match Found ────────────────┐
         │                              │
         └─ Still No Match ─────────────┘
                     │
                     ▼
┌──────────────────────────────────────┐
│ STEP 4: Use Default Fallback        │
│                                       │
│ destinationDataList.push(            │
│   DESTINATION_DATABASE["new york"]   │
│   || DESTINATION_DATABASE.paris      │
│ )                                    │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ STEP 5: Generate Itinerary          │
│                                       │
│ • Create trip title                  │
│ • Merge safety data from all         │
│   matched destinations               │
│ • Distribute days across destinations│
│ • Select 2-3 activities per day      │
│ • Calculate prices based on budget   │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Return Trip Object                   │
└──────────────────────────────────────┘
         │
         └─ If all fails ───────────────► Mock Data Fallback
```

---

## 🔍 Detailed Step-by-Step Logic

### **Tier 1: Claude API (Primary Path)**

**Location**: `src/lib/actions.ts` → `generateItinerary()`

**Step-by-Step**:

1. **Check API Key**:
   ```typescript
   const apiKey = process.env.ANTHROPIC_API_KEY;
   if (apiKey && apiKey !== 'your_anthropic_api_key_here' && apiKey.trim().length > 0)
   ```
   - Reads from `.env.local`
   - Validates it's not just the placeholder
   - Must be non-empty

2. **Build Prompt**:
   - Includes user's destination inputs exactly as typed
   - Explicitly tells Claude: "Activities must be specific to ${destinations}"
   - Example: If user types "New York", prompt says "for New York", "in New York"

3. **Call Claude API**:
   - Model: `claude-3-5-sonnet-20241022`
   - Max tokens: 4096
   - Expects JSON response with destination-specific data

4. **Parse Response**:
   - Strip markdown code blocks (```json ... ```)
   - Extract JSON object
   - Parse into `Trip` object

5. **Validate Destination Match**:
   ```typescript
   const responseDestination = tripData.destination?.toLowerCase() || '';
   const requestedDestination = destinations.toLowerCase();
   if (!responseDestination.includes(requestedDestination) && 
       !requestedDestination.includes(responseDestination)) {
     console.warn('Warning: Response destination doesn't match requested');
   }
   ```
   - Checks if Claude's response matches user input
   - Logs warning if mismatch (but doesn't fail)

6. **Set Default Coordinates** (if missing):
   ```typescript
   const firstDestination = input.destinations[0]?.toLowerCase() || '';
   let defaultCoordinates = { lat: 40.7128, lng: -74.0060 }; // NYC default
   
   if (firstDestination.includes('paris')) {
     defaultCoordinates = { lat: 48.8566, lng: 2.3522 };
   } else if (firstDestination.includes('tokyo')) {
     defaultCoordinates = { lat: 35.6762, lng: 139.6503 };
   } // ... etc
   ```
   - Uses **city-specific defaults** based on user's input
   - NOT hardcoded to Paris anymore!

7. **Return Trip** or **Fall to Tier 2** if any error

---

### **Tier 2: Dynamic Generator (Fallback Path)**

**Location**: `src/lib/dynamicItineraryGenerator.ts` → `generateDynamicItinerary()`

**Step-by-Step**:

1. **Normalize Destination Names**:
   ```typescript
   function normalizeDestination(name: string): string {
     return name.toLowerCase().trim().replace(/\s+/g, ' ');
   }
   ```
   - "New York" → "new york"
   - "  NYC  " → "nyc"
   - Handles multiple spaces

2. **Find Destination in Database**:
   ```typescript
   function findDestinationData(destinationName: string): DestinationData | null {
     const normalized = normalizeDestination(destinationName);
     
     for (const [key, data] of Object.entries(DESTINATION_DATABASE)) {
       if (normalized.includes(key) || key.includes(normalized)) {
         return data; // ✅ Match found
       }
       if (normalized.includes(data.name.toLowerCase()) || 
           data.name.toLowerCase().includes(normalized)) {
         return data; // ✅ Match found
       }
     }
     return null; // ❌ No match
   }
   ```

   **Available Database Keys**:
   - `"paris"` → Paris data
   - `"tokyo"` → Tokyo data
   - `"barcelona"` → Barcelona data
   - `"amsterdam"` → Amsterdam data
   - `"london"` → London data
   - `"new york"` → New York data ✅
   - `"nyc"` → New York data ✅

   **Matching Examples**:
   - User: "New York" → Matches `"new york"` key ✅
   - User: "NYC" → Matches `"nyc"` key ✅
   - User: "newyork" → Matches `"new york"` (includes check) ✅
   - User: "New York City" → Matches `"new york"` (includes check) ✅

3. **If No Match Found - Retry**:
   ```typescript
   if (destinationDataList.length === 0) {
     // Try to match partial names again
     for (const dest of destinationList) {
       for (const [key, data] of Object.entries(DESTINATION_DATABASE)) {
         if (dest.includes(key) || key.includes(dest) || 
             dest.includes(data.name.toLowerCase()) || 
             data.name.toLowerCase().includes(dest)) {
           destinationDataList.push(data);
           break;
         }
       }
     }
   }
   ```

4. **If Still No Match - Use Default**:
   ```typescript
   if (destinationDataList.length === 0) {
     console.warn('No match found, using New York as default');
     destinationDataList.push(
       DESTINATION_DATABASE["new york"] || 
       DESTINATION_DATABASE.paris
     );
   }
   ```
   - **Previously**: Always defaulted to Paris ❌
   - **Now**: Defaults to New York, then Paris if NYC not available ✅

5. **Generate Itinerary from Database**:
   - Uses activities from `destinationDataList[0].activities`
   - Distributes activities across days
   - Calculates prices based on budget level
   - Merges safety data from all destinations

---

### **Tier 3: Mock Data (Final Fallback)**

**Location**: `src/lib/actions.ts` → Returns `MOCK_TRIP_WITH_SAFETY`

- Only used if both Claude API and Dynamic Generator fail
- Hardcoded Paris itinerary (for testing/demo)

---

## 🎯 Key Logic Points

### **Why "New York" Was Showing Paris Before:**

1. ❌ **Before**: Dynamic generator defaulted to Paris if destination not found
2. ❌ **Before**: Coordinate defaults were hardcoded to Paris (48.8566, 2.3522)
3. ❌ **Before**: Database didn't have "new york" or "nyc" entries

### **How It Works Now:**

1. ✅ **Now**: New York exists in database with two keys: `"new york"` and `"nyc"`
2. ✅ **Now**: Fuzzy matching finds "New York" → matches database key
3. ✅ **Now**: Default coordinates are city-specific (NYC = 40.7128, -74.0060)
4. ✅ **Now**: Fallback defaults to New York instead of Paris

---

## 📊 Decision Tree Summary

```
User types "New York"
         │
         ├─ Claude API available?
         │   ├─ Yes → Call Claude → Claude generates NYC-specific data
         │   │         │
         │   │         ├─ Success? → Return Claude's NYC itinerary ✅
         │   │         └─ Error? → Go to Dynamic Generator
         │   │
         │   └─ No → Go to Dynamic Generator
         │
         └─ Dynamic Generator:
             │
             ├─ Find "new york" in database?
             │   ├─ Yes → Use NYC data ✅
             │   │         Return NYC itinerary with:
             │   │         - Statue of Liberty
             │   │         - Empire State Building
             │   │         - Central Park
             │   │         - Times Square
             │   │         - etc.
             │   │
             │   └─ No → Use default (NYC, then Paris)
             │
             └─ Return generated itinerary
```

---

## 🔧 How to Add New Cities

To add a new city (e.g., "Tokyo"):

1. **Add to Database** (`dynamicItineraryGenerator.ts`):
   ```typescript
   DESTINATION_DATABASE: {
     "tokyo": {
       name: "Tokyo",
       coordinates: { lat: 35.6762, lng: 139.6503 },
       country: "Japan",
       emergencyNumber: "110",
       commonScams: [...],
       localLaws: [...],
       activities: [...]
     }
   }
   ```

2. **Add Coordinate Default** (`actions.ts`):
   ```typescript
   if (firstDestination.includes('tokyo')) {
     defaultCoordinates = { lat: 35.6762, lng: 139.6503 };
   }
   ```

3. **Done!** The fuzzy matching will automatically recognize:
   - "Tokyo"
   - "tokyo"
   - "Tokyo, Japan"
   - "tokyo japan"

---

## 🐛 Debugging Tips

Check console logs for:
- `[Claude API] Attempting to generate itinerary for: ...`
- `[Claude API] Successfully generated itinerary: ...`
- `[Fallback] Using dynamic generator for: ...`
- `[Dynamic Generator] Destination not found in database: ...`
- `[Dynamic Generator] No match found, using New York as default`

These logs tell you exactly which path the code is taking!

