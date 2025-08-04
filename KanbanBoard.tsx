
import React from 'react';
import { Order, OrderStatus, AIProgressReport } from '../types';
import { KANBAN_COLUMNS } from '../constants';
import KanbanColumn from './KanbanColumn';

interface KanbanBoardProps {
  orders: Order[];
  onEditOrder: (order: Order) => void;
  onViewDetails: (order: Order) => void;
  onOpenProgressModal: (order: Order) => void;
  onDeleteOrder: (orderId: number) => void;
  onUpdateStatus: (orderId: number, newStatus: OrderStatus) => void;
  onGenerateReport: (order: Order) => Promise<AIProgressReport | null>;
}

const KanbanBoard: React.FC<KanbanBoardProps> = (props) => {
  const { orders, onEditOrder, onViewDetails, onOpenProgressModal, onDeleteOrder, onUpdateStatus, onGenerateReport } = props;
  
  return (
    <div className="w-full max-w-7xl flex flex-col space-y-10">
      {KANBAN_COLUMNS.map(({ title, status }) => (
        <KanbanColumn
          key={status}
          status={status}
          title={title}
          orders={orders.filter(order => order.status === status)}
          onEditOrder={onEditOrder}
          onViewDetails={onViewDetails}
          onOpenProgressModal={onOpenProgressModal}
          onDeleteOrder={onDeleteOrder}
          onUpdateStatus={onUpdateStatus}
          onGenerateReport={onGenerateReport}
        />
      ))}
    </div>
  );
};

export default KanbanBoard;