import { ServiceType } from './types';

export const SERVICE_CONFIGS: Record<
  ServiceType,
  { price: number; label: string; isCustom?: boolean; isTfp?: boolean }
> = {
  [ServiceType.PORTRAIT]: { price: 2000, label: '小時', isCustom: true },
  [ServiceType.TFP]: { price: 0, label: '組', isTfp: true, isCustom: false },
  [ServiceType.COMMERCIAL]: { price: 5000, label: '案', isCustom: false }
};
