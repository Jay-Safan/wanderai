/**
 * City Image Helper
 * 
 * Generates city image URLs dynamically using:
 * 1. Curated images for common cities (fast, reliable)
 * 2. Dynamic search for unknown cities via API route
 * 3. Fallback to default image if all else fails
 */

/**
 * Get city image URL - tries curated first, then hash-based fallback
 * This is the main exported function - synchronous for compatibility
 * 
 * @param cityName - Name of the city (e.g., "New York", "Paris", "Tokyo", "Medan", "Jakarta", "Any City")
 * @returns URL to a high-quality city image
 */
export function getCityImageUrl(cityName: string): string {
  return getCityImageUrlSync(cityName);
}

/**
 * Get city image URL synchronously (for backwards compatibility)
 * Uses curated images and hash-based fallback
 */
export function getCityImageUrlSync(cityName: string): string {
  if (!cityName || cityName.trim().length === 0) {
    return getDefaultCityImage();
  }

  // Try curated images first
  const curatedImage = getCuratedCityImage(cityName);
  if (curatedImage) {
    return curatedImage;
  }

  // For unknown cities, use hash-based selection from diverse pool
  const cityHash = hashString(cityName);
  const imagePool = [
    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&q=80&auto=format',
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=600&fit=crop&q=80&auto=format',
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&h=600&fit=crop&q=80&auto=format',
    'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=600&fit=crop&q=80&auto=format',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&h=600&fit=crop&q=80&auto=format',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop&q=80&auto=format',
    'https://images.unsplash.com/photo-1496568816309-51d7c20e3b21?w=800&h=600&fit=crop&q=80&auto=format',
  ];

  return imagePool[cityHash % imagePool.length];
}

/**
 * Get curated city image (synchronous, fast)
 */
function getCuratedCityImage(cityName: string): string | null {
  if (!cityName || cityName.trim().length === 0) {
    return getDefaultCityImage();
  }

  // Clean and normalize city name
  const cleanCityName = cityName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Keep only letters, numbers, spaces, hyphens
    .replace(/\s+/g, ' '); // Normalize spaces

  // Comprehensive curated city image map with direct Unsplash URLs
  const cityImageMap: Record<string, string> = {
    // Major cities - exact matches
    'paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&h=600&fit=crop&q=80&auto=format',
    'tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=600&fit=crop&q=80&auto=format',
    'new york': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=600&fit=crop&q=80&auto=format',
    'london': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&h=600&fit=crop&q=80&auto=format',
    'barcelona': 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&h=600&fit=crop&q=80&auto=format',
    'amsterdam': 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800&h=600&fit=crop&q=80&auto=format',
    'mumbai': 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=800&h=600&fit=crop&q=80&auto=format',
    'sydney': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&h=600&fit=crop&q=80&auto=format',
    'jakarta': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&q=80&auto=format',
    'medan': 'https://images.unsplash.com/photo-1544125321-b1a4c92c7f37?w=800&h=600&fit=crop&q=80&auto=format',
    'bali': 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&h=600&fit=crop&q=80&auto=format',
    'yogyakarta': 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&h=600&fit=crop&q=80&auto=format',
    'bandung': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&q=80&auto=format',
    'surabaya': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&q=80&auto=format',
    'makassar': 'https://images.unsplash.com/photo-1544125321-b1a4c92c7f37?w=800&h=600&fit=crop&q=80&auto=format',
    'semarang': 'https://images.unsplash.com/photo-1544125321-b1a4c92c7f37?w=800&h=600&fit=crop&q=80&auto=format',
    'rome': 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=800&h=600&fit=crop&q=80&auto=format',
    'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&h=600&fit=crop&q=80&auto=format',
    'singapore': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&h=600&fit=crop&q=80&auto=format',
    'bangkok': 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&h=600&fit=crop&q=80&auto=format',
    'seoul': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&q=80&auto=format',
    'hong kong': 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800&h=600&fit=crop&q=80&auto=format',
    'rio de janeiro': 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800&h=600&fit=crop&q=80&auto=format',
    'rio': 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800&h=600&fit=crop&q=80&auto=format',
    'berlin': 'https://images.unsplash.com/photo-1587330979470-3585ac3d3c42?w=800&h=600&fit=crop&q=80&auto=format',
    'vienna': 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=800&h=600&fit=crop&q=80&auto=format',
    'prague': 'https://images.unsplash.com/photo-1541849546-216549ae216d?w=800&h=600&fit=crop&q=80&auto=format',
    'istanbul': 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&h=600&fit=crop&q=80&auto=format',
    'cairo': 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=800&h=600&fit=crop&q=80&auto=format',
    'cape town': 'https://images.unsplash.com/photo-1499852848443-3004d5dc4cfd?w=800&h=600&fit=crop&q=80&auto=format',
    'melbourne': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&h=600&fit=crop&q=80&auto=format',
    'san francisco': 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=600&fit=crop&q=80&auto=format',
    'los angeles': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop&q=80&auto=format',
    'chicago': 'https://images.unsplash.com/photo-1494522358652-f8ccf0b08852?w=800&h=600&fit=crop&q=80&auto=format',
    'madrid': 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&h=600&fit=crop&q=80&auto=format',
    'lisbon': 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&h=600&fit=crop&q=80&auto=format',
    'athens': 'https://images.unsplash.com/photo-1600573472592-4015500aae14?w=800&h=600&fit=crop&q=80&auto=format',
  };

  // Try exact match first
  if (cityImageMap[cleanCityName]) {
    return cityImageMap[cleanCityName];
  }

  // Try partial match (handles variations like "New York City" → "new york")
  // Also handle multi-word city names more intelligently
  for (const [key, url] of Object.entries(cityImageMap)) {
    // Check if city name contains the key or key contains city name
    if (cleanCityName.includes(key) || key.includes(cleanCityName)) {
      return url;
    }
    
    // Extract first significant word from both strings for better matching
    // This helps match "Medan City" to "medan", "New York" to "new york", etc.
    const cityWords = cleanCityName.split(/\s+/).filter(w => w.length > 2);
    const keyWords = key.split(/\s+/).filter(w => w.length > 2);
    
    // Check if first significant words match
    if (cityWords.length > 0 && keyWords.length > 0) {
      if (cityWords[0] === keyWords[0]) {
        return url;
      }
    }
    
    // Also try matching any word from city name with any word from key
    // This handles cases like "Kota Medan" matching "medan"
    for (const cityWord of cityWords) {
      for (const keyWord of keyWords) {
        if (cityWord === keyWord) {
          return url;
        }
      }
    }
  }

  // For completely unknown cities, use hash-based selection from diverse pool
  // This ensures consistent but varied images
  const cityHash = hashString(cityName);
  const imagePool = [
    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&q=80&auto=format', // Travel
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=600&fit=crop&q=80&auto=format', // City
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&h=600&fit=crop&q=80&auto=format', // Urban
    'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=600&fit=crop&q=80&auto=format', // Skyline
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&h=600&fit=crop&q=80&auto=format', // Landscape
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop&q=80&auto=format', // Beach city
    'https://images.unsplash.com/photo-1496568816309-51d7c20e3b21?w=800&h=600&fit=crop&q=80&auto=format', // Architecture
  ];

  return imagePool[cityHash % imagePool.length];
}

/**
 * Hash a string to a number (for consistent image selection)
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Get default city/travel image
 */
export function getDefaultCityImage(): string {
  // Default beautiful travel image from Unsplash
  return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&q=80&auto=format';
}

/**
 * Get optimized city image with specific dimensions
 * 
 * @param cityName - Name of the city
 * @param width - Image width (default: 800)
 * @param height - Image height (default: 600)
 * @returns Optimized image URL
 */
export function getCityImageUrlOptimized(
  cityName: string,
  width: number = 800,
  height: number = 600
): string {
  if (!cityName || cityName.trim().length === 0) {
    return getDefaultCityImage();
  }

  // For optimized version, use the same logic but adjust dimensions in URL
  const baseUrl = getCityImageUrl(cityName);
  return baseUrl.replace(/w=\d+/, `w=${width}`).replace(/h=\d+/, `h=${height}`);
}

/**
 * Get city image URL dynamically via API (client-side, async)
 * Use this in React components when you need dynamic fetching for unknown cities
 */
export async function fetchCityImageUrl(cityName: string): Promise<string> {
  if (!cityName || cityName.trim().length === 0) {
    return getDefaultCityImage();
  }

  // First try curated (instant)
  const curatedImage = getCuratedCityImage(cityName);
  if (curatedImage) {
    return curatedImage;
  }

  // Then try API fetch for unknown cities
  try {
    const response = await fetch(`/api/city-image?city=${encodeURIComponent(cityName)}`);
    if (response.ok) {
      const data = await response.json();
      if (data.imageUrl && !data.imageUrl.includes('source.unsplash.com')) {
        // Only use if it's a real API result, not fallback
        return data.imageUrl;
      }
    }
  } catch (error) {
    console.error('Error fetching dynamic city image:', error);
  }

  // Final fallback to sync method
  return getCityImageUrlSync(cityName);
}

