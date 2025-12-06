import React from 'react';
import { Car, Users, Gauge, Fuel, ArrowRight } from 'lucide-react';
import { Vehicle } from '../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect: (vehicle: Vehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onSelect }) => {
  return (
    <div className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 flex flex-col h-full">
      <div className="relative h-48 sm:h-52 md:h-56 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        {vehicle.image_url ? (
          <img
            src={vehicle.image_url}
            alt={`${vehicle.brand} ${vehicle.model}`}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            onError={(e) => {
              e.currentTarget.src = 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Car className="w-16 h-16 sm:w-20 sm:h-20 text-gray-300" />
          </div>
        )}
        <div className="absolute top-3 right-3 bg-yellow-500 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-lg backdrop-blur-sm">
          {vehicle.category}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-grow">
        <div className="mb-4">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 truncate">
            {vehicle.brand} {vehicle.model}
          </h3>
          <p className="text-sm sm:text-base text-gray-500">{vehicle.year} • {vehicle.color}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 flex-grow">
          <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg p-2">
            <Users className="w-4 h-4 mr-1.5 flex-shrink-0 text-yellow-600" />
            <span className="text-xs sm:text-sm font-medium truncate">{vehicle.seats} lugares</span>
          </div>
          <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg p-2">
            <Gauge className="w-4 h-4 mr-1.5 flex-shrink-0 text-yellow-600" />
            <span className="text-xs sm:text-sm font-medium truncate">{vehicle.transmission === 'manual' ? 'Manual' : 'Automático'}</span>
          </div>
          <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg p-2">
            <Fuel className="w-4 h-4 mr-1.5 flex-shrink-0 text-yellow-600" />
            <span className="text-xs sm:text-sm font-medium capitalize truncate">{vehicle.fuel}</span>
          </div>
          <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg p-2">
            <Car className="w-4 h-4 mr-1.5 flex-shrink-0 text-yellow-600" />
            <span className="text-xs sm:text-sm font-medium truncate">{vehicle.mileage.toLocaleString()} km</span>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 mt-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 mb-0.5">A partir de</p>
              <p className="text-2xl sm:text-3xl font-black text-gray-900">
                R$ <span className="text-yellow-600">{vehicle.daily_rate.toFixed(0)}</span>
              </p>
              <p className="text-xs text-gray-500">por dia</p>
            </div>
          </div>

          <button
            onClick={() => onSelect(vehicle)}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white py-3 sm:py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center group/button"
          >
            <span>Ver Detalhes</span>
            <ArrowRight className="w-5 h-5 ml-2 group-hover/button:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
      </div>
    </div>
  );
};
