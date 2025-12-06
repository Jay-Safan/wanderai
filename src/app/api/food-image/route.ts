import { NextRequest, NextResponse } from 'next/server';

/**
 * Food Image API Route
 * 
 * Dynamically fetches food/drink images using Unsplash API
 * Searches specifically for the food/drink item itself
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const foodName = searchParams.get('food');
  const foodType = searchParams.get('type'); // "food" or "drink"

  if (!foodName || foodName.trim().length === 0) {
    return NextResponse.json({ 
      error: 'Food name is required' 
    }, { status: 400 });
  }

  try {
    const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
    
    if (unsplashAccessKey) {
      // Clean and normalize the food name
      const normalizedFood = foodName.trim();
      
      // Create search variants optimized for food images
      const searchVariants = [
        `${normalizedFood} ${foodType === 'drink' ? 'beverage drink' : 'dish food'}`, // "Pho dish food"
        normalizedFood, // Just the food name: "Pho"
        `${normalizedFood} ${foodType === 'drink' ? 'drink' : 'food'} traditional`, // "Pho food traditional"
        `${normalizedFood} cuisine`, // "Pho cuisine"
        `${normalizedFood} authentic`, // "Pho authentic"
      ];
      
      // Try each variant until we find results
      for (const searchTerm of searchVariants) {
        try {
          // Use a more specific search query for food images
          const searchQuery = encodeURIComponent(searchTerm);
          const unsplashUrl = `https://api.unsplash.com/search/photos?query=${searchQuery}&per_page=1&orientation=landscape&client_id=${unsplashAccessKey}`;
          
          const response = await fetch(unsplashUrl, {
            headers: {
              'Accept': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.results && data.results.length > 0) {
              // Prefer 'regular' size, fallback to 'small'
              const imageUrl = data.results[0].urls.regular || data.results[0].urls.small;
              console.log(`Found food image for "${foodName}" using search term: "${searchTerm}"`);
              return NextResponse.json({ imageUrl });
            }
          }
        } catch (unsplashError) {
          // Try next variant
          continue;
        }
      }
      
      console.log('Unsplash API returned no results for any variant of:', foodName);
    }

    // Fallback to a generic food/drink image
    const fallbackUrl = foodType === 'drink'
      ? 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80'
      : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80';
    
    return NextResponse.json({ 
      imageUrl: fallbackUrl,
      note: unsplashAccessKey ? 'API returned no results, using fallback' : 'No API key. Add UNSPLASH_ACCESS_KEY to .env.local for better results'
    });
    
  } catch (error) {
    console.error('Error fetching food image:', error);
    const defaultImage = foodType === 'drink'
      ? 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80'
      : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80';
    
    return NextResponse.json({ 
      error: 'Failed to fetch food image',
      imageUrl: defaultImage
    }, { status: 500 });
  }
}

