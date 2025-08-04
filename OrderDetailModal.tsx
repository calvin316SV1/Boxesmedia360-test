import React, { useState, useEffect } from 'react';
import { Order, ProductionLogEntry, ServiceType } from '../types';
import { XIcon, SparklesIcon, CalendarIcon, MoneyIcon, BriefcaseIcon, ClipboardListIcon, MessageSquareIcon, PencilIcon, SaveIcon } from './icons/Icons';

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onAddLog: (orderId: number, note: string) => void;
  onSave: (order: Order) => void;
}

const DetailItem: React.FC<{ icon: React.ReactNode; label: string; value: string | React.ReactNode; }> = ({ icon, label, value }) => (
    <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 text-indigo-400 mt-1">{icon}</div>
        <div>
            <p className="text-sm font-semibold text-gray-400">{label}</p>
            <p className="text-base text-white whitespace-pre-wrap">{value}</p>
        </div>
    </div>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2 ${
            active 
            ? 'text-[#00f5c3] border-[#00f5c3]' 
            : 'text-gray-400 border-transparent hover:text-white'
        }`}
    >
        {children}
    </button>
);


const OrderDetailModal: React.FC<OrderDetailModalProps> = ({ isOpen, onClose, order, onAddLog, onSave }) => {
  const [activeTab, setActiveTab] = useState<'plan' | 'log'>('log');
  const [newLogNote, setNewLogNote] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editableData, setEditableData] = useState<Order>(order);

  useEffect(() => {
    setEditableData(order);
    if (!isEditing) {
        // If the parent component sends a new order object while we are not editing, update the view
        setEditableData(order);
    }
  }, [order, isEditing]);

  if (!isOpen) return null;
  
  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLogNote.trim()) {
        onAddLog(order.id, newLogNote.trim());
        setNewLogNote('');
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // If canceling, reset data to original order
      setEditableData(order);
    }
    setIsEditing(!isEditing);
  };
  
  const handleSave = () => {
    onSave(editableData);
    setIsEditing(false);
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditableData(prev => ({ ...prev, [name]: name === 'amount' ? parseFloat(value) || 0 : value }));
  };
  
  const toInputDate = (dateString: string) => dateString ? new Date(dateString).toISOString().split('T')[0] : '';
  const formatDate = (dateString: string) => dateString ? new Date(dateString).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#10101c] border border-gray-700/80 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex-shrink-0 flex justify-between items-center p-6 border-b border-gray-800">
          <div>
            <h2 className="text-2xl font-bold font-orbitron text-white">{order.projectName}</h2>
            <p className="text-gray-400">{order.clientName} - ID: {order.projectId}</p>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={handleEditToggle} title={isEditing ? "Cancelar Edición" : "Editar Pedido"} className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-800">
                {isEditing ? <XIcon className="w-5 h-5"/> : <PencilIcon className="w-5 h-5" />}
            </button>
            <button onClick={onClose} title="Cerrar" className="text-gray-400 hover:text-white transition-colors"><XIcon className="w-6 h-6"/></button>
          </div>
        </div>

        <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
          {/* Details Section */}
          <div className="w-full md:w-1/3 flex flex-col p-6 space-y-6 border-r border-gray-800 overflow-y-auto">
            <h3 className="text-lg font-bold text-fuchsia-400">Detalles del Pedido</h3>
            
            {isEditing ? (
              <>
                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-400">Tipo de Servicio</label>
                    <select name="serviceType" value={editableData.serviceType} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        {Object.values(ServiceType).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                 <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-400">Monto</label>
                    <input type="number" name="amount" value={editableData.amount} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-400">Fecha de Recepción</label>
                    <input type="date" name="receptionDate" value={toInputDate(editableData.receptionDate)} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-400">Fecha de Entrega</label>
                    <input type="date" name="deliveryDate" value={toInputDate(editableData.deliveryDate)} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-400">Descripción</label>
                    <textarea name="description" value={editableData.description} onChange={handleChange} rows={5} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </>
            ) : (
              <>
                <DetailItem icon={<BriefcaseIcon className="w-5 h-5"/>} label="Tipo de Servicio" value={order.serviceType} />
                <DetailItem icon={<MoneyIcon className="w-5 h-5"/>} label="Monto" value={`$${order.amount.toLocaleString()}`} />
                <DetailItem icon={<CalendarIcon className="w-5 h-5"/>} label="Fecha de Recepción" value={formatDate(order.receptionDate)} />
                <DetailItem icon={<CalendarIcon className="w-5 h-5"/>} label="Fecha de Entrega" value={formatDate(order.deliveryDate)} />
                <DetailItem icon={<MessageSquareIcon className="w-5 h-5"/>} label="Descripción" value={order.description} />
              </>
            )}
            
          </div>

          {/* AI Plan & Log Section */}
          <div className="w-full md:w-2/3 flex flex-col p-6 bg-black/20">
            <div className="flex-shrink-0 border-b border-gray-800">
                <TabButton active={activeTab === 'log'} onClick={() => setActiveTab('log')}>Bitácora de Producción</TabButton>
                <TabButton active={activeTab === 'plan'} onClick={() => setActiveTab('plan')}>Plan de Proyecto IA</TabButton>
            </div>
            
            <div className="flex-grow overflow-y-auto py-4 space-y-4 text-sm">
              {activeTab === 'plan' && (
                order.aiProjectPlan ? (
                  <>
                    <div className="p-3 bg-gray-900/50 rounded-lg">
                        <h4 className="font-bold text-fuchsia-400 mb-2">Fases del Proyecto</h4>
                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                          {order.aiProjectPlan.phases.map((p, i) => <li key={i}><strong>{p.name} ({p.duration}):</strong> {p.description}</li>)}
                        </ul>
                    </div>
                     <div className="p-3 bg-gray-900/50 rounded-lg">
                        <h4 className="font-bold text-fuchsia-400 mb-2">Hitos Clave</h4>
                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                          {order.aiProjectPlan.milestones.map((m, i) => <li key={i}><strong>{m.name}:</strong> {m.description}</li>)}
                        </ul>
                    </div>
                    <div className="p-3 bg-gray-900/50 rounded-lg">
                        <h4 className="font-bold text-fuchsia-400 mb-2">Riesgos y Mitigación</h4>
                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                          {order.aiProjectPlan.risks.map((r, i) => <li key={i}><strong>{r.risk}:</strong> {r.mitigation}</li>)}
                        </ul>
                    </div>
                    <div className="p-3 bg-gray-900/50 rounded-lg">
                        <h4 className="font-bold text-fuchsia-400 mb-2">Sugerencias</h4>
                        <ul className="list-disc list-inside space-y-1 text-gray-300">
                          {order.aiProjectPlan.suggestions.map((s, i) => <li key={i}><strong>{s.type}:</strong> {s.suggestion}</li>)}
                        </ul>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-gray-500 pt-16">
                    <SparklesIcon className="w-12 h-12 mx-auto mb-2 opacity-30"/>
                    <p>No hay un plan de IA generado para este proyecto.</p>
                  </div>
                )
              )}

              {activeTab === 'log' && (
                <div className="flex flex-col h-full">
                    <div className="flex-grow overflow-y-auto pr-2">
                        {order.productionLog && order.productionLog.length > 0 ? (
                           <div className="relative pl-6 space-y-6 border-l-2 border-gray-700">
                             {order.productionLog.map((log, i) => (
                                <div key={i} className="relative">
                                    <div className="absolute -left-[35px] top-1 h-4 w-4 bg-indigo-500 rounded-full border-2 border-[#10101c]"></div>
                                    <p className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleString('es-ES')}</p>
                                    <p className="text-gray-200">{log.note}</p>
                                </div>
                             ))}
                           </div>
                        ) : (
                             <div className="text-center text-gray-500 pt-16">
                                <ClipboardListIcon className="w-12 h-12 mx-auto mb-2 opacity-30"/>
                                <p>No hay entradas en la bitácora. Añade la primera nota.</p>
                            </div>
                        )}
                    </div>
                    <form onSubmit={handleAddLogSubmit} className="flex-shrink-0 flex items-center space-x-2 pt-4 mt-4 border-t border-gray-800">
                        <textarea 
                            value={newLogNote}
                            onChange={(e) => setNewLogNote(e.target.value)}
                            placeholder="Añadir nota a la bitácora..."
                            rows={2}
                            className="flex-grow w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                        <button type="submit" className="px-4 py-2 font-bold text-black bg-indigo-500 rounded-md hover:bg-indigo-400 transition-colors self-end">Añadir</button>
                    </form>
                </div>
              )}
            </div>
          </div>
        </div>
        {isEditing && (
            <div className="flex-shrink-0 flex justify-end p-4 border-t border-gray-800 bg-gray-900/30">
                <button type="button" onClick={handleEditToggle} className="px-4 py-2 text-sm font-medium text-gray-300 bg-transparent rounded-md hover:bg-gray-800 transition-colors">Cancelar</button>
                <button type="button" onClick={handleSave} className="flex items-center space-x-2 px-6 py-2 ml-4 text-sm font-bold text-black bg-indigo-500 rounded-md hover:bg-indigo-400 transition-colors">
                    <SaveIcon className="w-5 h-5"/>
                    <span>Guardar Cambios</span>
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetailModal;