import { NextRequest, NextResponse } from 'next/server';

/**
 * City Image API Route
 * 
 * Dynamically fetches city images using Unsplash API
 * Searches for real city photos for ANY city name
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const cityName = searchParams.get('city');

  if (!cityName || cityName.trim().length === 0) {
    return NextResponse.json({ 
      error: 'City name is required' 
    }, { status: 400 });
  }

  try {
    // Use Unsplash API to search for city images dynamically
    // For production: Add UNSPLASH_ACCESS_KEY to .env.local (get free key from unsplash.com/developers)
    const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
    
    if (unsplashAccessKey) {
      // Try multiple search variants for better matching (e.g., "Sa Pa" -> "Sapa", "Sa-Pa")
      const normalizedCity = cityName.trim();
      const searchVariants = [
        normalizedCity, // Original: "Sa Pa"
        normalizedCity.replace(/\s+/g, ''), // No spaces: "SaPa"
        normalizedCity.replace(/\s+/g, '-'), // Hyphens: "Sa-Pa"
        normalizedCity.toLowerCase(),
        normalizedCity.toLowerCase().replace(/\s+/g, ''),
      ];
      
      // Try each variant until we find results
      for (const searchTerm of searchVariants) {
        try {
          const searchQuery = encodeURIComponent(`${searchTerm} city skyline landmark tourism`);
          const unsplashUrl = `https://api.unsplash.com/search/photos?query=${searchQuery}&per_page=1&orientation=landscape&client_id=${unsplashAccessKey}`;
          
          const response = await fetch(unsplashUrl, {
            headers: {
              'Accept': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.results && data.results.length > 0) {
              const imageUrl = data.results[0].urls.regular;
              console.log(`Found image for "${cityName}" using search term: "${searchTerm}"`);
              return NextResponse.json({ imageUrl });
            }
          }
        } catch (unsplashError) {
          // Try next variant
          continue;
        }
      }
      
      console.log('Unsplash API returned no results for any variant of:', cityName);
    }

    // If no API key or API failed, construct a search URL that might work
    // This is a fallback - actual API is preferred
    const searchQuery = encodeURIComponent(`${cityName} city skyline`);
    const fallbackUrl = `https://source.unsplash.com/800x600/?${searchQuery}`;
    
    return NextResponse.json({ 
      imageUrl: fallbackUrl,
      note: unsplashAccessKey ? 'API returned no results, using fallback' : 'No API key. Add UNSPLASH_ACCESS_KEY to .env.local for better results'
    });
    
  } catch (error) {
    console.error('Error fetching city image:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch city image',
      imageUrl: getDefaultImage()
    }, { status: 500 });
  }
}

function getDefaultImage(): string {
  return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&q=80&auto=format';
}

