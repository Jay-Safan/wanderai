'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import TripInputCard from '@/components/TripInputCard';
import GenerationLoader from '@/components/GenerationLoader';
import ApiErrorDisplay from '@/components/ApiErrorDisplay';
import { generateItinerary, TripInput, Trip } from '@/lib/actions';

export default function Home() {
  const router = useRouter();
  const [showLoader, setShowLoader] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const handleGenerate = async (tripInput: TripInput) => {
    // Reset error state
    setError(null);
    
    // Clear any old trip data from sessionStorage to prevent confusion
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('generatedTrip');
      console.log('[Home] Cleared old trip data from sessionStorage');
    }
    
    // Show the generation loader and start loading
    setShowLoader(true);
    setIsLoading(true);

    try {
      console.log('[Home] ============================================');
      console.log('[Home] Starting NEW itinerary generation...');
      console.log('[Home] Input destinations:', tripInput.destinations);
      console.log('[Home] Budget:', tripInput.budget);
      console.log('[Home] Dates:', tripInput.startDate, 'to', tripInput.endDate);
      console.log('[Home] ============================================');
      
      // Generate itinerary using Claude AI (this will wait until API completes)
      const tripData: Trip = await generateItinerary(tripInput);
      
      console.log('[Home] ============================================');
      console.log('[Home] Generation complete!');
      console.log('[Home] Generated destination:', tripData.destination);
      console.log('[Home] Trip title:', tripData.tripTitle);
      
      // Validate tripData structure before saving
      if (!tripData || !tripData.destination || !tripData.days || !Array.isArray(tripData.days)) {
        console.error('[Home] Invalid trip data structure:', tripData);
        throw new Error('Invalid trip data received from API. Please try generating again.');
      }
      
      // Store trip data in sessionStorage to pass to itinerary page
      try {
        const tripDataJson = JSON.stringify(tripData);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('generatedTrip', tripDataJson);
          
          // Verify it was saved correctly
          const verifyData = sessionStorage.getItem('generatedTrip');
          if (!verifyData || verifyData !== tripDataJson) {
            console.error('[Home] Verification failed - data not saved correctly');
            throw new Error('Failed to save trip data. Please try again.');
          }
          
          console.log('[Home] Trip data stored and verified in sessionStorage');
        }
      } catch (storageError) {
        console.error('[Home] Error saving to sessionStorage:', storageError);
        throw new Error('Failed to save trip data. Please try again.');
      }
      
      console.log('[Home] ============================================');
      
      // Mark loading as complete - loader will finish remaining steps quickly
      setIsLoading(false);
      console.log('[Home] Loading complete, waiting for loader animation...');
      
      // The loader will call handleLoaderComplete when it's done animating
      
    } catch (err) {
      console.error('[Home] Error generating itinerary:', err);
      console.error('[Home] Error details:', {
        message: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined
      });
      
      // Hide loader and show error
      setIsLoading(false);
      setShowLoader(false);
      setError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleRetry = () => {
    setError(null);
    // User can try again by clicking generate button
  };

  const handleLoaderComplete = () => {
    console.log('[Home] Loader animation complete, navigating to itinerary...');
    // After loader completes its animation, navigate to itinerary
    setShowLoader(false);
    
    // Double-check that we have trip data before navigating
    const storedTrip = sessionStorage.getItem('generatedTrip');
    if (!storedTrip) {
      console.error('[Home] No trip data found in sessionStorage, cannot navigate');
      console.error('[Home] This should not happen - generation should have saved the data');
      // Don't set error here - if we got here, generation probably succeeded
      // Just redirect back and let user try again
      return;
    }
    
    console.log('[Home] Trip data found, navigating to itinerary page...');
    router.push('/itinerary');
  };

  return (
    <>
      <main className="min-h-screen relative flex flex-col items-center justify-center p-4 overflow-hidden">
        {/* Full-Screen Background Image */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/70 via-blue-900/60 to-indigo-900/70" />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-2xl mx-auto">
          {/* Hero Text */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8 space-y-3"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight drop-shadow-lg">
              Wander<span className="text-blue-400">AI</span>
            </h1>
            <p className="text-slate-200 text-xl md:text-2xl font-light">
              Your personal travel architect
            </p>
            <p className="text-slate-300 text-sm md:text-base mt-2">
              Intelligent itineraries with safety-first planning
            </p>
          </motion.div>

          {/* Input Card - Floating with Glassmorphism */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <TripInputCard onGenerate={handleGenerate} />
          </motion.div>

          {/* Footer / Social Proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8 text-center space-y-1.5"
          >
            <p className="text-sm text-slate-200 font-medium">
              Powered by <span className="text-blue-400 font-semibold">WanderAI</span>
            </p>
            <p className="text-xs text-slate-300">
              Made by <span className="text-blue-300 font-medium">DuoCore</span>
            </p>
          </motion.div>
        </div>
      </main>

      {/* Generation Loader Overlay */}
      {showLoader && (
        <GenerationLoader isLoading={isLoading} onComplete={handleLoaderComplete} />
      )}

      {/* Error Display Overlay */}
      {error && (
        <ApiErrorDisplay error={error} onRetry={handleRetry} />
      )}
    </>
  );
}
