import axios from 'axios';
import logger from '../utils/logger';

// Interfaz para el cliente
export interface Customer {
  id: number;
  name: string;
  email: string;
  documentNumber: string;
  phone?: string;
  address?: string;
}

class CustomerService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.CUSTOMER_SERVICE_URL || 'http://localhost:3001/api';
  }

  /**
   * Verifica si un cliente existe
   * @param customerId ID del cliente a verificar
   * @returns true si el cliente existe, false en caso contrario
   */
  async customerExists(customerId: number): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/${customerId}`);
      return response.status === 200;
    } catch (error) {
      logger.error(`Error verificando cliente ${customerId}: ${error}`);
      return false;
    }
  }

  /**
   * Obtiene los datos de un cliente
   * @param customerId ID del cliente
   * @returns Datos del cliente o null si no existe
   */
  async getCustomer(customerId: number): Promise<Customer | null> {
    try {
      const response = await axios.get<Customer>(`${this.baseUrl}/${customerId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error obteniendo cliente ${customerId}: ${error}`);
      return null;
    }
  }
}

export default new CustomerService();
