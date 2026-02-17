export enum ServiceType {
  PORTRAIT = 'PORTRAIT',
  TFP = 'TFP',
  COMMERCIAL = 'COMMERCIAL'
}

export interface ServiceItem {
  id: string;
  type: ServiceType;
  unitPrice: number;
  quantity: number;
  unitLabel: string;
}

export interface ContractData {
  clientName: string;
  clientId: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  deliveryDays: number;
  services: ServiceItem[];
  depositAmount: number;
  balanceAmount: number;
  totalAmount: number;
}
