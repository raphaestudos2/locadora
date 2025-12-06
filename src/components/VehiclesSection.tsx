import React, { useEffect, useState } from 'react';
import { Car, AlertCircle } from 'lucide-react';
import { Vehicle } from '../types';
import { VehicleService } from '../services/vehicleService';
import { VehicleCard } from './VehicleCard';
import { VehicleDetailsModal } from './VehicleDetailsModal';
import { RentalFormModal } from './RentalFormModal';

export const VehiclesSection: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRentalModal, setShowRentalModal] = useState(false);

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const availableVehicles = await VehicleService.getAvailable();
      setVehicles(availableVehicles);
    } catch (err) {
      console.error('Error loading vehicles:', err);
      setError('Erro ao carregar veículos. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleSelect = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setShowDetailsModal(true);
  };

  const handleRentClick = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setShowDetailsModal(false);
    setShowRentalModal(true);
  };

  if (loading) {
    return (
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
            <p className="mt-4 text-sm sm:text-base text-gray-600">Carregando veículos disponíveis...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-sm sm:text-base text-red-600 mb-4">{error}</p>
            <button
              onClick={loadVehicles}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Tentar Novamente
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section id="vehicles" className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16">
            <div className="inline-block bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold mb-4 sm:mb-6 shadow-sm">
              Nossos Veículos
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-3 sm:mb-4">
              Escolha o Veículo Perfeito
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Oferecemos uma frota moderna e bem cuidada para sua viagem
            </p>
          </div>

          {vehicles.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <Car className="w-16 h-16 sm:w-20 sm:h-20 text-gray-400 mx-auto mb-4" />
              <p className="text-base sm:text-lg text-gray-600">
                Nenhum veículo disponível no momento.
              </p>
              <p className="text-sm sm:text-base text-gray-500 mt-2">
                Por favor, volte mais tarde ou entre em contato conosco.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {vehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onSelect={handleVehicleSelect}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <VehicleDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        vehicle={selectedVehicle}
        onRent={handleRentClick}
      />

      <RentalFormModal
        isOpen={showRentalModal}
        onClose={() => {
          setShowRentalModal(false);
          loadVehicles();
        }}
        vehicle={selectedVehicle}
      />
    </>
  );
};
