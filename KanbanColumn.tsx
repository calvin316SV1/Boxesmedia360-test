
import React from 'react';
import { Order, OrderStatus, AIProgressReport } from '../types';
import OrderCard from './OrderCard';

interface KanbanColumnProps {
  title: string;
  status: OrderStatus;
  orders: Order[];
  onEditOrder: (order: Order) => void;
  onViewDetails: (order: Order) => void;
  onOpenProgressModal: (order: Order) => void;
  onDeleteOrder: (orderId: number) => void;
  onUpdateStatus: (orderId: number, newStatus: OrderStatus) => void;
  onGenerateReport: (order: Order) => Promise<AIProgressReport | null>;
}

const KanbanColumn: React.FC<KanbanColumnProps> = (props) => {
  const { title, status, orders, onEditOrder, onViewDetails, onOpenProgressModal, onDeleteOrder, onUpdateStatus, onGenerateReport } = props;

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-gray-800/30', 'rounded-xl');
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('bg-gray-800/30', 'rounded-xl');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-gray-800/30', 'rounded-xl');
    const orderId = parseInt(e.dataTransfer.getData('text/plain'), 10);
    const orderBeingDragged = e.dataTransfer.getData('orderStatus');

    if (orderBeingDragged !== status) {
        onUpdateStatus(orderId, status);
    }
  };

  return (
    <div 
      className="flex flex-col w-full transition-colors duration-300 p-2"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragLeave={handleDragLeave}
    >
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-xl font-bold uppercase tracking-widest text-gray-400">{title}</h2>
        <span className="text-sm font-mono bg-gray-800 text-gray-400 rounded-full px-2.5 py-1">{orders.length}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {orders.map(order => (
          <OrderCard 
            key={order.id} 
            order={order} 
            onEdit={onEditOrder}
            onViewDetails={onViewDetails}
            onOpenProgressModal={onOpenProgressModal}
            onDelete={onDeleteOrder}
            onGenerateReport={onGenerateReport}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanColumn;