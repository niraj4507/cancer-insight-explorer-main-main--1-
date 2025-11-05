export interface DatasetInfo {
  name: string;
  rows: number;
  columns: number;
  features: string[];
  targetColumn?: string;
  uploadDate: Date;
}

export interface ColumnStats {
  name: string;
  type: 'numeric' | 'categorical';
  missing: number;
  unique: number;
  mean?: number;
  median?: number;
  std?: number;
  min?: number;
  max?: number;
}

export interface PreprocessingConfig {
  removeDuplicates: boolean;
  handleMissing: 'drop' | 'mean' | 'median' | 'mode' | 'none';
  normalize: boolean;
  standardize: boolean;
  encodeCategorial: 'label' | 'onehot' | 'none';
}
