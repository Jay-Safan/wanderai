"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";

interface GenerationLoaderProps {
  onComplete?: () => void;
  isLoading?: boolean; // When false, allow completion
}

const generationSteps = [
  "Analyzing your travel profile...",
  "Scanning local laws and regulations...",
  "Checking weather patterns...",
  "Discovering local cuisine...",
  "Curating safety tips...",
  "Optimizing route efficiency...",
  "Finalizing your itinerary...",
];

export default function GenerationLoader({ onComplete, isLoading = true }: GenerationLoaderProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    // Check if we've reached 100% (all steps completed)
    if (currentStep >= generationSteps.length) {
      // All steps completed - verify data exists before completing
      if (!isLoading) {
        // Double-check that trip data exists before calling onComplete
        const hasTripData = typeof window !== 'undefined' && sessionStorage.getItem('generatedTrip');
        if (hasTripData) {
          // Wait a brief moment then complete
          const completeTimer = setTimeout(() => {
            onComplete?.();
          }, 300);
          return () => clearTimeout(completeTimer);
        } else {
          console.warn('[GenerationLoader] No trip data found, waiting a bit longer...');
          // Wait a bit more in case data is still being saved
          const waitTimer = setTimeout(() => {
            const retryData = typeof window !== 'undefined' && sessionStorage.getItem('generatedTrip');
            if (retryData) {
              onComplete?.();
            } else {
              console.error('[GenerationLoader] Still no trip data after wait, not completing');
            }
          }, 1000);
          return () => clearTimeout(waitTimer);
        }
      }
    }

    // If loading is done but steps haven't completed, finish remaining steps quickly
    if (!isLoading && currentStep < generationSteps.length) {
      const quickStepDuration = 150; // Faster when API is done
      const timer = setTimeout(() => {
        setCompletedSteps((prev) => [...prev, currentStep]);
        setCurrentStep((prev) => prev + 1);
      }, quickStepDuration);
      return () => clearTimeout(timer);
    }

    // Normal step progression while loading
    if (isLoading && currentStep < generationSteps.length) {
      // Each step takes 1.5-2 seconds while loading
      const stepDuration = 1500 + Math.random() * 500;
      const timer = setTimeout(() => {
        setCompletedSteps((prev) => [...prev, currentStep]);
        setCurrentStep((prev) => prev + 1);
      }, stepDuration);

      return () => clearTimeout(timer);
    }
  }, [currentStep, isLoading, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }} />
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-md mx-auto px-6"
      >
        {/* Glassmorphism Card */}
        <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="inline-block mb-4"
            >
              <Sparkles className="w-12 h-12 text-blue-400" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Crafting Your Journey
            </h2>
            <p className="text-slate-300 text-sm">
              Our AI is working its magic...
            </p>
          </div>

          {/* Steps List */}
          <div className="space-y-3">
            {generationSteps.map((step, index) => {
              const isCompleted = completedSteps.includes(index);
              const isActive = currentStep === index;
              const isPending = index > currentStep;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ 
                    opacity: isPending ? 0.4 : 1,
                    x: 0 
                  }}
                  className="flex items-center gap-3"
                >
                  {/* Status Icon */}
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    {isCompleted ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500 }}
                      >
                        <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      </motion.div>
                    ) : isActive ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full"
                      />
                    ) : (
                      <div className="w-5 h-5 border-2 border-slate-600 rounded-full" />
                    )}
                  </div>

                  {/* Step Text */}
                  <motion.p
                    className={`text-sm font-medium transition-colors ${
                      isCompleted
                        ? "text-emerald-300"
                        : isActive
                        ? "text-blue-300"
                        : "text-slate-400"
                    }`}
                  >
                    {step}
                  </motion.p>

                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      className="ml-auto w-2 h-2 rounded-full bg-blue-400"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="mt-8">
            <div className="h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                initial={{ width: "0%" }}
                animate={{ 
                  width: `${Math.min(((currentStep) / generationSteps.length) * 100, 100)}%` 
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
            <p className="text-xs text-slate-400 text-center mt-2">
              {Math.min(Math.round(((currentStep) / generationSteps.length) * 100), 100)}% Complete
              {currentStep >= generationSteps.length && (
                <span className="text-emerald-400 ml-1">✓</span>
              )}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

