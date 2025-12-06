import { CustomerService } from './customerService';
import { RentalService } from './rentalService';
import { PaymentService, PaymentRecord } from './paymentService';
import { VehicleService } from './vehicleService';
import { Vehicle, Rental, Customer } from '../types';

export interface RentalFormData {
  name: string;
  email: string;
  phone: string;
  pickupDate: string;
  returnDate: string;
  pickupTime?: string;
  returnTime?: string;
  pickupLocation: string;
  paymentMethod: 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix' | 'transferencia' | 'boleto';
  notes?: string;
}

export interface RentalCreationResult {
  customer: Customer;
  rental: Rental;
  payment: PaymentRecord;
  success: boolean;
  error?: string;
}

export class RentalIntegrationService {
  static async createCompleteRental(
    vehicle: Vehicle,
    formData: RentalFormData
  ): Promise<RentalCreationResult> {
    console.log('🚀 Iniciando criação completa de locação:', { vehicle, formData });

    try {
      let customer = await CustomerService.findByEmail(formData.email);

      if (!customer) {
        console.log('👤 Cliente não encontrado, criando novo cliente...');
        customer = await CustomerService.create({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          cpf: '',
          cnh: '',
          address: '',
          status: 'ativo'
        });
        console.log('✅ Cliente criado:', customer.id);
      } else {
        console.log('✅ Cliente existente encontrado:', customer.id);
      }

      const days = this.calculateDays(formData.pickupDate, formData.returnDate);
      const totalAmount = vehicle.daily_rate * days;

      console.log('📅 Calculando valores:', {
        days,
        dailyRate: vehicle.daily_rate,
        totalAmount,
        vehicle: {
          id: vehicle.id,
          brand: vehicle.brand,
          model: vehicle.model
        }
      });

      const rentalNumber = this.generateRentalNumber();

      const rental: Omit<Rental, 'id'> = {
        customerId: customer.id,
        vehicleId: vehicle.id,
        pickupDate: formData.pickupDate,
        returnDate: formData.returnDate,
        pickupTime: formData.pickupTime || '09:00',
        returnTime: formData.returnTime || '18:00',
        pickupLocation: formData.pickupLocation,
        actualReturnDate: undefined,
        status: 'pending',
        totalAmount: totalAmount,
        paymentStatus: 'pending',
        notes: formData.notes,
        rentalNumber: rentalNumber
      } as any;

      console.log('🚗 Criando locação no banco de dados...');
      const createdRental = await RentalService.create(rental);
      console.log('✅ Locação criada:', createdRental.id);

      const payment: Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'> = {
        rentalId: createdRental.id,
        paymentType: 'pagamento',
        amount: totalAmount,
        paymentMethod: formData.paymentMethod,
        paymentDate: new Date().toISOString(),
        dueDate: formData.pickupDate,
        status: 'pendente',
        notes: `Pagamento referente à locação de ${vehicle.brand} ${vehicle.model}`
      };

      console.log('💰 Criando registro de pagamento...');
      const createdPayment = await PaymentService.create(payment);
      console.log('✅ Pagamento criado:', createdPayment.id);

      console.log('📦 Marcando veículo como indisponível...');
      await VehicleService.update(vehicle.id, { available: false });
      console.log('✅ Veículo marcado como indisponível');

      console.log('🎉 Locação completa criada com sucesso!');

      return {
        customer,
        rental: createdRental,
        payment: createdPayment,
        success: true
      };

    } catch (error: any) {
      console.error('❌ Erro ao criar locação completa:', error);
      return {
        customer: {} as Customer,
        rental: {} as Rental,
        payment: {} as PaymentRecord,
        success: false,
        error: error.message || 'Erro desconhecido ao processar a locação'
      };
    }
  }

  private static calculateDays(pickupDate: string, returnDate: string): number {
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const diffTime = Math.abs(returnD.getTime() - pickup.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  }

  private static generateRentalNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `LOC${year}${month}${day}${random}`;
  }

  static async getRentalWithDetails(rentalId: string) {
    try {
      const rental = await RentalService.getById(rentalId);
      if (!rental) return null;

      const payments = await PaymentService.getByRental(rentalId);

      let customer = null;
      if (rental.customerId) {
        customer = await CustomerService.getById(rental.customerId);
      }

      return {
        rental,
        customer,
        payments
      };
    } catch (error) {
      console.error('Erro ao buscar detalhes da locação:', error);
      return null;
    }
  }
}
