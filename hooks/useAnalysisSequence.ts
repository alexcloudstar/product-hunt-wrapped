import { useEffect, useRef, useState } from 'react';

import { INITIAL_ANALYSIS_TEXT, getAnalysisSchedule } from '@/lib/analysis-sequence';
import { clearTimers, type TTimer } from '@/lib/timers';

export const useAnalysisSequence = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisText, setAnalysisText] = useState(INITIAL_ANALYSIS_TEXT);
  const timersRef = useRef<TTimer[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => clearTimers(timers);
  }, []);

  const schedule = (callback: () => void, delayMs: number) => {
    timersRef.current.push(setTimeout(callback, delayMs));
  };

  const startAnalysis = (onReveal: () => void) => {
    clearTimers(timersRef.current);
    setIsAnalyzing(true);
    const { lines, revealAtMs } = getAnalysisSchedule();
    lines.forEach(({ atMs, text }) => {
      schedule(() => setAnalysisText(text), atMs);
    });
    schedule(() => {
      setIsAnalyzing(false);
      onReveal();
    }, revealAtMs);
  };

  const resetAnalysis = () => {
    clearTimers(timersRef.current);
    setIsAnalyzing(false);
    setAnalysisText(INITIAL_ANALYSIS_TEXT);
  };

  return { isAnalyzing, analysisText, startAnalysis, resetAnalysis };
};
