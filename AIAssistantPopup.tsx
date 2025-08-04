
import React, { useState, useEffect } from 'react';
import { Order, AIProgressReport } from '../types';
import { LoaderIcon, XIcon, SparklesIcon } from './icons/Icons';

interface AIAssistantPopupProps {
  order: Order;
  onGenerateReport: (order: Order) => Promise<AIProgressReport | null>;
  onClose: () => void;
}

const AIAssistantPopup: React.FC<AIAssistantPopupProps> = ({ order, onGenerateReport, onClose }) => {
  const [report, setReport] = useState<AIProgressReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await onGenerateReport(order);
        if (result) {
          setReport(result);
        } else {
          setError('No se pudo generar el informe.');
        }
      } catch (e) {
        setError('Error al contactar la IA.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [order, onGenerateReport]);

  const getProgressColor = (percentage: number): string => {
      if (percentage >= 100) return 'bg-[#39ff14]'; // Neon Green
      if (percentage > 80) return 'bg-green-500';
      if (percentage > 50) return 'bg-yellow-500';
      if (percentage > 20) return 'bg-orange-500';
      return 'bg-red-500';
  };
  
  const progressPercentage = report?.progressPercentage ?? 0;
  const progressColor = getProgressColor(progressPercentage);
  const isCompleted = progressPercentage >= 100;

  return (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-80 p-4 bg-gray-900 border border-gray-700/80 rounded-xl shadow-2xl z-20 animate-fade-in-up">
      {/* Balloon Pointer */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-gray-700"></div>
      
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center space-x-2">
            <SparklesIcon className="w-5 h-5 text-indigo-400"/>
            <h4 className="font-bold text-white">Asistente de Progreso</h4>
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-white"><XIcon className="w-4 h-4"/></button>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center h-32">
          <LoaderIcon className="w-8 h-8 text-[#00f5c3] animate-spin"/>
          <p className="text-sm text-gray-400 mt-2">Analizando progreso...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="text-center text-red-400 p-2">{error}</div>
      )}

      {!isLoading && report && (
        <div className="space-y-4">
          <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="font-medium text-gray-300">Progreso del Proyecto</span>
                <span className="font-bold text-[#00f5c3]">{progressPercentage}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full ${progressColor} transition-all duration-500 ${isCompleted ? 'animate-neon-glow' : ''}`} 
                    style={{ width: `${progressPercentage}%` }}>
                  </div>
              </div>
          </div>
          <div className="text-sm text-gray-300 bg-gray-800/50 p-2 rounded-md">
            <p className="font-semibold text-fuchsia-400">Observación IA:</p>
            <p>{report.contextualObservation}</p>
          </div>
          <div>
            <blockquote className="text-gray-300 italic text-sm border-l-2 border-indigo-500 pl-3">
                "{report.motivationalQuote}"
            </blockquote>
            <p className="text-right text-xs text-gray-400 mt-1">- {report.quoteAuthor}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistantPopup;
