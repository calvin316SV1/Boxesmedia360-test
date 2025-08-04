
import React from 'react';
import { PlusIcon, DownloadIcon } from './icons/Icons';

interface HeaderProps {
  onAddNewOrder: () => void;
  onExport: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAddNewOrder, onExport }) => {
  return (
    <header className="flex-shrink-0 px-6 py-4 flex items-center justify-between border-b border-gray-800/50 bg-black/20 backdrop-blur-sm">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-br from-[#00f5c3] to-fuchsia-500 rounded-lg flex items-center justify-center">
            <p className="font-orbitron font-bold text-black text-xl">B</p>
        </div>
        <h1 className="text-2xl font-bold font-orbitron tracking-wider text-white">
          BOXESMEDIA<span className="text-[#00f5c3]">360</span>
        </h1>
      </div>
      <div className="flex items-center space-x-4">
        <button
          onClick={onExport}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800/50 rounded-md border border-gray-700 hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>Exportar</span>
        </button>
        <button
          onClick={onAddNewOrder}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-bold text-black bg-[#00f5c3] rounded-md hover:bg-opacity-80 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-[#00f5c3]"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Nuevo Pedido</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
