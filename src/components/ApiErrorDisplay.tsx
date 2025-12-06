"use client";

import { motion } from "framer-motion";
import { AlertCircle, RefreshCw, Key } from "lucide-react";
import { useRouter } from "next/navigation";

interface ApiErrorDisplayProps {
  error: Error | string;
  onRetry?: () => void;
}

export default function ApiErrorDisplay({ error, onRetry }: ApiErrorDisplayProps) {
  const router = useRouter();
  const errorMessage = error instanceof Error ? error.message : error;
  
  // Check error type to provide specific guidance
  const isApiKeyMissing = errorMessage.includes('API_KEY_MISSING') || 
                          errorMessage.includes('API key is required');
  const isApiKeyInvalid = errorMessage.includes('API_KEY_INVALID') || 
                          errorMessage.includes('Invalid');
  const isRateLimit = errorMessage.includes('RATE_LIMIT') || 
                      errorMessage.includes('rate limit');
  const isParseError = errorMessage.includes('PARSE_ERROR') || 
                       errorMessage.includes('parse');

  const getErrorTitle = () => {
    if (isApiKeyMissing || isApiKeyInvalid) return "API Key Required";
    if (isRateLimit) return "Rate Limit Exceeded";
    if (isParseError) return "Generation Error";
    // Show actual error message if it contains useful info
    if (errorMessage.includes('API_ERROR:')) {
      return errorMessage.replace('API_ERROR: ', '').split('\n')[0].substring(0, 50);
    }
    return "Something Went Wrong";
  };

  const getErrorDescription = () => {
    if (isApiKeyMissing) {
      return "To generate personalized itineraries, you need to configure your Anthropic API key.";
    }
    if (isApiKeyInvalid) {
      return "Your API key appears to be invalid. Please check your .env.local file.";
    }
    if (isRateLimit) {
      return "You've hit the API rate limit. Please wait a few moments and try again.";
    }
    if (isParseError) {
      return "The AI response couldn't be processed. This might be a temporary issue.";
    }
    return "An error occurred while generating your itinerary. Please try again.";
  };

  const getActionButton = () => {
    if (isApiKeyMissing || isApiKeyInvalid) {
      return (
        <div className="space-y-3">
          <p className="text-sm text-slate-400">
            To set up your API key:
          </p>
          <ol className="text-sm text-slate-300 space-y-1 list-decimal list-inside">
            <li>Get your API key from <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">console.anthropic.com</a></li>
            <li>Add it to your <code className="bg-slate-800 px-1.5 py-0.5 rounded">.env.local</code> file as <code className="bg-slate-800 px-1.5 py-0.5 rounded">ANTHROPIC_API_KEY=your_key_here</code></li>
            <li>Restart your development server</li>
          </ol>
          <button
            onClick={() => router.push('/')}
            className="mt-4 w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Key className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      );
    }

    return (
      <div className="flex gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        )}
        <button
          onClick={() => router.push('/')}
          className="flex-1 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          Back to Home
        </button>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-sm"
    >
      <motion.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="max-w-md w-full bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-red-500/20 p-8"
      >
        {/* Error Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
        </div>

        {/* Error Title */}
        <h2 className="text-2xl font-bold text-white text-center mb-2">
          {getErrorTitle()}
        </h2>

        {/* Error Description */}
        <p className="text-slate-300 text-center mb-6">
          {getErrorDescription()}
        </p>

        {/* Error Details (for debugging) */}
        <details className="mb-6">
          <summary className="text-sm text-slate-400 cursor-pointer hover:text-slate-300 mb-2">
            Technical Details
          </summary>
          <div className="mt-2 p-3 bg-slate-900/50 rounded-lg">
            <code className="text-xs text-red-300 break-all">
              {errorMessage}
            </code>
          </div>
        </details>

        {/* Action Buttons */}
        {getActionButton()}
      </motion.div>
    </motion.div>
  );
}

