import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import {
  removeDuplicates,
  handleMissingValues,
  normalizeData,
  standardizeData,
  labelEncode,
  calculateColumnStats,
} from "@/utils/dataProcessing";
import { Download, Play, Info } from "lucide-react";

export default function Preprocessing() {
  const { rawData, processedData, setProcessedData } = useData();
  const [missingMethod, setMissingMethod] = useState<'drop' | 'mean' | 'median' | 'mode'>('mean');
  const [selectedOperation, setSelectedOperation] = useState('cleaning');

  if (!rawData) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Dataset Loaded</CardTitle>
            <CardDescription>Please upload a dataset from the Dashboard first</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const currentData = processedData || rawData;

  const applyPreprocessing = () => {
    let result = [...currentData];

    try {
      switch (selectedOperation) {
        case 'cleaning':
          result = removeDuplicates(result);
          result = handleMissingValues(result, missingMethod);
          toast.success("Data cleaned successfully");
          break;
        case 'normalization':
          result = normalizeData(result);
          toast.success("Data normalized successfully");
          break;
        case 'standardization':
          result = standardizeData(result);
          toast.success("Data standardized successfully");
          break;
        case 'encoding':
          result = labelEncode(result);
          toast.success("Categorical variables encoded");
          break;
        case 'reduction':
          // Feature selection: remove columns with low variance
          const columns = Object.keys(result[0]);
          const threshold = 0.01;
          const columnsToKeep = columns.filter(col => {
            const stats = calculateColumnStats(result, col);
            return stats.type === 'categorical' || (stats.std && stats.std > threshold);
          });
          result = result.map(row => {
            const newRow: any = {};
            columnsToKeep.forEach(col => {
              newRow[col] = row[col];
            });
            return newRow;
          });
          toast.success(`Feature reduction applied: ${columns.length} → ${columnsToKeep.length} features`);
          break;
        case 'discretization':
          // Discretize numeric columns into bins
          const numericColumns = Object.keys(result[0]).filter(col => {
            const values = result.map(row => row[col]);
            return values.every(v => !isNaN(Number(v)));
          });
          
          result = result.map(row => {
            const newRow = { ...row };
            numericColumns.forEach(col => {
              const value = Number(row[col]);
              const stats = calculateColumnStats(result, col);
              if (stats.min !== undefined && stats.max !== undefined) {
                const range = stats.max - stats.min;
                const binSize = range / 5;
                const bin = Math.min(4, Math.floor((value - stats.min) / binSize));
                newRow[col] = `Bin_${bin + 1}`;
              }
            });
            return newRow;
          });
          toast.success("Numeric data discretized into bins");
          break;
        case 'integration':
          // In a real scenario, this would combine multiple datasets
          // For demo, we'll just add a source column
          result = result.map(row => ({ ...row, data_source: 'primary' }));
          toast.success("Data integration marker added");
          break;
      }

      setProcessedData(result);
    } catch (error) {
      toast.error("Preprocessing failed");
      console.error(error);
    }
  };

  const downloadData = () => {
    const csv = [
      Object.keys(currentData[0]).join(','),
      ...currentData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'processed_data.csv';
    a.click();
    toast.success("Data downloaded successfully");
  };

  const columns = Object.keys(currentData[0]);
  const stats = columns.map(col => calculateColumnStats(currentData, col));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Data Preprocessing</h1>
        <Button onClick={downloadData} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download Processed Data
        </Button>
      </div>

      <Tabs value={selectedOperation} onValueChange={setSelectedOperation} className="space-y-6">
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="cleaning">Cleaning</TabsTrigger>
          <TabsTrigger value="integration">Integration</TabsTrigger>
          <TabsTrigger value="normalization">Normalization</TabsTrigger>
          <TabsTrigger value="standardization">Standardization</TabsTrigger>
          <TabsTrigger value="reduction">Reduction</TabsTrigger>
          <TabsTrigger value="discretization">Discretization</TabsTrigger>
          <TabsTrigger value="encoding">Encoding</TabsTrigger>
        </TabsList>

        <TabsContent value="cleaning">
          <Card>
            <CardHeader>
              <CardTitle>Data Cleaning</CardTitle>
              <CardDescription>
                Handle missing values, noise, and inconsistencies in your dataset
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Missing Value Strategy</Label>
                <Select value={missingMethod} onValueChange={(v: any) => setMissingMethod(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="drop">Drop rows with missing values</SelectItem>
                    <SelectItem value="mean">Fill with mean (numeric)</SelectItem>
                    <SelectItem value="median">Fill with median (numeric)</SelectItem>
                    <SelectItem value="mode">Fill with mode (all types)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Cleaning
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integration">
          <Card>
            <CardHeader>
              <CardTitle>Data Integration</CardTitle>
              <CardDescription>
                Combine data from multiple sources (demo: adds source marker)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Integration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="normalization">
          <Card>
            <CardHeader>
              <CardTitle>Data Normalization</CardTitle>
              <CardDescription>
                Scale numeric data to 0-1 range using Min-Max normalization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-muted rounded-lg flex items-start gap-2">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Min-Max normalization scales all numeric features to the range [0, 1]. 
                  Formula: (x - min) / (max - min)
                </p>
              </div>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Normalization
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="standardization">
          <Card>
            <CardHeader>
              <CardTitle>Data Standardization</CardTitle>
              <CardDescription>
                Standardize features using Z-score normalization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-muted rounded-lg flex items-start gap-2">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Z-score standardization transforms data to have mean=0 and std=1. 
                  Formula: (x - mean) / std
                </p>
              </div>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Standardization
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reduction">
          <Card>
            <CardHeader>
              <CardTitle>Data Reduction</CardTitle>
              <CardDescription>
                Reduce data volume via feature selection based on variance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-muted rounded-lg flex items-start gap-2">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Removes features with low variance (less than 0.01) as they provide little information
                </p>
              </div>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Feature Reduction
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discretization">
          <Card>
            <CardHeader>
              <CardTitle>Data Discretization</CardTitle>
              <CardDescription>
                Convert continuous data into categorical bins or intervals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-muted rounded-lg flex items-start gap-2">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Divides numeric features into 5 equal-width bins for categorical analysis
                </p>
              </div>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Discretization
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="encoding">
          <Card>
            <CardHeader>
              <CardTitle>Feature Encoding</CardTitle>
              <CardDescription>
                Convert categorical variables to numeric using label encoding
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-muted rounded-lg flex items-start gap-2">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Label encoding assigns a unique integer to each category
                </p>
              </div>
              <Button onClick={applyPreprocessing}>
                <Play className="h-4 w-4 mr-2" />
                Apply Encoding
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Statistics Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Column Statistics</CardTitle>
          <CardDescription>Overview of your dataset features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted">
                  <th className="border border-border px-4 py-2 text-left">Column</th>
                  <th className="border border-border px-4 py-2 text-left">Type</th>
                  <th className="border border-border px-4 py-2 text-left">Missing</th>
                  <th className="border border-border px-4 py-2 text-left">Unique</th>
                  <th className="border border-border px-4 py-2 text-left">Mean</th>
                  <th className="border border-border px-4 py-2 text-left">Std</th>
                  <th className="border border-border px-4 py-2 text-left">Min</th>
                  <th className="border border-border px-4 py-2 text-left">Max</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((stat, i) => (
                  <tr key={i} className="hover:bg-muted/50">
                    <td className="border border-border px-4 py-2 font-medium">{stat.name}</td>
                    <td className="border border-border px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        stat.type === 'numeric' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {stat.type}
                      </span>
                    </td>
                    <td className="border border-border px-4 py-2">{stat.missing}</td>
                    <td className="border border-border px-4 py-2">{stat.unique}</td>
                    <td className="border border-border px-4 py-2">
                      {stat.mean ? stat.mean.toFixed(2) : '-'}
                    </td>
                    <td className="border border-border px-4 py-2">
                      {stat.std ? stat.std.toFixed(2) : '-'}
                    </td>
                    <td className="border border-border px-4 py-2">
                      {stat.min !== undefined ? stat.min.toFixed(2) : '-'}
                    </td>
                    <td className="border border-border px-4 py-2">
                      {stat.max !== undefined ? stat.max.toFixed(2) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Data Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Current Data Preview</CardTitle>
          <CardDescription>
            {processedData ? 'Processed data' : 'Raw data'} - First 10 rows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted">
                  {columns.map((key) => (
                    <th key={key} className="border border-border px-4 py-2 text-left font-semibold">
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentData.slice(0, 10).map((row, i) => (
                  <tr key={i} className="hover:bg-muted/50">
                    {columns.map((col, j) => (
                      <td key={j} className="border border-border px-4 py-2">
                        {typeof row[col] === 'number' 
                          ? row[col].toFixed(4)
                          : row[col]?.toString() || '-'
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
