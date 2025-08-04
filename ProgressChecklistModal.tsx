import React, { useState, useEffect, useMemo } from 'react';
import { Order, ProgressStep } from '../types';
import { XIcon, SaveIcon, ChecklistIcon } from './icons/Icons';

interface ProgressChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onSave: (orderId: number, newProgressSteps: ProgressStep[]) => void;
}

const ProgressChecklistModal: React.FC<ProgressChecklistModalProps> = ({ isOpen, onClose, order, onSave }) => {
  const [steps, setSteps] = useState<ProgressStep[]>([]);

  useEffect(() => {
    // Deep copy to avoid direct mutation of parent state
    setSteps(JSON.parse(JSON.stringify(order.progressSteps || [])));
  }, [order, isOpen]);

  const progressPercentage = useMemo(() => {
    return steps.filter(step => step.completed).reduce((sum, step) => sum + step.weight, 0);
  }, [steps]);

  if (!isOpen) return null;

  const handleStepChange = (stepId: number) => {
    setSteps(prevSteps =>
      prevSteps.map(step =>
        step.id === stepId ? { ...step, completed: !step.completed } : step
      )
    );
  };

  const handleSave = () => {
    onSave(order.id, steps);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#10101c] border border-gray-700/80 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex-shrink-0 flex justify-between items-center p-6 border-b border-gray-800">
          <div>
            <h2 className="text-2xl font-bold font-orbitron text-white flex items-center space-x-3">
              <ChecklistIcon className="w-7 h-7 text-[#00f5c3]" />
              <span>Checklist de Producción</span>
            </h2>
            <p className="text-gray-400">{order.projectName}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><XIcon className="w-6 h-6" /></button>
        </div>

        <div className="flex-grow p-6 overflow-y-auto">
            <div className="mb-6">
                <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-gray-300">Progreso Total</span>
                    <span className="font-bold text-[#00f5c3]">{progressPercentage}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                    <div 
                        className="h-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full transition-all duration-500" 
                        style={{ width: `${progressPercentage}%` }}>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
            {steps.map(step => (
                <div
                    key={step.id}
                    onClick={() => handleStepChange(step.id)}
                    className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-300 ${
                        step.completed
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-gray-800/50 border-gray-700 hover:border-indigo-500'
                    }`}
                >
                    <div className="flex-shrink-0">
                        <input
                            type="checkbox"
                            checked={step.completed}
                            readOnly
                            className="h-6 w-6 rounded bg-gray-900 border-gray-600 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
                        />
                    </div>
                    <div className="ml-4 flex-grow">
                        <p className={`font-semibold ${step.completed ? 'text-gray-300 line-through' : 'text-white'}`}>
                            {step.label}
                        </p>
                    </div>
                    <div className="ml-4 text-right">
                        <span className={`font-mono text-sm px-2 py-1 rounded-full ${step.completed ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                            +{step.weight}%
                        </span>
                    </div>
                </div>
            ))}
            </div>
        </div>

        <div className="flex-shrink-0 flex justify-end p-4 border-t border-gray-800 bg-gray-900/30">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-transparent rounded-md hover:bg-gray-800 transition-colors">Cancelar</button>
          <button type="button" onClick={handleSave} className="flex items-center space-x-2 px-6 py-2 ml-4 text-sm font-bold text-black bg-indigo-500 rounded-md hover:bg-indigo-400 transition-colors">
            <SaveIcon className="w-5 h-5" />
            <span>Guardar Progreso</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProgressChecklistModal;
