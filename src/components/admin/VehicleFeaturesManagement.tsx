import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, CheckCircle, XCircle, Loader } from 'lucide-react';
import { VehicleFeature, VehicleFeatureService } from '../../services/vehicleFeatureService';
import { ConfirmationModal } from './ConfirmationModal';
import { NotificationToast } from './NotificationToast';

export const VehicleFeaturesManagement: React.FC = () => {
  const [features, setFeatures] = useState<VehicleFeature[]>([]);
  const [filteredFeatures, setFilteredFeatures] = useState<VehicleFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<VehicleFeature | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [featureToDelete, setFeatureToDelete] = useState<VehicleFeature | null>(null);
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({ show: false, message: '', type: 'success' });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    active: true,
    display_order: 0
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadFeatures();
  }, []);

  useEffect(() => {
    filterFeatures();
  }, [features, searchTerm]);

  const loadFeatures = async () => {
    try {
      setLoading(true);
      const data = await VehicleFeatureService.getAll();
      setFeatures(data);
    } catch (error) {
      console.error('Error loading features:', error);
      showNotification('Erro ao carregar características', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterFeatures = () => {
    if (!searchTerm) {
      setFilteredFeatures(features);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = features.filter(f =>
      f.name.toLowerCase().includes(term) ||
      f.description?.toLowerCase().includes(term)
    );
    setFilteredFeatures(filtered);
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    setNotification({ show: true, message, type });
  };

  const handleCreate = () => {
    setSelectedFeature(null);
    setFormMode('create');
    setFormData({
      name: '',
      description: '',
      active: true,
      display_order: features.length + 1
    });
    setFormErrors({});
    setShowFormModal(true);
  };

  const handleEdit = (feature: VehicleFeature) => {
    setSelectedFeature(feature);
    setFormMode('edit');
    setFormData({
      name: feature.name,
      description: feature.description || '',
      active: feature.active,
      display_order: feature.display_order
    });
    setFormErrors({});
    setShowFormModal(true);
  };

  const handleDeleteClick = (feature: VehicleFeature) => {
    setFeatureToDelete(feature);
    setShowDeleteModal(true);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Nome é obrigatório';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (formMode === 'create') {
        await VehicleFeatureService.create(formData);
        showNotification('Característica criada com sucesso!', 'success');
      } else if (selectedFeature) {
        await VehicleFeatureService.update(selectedFeature.id, formData);
        showNotification('Característica atualizada com sucesso!', 'success');
      }
      await loadFeatures();
      setShowFormModal(false);
    } catch (error: any) {
      console.error('Error submitting feature:', error);
      if (error.message?.includes('duplicate key') || error.message?.includes('unique')) {
        showNotification('Erro: Característica já existe', 'error');
      } else {
        showNotification('Erro ao salvar característica', 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!featureToDelete) return;

    try {
      await VehicleFeatureService.delete(featureToDelete.id);
      showNotification('Característica excluída com sucesso!', 'success');
      await loadFeatures();
      setShowDeleteModal(false);
    } catch (error) {
      console.error('Error deleting feature:', error);
      showNotification('Erro ao excluir característica', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Características de Veículos</h2>
        <button
          onClick={handleCreate}
          className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Nova Característica</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar características..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin text-yellow-500" />
          </div>
        ) : filteredFeatures.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Nenhuma característica encontrada</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Descrição</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Ordem</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeatures.map((feature) => (
                  <tr key={feature.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <span className="font-medium text-gray-900">{feature.name}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-gray-600 text-sm">{feature.description || '-'}</span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {feature.active ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Ativa
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 mr-1" />
                          Inativa
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="text-gray-600">{feature.display_order}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleEdit(feature)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(feature)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showFormModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-black p-6 rounded-t-2xl">
              <h2 className="text-2xl font-bold">
                {formMode === 'create' ? 'Nova Característica' : 'Editar Característica'}
              </h2>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    formErrors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Ex: Ar Condicionado"
                />
                {formErrors.name && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  rows={3}
                  placeholder="Descrição opcional da característica"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ordem de Exibição
                </label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  min="0"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="h-5 w-5 text-yellow-500 focus:ring-yellow-500 border-gray-300 rounded"
                />
                <label htmlFor="active" className="ml-3 text-sm font-medium text-gray-700">
                  Característica ativa
                </label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black rounded-lg font-semibold transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <Loader className="animate-spin h-5 w-5 mr-2" />
                      Salvando...
                    </span>
                  ) : (
                    formMode === 'create' ? 'Criar' : 'Salvar'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Excluir Característica"
        message={`Tem certeza que deseja excluir a característica "${featureToDelete?.name}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        confirmButtonClass="bg-red-500 hover:bg-red-600 text-white"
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
