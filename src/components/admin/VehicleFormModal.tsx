import React, { useState, useEffect } from 'react';
import { X, Car, Calendar, Gauge, Fuel, Users, Palette, DollarSign, Hash, CheckCircle, Upload, Image as ImageIcon, CheckSquare, Square, Star, Trash2 } from 'lucide-react';
import { Vehicle } from '../../types';
import { ImageUploadService } from '../../services/imageUploadService';
import { VehicleImageService, VehicleImage } from '../../services/vehicleImageService';
import { VEHICLE_FEATURES } from '../../config/vehicleFeatures';
import { supabase } from '../../lib/supabase';

interface VehicleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (vehicleData: Partial<Vehicle>) => Promise<void>;
  vehicle?: Vehicle | null;
  mode: 'create' | 'edit';
}

export const VehicleFormModal: React.FC<VehicleFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  vehicle,
  mode
}) => {
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    license_plate: '',
    category: 'Sedan',
    transmission: 'Manual',
    fuel: 'Gasolina',
    seats: 5,
    daily_rate: 0,
    color: 'Prata',
    mileage: 0,
    features: [],
    available: true,
    image_url: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Multiple images state
  const [vehicleImages, setVehicleImages] = useState<VehicleImage[]>([]);
  const [imageInputs, setImageInputs] = useState<Array<{
    file: File | null;
    url: string;
    preview: string;
    useUrl: boolean;
  }>>([
    { file: null, url: '', preview: '', useUrl: false },
    { file: null, url: '', preview: '', useUrl: false },
    { file: null, url: '', preview: '', useUrl: false }
  ]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState<number>(0);

  useEffect(() => {
    const loadVehicleData = async () => {
      if (vehicle && mode === 'edit') {
        setFormData(vehicle);

        // Load existing images
        try {
          const images = await VehicleImageService.getByVehicleId(vehicle.id);
          setVehicleImages(images);

          // Populate image inputs with existing images
          const newInputs = [...imageInputs];
          images.forEach((img, idx) => {
            if (idx < 3) {
              newInputs[idx] = {
                file: null,
                url: img.image_url,
                preview: img.image_url,
                useUrl: true
              };
              if (img.is_primary) {
                setPrimaryImageIndex(idx);
              }
            }
          });
          setImageInputs(newInputs);
        } catch (error) {
          console.error('Error loading vehicle images:', error);
        }
      } else {
        setFormData({
          brand: '',
          model: '',
          year: new Date().getFullYear(),
          license_plate: '',
          category: 'Sedan',
          transmission: 'Manual',
          fuel: 'Gasolina',
          seats: 5,
          daily_rate: 0,
          color: 'Prata',
          mileage: 0,
          features: [],
          available: true,
          image_url: ''
        });
        setImageInputs([
          { file: null, url: '', preview: '', useUrl: false },
          { file: null, url: '', preview: '', useUrl: false },
          { file: null, url: '', preview: '', useUrl: false }
        ]);
        setPrimaryImageIndex(0);
        setVehicleImages([]);
      }
      setErrors({});
    };

    if (isOpen) {
      loadVehicleData();
    }
  }, [vehicle, mode, isOpen]);

  const preventScrollChange = (e: React.WheelEvent<HTMLInputElement>) => {
    e.currentTarget.blur();
  };

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case 'brand':
        return !value?.trim() ? 'Marca é obrigatória' : '';
      case 'model':
        return !value?.trim() ? 'Modelo é obrigatório' : '';
      case 'year':
        if (!value) return 'Ano é obrigatório';
        if (value < 1900) return 'Ano muito antigo';
        if (value > 2100) return 'Ano inválido';
        return '';
      case 'license_plate':
        if (!value?.trim()) return 'Placa é obrigatória';
        if (value.length < 7) return 'Placa deve ter pelo menos 7 caracteres';
        return '';
      case 'daily_rate':
        if (!value) return 'Diária é obrigatória';
        if (value <= 0) return 'Diária deve ser maior que zero';
        return '';
      case 'seats':
        if (!value) return 'Número de assentos é obrigatório';
        if (value < 1) return 'Mínimo 1 assento';
        if (value > 20) return 'Máximo 20 assentos';
        return '';
      case 'mileage':
        if (value < 0) return 'Quilometragem não pode ser negativa';
        return '';
      case 'color':
        return !value?.trim() ? 'Cor é obrigatória' : '';
      default:
        return '';
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    const error = validateField(field, value);
    setErrors(prev => ({
      ...prev,
      [field]: error
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.brand?.trim()) {
      newErrors.brand = 'Marca é obrigatória';
    }

    if (!formData.model?.trim()) {
      newErrors.model = 'Modelo é obrigatório';
    }

    if (!formData.year || formData.year < 1900 || formData.year > 2100) {
      newErrors.year = 'Ano inválido';
    }

    if (!formData.license_plate?.trim()) {
      newErrors.license_plate = 'Placa é obrigatória';
    }

    if (!formData.daily_rate || formData.daily_rate <= 0) {
      newErrors.daily_rate = 'Diária deve ser maior que zero';
    }

    if (!formData.seats || formData.seats < 1 || formData.seats > 20) {
      newErrors.seats = 'Número de assentos inválido';
    }

    if (formData.mileage && formData.mileage < 0) {
      newErrors.mileage = 'Quilometragem não pode ser negativa';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setUploadingImage(true);

    try {
      // Process and upload image files first
      const uploadedImages: Array<{ url: string; isPrimary: boolean; order: number }> = [];

      for (let i = 0; i < imageInputs.length; i++) {
        const input = imageInputs[i];

        if (!input.preview && !input.url) continue;

        let imageUrl = input.url;

        // Upload file if exists
        if (input.file) {
          try {
            imageUrl = await ImageUploadService.uploadVehicleImage(input.file);
          } catch (error) {
            console.error(`Error uploading image ${i + 1}:`, error);
            continue;
          }
        }

        if (imageUrl) {
          uploadedImages.push({
            url: imageUrl,
            isPrimary: i === primaryImageIndex,
            order: i + 1
          });
        }
      }

      // Set primary image as vehicle's image_url
      const primaryImage = uploadedImages.find(img => img.isPrimary) || uploadedImages[0];
      if (primaryImage) {
        formData.image_url = primaryImage.url;
      }

      // Save the vehicle and get the result
      const savedVehicle = await onSubmit(formData);

      // Get vehicle ID
      const vehicleId = savedVehicle?.id || vehicle?.id || formData.id;

      if (!vehicleId) {
        console.warn('No vehicle ID available for image upload');
        onClose();
        return;
      }

      // Save images to database
      if (uploadedImages.length > 0) {
        // Delete existing images if editing
        if (mode === 'edit') {
          await VehicleImageService.deleteByVehicleId(vehicleId);
        }

        // Create new image records
        for (const img of uploadedImages) {
          await VehicleImageService.create({
            vehicle_id: vehicleId,
            image_url: img.url,
            display_order: img.order,
            is_primary: img.isPrimary
          });
        }

        // Update vehicle's image_url field with the primary image
        const primaryImageUrl = uploadedImages.find(img => img.isPrimary)?.url || uploadedImages[0]?.url;
        if (primaryImageUrl) {
          await supabase
            .from('vehicles')
            .update({ image_url: primaryImageUrl })
            .eq('id', vehicleId);
        }
      }

      onClose();
    } catch (error: any) {
      console.error('Error submitting vehicle:', error);
      const errorMessage = error?.message || 'Erro ao salvar veículo';
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
      setUploadingImage(false);
    }
  };

  const handleImageFileSelect = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = ImageUploadService.validateImage(file);
    if (!validation.valid) {
      setErrors({ [`image${index}`]: validation.error || 'Erro ao selecionar imagem' });
      return;
    }

    setErrors({ ...errors, [`image${index}`]: '' });

    try {
      const preview = await ImageUploadService.createImagePreview(file);
      const newInputs = [...imageInputs];
      newInputs[index] = {
        file,
        url: '',
        preview,
        useUrl: false
      };
      setImageInputs(newInputs);
    } catch (error) {
      console.error('Error creating preview:', error);
    }
  };

  const handleImageUrlChange = (index: number, url: string) => {
    const newInputs = [...imageInputs];
    newInputs[index] = {
      file: null,
      url,
      preview: url,
      useUrl: true
    };
    setImageInputs(newInputs);
  };

  const handleRemoveImage = (index: number) => {
    const newInputs = [...imageInputs];
    newInputs[index] = {
      file: null,
      url: '',
      preview: '',
      useUrl: false
    };
    setImageInputs(newInputs);

    const fileInput = document.getElementById(`vehicle-image-${index}`) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }

    if (index === primaryImageIndex) {
      const nextAvailableIndex = imageInputs.findIndex((img, idx) =>
        idx !== index && (img.preview || img.url)
      );
      setPrimaryImageIndex(nextAvailableIndex >= 0 ? nextAvailableIndex : 0);
    }
  };

  const toggleInputMode = (index: number) => {
    const newInputs = [...imageInputs];
    newInputs[index] = {
      ...newInputs[index],
      useUrl: !newInputs[index].useUrl,
      file: null,
      url: '',
      preview: ''
    };
    setImageInputs(newInputs);
  };


  const toggleFeature = (feature: string) => {
    setFormData(prev => {
      const features = prev.features || [];
      if (features.includes(feature)) {
        return {
          ...prev,
          features: features.filter(f => f !== feature)
        };
      } else {
        return {
          ...prev,
          features: [...features, feature]
        };
      }
    });
  };

  const selectAllFeatures = () => {
    setFormData(prev => ({
      ...prev,
      features: [...VEHICLE_FEATURES]
    }));
  };

  const clearAllFeatures = () => {
    setFormData(prev => ({
      ...prev,
      features: []
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black p-6 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Car className="h-8 w-8" />
            <h2 className="text-2xl font-bold">
              {mode === 'create' ? 'Cadastrar Novo Veículo' : 'Editar Veículo'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-black hover:text-gray-700 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Car className="h-5 w-5 text-yellow-500" />
              <span>Informações Básicas</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marca *
                </label>
                <input
                  type="text"
                  value={formData.brand || ''}
                  onChange={(e) => handleInputChange('brand', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.brand ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Ex: Toyota, Honda, Ford"
                />
                {errors.brand && (
                  <p className="text-red-500 text-sm mt-1">{errors.brand}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Modelo *
                </label>
                <input
                  type="text"
                  value={formData.model || ''}
                  onChange={(e) => handleInputChange('model', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.model ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Ex: Corolla, Civic, Focus"
                />
                {errors.model && (
                  <p className="text-red-500 text-sm mt-1">{errors.model}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="inline h-4 w-4 mr-1" />
                  Ano *
                </label>
                <input
                  type="number"
                  value={formData.year || ''}
                  onChange={(e) => handleInputChange('year', parseInt(e.target.value))}
                  onWheel={preventScrollChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.year ? 'border-red-500' : 'border-gray-300'
                  }`}
                  min="1900"
                  max="2100"
                />
                {errors.year && (
                  <p className="text-red-500 text-sm mt-1">{errors.year}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Hash className="inline h-4 w-4 mr-1" />
                  Placa *
                </label>
                <input
                  type="text"
                  value={formData.license_plate || ''}
                  onChange={(e) => handleInputChange('license_plate', e.target.value.toUpperCase())}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.license_plate ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="ABC-1234"
                  maxLength={8}
                />
                {errors.license_plate && (
                  <p className="text-red-500 text-sm mt-1">{errors.license_plate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Palette className="inline h-4 w-4 mr-1" />
                  Cor
                </label>
                <input
                  type="text"
                  value={formData.color || ''}
                  onChange={(e) => handleInputChange('color', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="Ex: Prata, Preto, Branco"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Gauge className="inline h-4 w-4 mr-1" />
                  Quilometragem
                </label>
                <input
                  type="number"
                  value={formData.mileage || 0}
                  onChange={(e) => handleInputChange('mileage', parseInt(e.target.value) || 0)}
                  onWheel={preventScrollChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.mileage ? 'border-red-500' : 'border-gray-300'
                  }`}
                  min="0"
                />
                {errors.mileage && (
                  <p className="text-red-500 text-sm mt-1">{errors.mileage}</p>
                )}
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-yellow-500" />
              <span>Especificações</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <select
                  value={formData.category || 'Sedan'}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                >
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Hatch">Hatch</option>
                  <option value="Pickup">Pickup</option>
                  <option value="Van">Van</option>
                  <option value="Esportivo">Esportivo</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transmissão
                </label>
                <select
                  value={formData.transmission || 'Manual'}
                  onChange={(e) => handleInputChange('transmission', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                >
                  <option value="Manual">Manual</option>
                  <option value="Automático">Automático</option>
                  <option value="Automatizado">Automatizado</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Fuel className="inline h-4 w-4 mr-1" />
                  Combustível
                </label>
                <select
                  value={formData.fuel || 'Gasolina'}
                  onChange={(e) => handleInputChange('fuel', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                >
                  <option value="Gasolina">Gasolina</option>
                  <option value="Etanol">Etanol</option>
                  <option value="Flex">Flex</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Elétrico">Elétrico</option>
                  <option value="Híbrido">Híbrido</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Users className="inline h-4 w-4 mr-1" />
                  Número de Assentos *
                </label>
                <input
                  type="number"
                  value={formData.seats || 5}
                  onChange={(e) => handleInputChange('seats', parseInt(e.target.value) || 5)}
                  onWheel={preventScrollChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.seats ? 'border-red-500' : 'border-gray-300'
                  }`}
                  min="1"
                  max="20"
                />
                {errors.seats && (
                  <p className="text-red-500 text-sm mt-1">{errors.seats}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="inline h-4 w-4 mr-1" />
                  Diária (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.daily_rate || ''}
                  onChange={(e) => handleInputChange('daily_rate', parseFloat(e.target.value) || 0)}
                  onWheel={preventScrollChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 ${
                    errors.daily_rate ? 'border-red-500' : 'border-gray-300'
                  }`}
                  min="0"
                  placeholder="150.00"
                />
                {errors.daily_rate && (
                  <p className="text-red-500 text-sm mt-1">{errors.daily_rate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.available ? 'true' : 'false'}
                  onChange={(e) => handleInputChange('available', e.target.value === 'true')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                >
                  <option value="true">Disponível</option>
                  <option value="false">Indisponível</option>
                </select>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Características ({formData.features?.length || 0})
              </h3>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={selectAllFeatures}
                  className="px-4 py-2 text-sm bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                >
                  Selecionar Todos
                </button>
                <button
                  type="button"
                  onClick={clearAllFeatures}
                  className="px-4 py-2 text-sm bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                >
                  Limpar Todos
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto p-4 border border-gray-200 rounded-lg bg-gray-50">
              {VEHICLE_FEATURES.map((feature) => {
                const isSelected = formData.features?.includes(feature) || false;
                return (
                  <label
                    key={feature}
                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-yellow-100 border-2 border-yellow-500'
                        : 'bg-white border-2 border-gray-200 hover:border-yellow-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleFeature(feature)}
                      className="hidden"
                    />
                    {isSelected ? (
                      <CheckSquare className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                    ) : (
                      <Square className="h-5 w-5 text-gray-400 flex-shrink-0" />
                    )}
                    <span className={`text-sm ${isSelected ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
                      {feature}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Multiple Images Upload */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <ImageIcon className="h-5 w-5 text-yellow-500" />
                <span>Imagens do Veículo (até 3)</span>
              </h3>
              <p className="text-sm text-gray-600">
                {imageInputs.filter(img => img.preview || img.url).length} / 3 imagens
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {imageInputs.map((imageInput, index) => (
                <div key={index} className="space-y-3 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Imagem {index + 1}</span>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setPrimaryImageIndex(index)}
                        className={`p-1.5 rounded transition-colors ${
                          primaryImageIndex === index
                            ? 'bg-yellow-500 text-black'
                            : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                        }`}
                        title={primaryImageIndex === index ? 'Imagem Principal' : 'Marcar como Principal'}
                        disabled={!imageInput.preview && !imageInput.url}
                      >
                        <Star className="h-4 w-4" fill={primaryImageIndex === index ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleInputMode(index)}
                        className="text-xs text-yellow-600 hover:text-yellow-700 font-medium"
                        title={imageInput.useUrl ? 'Fazer Upload' : 'Usar Link'}
                      >
                        {imageInput.useUrl ? '📤' : '🔗'}
                      </button>
                    </div>
                  </div>

                  {/* Image Preview */}
                  {(imageInput.preview || imageInput.url) && (
                    <div className="relative w-full h-40 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={imageInput.preview || imageInput.url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Erro';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
                        title="Remover imagem"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      {primaryImageIndex === index && (
                        <div className="absolute top-2 left-2 bg-yellow-500 text-black px-2 py-1 rounded text-xs font-bold">
                          PRINCIPAL
                        </div>
                      )}
                    </div>
                  )}

                  {/* Input Mode */}
                  {!(imageInput.preview || imageInput.url) && (
                    <div className="space-y-2">
                      {imageInput.useUrl ? (
                        /* URL Input */
                        <>
                          <input
                            type="url"
                            value={imageInput.url}
                            onChange={(e) => handleImageUrlChange(index, e.target.value)}
                            placeholder="https://exemplo.com/imagem.jpg"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                          />
                          <p className="text-xs text-gray-500">
                            Cole o link da imagem
                          </p>
                        </>
                      ) : (
                        /* File Upload */
                        <>
                          <label
                            htmlFor={`vehicle-image-${index}`}
                            className="flex items-center justify-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors"
                          >
                            <Upload className="h-4 w-4" />
                            <span className="text-sm">Selecionar</span>
                          </label>
                          <input
                            id={`vehicle-image-${index}`}
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                            onChange={(e) => handleImageFileSelect(index, e)}
                            className="hidden"
                          />
                          <p className="text-xs text-gray-500 text-center">
                            JPEG, PNG, WEBP
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  {errors[`image${index}`] && (
                    <p className="text-red-500 text-xs">{errors[`image${index}`]}</p>
                  )}
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 italic">
              ⭐ A imagem marcada como "PRINCIPAL" será exibida nas listagens de veículos
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || uploadingImage}
              className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploadingImage ? 'Fazendo upload...' : isSubmitting ? 'Salvando...' : mode === 'create' ? 'Cadastrar Veículo' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
