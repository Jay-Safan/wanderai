"use client";

import { motion } from "framer-motion";
import { Shield, AlertTriangle, Phone, Scale, Info } from "lucide-react";

interface SafetyData {
  scams: string[];
  emergencyNumber: string;
  localLaws: string[];
}

interface SafetyWidgetProps {
  safetyData: SafetyData;
  destination: string;
}

export default function SafetyWidget({ safetyData, destination }: SafetyWidgetProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Guardian Angel Header */}
      <div className="backdrop-blur-xl bg-gradient-to-br from-amber-500/20 to-red-500/20 rounded-2xl border-2 border-amber-400/30 shadow-xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg">Guardian Angel</h3>
            <p className="text-amber-200 text-xs">Safety tips for {destination}</p>
          </div>
        </div>

        {/* Emergency Number */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Phone className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wide">
              Emergency Number
            </span>
          </div>
          <p className="text-white font-mono text-xl font-bold">{safetyData.emergencyNumber}</p>
        </div>

        {/* Scam Warnings */}
        {safetyData.scams && safetyData.scams.length > 0 && (
          <div className="bg-amber-500/20 backdrop-blur-sm rounded-xl p-4 border border-amber-400/30 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-semibold text-amber-300 uppercase tracking-wide">
                Common Scams
              </span>
            </div>
            <ul className="space-y-2">
              {safetyData.scams.map((scam, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2 text-sm text-amber-100"
                >
                  <span className="text-amber-400 mt-0.5">•</span>
                  <span>{scam}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        {/* Local Laws */}
        {safetyData.localLaws && safetyData.localLaws.length > 0 && (
          <div className="bg-blue-500/20 backdrop-blur-sm rounded-xl p-4 border border-blue-400/30">
            <div className="flex items-center gap-2 mb-3">
              <Scale className="w-4 h-4 text-blue-300" />
              <span className="text-xs font-semibold text-blue-300 uppercase tracking-wide">
                Local Laws & Regulations
              </span>
            </div>
            <ul className="space-y-2">
              {safetyData.localLaws.map((law, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2 text-sm text-blue-100"
                >
                  <Info className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />
                  <span>{law}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}

