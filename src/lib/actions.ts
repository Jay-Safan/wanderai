'use server';

import Anthropic from '@anthropic-ai/sdk';

/**
 * Server Actions for WanderAI (Made by DuoCore)
 * 
 * This file will handle:
 * 1. Itinerary generation (currently using mock data)
 * 2. Database operations (save/load trips)
 * 3. Data transformation
 */

// Type definitions matching the expected AI output
export interface Trip {
  tripTitle: string;
  destination: string;
  duration: number;
  safetyData: {
    scams: string[];
    emergencyNumber: string;
    localLaws: string[];
  };
  // Optional: City-specific metadata (AI can provide this for multi-city trips)
  cityDays?: Array<{
    city: string;
    days: number;
    coordinates?: { lat: number; lng: number };
  }>;
  // Food recommendations for the destination
  foodRecommendations?: Array<{
    name: string;
    description: string;
    type: "food" | "drink";
  }>;
  days: {
    dayLabel: string; // "Day 1"
    city?: string; // Which city this day is in (for multi-city trips)
    activities: {
      time: string; // "10:00 AM"
      title: string;
      category: "food" | "culture" | "transport" | "adventure";
      description: string;
      coordinates: { lat: number; lng: number }; // For Map
      priceEstimate: string;
    }[];
  }[];
}

export interface TripInput {
  destinations: string[];
  startDate: string;
  endDate: string;
  budget: "Cheap" | "Moderate" | "Luxury";
  travelers: number;
  interests?: string[];
}

/**
 * Validate currency usage in trip data against expected currencies for destinations
 * Checks if the AI used the correct local currency for each destination
 */
function validateCurrencyForDestination(tripData: Trip, requestedDestinations: string[]): { isValid: boolean; warning?: string } {
  // Common city-to-currency mapping
  const cityCurrencyMap: Record<string, { currency: string; symbols: string[]; country: string }> = {
    // Russia
    'moscow': { currency: 'RUB', symbols: ['₽', 'rub'], country: 'Russia' },
    'st petersburg': { currency: 'RUB', symbols: ['₽', 'rub'], country: 'Russia' },
    'sochi': { currency: 'RUB', symbols: ['₽', 'rub'], country: 'Russia' },
    'kazan': { currency: 'RUB', symbols: ['₽', 'rub'], country: 'Russia' },
    // Indonesia
    'jakarta': { currency: 'IDR', symbols: ['rp', 'idr'], country: 'Indonesia' },
    'bali': { currency: 'IDR', symbols: ['rp', 'idr'], country: 'Indonesia' },
    'medan': { currency: 'IDR', symbols: ['rp', 'idr'], country: 'Indonesia' },
    // Japan
    'tokyo': { currency: 'JPY', symbols: ['¥', 'jpy', 'yen'], country: 'Japan' },
    'kyoto': { currency: 'JPY', symbols: ['¥', 'jpy', 'yen'], country: 'Japan' },
    // Thailand
    'bangkok': { currency: 'THB', symbols: ['฿', 'thb', 'baht'], country: 'Thailand' },
    'phuket': { currency: 'THB', symbols: ['฿', 'thb', 'baht'], country: 'Thailand' },
    // India
    'delhi': { currency: 'INR', symbols: ['₹', 'inr'], country: 'India' },
    'mumbai': { currency: 'INR', symbols: ['₹', 'inr'], country: 'India' },
    // USA
    'new york': { currency: 'USD', symbols: ['$', 'usd'], country: 'USA' },
    // UK
    'london': { currency: 'GBP', symbols: ['£', 'gbp'], country: 'UK' },
    // France
    'paris': { currency: 'EUR', symbols: ['€', 'eur'], country: 'France' },
    // Vietnam
    'hanoi': { currency: 'VND', symbols: ['₫', 'vnd'], country: 'Vietnam' },
    'ho chi minh': { currency: 'VND', symbols: ['₫', 'vnd'], country: 'Vietnam' },
    'sa pa': { currency: 'VND', symbols: ['₫', 'vnd'], country: 'Vietnam' },
  };

  // Normalize destination names for matching
  const normalizeCity = (city: string): string => {
    return city.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
  };

  // Find expected currency for destinations
  const expectedCurrencies: string[] = [];
  const cityInfoList: Array<{ currency: string; symbols: string[]; country: string }> = [];
  
  for (const dest of requestedDestinations) {
    const normalized = normalizeCity(dest);
    const cityInfo = cityCurrencyMap[normalized] || 
                     Object.entries(cityCurrencyMap).find(([key]) => 
                       normalized.includes(key) || key.includes(normalized.split(' ')[0])
                     )?.[1];
    if (cityInfo && !expectedCurrencies.includes(cityInfo.currency)) {
      expectedCurrencies.push(cityInfo.currency);
      cityInfoList.push(cityInfo);
    }
  }

  if (expectedCurrencies.length === 0) {
    // Unknown city - can't validate, assume valid
    return { isValid: true };
  }

  // Extract all prices from activities
  const prices: string[] = [];
  tripData.days.forEach(day => {
    day.activities.forEach(activity => {
      if (activity.priceEstimate && activity.priceEstimate !== 'Free') {
        prices.push(activity.priceEstimate);
      }
    });
  });

  if (prices.length === 0) {
    return { isValid: true };
  }

  // Check if prices contain expected currency symbols
  const priceText = prices.join(' ').toLowerCase();
  
  // Check for wrong currency usage (especially $ for Russian cities)
  const expectedCurrencyInfo = cityInfoList[0]; // Use first matched city
  if (expectedCurrencyInfo) {
    const hasExpectedCurrency = expectedCurrencyInfo.symbols.some(sym => priceText.includes(sym.toLowerCase()));
    const hasDollar = priceText.includes('$') || priceText.includes('usd');
    const hasEuro = priceText.includes('€') || priceText.includes('eur');

    // If destination is Russia and we see $ or € instead of ₽, that's wrong
    if (expectedCurrencyInfo.currency === 'RUB') {
      if ((hasDollar || hasEuro) && !hasExpectedCurrency) {
        return {
          isValid: false,
          warning: `Currency mismatch: Found ${hasDollar ? '$ (USD)' : '€ (EUR)'} prices but destination (${requestedDestinations.join(', ')}) is in Russia. Prices should be in ₽ (Russian Ruble), not $ or €.`
        };
      }
    }

    // If destination is not USA and we see $, that might be wrong
    if (expectedCurrencyInfo.currency !== 'USD' && hasDollar && !hasExpectedCurrency) {
      // Check if it's a common mistake (Russian, Indonesian, etc.)
      if (expectedCurrencyInfo.currency === 'IDR' || expectedCurrencyInfo.currency === 'RUB' || 
          expectedCurrencyInfo.currency === 'JPY' || expectedCurrencyInfo.currency === 'THB') {
        return {
          isValid: false,
          warning: `Currency mismatch: Found $ (USD) prices but destination (${requestedDestinations.join(', ')}) is in ${expectedCurrencyInfo.country}. Prices should be in ${expectedCurrencyInfo.currency}, not $.`
        };
      }
    }
  }

  return { isValid: true };
}

/**
 * Generate itinerary using Claude AI
 * 
 * Returns a travel itinerary with safety data, coordinates, and day-by-day activities.
 * Uses Claude API to generate personalized trips for ANY city in the world.
 * 
 * @throws Error if API key is missing or invalid
 */
export async function generateItinerary(input: TripInput): Promise<Trip> {
  // Check API key availability
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey || apiKey === 'your_anthropic_api_key_here' || apiKey.trim().length === 0) {
    throw new Error('API_KEY_MISSING: Anthropic API key is required to generate itineraries. Please configure ANTHROPIC_API_KEY in your .env.local file.');
  }
  
  try {
      // Log EXACT input destinations for debugging
      console.log('[Claude API] ============================================');
      console.log('[Claude API] Attempting to generate itinerary for EXACT destinations:', input.destinations);
      console.log('[Claude API] Input destinations array:', JSON.stringify(input.destinations));
      console.log('[Claude API] ============================================');
      
      const anthropic = new Anthropic({ apiKey });
      // Use claude-3-haiku (fast, affordable, good for itinerary generation)
      const model = 'claude-3-haiku-20240307';
      
      // Calculate duration
      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const destinations = input.destinations;
      const isMultiCity = destinations.length > 1;
      const destinationsStr = destinations.join(', ');
      
      // Store exact destinations for validation later
      const exactDestinations = destinations.map(d => d.trim().toLowerCase());

      // Build enhanced prompt for multi-city or single-city trips
      const multiCityGuidance = isMultiCity ? `
**MULTI-CITY PLANNING (IMPORTANT):**
- You are visiting ${destinations.length} cities: ${destinationsStr}
- Total trip duration: ${duration} days
- You MUST intelligently recommend how many days to spend in each city based on:
  * City size and attractions
  * Travel time between cities
  * Logical routing (minimize backtracking)
  * User's interests and budget
- Example: If visiting Paris (3 days) → Barcelona (2 days) → Madrid (2 days) for 7 days total
- Distribute the ${duration} days optimally across all cities
- Mark each day with the "city" field to indicate which city the activities are in
- Include a "cityDays" array at the root level showing your recommended days per city` : '';

      const prompt = `You are an expert travel planner. Generate a detailed travel itinerary as JSON.

⚠️ **CURRENCY RULE - MUST FOLLOW EXACTLY ⚠️**
${destinationsStr} → What country? → Use THAT country's currency ONLY.

**SIMPLE RULES:**
1. Russia cities (Moscow, St. Petersburg) = ₽ (Ruble) ONLY
2. Indonesia cities (Jakarta, Bali) = Rp (Rupiah) ONLY  
3. Japan cities (Tokyo, Kyoto) = ¥ (Yen) ONLY
4. USA cities (New York, LA) = $ (Dollar) ONLY
5. UK cities (London) = £ (Pound) ONLY
6. EU cities (Paris, Berlin) = € (Euro) ONLY

**FORBIDDEN:**
- ❌ Using $ for Russia → Use ₽ instead
- ❌ Using $ for Indonesia → Use Rp instead
- ❌ Using $ for Japan → Use ¥ instead
- ❌ Using ANY currency that doesn't match the destination's country

**Your destination: ${destinationsStr}**
Identify the country → Use that country's currency → Use it for ALL prices.

**CRITICAL - DESTINATION HANDLING:**
The user has requested an itinerary for: ${destinationsStr}
- If the user provided a COUNTRY name (e.g., "France", "Japan", "Vietnam", "Thailand"), you should focus on the CAPITAL CITY of that country
  * Example: "France" → Focus on Paris (capital of France)
  * Example: "Japan" → Focus on Tokyo (capital of Japan)
  * Example: "Vietnam" → Focus on Hanoi (capital of Vietnam)
  * Example: "Thailand" → Focus on Bangkok (capital of Thailand)
- If the user provided CITY names, use those exact cities
- If mixed (country + city), use the city and the capital of the country
- You MUST create an itinerary ONLY for the correct destinations. Do NOT substitute or change them incorrectly.

**User Requirements:**
- Destinations (USE EXACTLY AS LISTED - DO NOT CHANGE): ${destinationsStr}
- Total Duration: ${duration} days
- Start Date: ${input.startDate}
- Budget Level: ${input.budget}
- Number of Travelers: ${input.travelers}
${input.interests && input.interests.length > 0 ? `- Interests: ${input.interests.join(', ')}` : ''}
${multiCityGuidance}

**CURRENCY FOR ${destinationsStr}:**
- Which country? → Use that country's currency for ALL prices.
- Example: Russia → ₽ (Ruble), Indonesia → Rp (Rupiah), Japan → ¥ (Yen), USA → $ (Dollar)

**CRITICAL REQUIREMENTS:**
1. **MANDATORY**: The "destination" field in your JSON MUST EXACTLY match: "${destinationsStr}" - do NOT change it, do NOT use different cities
2. **MANDATORY**: All activities MUST be for the EXACT cities listed: ${destinationsStr} - do NOT generate activities for other cities
3. **CURRENCY - USE LOCAL CURRENCY ONLY**:
   - Destination: ${destinationsStr}
   - Step: Identify country → Use that country's currency → Use for ALL prices
   - Russia = ₽, Indonesia = Rp, Japan = ¥, USA = $, UK = £, EU = €
   - NEVER use $ for Russia/Indonesia/Japan - use their local currencies instead
4. **REALISTIC PRICING BASED ON BUDGET (MANDATORY)**:
   - You MUST research REAL, CURRENT prices for activities in ${destinationsStr} from actual travel data, booking platforms, travel blogs, and local guides
   - The budget level selected is: **${input.budget}**
   - You MUST adjust all prices realistically based on this budget selection:
     
     **CHEAP Budget:**
     - Activities: Free museums, public parks, walking tours, street food, budget restaurants, free attractions
     - Meals: Street food, local budget eateries, markets (e.g., Rp 15,000-50,000 in Indonesia, ₽150-400 in Russia, ¥500-1000 in Japan, $3-8 in US, €3-7 in Europe)
     - Transport: Public transport, walking, budget options
     - Accommodation: Budget hostels, guesthouses (research actual budget hotel prices in that country)
     - Examples: "Rp 20,000" (Indonesia), "₽200" (Russia), "¥500" (Japan), "Free" (public parks)
     
     **MODERATE Budget:**
     - Activities: Mid-range attractions, guided tours, museums with entry fees, mid-range restaurants, cafes
     - Meals: Mid-range local restaurants, cafes, casual dining (e.g., Rp 50,000-150,000 in Indonesia, ₽500-1500 in Russia, ¥1500-3000 in Japan, $15-30 in US, €15-25 in Europe)
     - Transport: Taxis, ride-sharing, comfortable public transport, occasional car rental
     - Accommodation: 3-star hotels, boutique hotels, comfortable guesthouses (research actual mid-range hotel prices)
     - Examples: "Rp 100,000" (Indonesia), "₽1000" (Russia), "¥2000" (Japan), "€20" (Europe)
     
     **LUXURY Budget:**
     - Activities: Premium attractions, private tours, exclusive experiences, fine dining, VIP access
     - Meals: Fine dining restaurants, upscale cafes, high-end establishments (e.g., Rp 300,000+ in Indonesia, ₽3000+ in Russia, ¥5000+ in Japan, $50+ in US, €50+ in Europe)
     - Transport: Private drivers, premium taxis, first-class options, car rentals with driver
     - Accommodation: 4-5 star hotels, luxury resorts, boutique luxury properties (research actual luxury hotel prices)
     - Examples: "Rp 500,000" (Indonesia), "₽5000" (Russia), "¥10000" (Japan), "€100" (Europe)
   
   - **IMPORTANT**: Research actual price ranges for each activity type in the specific destination's country
   - **CRITICAL**: Prices must be REALISTIC - if you don't know the exact price, research typical costs for that activity type in that country and budget level
   - **REALITY CHECK**: A "Cheap" meal in Vietnam is Rp 30,000-50,000, NOT Rp 500,000. A "Luxury" hotel in Paris is €200-500/night, NOT €50
5. You MUST output ONLY valid JSON. No markdown code blocks, no explanations, no text outside the JSON.

Required JSON structure:
{
  "tripTitle": "A creative, engaging title for this trip to ${destinationsStr}",
  "destination": "${destinationsStr}",
  "duration": ${duration},${isMultiCity ? `
  "cityDays": [
    {
      "city": "City Name 1",
      "days": 3,
      "coordinates": { "lat": 48.8566, "lng": 2.3522 }
    },
    {
      "city": "City Name 2",
      "days": 2,
      "coordinates": { "lat": 41.3851, "lng": 2.1734 }
    }
  ],` : ''}
  "safetyData": {
    "scams": ["List 3-5 common scams specific to ${destinationsStr}"],
    "emergencyNumber": "The emergency phone number (e.g., '911' for US, '112' for EU, '110' for Japan, '100' for India)",
    "localLaws": ["List 3-5 important local laws or regulations for ${destinationsStr}"]
  },
  "days": [
    {
      "dayLabel": "Day 1",${isMultiCity ? `
      "city": "City Name 1",` : ''}
      "activities": [
        {
          "time": "09:00",
          "title": "Real, specific attraction/activity name in ${destinationsStr}",
          "category": "food" | "culture" | "transport" | "adventure",
          "description": "Detailed description of the activity and why it's worth visiting",
          "coordinates": { "lat": 40.7128, "lng": -74.0060 },
          "priceEstimate": "Use LOCAL currency: Russia=₽, Indonesia=Rp, Japan=¥, USA=$, UK=£, EU=€. NEVER use $ for Russia/Indonesia/Japan. For 'Free' activities, use 'Free'."
        }
      ]
    }
  ]
}

**STRICT REQUIREMENTS:**
1. Generate activities for ALL ${duration} days - every day must have at least 2-3 activities
2. For EVERY activity, provide ACCURATE GPS coordinates (lat/lng) for the REAL location
   - Research actual coordinates for each attraction/restaurant/venue
   - Do NOT use placeholder or generic coordinates
3. Activities MUST be specific to the actual destinations (${destinationsStr})
   - Use real place names, real attractions, real restaurants
   - If you don't know a city well, research it or use well-known landmarks
4. Include a diverse mix: food experiences, cultural sites, transportation between places, adventure activities
5. Schedule activities at realistic times:
   - Morning: 08:00 - 11:00
   - Afternoon: 12:00 - 16:00
   - Evening: 17:00 - 21:00
6. **CURRENCY - REMEMBER**:
   - ${destinationsStr} → Find country → Use that country's currency
   - Russia = ₽, Indonesia = Rp, Japan = ¥, USA = $, UK = £, EU = €
   - NO $ for Russia/Indonesia/Japan
   - **MANDATORY**: You MUST research REAL, CURRENT prices from actual travel data sources:
     * Booking platforms (Booking.com, Agoda, TripAdvisor)
     * Travel blogs and guides with real price data
     * Local travel websites and official attraction websites
     * Travel cost calculators and cost-of-travel databases
     * DO NOT use generic estimates - use real-world data
   
   - **BUDGET-SPECIFIC PRICING RESEARCH** (Budget selected: **${input.budget}**):
     * For each activity, you MUST research: "What does this actually cost for a ${input.budget} traveler in [destination]?"
     * You MUST understand what ${input.budget} means in the context of the destination's local economy
     * Research typical price ranges for each activity type at this budget level
   
   - **BUDGET LEVEL DEFINITIONS** (apply these concepts to the destination's local currency):
     **CHEAP Budget:**
     * Street food, food stalls, local markets, budget eateries
     * Free attractions, public parks, free walking tours, budget-friendly activities
     * Public transport, walking, budget transportation options
     * Hostels, budget guesthouses, backpacker accommodations
     * Research: What are actual budget prices in this destination? (e.g., Rp 15,000-40,000 for street food in Indonesia, $3-7 for budget meals in US)
     
     **MODERATE Budget:**
     * Mid-range local restaurants, cafes, casual dining establishments
     * Paid museum entries, guided tours, mid-range attractions and experiences
     * Taxis, ride-sharing, comfortable public transport, occasional car rental
     * 3-star hotels, boutique hotels, comfortable guesthouses
     * Research: What are actual mid-range prices in this destination? (e.g., Rp 80,000-150,000 for meals in Indonesia, $15-30 for meals in US)
     
     **LUXURY Budget:**
     * Fine dining restaurants, upscale cafes, premium establishments
     * Private tours, exclusive experiences, VIP access, premium attractions
     * Private drivers, premium taxis, first-class transport options
     * 4-5 star hotels, luxury resorts, boutique luxury properties
     * Research: What are actual luxury prices in this destination? (e.g., Rp 300,000+ for fine dining in Indonesia, $50+ for meals in US)
   
   - **PRICING ACCURACY**:
     * Research REAL prices in the destination's LOCAL currency
     * Russia = ₽, Indonesia = Rp, Japan = ¥, USA = $, UK = £, EU = €
     * Use correct currency - wrong currency = wrong prices
   - IMPORTANT: For ANY city in the world, you should know or research:
     * The country it belongs to
     * The currency used in that country
     * Realistic price ranges for that location at the ${input.budget} budget level
   - Format prices correctly: Always include the currency symbol/abbreviation (e.g., "Rp 50,000", "₹500", "฿300", "$30", "€25", "£20", "¥1500", etc.)
   - For "Free" activities, use "Free" (no currency needed)
   - CRITICAL: You are responsible for detecting the correct currency - do NOT confuse similar symbols:
     * Rp (Indonesian Rupiah) ≠ ₹ (Indian Rupee)
     * ¥ (Japanese Yen) ≠ ¥ (Chinese Yuan - but context matters)
     * $ (US Dollar) vs C$ (Canadian Dollar) vs A$ (Australian Dollar) - identify by country
7. Food Recommendations (MANDATORY):
   - Include exactly 4 food/drink recommendations in the "foodRecommendations" array
   - IMPORTANT: If the user provided a CITY name, recommend the COUNTRY's most popular traditional foods/drinks
     * Example: User inputs "Bangkok" (Thailand) → Recommend Thailand's most famous foods (Pad Thai, Tom Yum, etc.)
     * Example: User inputs "Hanoi" (Vietnam) → Recommend Vietnam's most famous foods (Pho, Banh Mi, etc.)
     * Example: User inputs "Paris" (France) → Recommend France's most famous foods (Croissant, Coq au Vin, etc.)
   - Should be TOP 3 most popular traditional dishes/foods + 1 traditional drink/beverage from the COUNTRY
   - Each recommendation MUST include:
     * "name": The exact name of the dish/drink (e.g., "Pho", "Pad Thai", "Bakso", "Teh Tarik")
     * "description": 2-3 sentences describing what it is, why it's popular in that country, and where to find it
     * "type": Either "food" or "drink"
   - These should be the most famous, authentic, traditional dishes from the destination's COUNTRY
   - Research the actual most recommended foods for that country - these are the dishes that travelers MUST try
8. Safety data MUST be accurate and specific:
   - Correct emergency numbers for each country/region
   - Real scams common in those destinations
   - Actual local laws travelers should know
${isMultiCity ? `9. For multi-city trips:
   - Clearly assign which city each day belongs to using the "city" field
   - Recommend optimal days per city in "cityDays" array
   - Plan logical travel routes (don't backtrack unnecessarily)
   - Include transport activities between cities when switching` : '8.'}
10. Output ONLY the JSON object - no markdown, no explanations, no additional text`;

      console.log('[Claude API] Calling Claude API with model:', model);
      console.log('[Claude API] Prompt length:', prompt.length);
      
      let response;
      try {
        response = await anthropic.messages.create({
          model,
          max_tokens: 4096,
          messages: [{
            role: 'user',
            content: prompt
          }]
        });
        console.log('[Claude API] API call successful, response received');
      } catch (apiError: any) {
        console.error('[Claude API] API call failed:', apiError);
        console.error('[Claude API] Error type:', apiError?.constructor?.name);
        console.error('[Claude API] Error message:', apiError?.message);
        console.error('[Claude API] Error status:', apiError?.status);
        console.error('[Claude API] Error body:', apiError?.body);
        throw apiError;
      }

      // Extract text from response
      let text = '';
      if (response.content && response.content[0] && 'text' in response.content[0]) {
        text = response.content[0].text;
      } else {
        throw new Error('No text content in Claude API response');
      }

      console.log('[Claude API] Received response, length:', text.length);

      // Strip markdown code blocks if present
      text = text.trim();
      if (text.startsWith('```json')) {
        text = text.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
      } else if (text.startsWith('```')) {
        text = text.replace(/^```\s*/i, '').replace(/\s*```$/i, '');
      }
      text = text.trim();

      // Try to find JSON in the response if there's extra text
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        text = jsonMatch[0];
      }

      // Parse JSON
      let tripData: Trip;
      try {
        tripData = JSON.parse(text);
      } catch (parseError) {
        console.error('[Claude API] JSON parse error:', parseError);
        console.error('[Claude API] Response text:', text.substring(0, 500));
        throw new Error(`Failed to parse Claude API response as JSON: ${parseError}`);
      }

      // Validate structure
      if (!tripData.tripTitle || !tripData.days || !Array.isArray(tripData.days)) {
        throw new Error('Invalid response structure from Claude - missing required fields');
      }

      // Validation - check if destinations match (lenient matching for variations)
      console.log('[Claude API] ============================================');
      console.log('[Claude API] Validating destination match...');
      console.log('[Claude API] Requested destinations:', destinationsStr);
      console.log('[Claude API] Response destination:', tripData.destination);
      console.log('[Claude API] Exact requested (lowercase):', exactDestinations);
      
      const responseDestination = tripData.destination?.toLowerCase() || '';
      const responseDestinationsList = responseDestination.split(',').map((d: string) => d.trim().toLowerCase());
      
      // Normalize city names for better matching (remove spaces, handle variations)
      const normalizeCityName = (city: string) => {
        return city.toLowerCase()
          .replace(/\s+/g, '')
          .replace(/[^a-z0-9]/g, '');
      };
      
      // Check if all requested destinations are in the response (with lenient matching)
      const allMatch = exactDestinations.every((reqDest: string) => {
        const normalizedReq = normalizeCityName(reqDest);
        return responseDestinationsList.some((respDest: string) => {
          const normalizedResp = normalizeCityName(respDest);
          // Check multiple matching strategies
          return normalizedResp.includes(normalizedReq) || 
                 normalizedReq.includes(normalizedResp) ||
                 respDest.includes(reqDest) || 
                 reqDest.includes(respDest);
        });
      });
      
      if (!allMatch) {
        console.warn('[Claude API] ⚠️ Destination mismatch detected, but continuing with response...');
        console.warn('[Claude API] Requested:', exactDestinations);
        console.warn('[Claude API] Received:', responseDestinationsList);
        console.warn('[Claude API] Using AI response as-is (may have slight variations)');
        // Don't throw error - just log warning and continue
        // This allows for slight variations in city names
      } else {
        console.log('[Claude API] ✅ Destination validation passed!');
      }
      console.log('[Claude API] ============================================');

      // Currency validation - check if AI used correct currency for destination
      const currencyValidation = validateCurrencyForDestination(tripData, destinations);
      if (!currencyValidation.isValid && currencyValidation.warning) {
        console.warn('[Claude API] ⚠️ CURRENCY VALIDATION WARNING:', currencyValidation.warning);
        console.warn('[Claude API] ⚠️ The AI may have used incorrect currency. Expected local currency for:', destinationsStr);
        // Log warning but continue - prices will still be converted to RM
      } else {
        console.log('[Claude API] ✅ Currency validation passed!');
      }

      // Validate coordinates are present for all activities
      let missingCoordinatesCount = 0;
      tripData.days.forEach(day => {
        day.activities.forEach(activity => {
          if (!activity.coordinates || 
              typeof activity.coordinates.lat !== 'number' || 
              typeof activity.coordinates.lng !== 'number') {
            missingCoordinatesCount++;
            console.warn(`[Claude API] Missing coordinates for activity: ${activity.title}`);
          }
        });
      });

      if (missingCoordinatesCount > 0) {
        console.warn(`[Claude API] Warning: ${missingCoordinatesCount} activities are missing coordinates. The map may not display correctly.`);
      }

      console.log('[Claude API] Successfully generated itinerary:', tripData.tripTitle);
      
      // Fetch city images server-side so they're ready when the page loads
      // This is non-blocking - if it fails, we'll just use fallback images
      try {
        if (tripData.cityDays && Array.isArray(tripData.cityDays) && tripData.cityDays.length > 0) {
          const imagePromises = tripData.cityDays.map(async (cityInfo) => {
            try {
              // Use Unsplash API to fetch real city images
              const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
              if (unsplashAccessKey) {
                const searchQuery = encodeURIComponent(`${cityInfo.city} city skyline landmark tourism`);
                const unsplashUrl = `https://api.unsplash.com/search/photos?query=${searchQuery}&per_page=1&orientation=landscape&client_id=${unsplashAccessKey}`;
                
                // Add timeout to prevent hanging
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
                
                try {
                  const response = await fetch(unsplashUrl, {
                    headers: { 'Accept': 'application/json' },
                    signal: controller.signal
                  });
                  clearTimeout(timeoutId);
                  
                  if (response.ok) {
                    const data = await response.json();
                    if (data.results && data.results.length > 0) {
                      return { city: cityInfo.city, imageUrl: data.results[0].urls.regular };
                    }
                  }
                } catch (fetchError) {
                  clearTimeout(timeoutId);
                  throw fetchError;
                }
              }
            } catch (error) {
              // Silently fail - we'll use fallback images
              console.warn(`Could not fetch image for ${cityInfo.city}, will use fallback`);
            }
            return null;
          });
          
          // Wait for all images with timeout (max 5 seconds total)
          const imageResults = await Promise.race([
            Promise.allSettled(imagePromises),
            new Promise(resolve => setTimeout(() => resolve([]), 5000))
          ]) as PromiseSettledResult<any>[];
          
          const cityImages: Record<string, string> = {};
          
          if (Array.isArray(imageResults)) {
            imageResults.forEach((result) => {
              if (result.status === 'fulfilled' && result.value) {
                cityImages[result.value.city] = result.value.imageUrl;
              }
            });
          }
          
          // Store city images in trip data for easy access
          if (Object.keys(cityImages).length > 0) {
            (tripData as any).cityImages = cityImages;
            console.log('[City Images] Fetched images for', Object.keys(cityImages).length, 'cities');
          } else {
            console.log('[City Images] No images fetched, will use fallback images');
          }
        }
      } catch (imageError) {
        // Don't fail the whole generation if images fail
        console.warn('[City Images] Error fetching images, will use fallback:', imageError);
      }
      
      return tripData;
    } catch (error) {
      console.error('[Claude API] Error generating itinerary:', error);
      
      // Provide helpful error messages
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('authentication')) {
          throw new Error('API_KEY_INVALID: Invalid Anthropic API key. Please check your .env.local file.');
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          throw new Error('RATE_LIMIT: API rate limit exceeded. Please try again in a few moments.');
        } else if (error.message.includes('parse') || error.message.includes('JSON')) {
          throw new Error('PARSE_ERROR: Failed to parse AI response. Please try generating again.');
        } else {
          throw new Error(`API_ERROR: ${error.message}`);
        }
      }
      
      throw error;
  }
}

/**
 * Save trip to database
 * 
 * TODO: Implement Prisma database operations
 * - Initialize Prisma client
 * - Create Trip record with input data
 * - Create Day records for each day in itinerary
 * - Return trip ID
 */
export async function saveTrip(trip: Trip, userId?: string): Promise<string> {
  // Placeholder implementation
  console.log('Saving trip:', trip);
  
  // TODO: Implement database save
  throw new Error('Database integration not yet implemented. Please set up Prisma and TiDB.');
}

/**
 * Load trip from database
 * 
 * TODO: Implement Prisma database query
 * - Query Trip by ID
 * - Include related Day records
 * - Transform to Trip interface format
 */
export async function loadTrip(tripId: string): Promise<Trip | null> {
  // Placeholder implementation
  console.log('Loading trip:', tripId);
  
  // TODO: Implement database load
  throw new Error('Database integration not yet implemented. Please set up Prisma and TiDB.');
}

