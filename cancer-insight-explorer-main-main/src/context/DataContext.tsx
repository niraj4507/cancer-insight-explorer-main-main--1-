import { createContext, useContext, useState, ReactNode } from 'react';
import { DatasetInfo } from '@/types/data';

interface DataContextType {
  rawData: any[] | null;
  processedData: any[] | null;
  datasetInfo: DatasetInfo | null;
  setRawData: (data: any[]) => void;
  setProcessedData: (data: any[]) => void;
  setDatasetInfo: (info: DatasetInfo) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [rawData, setRawData] = useState<any[] | null>(null);
  const [processedData, setProcessedData] = useState<any[] | null>(null);
  const [datasetInfo, setDatasetInfo] = useState<DatasetInfo | null>(null);

  return (
    <DataContext.Provider
      value={{
        rawData,
        processedData,
        datasetInfo,
        setRawData,
        setProcessedData,
        setDatasetInfo,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
