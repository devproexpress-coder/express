export interface CreateSupplierPayload {
  name: string;
  email: string;
  firstName: string;
  lastName: string;
  temporaryPassword: string;
  phone?: string;
  city?: string;
  country?: string;
  paymentTerms?: string;
  deliveryTime?: number;
}

export interface CreateStorePayload {
  name: string;
  email: string;
  firstName: string;
  lastName: string;
  temporaryPassword: string;
  phone?: string;
  city?: string;
  country?: string;
  storeType?: string;
  contactPerson?: string;
  creditLimit?: number;
}
