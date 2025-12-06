import React, { useState, useEffect } from 'react';
import {
  Car,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Calendar,
  Fuel,
  Users,
  DollarSign,
  Loader
} from 'lucide-react';
import { Vehicle } from '../../types';
import { VehicleService } from '../../services/vehicleService';
import { VehicleFormModal } from './VehicleFormModal';
import { ConfirmationModal } from './ConfirmationModal';
import { NotificationToast } from './NotificationToast';

export const VehicleManagement: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'unavailable'>('all');
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({ show: false, message: '', type: 'success' });

  useEffect(() => {
    loadVehicles();
  }, []);

  useEffect(() => {
    filterVehicles();
  }, [vehicles, searchTerm, filterStatus]);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const data = await VehicleService.getAll();
      setVehicles(data);
    } catch (error) {
      console.error('Error loading vehicles:', error);
      showNotification('Erro ao carregar veículos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterVehicles = () => {
    let filtered = [...vehicles];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        v =>
          v.brand.toLowerCase().includes(term) ||
          v.model.toLowerCase().includes(term) ||
          v.license_plate.toLowerCase().includes(term) ||
          v.category.toLowerCase().includes(term)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(v =>
        filterStatus === 'available' ? v.available : !v.available
      );
    }

    setFilteredVehicles(filtered);
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    setNotification({ show: true, message, type });
  };

  const handleCreateVehicle = () => {
    setSelectedVehicle(null);
    setFormMode('create');
    setShowFormModal(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setFormMode('edit');
    setShowFormModal(true);
  };

  const handleDeleteClick = (vehicle: Vehicle) => {
    setVehicleToDelete(vehicle);
    setShowDeleteModal(true);
  };

  const handleSubmitForm = async (vehicleData: Partial<Vehicle>) => {
    try {
      let createdOrUpdatedVehicle;

      if (formMode === 'create') {
        createdOrUpdatedVehicle = await VehicleService.create(vehicleData as any);
        showNotification('Veículo cadastrado com sucesso!', 'success');
      } else if (selectedVehicle) {
        createdOrUpdatedVehicle = await VehicleService.update(selectedVehicle.id, vehicleData);
        showNotification('Veículo atualizado com sucesso!', 'success');
      }

      await loadVehicles();
      setShowFormModal(false);

      return createdOrUpdatedVehicle;
    } catch (error: any) {
      console.error('Error submitting vehicle:', error);
      if (error.message?.includes('duplicate key') || error.message?.includes('unique')) {
        showNotification('Erro: Placa já cadastrada no sistema', 'error');
      } else {
        showNotification('Erro ao salvar veículo. Tente novamente.', 'error');
      }
      throw error;
    }
  };

  const handleConfirmDelete = async () => {
    if (!vehicleToDelete) return;

    try {
      await VehicleService.delete(vehicleToDelete.id);
      showNotification('Veículo excluído com sucesso!', 'success');
      await loadVehicles();
      setShowDeleteModal(false);
      setVehicleToDelete(null);
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      showNotification('Erro ao excluir veículo. Tente novamente.', 'error');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="h-8 w-8 animate-spin text-yellow-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-black">Gestão de Veículos</h1>
          <p className="text-gray-600 mt-1">Gerencie a frota de veículos disponíveis</p>
        </div>
        <button
          onClick={handleCreateVehicle}
          className="flex items-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-3 rounded-lg font-semibold transition-colors shadow-lg hover:shadow-xl"
        >
          <Plus className="h-5 w-5" />
          <span>Novo Veículo</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total de Veículos</p>
              <p className="text-2xl font-bold text-black">{vehicles.length}</p>
            </div>
            <Car className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Disponíveis</p>
              <p className="text-2xl font-bold text-black">
                {vehicles.filter(v => v.available).length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Indisponíveis</p>
              <p className="text-2xl font-bold text-black">
                {vehicles.filter(v => !v.available).length}
              </p>
            </div>
            <XCircle className="h-8 w-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por marca, modelo, placa ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-600" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            >
              <option value="all">Todos</option>
              <option value="available">Disponíveis</option>
              <option value="unavailable">Indisponíveis</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vehicles Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <Car className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {searchTerm || filterStatus !== 'all'
              ? 'Nenhum veículo encontrado com os filtros aplicados'
              : 'Nenhum veículo cadastrado. Clique em "Novo Veículo" para começar.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              {/* Vehicle Image */}
              <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center relative">
                {vehicle.image_url ? (
                  <img
                    src={vehicle.image_url}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Car className="h-20 w-20 text-gray-400" />
                )}
                <div className="absolute top-2 right-2">
                  {vehicle.available ? (
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Disponível
                    </span>
                  ) : (
                    <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Indisponível
                    </span>
                  )}
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="p-4">
                <h3 className="text-xl font-bold text-black mb-1">
                  {vehicle.brand} {vehicle.model}
                </h3>
                <p className="text-gray-600 text-sm mb-3">{vehicle.category}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Ano: {vehicle.year}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Fuel className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>{vehicle.fuel} • {vehicle.transmission}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>{vehicle.seats} assentos</span>
                  </div>
                  <div className="flex items-center text-sm font-semibold text-black">
                    <DollarSign className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>{formatCurrency(vehicle.daily_rate)}/dia</span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 mb-3">
                  Placa: <span className="font-mono font-semibold">{vehicle.license_plate}</span>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditVehicle(vehicle)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                    <span>Editar</span>
                  </button>
                  <button
                    onClick={() => handleDeleteClick(vehicle)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Excluir</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <VehicleFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSubmit={handleSubmitForm}
        vehicle={selectedVehicle}
        mode={formMode}
      />

      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Excluir Veículo"
        message={
          vehicleToDelete
            ? `Tem certeza que deseja excluir o veículo ${vehicleToDelete.brand} ${vehicleToDelete.model} (${vehicleToDelete.license_plate})? Esta ação não pode ser desfeita.`
            : ''
        }
        confirmText="Excluir"
        confirmButtonClass="bg-red-500 hover:bg-red-600"
      />

      <NotificationToast
        show={notification.show}
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ ...notification, show: false })}
      />
    </div>
  );
};
