
import React, { useState, useMemo } from 'react';
import { Order, AIProgressReport } from '../types';
import { PencilIcon, TrashIcon, CalendarIcon, SparklesIcon, MoneyIcon, ChecklistIcon } from './icons/Icons';
import { differenceInDays } from 'date-fns';
import AIAssistantPopup from './AIAssistantPopup';

interface OrderCardProps {
  order: Order;
  onEdit: (order: Order) => void;
  onViewDetails: (order: Order) => void;
  onOpenProgressModal: (order: Order) => void;
  onDelete: (orderId: number) => void;
  onGenerateReport: (order: Order) => Promise<AIProgressReport | null>;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onEdit, onViewDetails, onOpenProgressModal, onDelete, onGenerateReport }) => {
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  
  const daysAgo = useMemo(() => {
      if(!order.receptionDate) return 0;
      return Math.max(0, differenceInDays(new Date(), new Date(order.receptionDate)));
  }, [order.receptionDate]);

  const progressPercentage = useMemo(() => {
      if (!order.progressSteps || order.progressSteps.length === 0) return 0;
      return order.progressSteps
          .filter(step => step.completed)
          .reduce((sum, step) => sum + step.weight, 0);
  }, [order.progressSteps]);
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('text/plain', order.id.toString());
    e.dataTransfer.setData('orderStatus', order.status);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleActionClick = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation(); 
    action();
  }

  const handleAssistantToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAIAssistantOpen(prev => !prev);
  }

  return (
    <div 
      draggable
      onClick={() => onViewDetails(order)}
      onDragStart={handleDragStart}
      className="relative bg-gray-900/50 border border-gray-700/80 rounded-xl p-4 shadow-lg hover:border-indigo-500 transition-all duration-300 cursor-pointer active:cursor-grabbing flex flex-col justify-between min-h-[150px]"
    >
      {isAIAssistantOpen && (
        <AIAssistantPopup 
            order={order}
            onGenerateReport={onGenerateReport}
            onClose={() => setIsAIAssistantOpen(false)}
        />
      )}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-lg text-white">{order.projectName}</h3>
          <p className="text-sm text-gray-400">{order.clientName}</p>
        </div>
        <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
          <button onClick={(e) => handleActionClick(e, () => onEdit(order))} className="text-gray-500 hover:text-white transition-colors p-1"><PencilIcon className="w-4 h-4" /></button>
          <button onClick={(e) => handleActionClick(e, () => onDelete(order.id))} className="text-gray-500 hover:text-red-500 transition-colors p-1"><TrashIcon className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="mt-4 flex justify-between items-end">
        <div className="flex items-center space-x-3 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <CalendarIcon className="w-4 h-4"/>
            <span>hace {daysAgo} día{daysAgo !== 1 ? 's' : ''}</span>
          </div>
          <button 
              onClick={(e) => handleActionClick(e, () => onOpenProgressModal(order))}
              className="flex items-center space-x-1 text-gray-400 hover:text-white transition-colors"
              title="Ver/Editar Progreso"
          >
              <ChecklistIcon className="w-4 h-4"/>
              <span className="font-semibold text-xs">{progressPercentage}%</span>
          </button>
        </div>
        <div className="flex items-center space-x-2">
            <button 
                onClick={handleAssistantToggle} 
                className="text-indigo-400 hover:text-indigo-300 transition-colors" 
                title="Analizar Progreso con IA"
            >
                <SparklesIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-1 text-lg font-bold text-[#00f5c3]">
              <MoneyIcon className="w-4 h-4 text-green-400" />
              <span>${order.amount.toLocaleString()}</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default OrderCard;