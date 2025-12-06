import React, { useState, useEffect } from 'react';
import { X, Car, Users, Gauge, Fuel, CheckCircle, ArrowRight } from 'lucide-react';
import { Vehicle } from '../types';
import { VehicleImageService, VehicleImage } from '../services/vehicleImageService';

interface VehicleDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle | null;
  onRent: (vehicle: Vehicle) => void;
}

export const VehicleDetailsModal: React.FC<VehicleDetailsModalProps> = ({
  isOpen,
  onClose,
  vehicle,
  onRent
}) => {
  const [images, setImages] = useState<VehicleImage[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && vehicle) {
      loadVehicleImages();
    }
  }, [isOpen, vehicle]);

  const loadVehicleImages = async () => {
    if (!vehicle) return;

    setLoading(true);
    try {
      const vehicleImages = await VehicleImageService.getByVehicleId(vehicle.id);
      setImages(vehicleImages);
      setSelectedImageIndex(0);
    } catch (error) {
      console.error('Error loading vehicle images:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !vehicle) return null;

  const currentImage = images.length > 0 ? images[selectedImageIndex].image_url : vehicle.image_url;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-6xl w-full my-4 sm:my-8 max-h-[95vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-200 z-10 px-4 sm:px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 truncate pr-4">
            {vehicle.brand} {vehicle.model}
          </h2>
          <button
            onClick={onClose}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div>
              <div className="relative h-64 sm:h-72 md:h-80 lg:h-96 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden mb-4 shadow-lg">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Car className="w-20 h-20 sm:w-24 sm:h-24 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                  {vehicle.category}
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {images.map((img, index) => (
                    <button
                      key={img.id}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        selectedImageIndex === index
                          ? 'border-yellow-500 scale-105 shadow-md'
                          : 'border-gray-200 hover:border-yellow-300'
                      }`}
                    >
                      <img
                        src={img.image_url}
                        alt={`${vehicle.brand} ${vehicle.model} - ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <div className="mb-6">
                <p className="text-lg sm:text-xl text-gray-700 mb-1">
                  {vehicle.year} • {vehicle.color}
                </p>
                <p className="text-sm text-gray-500">Placa: {vehicle.license_plate}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
                <div className="flex items-center p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                  <Users className="w-5 h-5 mr-2 sm:mr-3 text-yellow-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Lugares</p>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">{vehicle.seats}</p>
                  </div>
                </div>

                <div className="flex items-center p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                  <Gauge className="w-5 h-5 mr-2 sm:mr-3 text-yellow-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Câmbio</p>
                    <p className="font-bold text-gray-900 text-sm sm:text-base truncate">
                      {vehicle.transmission === 'manual' ? 'Manual' : 'Automático'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                  <Fuel className="w-5 h-5 mr-2 sm:mr-3 text-yellow-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Combustível</p>
                    <p className="font-bold text-gray-900 text-sm sm:text-base capitalize">{vehicle.fuel}</p>
                  </div>
                </div>

                <div className="flex items-center p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                  <Car className="w-5 h-5 mr-2 sm:mr-3 text-yellow-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Km</p>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">{vehicle.mileage.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {vehicle.features && vehicle.features.length > 0 && (
                <div className="mb-6 bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-3 text-sm sm:text-base">Características</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {vehicle.features.map((feature, index) => (
                      <div key={index} className="flex items-center text-xs sm:text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 mr-2 text-green-500 flex-shrink-0" />
                        <span className="truncate">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto">
                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-2xl p-4 sm:p-6 mb-4 shadow-lg">
                  <p className="text-xs sm:text-sm text-gray-600 mb-1">Valor da Diária</p>
                  <div className="flex items-baseline">
                    <span className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900">
                      R$ <span className="text-yellow-600">{vehicle.daily_rate.toFixed(0)}</span>
                    </span>
                    <span className="text-sm sm:text-base text-gray-500 ml-2">/dia</span>
                  </div>
                </div>

                <button
                  onClick={() => onRent(vehicle)}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white py-4 sm:py-5 rounded-xl font-bold text-base sm:text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center group"
                >
                  <span>Alugar Este Veículo</span>
                  <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
