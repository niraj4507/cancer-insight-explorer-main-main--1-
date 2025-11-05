import { ColumnStats } from '@/types/data';

export function calculateColumnStats(data: any[], columnName: string): ColumnStats {
  const values = data.map(row => row[columnName]).filter(v => v !== null && v !== undefined && v !== '');
  const isNumeric = values.every(v => !isNaN(Number(v)));
  
  const stats: ColumnStats = {
    name: columnName,
    type: isNumeric ? 'numeric' : 'categorical',
    missing: data.length - values.length,
    unique: new Set(values).size,
  };

  if (isNumeric) {
    const numericValues = values.map(Number);
    stats.mean = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
    stats.min = Math.min(...numericValues);
    stats.max = Math.max(...numericValues);
    
    const sorted = [...numericValues].sort((a, b) => a - b);
    stats.median = sorted[Math.floor(sorted.length / 2)];
    
    const variance = numericValues.reduce((sum, val) => sum + Math.pow(val - stats.mean!, 2), 0) / numericValues.length;
    stats.std = Math.sqrt(variance);
  }

  return stats;
}

export function removeDuplicates(data: any[]): any[] {
  const seen = new Set();
  return data.filter(row => {
    const key = JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function handleMissingValues(
  data: any[],
  method: 'drop' | 'mean' | 'median' | 'mode'
): any[] {
  if (method === 'drop') {
    return data.filter(row => 
      Object.values(row).every(v => v !== null && v !== undefined && v !== '')
    );
  }

  const columns = Object.keys(data[0] || {});
  const result = [...data];

  columns.forEach(col => {
    const values = data.map(row => row[col]).filter(v => v !== null && v !== undefined && v !== '');
    const isNumeric = values.every(v => !isNaN(Number(v)));

    let fillValue: any;

    if (isNumeric) {
      const numericValues = values.map(Number);
      if (method === 'mean') {
        fillValue = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
      } else if (method === 'median') {
        const sorted = [...numericValues].sort((a, b) => a - b);
        fillValue = sorted[Math.floor(sorted.length / 2)];
      } else {
        fillValue = mode(values);
      }
    } else {
      fillValue = mode(values);
    }

    result.forEach(row => {
      if (row[col] === null || row[col] === undefined || row[col] === '') {
        row[col] = fillValue;
      }
    });
  });

  return result;
}

function mode(values: any[]): any {
  const frequency: Record<string, number> = {};
  values.forEach(v => {
    frequency[v] = (frequency[v] || 0) + 1;
  });
  return Object.keys(frequency).reduce((a, b) => 
    frequency[a] > frequency[b] ? a : b
  );
}

export function normalizeColumn(values: number[]): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  if (range === 0) return values.map(() => 0);
  return values.map(v => (v - min) / range);
}

export function standardizeColumn(values: number[]): number[] {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);
  if (std === 0) return values.map(() => 0);
  return values.map(v => (v - mean) / std);
}

export function normalizeData(data: any[]): any[] {
  const result = data.map(row => ({ ...row }));
  const columns = Object.keys(data[0] || {});
  
  columns.forEach(col => {
    const values = data.map(row => row[col]);
    const isNumeric = values.every(v => !isNaN(Number(v)));
    
    if (isNumeric) {
      const numericValues = values.map(Number);
      const normalized = normalizeColumn(numericValues);
      result.forEach((row, i) => {
        row[col] = normalized[i];
      });
    }
  });
  
  return result;
}

export function standardizeData(data: any[]): any[] {
  const result = data.map(row => ({ ...row }));
  const columns = Object.keys(data[0] || {});
  
  columns.forEach(col => {
    const values = data.map(row => row[col]);
    const isNumeric = values.every(v => !isNaN(Number(v)));
    
    if (isNumeric) {
      const numericValues = values.map(Number);
      const standardized = standardizeColumn(numericValues);
      result.forEach((row, i) => {
        row[col] = standardized[i];
      });
    }
  });
  
  return result;
}

export function labelEncode(data: any[]): any[] {
  const result = data.map(row => ({ ...row }));
  const columns = Object.keys(data[0] || {});
  
  columns.forEach(col => {
    const values = data.map(row => row[col]);
    const isNumeric = values.every(v => !isNaN(Number(v)));
    
    if (!isNumeric) {
      const uniqueValues = Array.from(new Set(values));
      const mapping: Record<string, number> = {};
      uniqueValues.forEach((val, idx) => {
        mapping[val] = idx;
      });
      
      result.forEach(row => {
        row[col] = mapping[row[col]];
      });
    }
  });
  
  return result;
}
