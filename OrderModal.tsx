
import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, AIProjectPlan, ServiceType } from '../types';
import { SparklesIcon, XIcon, LoaderIcon } from './icons/Icons';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (orderData: Omit<Order, 'id' | 'projectId' | 'progressSteps'>, isEditing: boolean) => void;
  orderToEdit: Order | null;
  onGeneratePlan: (projectName: string, description: string) => Promise<AIProjectPlan | null>;
}

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
    <input {...props} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
  </div>
);

const TextAreaField: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
    <textarea {...props} rows={4} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
  </div>
);

const SelectField: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }> = ({ label, children, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
      <select {...props} className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
        {children}
      </select>
    </div>
);


const OrderModal: React.FC<OrderModalProps> = ({ isOpen, onClose, onSave, orderToEdit, onGeneratePlan }) => {
  const getInitialFormData = (): Omit<Order, 'id' | 'projectId' | 'progressSteps'> => ({
    projectName: '', clientName: '', receptionDate: new Date().toISOString().split('T')[0], deliveryDate: '', amount: 0, description: '', status: OrderStatus.NUEVO, serviceType: ServiceType.DIGITAL, productionLog: [], aiProjectPlan: null
  });

  const [formData, setFormData] = useState(getInitialFormData());
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
        if (orderToEdit) {
            setFormData({
              ...orderToEdit,
              receptionDate: orderToEdit.receptionDate ? new Date(orderToEdit.receptionDate).toISOString().split('T')[0] : '',
              deliveryDate: orderToEdit.deliveryDate ? new Date(orderToEdit.deliveryDate).toISOString().split('T')[0] : '',
            });
        } else {
            setFormData(getInitialFormData());
        }
    }
  }, [orderToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'amount' ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData, !!orderToEdit);
    onClose();
  };
  
  const handleGenerateClick = async () => {
    if (!formData.projectName || !formData.description) {
        alert("Por favor, introduce el nombre y la descripción del proyecto para generar el plan.");
        return;
    }
    setIsGenerating(true);
    const plan = await onGeneratePlan(formData.projectName, formData.description);
    if(plan) {
        setFormData(prev => ({...prev, aiProjectPlan: plan}));
    }
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#10101c] border border-gray-700/80 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex-shrink-0 flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-2xl font-bold font-orbitron text-white">{orderToEdit ? 'Editar Pedido' : 'Nuevo Pedido'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><XIcon className="w-6 h-6"/></button>
        </div>

        <div className="flex-grow flex overflow-hidden">
          {/* Form Section */}
          <div className="w-1/2 flex flex-col p-6 space-y-5 overflow-y-auto">
            <h3 className="text-lg font-bold text-fuchsia-400">Detalles del Proyecto</h3>
            <InputField label="Nombre del Proyecto" name="projectName" value={formData.projectName} onChange={handleChange} required />
            <InputField label="Nombre del Cliente" name="clientName" value={formData.clientName} onChange={handleChange} required />
            <TextAreaField label="Descripción del Proyecto" name="description" value={formData.description} onChange={handleChange} required />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="Monto del Proyecto ($)" name="amount" type="number" value={formData.amount} onChange={handleChange} />
              <SelectField label="Tipo de Servicio" name="serviceType" value={formData.serviceType} onChange={handleChange}>
                  {Object.values(ServiceType).map(s => <option key={s} value={s}>{s}</option>)}
              </SelectField>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectField label="Estado" name="status" value={formData.status} onChange={handleChange}>
                  {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </SelectField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="Fecha de Recepción" name="receptionDate" type="date" value={formData.receptionDate} onChange={handleChange} required />
              <InputField label="Fecha de Entrega" name="deliveryDate" type="date" value={formData.deliveryDate} onChange={handleChange} />
            </div>
          </div>

          {/* AI Plan Section */}
          <div className="w-1/2 flex flex-col p-6 border-l border-gray-800 bg-black/20">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#00f5c3]">Plan de Proyecto IA</h3>
              <button type="button" onClick={handleGenerateClick} disabled={isGenerating} className="flex items-center space-x-2 px-3 py-1.5 text-sm font-bold text-black bg-[#00f5c3] rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                {isGenerating ? <LoaderIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                <span>{isGenerating ? 'Generando...' : 'Generar Plan'}</span>
              </button>
            </div>
            <div className="flex-grow overflow-y-auto space-y-4 text-sm pr-2">
              {formData.aiProjectPlan ? (
                <>
                  <div className="p-3 bg-gray-900/50 rounded-lg">
                    <h4 className="font-bold text-fuchsia-400 mb-2">Fases del Proyecto</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-300">
                      {formData.aiProjectPlan.phases.map((p, i) => <li key={i}><strong>{p.name} ({p.duration}):</strong> {p.description}</li>)}
                    </ul>
                  </div>
                  <div className="p-3 bg-gray-900/50 rounded-lg">
                    <h4 className="font-bold text-fuchsia-400 mb-2">Hitos Clave</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-300">
                      {formData.aiProjectPlan.milestones.map((m, i) => <li key={i}><strong>{m.name}:</strong> {m.description}</li>)}
                    </ul>
                  </div>
                  <div className="p-3 bg-gray-900/50 rounded-lg">
                    <h4 className="font-bold text-fuchsia-400 mb-2">Riesgos y Mitigación</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-300">
                      {formData.aiProjectPlan.risks.map((r, i) => <li key={i}><strong>{r.risk}:</strong> {r.mitigation}</li>)}
                    </ul>
                  </div>
                   <div className="p-3 bg-gray-900/50 rounded-lg">
                    <h4 className="font-bold text-fuchsia-400 mb-2">Sugerencias</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-300">
                      {formData.aiProjectPlan.suggestions.map((s, i) => <li key={i}><strong>{s.type}:</strong> {s.suggestion}</li>)}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="text-center text-gray-500 pt-16">
                  <SparklesIcon className="w-12 h-12 mx-auto mb-2 opacity-30"/>
                  <p>Genere un plan de proyecto con IA para ver fases, riesgos y sugerencias aquí.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 flex justify-end p-4 border-t border-gray-800 bg-gray-900/30">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-transparent rounded-md hover:bg-gray-800 transition-colors">Cancelar</button>
          <button type="submit" onClick={handleSubmit} className="px-6 py-2 ml-4 text-sm font-bold text-black bg-indigo-500 rounded-md hover:bg-indigo-400 transition-colors">Guardar</button>
        </div>
      </div>
    </div>
  );
};

export default OrderModal;