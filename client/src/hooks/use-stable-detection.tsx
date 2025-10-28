import { useState, useEffect, useRef, useCallback } from 'react';
import type { DetectionResult } from '@/types';

export function useStableDetection() {
  const [stableDetection, setStableDetection] = useState<DetectionResult | null>(null);
  const [lastDetection, setLastDetection] = useState<DetectionResult | null>(null);
  const detectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const consecutiveCountRef = useRef<number>(0);
  const lastGestureRef = useRef<string>('');
  const emaConfidenceRef = useRef<number>(0);

  const processDetection = useCallback((detection: DetectionResult | null) => {
    console.log('Stable detection processing:', detection);
    setLastDetection(detection);

    if (detection) {
      console.log('Processing detection:', detection.gesture, 'previous:', lastGestureRef.current);
      
      // Exponential Moving Average for confidence smoothing (alpha = 0.3)
      const currentConfidence = detection.confidence / 100;
      if (detection.gesture === lastGestureRef.current) {
        emaConfidenceRef.current = 0.3 * currentConfidence + 0.7 * emaConfidenceRef.current;
      } else {
        // Reset EMA for new gesture
        emaConfidenceRef.current = currentConfidence;
      }
      
      // Check if it's the same gesture as before
      if (detection.gesture === lastGestureRef.current) {
        consecutiveCountRef.current += 1;
        console.log('Consecutive count increased to:', consecutiveCountRef.current, '| EMA confidence:', (emaConfidenceRef.current * 100).toFixed(1) + '%');
      } else {
        consecutiveCountRef.current = 1;
        lastGestureRef.current = detection.gesture;
        console.log('New gesture detected, count reset to 1:', detection.gesture);
      }

      // Adaptive consecutive detection threshold based on confidence
      // High confidence (>85%): need only 4 consecutive detections
      // Medium confidence (70-85%): need 6 consecutive detections
      // Low confidence (<70%): need 8 consecutive detections
      const avgConfidence = emaConfidenceRef.current;
      let requiredConsecutive = 8; // default
      if (avgConfidence >= 0.85) {
        requiredConsecutive = 4;
      } else if (avgConfidence >= 0.70) {
        requiredConsecutive = 6;
      }

      console.log(`📊 Adaptive threshold: ${requiredConsecutive} frames needed (avg confidence: ${(avgConfidence * 100).toFixed(1)}%)`);

      // CONFIDENT DETECTION: Adaptive threshold with EMA confidence check
      if (consecutiveCountRef.current >= requiredConsecutive && avgConfidence >= 0.60) {
        console.log(`✅ STABLE detection achieved: ${detection.gesture} (${consecutiveCountRef.current}/${requiredConsecutive} frames, ${(avgConfidence * 100).toFixed(1)}% avg confidence)`);
        setStableDetection({
          ...detection,
          confidence: Math.round(avgConfidence * 100) // Use smoothed confidence
        });
        
        // Clear any existing timeout
        if (detectionTimeoutRef.current) {
          clearTimeout(detectionTimeoutRef.current);
        }

        // Keep the detection visible for 3 seconds
        detectionTimeoutRef.current = setTimeout(() => {
          console.log('Clearing stable detection after timeout');
          setStableDetection(null);
          consecutiveCountRef.current = 0;
          lastGestureRef.current = '';
          emaConfidenceRef.current = 0;
        }, 3000);
      }
    } else {
      // When no detection, decay EMA and reduce counter
      emaConfidenceRef.current *= 0.8; // Decay EMA when frames are dropped
      consecutiveCountRef.current = Math.max(0, consecutiveCountRef.current - 1);
      
      // If no detection for a while, clear the display
      if (consecutiveCountRef.current === 0 && detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current);
        detectionTimeoutRef.current = setTimeout(() => {
          console.log('Clearing stable detection due to no detection');
          setStableDetection(null);
          lastGestureRef.current = '';
          emaConfidenceRef.current = 0;
        }, 1500); // Clear after 1.5 seconds of no detection
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current);
      }
    };
  }, []);

  return {
    stableDetection,
    lastDetection,
    processDetection
  };
}