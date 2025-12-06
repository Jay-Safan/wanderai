"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { MapPin, Calendar, Users, Wallet, Sparkles } from "lucide-react";
import { TripInput } from "@/lib/actions";
import { getCurrencyForCity, convertToRM, formatRM } from "@/lib/currencyConverter";

interface TripPreviewProps {
  input: TripInput;
}

export default function TripPreview({ input }: TripPreviewProps) {
  // Calculate real-time preview data from inputs
  const previewData = useMemo(() => {
    if (input.destinations.length === 0 || !input.startDate || !input.endDate) {
      return null;
    }

    // Calculate duration
    const startDate = new Date(input.startDate);
    const endDate = new Date(input.endDate);
    const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    // Generate trip title based on destinations
    const destinationsStr = input.destinations.join(', ');
    const tripTitle = input.destinations.length === 1
      ? `Discover ${input.destinations[0]}`
      : `The ${destinationsStr} Adventure`;

    // Estimate budget range in RM (Malaysian Ringgit) based on budget level
    // These are per person per day estimates in RM
    const budgetRangesRM: Record<string, { min: number; max: number }> = {
      'Cheap': { min: 150, max: 300 },      // RM 150-300 per person per day
      'Moderate': { min: 400, max: 750 },   // RM 400-750 per person per day
      'Luxury': { min: 1000, max: 2000 },  // RM 1000-2000 per person per day
    };
    const budgetRange = budgetRangesRM[input.budget] || budgetRangesRM['Moderate'];
    const estimatedCostRM = duration * budgetRange.min * input.travelers;
    const estimatedCostMaxRM = duration * budgetRange.max * input.travelers;

    // Format dates
    const startDateStr = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const endDateStr = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    return {
      destinations: destinationsStr,
      duration,
      tripTitle,
      startDate: startDateStr,
      endDate: endDateStr,
      estimatedCostRM,
      estimatedCostMaxRM,
    };
  }, [input]);

  if (!previewData) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 backdrop-blur-xl bg-blue-500/10 rounded-xl border border-blue-400/30 p-4 space-y-3"
    >
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
        <h3 className="text-sm font-semibold text-blue-300">Live Preview</h3>
      </div>

      <div className="space-y-2 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <MapPin className="w-3 h-3 text-blue-400 flex-shrink-0" />
          <span><strong className="text-white">Destination:</strong> {previewData.destinations || 'Not selected'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-3 h-3 text-blue-400 flex-shrink-0" />
          <span>
            <strong className="text-white">Duration:</strong> {previewData.duration} days
            {previewData.duration > 0 && (
              <span className="text-slate-400"> ({previewData.startDate} - {previewData.endDate})</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-3 h-3 text-blue-400 flex-shrink-0" />
          <span>
            <strong className="text-white">Travelers:</strong> {input.travelers} {input.travelers === 1 ? 'person' : 'people'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Wallet className="w-3 h-3 text-blue-400 flex-shrink-0" />
          <span>
            <strong className="text-white">Budget:</strong> {input.budget}
            {previewData.estimatedCostRM > 0 && (
              <span className="text-green-300 ml-1">
                (Est: RM {previewData.estimatedCostRM.toLocaleString('en-MY')} - RM {previewData.estimatedCostMaxRM.toLocaleString('en-MY')})
              </span>
            )}
          </span>
        </div>
        {previewData.tripTitle && (
          <div className="pt-2 border-t border-blue-400/20">
            <p className="text-blue-200 font-medium text-xs">
              📍 {previewData.tripTitle}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

