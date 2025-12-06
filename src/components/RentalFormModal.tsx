import React, { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, User, Phone, Mail, MapPin, CheckCircle, Loader } from 'lucide-react';
import { Vehicle } from '../types';
import { formatWhatsAppMessage } from '../utils/whatsapp';
import { RentalIntegrationService } from '../services/rentalIntegrationService';
import { LocationService, PickupLocation } from '../services/locationService';

interface RentalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle | null;
  userEmail?: string;
}

export const RentalFormModal: React.FC<RentalFormModalProps> = ({
  isOpen,
  onClose,
  vehicle,
  userEmail
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: userEmail || '',
    pickupDate: '',
    returnDate: '',
    pickupLocation: '',
    paymentMethod: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locations, setLocations] = useState<PickupLocation[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadLocations();
      setSuccess(false);
    }
  }, [isOpen]);

  const loadLocations = async () => {
    setLoadingLocations(true);
    try {
      const activeLocations = await LocationService.getActiveLocations();
      setLocations(activeLocations);
    } catch (error) {
      console.error('Erro ao carregar locais:', error);
    } finally {
      setLoadingLocations(false);
    }
  };

  if (!isOpen || !vehicle) return null;

  const calculateDays = () => {
    if (formData.pickupDate && formData.returnDate) {
      const pickup = new Date(formData.pickupDate);
      const returnDate = new Date(formData.returnDate);
      const diffTime = Math.abs(returnDate.getTime() - pickup.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays || 1;
    }
    return 1;
  };

  const calculateTotal = () => {
    return vehicle.daily_rate * calculateDays();
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Telefone é obrigatório';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.pickupLocation) {
      newErrors.pickupLocation = 'Local de retirada é obrigatório';
    }

    if (!formData.pickupDate) {
      newErrors.pickupDate = 'Data de retirada é obrigatória';
    }

    if (!formData.returnDate) {
      newErrors.returnDate = 'Data de devolução é obrigatória';
    }

    if (formData.pickupDate && formData.returnDate) {
      const pickup = new Date(formData.pickupDate);
      const returnDate = new Date(formData.returnDate);
      if (returnDate <= pickup) {
        newErrors.returnDate = 'Data de devolução deve ser após a retirada';
      }
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Forma de pagamento é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      console.log('🚀 [SITE] Iniciando criação de locação:', {
        vehicle: `${vehicle.brand} ${vehicle.model}`,
        vehicleId: vehicle.id,
        customer: formData.name,
        email: formData.email
      });

      const result = await RentalIntegrationService.createCompleteRental(vehicle, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        pickupDate: formData.pickupDate,
        returnDate: formData.returnDate,
        pickupLocation: formData.pickupLocation,
        paymentMethod: formData.paymentMethod as any
      });

      console.log('📊 [SITE] Resultado da criação:', result);

      if (result.success) {
        console.log('✅ [SITE] Locação criada com sucesso!', {
          customerId: result.customer.id,
          rentalId: result.rental.id,
          paymentId: result.payment.id
        });
        setSuccess(true);

        setTimeout(() => {
          console.log('🔄 [SITE] Fechando modal e limpando formulário');
          onClose();
          setSuccess(false);
          setFormData({
            name: '',
            phone: '',
            email: userEmail || '',
            pickupDate: '',
            returnDate: '',
            pickupLocation: '',
            paymentMethod: ''
          });
        }, 2000);
      } else {
        console.error('❌ [SITE] Erro ao criar locação:', result.error);
        alert(`Erro ao processar locação: ${result.error || 'Erro desconhecido'}`);
      }
    } catch (error: any) {
      console.error('❌ [SITE] Erro inesperado ao criar locação:', error);
      console.error('Stack trace:', error.stack);
      alert(`Erro inesperado: ${error.message || 'Tente novamente'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    if (!validateForm()) {
      return;
    }

    const days = calculateDays();
    const total = calculateTotal();

    const whatsappNumber = '5521999504512';
    const message = formatWhatsAppMessage({
      vehicle,
      customerName: formData.name,
      customerPhone: formData.phone,
      customerEmail: formData.email,
      pickupDate: formData.pickupDate,
      returnDate: formData.returnDate,
      paymentMethod: formData.paymentMethod,
      days,
      total
    });

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full my-4 sm:my-8 max-h-[95vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-200 z-10 p-4 sm:p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Finalizar Locação</h2>
            <button
              onClick={onClose}
              className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="h-6 w-6 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-200 rounded-xl p-4 mb-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-2 text-sm sm:text-base">Veículo Selecionado</h3>
            <p className="text-base sm:text-lg text-gray-900 font-semibold">
              {vehicle.brand} {vehicle.model} - {vehicle.year}
            </p>
            <p className="text-xs sm:text-sm text-gray-600">{vehicle.category} • {vehicle.color}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 sm:space-y-5 mb-6">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Digite seu nome completo"
                />
                {errors.name && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" />
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                      errors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="(21) 99999-9999"
                  />
                  {errors.phone && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="seu@email.com"
                  />
                  {errors.email && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Local de Retirada *
                </label>
                {loadingLocations ? (
                  <div className="w-full px-3 sm:px-4 py-3 border-2 border-gray-300 rounded-xl bg-gray-50 text-gray-500 text-sm sm:text-base flex items-center">
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Carregando locais...
                  </div>
                ) : (
                  <select
                    value={formData.pickupLocation}
                    onChange={(e) => handleInputChange('pickupLocation', e.target.value)}
                    className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                      errors.pickupLocation ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Selecione o local de retirada</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.name}>
                        {location.name} - {location.city}/{location.state}
                      </option>
                    ))}
                  </select>
                )}
                {errors.pickupLocation && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.pickupLocation}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Data de Retirada *
                  </label>
                  <input
                    type="date"
                    value={formData.pickupDate}
                    onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                      errors.pickupDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.pickupDate && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.pickupDate}</p>}
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Data de Devolução *
                  </label>
                  <input
                    type="date"
                    value={formData.returnDate}
                    onChange={(e) => handleInputChange('returnDate', e.target.value)}
                    min={formData.pickupDate || new Date().toISOString().split('T')[0]}
                    className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                      errors.returnDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.returnDate && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.returnDate}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 inline mr-1" />
                  Forma de Pagamento *
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  className={`w-full px-3 sm:px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all text-sm sm:text-base ${
                    errors.paymentMethod ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Selecione a forma de pagamento</option>
                  <option value="pix">💳 PIX</option>
                  <option value="dinheiro">💵 Dinheiro</option>
                  <option value="cartao_credito">💳 Cartão de Crédito</option>
                  <option value="cartao_debito">💳 Cartão de Débito</option>
                  <option value="transferencia">🏦 Transferência Bancária</option>
                </select>
                {errors.paymentMethod && <p className="text-red-500 text-xs sm:text-sm mt-1.5">{errors.paymentMethod}</p>}
              </div>
            </div>

            {formData.pickupDate && formData.returnDate && (
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-2xl p-4 sm:p-6 mb-6 shadow-lg">
                <div className="flex justify-between items-center mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base text-gray-700">Diárias:</span>
                  <span className="text-sm sm:text-base font-bold text-gray-900">{calculateDays()} dia(s)</span>
                </div>
                <div className="flex justify-between items-center mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base text-gray-700">Valor da Diária:</span>
                  <span className="text-sm sm:text-base font-bold text-gray-900">R$ {vehicle.daily_rate.toFixed(2)}</span>
                </div>
                <div className="border-t-2 border-yellow-300 pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-base sm:text-lg font-black text-gray-900">Total:</span>
                    <span className="text-2xl sm:text-3xl font-black text-yellow-600">
                      R$ {calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {success ? (
              <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-4 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                <div>
                  <p className="text-green-800 font-bold text-lg">Locação Confirmada!</p>
                  <p className="text-green-700 text-sm">Sua reserva foi registrada com sucesso.</p>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 sm:py-5 rounded-xl font-bold text-base sm:text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center group mb-3"
                >
                  {submitting ? (
                    <>
                      <Loader className="w-5 h-5 sm:w-6 sm:h-6 mr-2 animate-spin" />
                      <span>Processando...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 mr-2 group-hover:scale-110 transition-transform duration-300" />
                      <span>Confirmar Reserva</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsApp}
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 sm:py-4 rounded-xl font-semibold text-sm sm:text-base transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center group"
                >
                  <Phone className="w-4 h-4 sm:w-5 sm:h-5 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Ou Enviar para WhatsApp</span>
                </button>

                <p className="text-center text-xs sm:text-sm text-gray-500 mt-4 px-4">
                  Clique em "Confirmar Reserva" para salvar a locação automaticamente no sistema
                </p>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
