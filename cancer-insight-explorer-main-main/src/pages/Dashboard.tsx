import { Upload, Database, BarChart, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useNavigate } from "react-router-dom";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { DatasetInfo } from "@/types/data";

export default function Dashboard() {
  const { rawData, datasetInfo, setRawData, setDatasetInfo } = useData();
  const navigate = useNavigate();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.name.endsWith('.csv')) {
        Papa.parse(file, {
          header: true,
          complete: (results) => {
            const data = results.data.filter((row: any) => 
              Object.values(row).some(v => v !== null && v !== undefined && v !== '')
            );
            processUploadedData(data, file.name);
          },
          error: (error) => {
            toast.error("Failed to parse CSV file");
            console.error(error);
          }
        });
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          processUploadedData(jsonData, file.name);
        };
        reader.readAsArrayBuffer(file);
      } else {
        toast.error("Please upload a CSV or Excel file");
      }
    } catch (error) {
      toast.error("Failed to upload file");
      console.error(error);
    }
  };

  const processUploadedData = (data: any[], filename: string) => {
    if (data.length === 0) {
      toast.error("File is empty");
      return;
    }

    const features = Object.keys(data[0]);
    const info: DatasetInfo = {
      name: filename,
      rows: data.length,
      columns: features.length,
      features,
      uploadDate: new Date(),
    };

    setRawData(data);
    setDatasetInfo(info);
    toast.success(`Successfully uploaded ${filename}`);
  };

  const loadSampleDataset = () => {
    // Sample Breast Cancer Wisconsin dataset
    const sampleData = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      radius_mean: (Math.random() * 10 + 10).toFixed(2),
      texture_mean: (Math.random() * 10 + 15).toFixed(2),
      perimeter_mean: (Math.random() * 40 + 60).toFixed(2),
      area_mean: (Math.random() * 400 + 400).toFixed(2),
      smoothness_mean: (Math.random() * 0.05 + 0.08).toFixed(4),
      compactness_mean: (Math.random() * 0.1 + 0.05).toFixed(4),
      concavity_mean: (Math.random() * 0.15 + 0.02).toFixed(4),
      symmetry_mean: (Math.random() * 0.1 + 0.15).toFixed(4),
      fractal_dimension_mean: (Math.random() * 0.02 + 0.05).toFixed(4),
      diagnosis: Math.random() > 0.5 ? 'M' : 'B'
    }));

    const features = Object.keys(sampleData[0]);
    const info: DatasetInfo = {
      name: "Breast Cancer Wisconsin (Sample)",
      rows: sampleData.length,
      columns: features.length,
      features,
      targetColumn: 'diagnosis',
      uploadDate: new Date(),
    };

    setRawData(sampleData);
    setDatasetInfo(info);
    toast.success("Sample dataset loaded successfully");
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="rounded-xl bg-gradient-to-r from-primary to-secondary p-8 text-white shadow-elevated">
        <h1 className="text-3xl font-bold mb-2">Welcome to Cancer Analytics Dashboard</h1>
        <p className="text-white/90 text-lg">
          Upload your dataset to begin comprehensive data analysis and cancer detection
        </p>
      </div>

      {/* Upload Section */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Dataset Upload
          </CardTitle>
          <CardDescription>Upload a CSV or Excel file, or load a sample dataset</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 flex-wrap">
            <label htmlFor="file-upload">
              <Button asChild className="cursor-pointer">
                <span>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Dataset
                </span>
              </Button>
              <input
                id="file-upload"
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
            <Button variant="outline" onClick={loadSampleDataset}>
              Load Sample Dataset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      {datasetInfo && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-card hover:shadow-elevated transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-primary" />
                <p className="text-3xl font-bold">{datasetInfo.rows.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elevated transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <BarChart className="h-8 w-8 text-secondary" />
                <p className="text-3xl font-bold">{datasetInfo.columns}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elevated transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Dataset Name
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold truncate">{datasetInfo.name}</p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elevated transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Upload Date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">
                {datasetInfo.uploadDate.toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Data Preview */}
      {rawData && rawData.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Dataset Preview</CardTitle>
            <CardDescription>First 5 rows of your dataset</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-muted">
                    {Object.keys(rawData[0]).map((key) => (
                      <th key={key} className="border border-border px-4 py-2 text-left font-semibold">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rawData.slice(0, 5).map((row, i) => (
                    <tr key={i} className="hover:bg-muted/50">
                      {Object.values(row).map((val: any, j) => (
                        <td key={j} className="border border-border px-4 py-2">
                          {val?.toString() || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      {rawData && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>Start analyzing your data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                onClick={() => navigate('/preprocessing')}
                className="h-20"
                variant="outline"
              >
                <div className="text-center">
                  <Database className="h-6 w-6 mx-auto mb-2" />
                  <p className="font-semibold">Preprocess Data</p>
                </div>
              </Button>
              <Button 
                onClick={() => navigate('/visualization')}
                className="h-20"
                variant="outline"
              >
                <div className="text-center">
                  <BarChart className="h-6 w-6 mx-auto mb-2" />
                  <p className="font-semibold">Visualize</p>
                </div>
              </Button>
              <Button 
                onClick={() => navigate('/clustering')}
                className="h-20"
                variant="outline"
              >
                <div className="text-center">
                  <TrendingUp className="h-6 w-6 mx-auto mb-2" />
                  <p className="font-semibold">Analyze</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
