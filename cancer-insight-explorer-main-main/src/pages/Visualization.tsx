import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useData } from "@/context/DataContext";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { calculateColumnStats } from "@/utils/dataProcessing";

const COLORS = ['#3b82f6', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Visualization() {
  const { rawData, processedData } = useData();
  const currentData = processedData || rawData;

  const [selectedChart, setSelectedChart] = useState('histogram');
  const [selectedColumn, setSelectedColumn] = useState('');
  const [selectedColumn2, setSelectedColumn2] = useState('');

  if (!currentData) {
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

  const columns = Object.keys(currentData[0]);
  const numericColumns = columns.filter(col => {
    const stats = calculateColumnStats(currentData, col);
    return stats.type === 'numeric';
  });

  if (!selectedColumn && numericColumns.length > 0) {
    setSelectedColumn(numericColumns[0]);
  }
  if (!selectedColumn2 && numericColumns.length > 1) {
    setSelectedColumn2(numericColumns[1]);
  }

  const renderChart = () => {
    if (!selectedColumn) return null;

    switch (selectedChart) {
      case 'histogram': {
        const values = currentData.map(row => Number(row[selectedColumn])).filter(v => !isNaN(v));
        const min = Math.min(...values);
        const max = Math.max(...values);
        const binCount = 10;
        const binSize = (max - min) / binCount;
        
        const bins = Array.from({ length: binCount }, (_, i) => ({
          range: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
          count: 0,
        }));

        values.forEach(v => {
          const binIndex = Math.min(binCount - 1, Math.floor((v - min) / binSize));
          bins[binIndex].count++;
        });

        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={bins}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" name="Frequency" />
            </BarChart>
          </ResponsiveContainer>
        );
      }

      case 'boxplot': {
        const values = currentData.map(row => Number(row[selectedColumn])).filter(v => !isNaN(v)).sort((a, b) => a - b);
        const q1 = values[Math.floor(values.length * 0.25)];
        const median = values[Math.floor(values.length * 0.5)];
        const q3 = values[Math.floor(values.length * 0.75)];
        const min = values[0];
        const max = values[values.length - 1];

        const data = [
          { name: 'Min', value: min },
          { name: 'Q1', value: q1 },
          { name: 'Median', value: median },
          { name: 'Q3', value: q3 },
          { name: 'Max', value: max },
        ];

        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#14b8a6" />
            </BarChart>
          </ResponsiveContainer>
        );
      }

      case 'scatter': {
        if (!selectedColumn2) return <p>Please select two columns for scatter plot</p>;
        
        const data = currentData.map(row => ({
          x: Number(row[selectedColumn]),
          y: Number(row[selectedColumn2]),
        })).filter(d => !isNaN(d.x) && !isNaN(d.y));

        return (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" name={selectedColumn} />
              <YAxis dataKey="y" name={selectedColumn2} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend />
              <Scatter name="Data Points" data={data} fill="#3b82f6" />
            </ScatterChart>
          </ResponsiveContainer>
        );
      }

      case 'line': {
        const data = currentData.slice(0, 50).map((row, i) => ({
          index: i,
          value: Number(row[selectedColumn]),
        }));

        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" name={selectedColumn} />
            </LineChart>
          </ResponsiveContainer>
        );
      }

      case 'pie': {
        const values = currentData.map(row => row[selectedColumn]);
        const frequency: Record<string, number> = {};
        values.forEach(v => {
          const key = String(v);
          frequency[key] = (frequency[key] || 0) + 1;
        });

        const data = Object.entries(frequency)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([name, value]) => ({ name, value }));

        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      }

      case 'correlation': {
        // Calculate correlation matrix for numeric columns
        const correlationData = numericColumns.slice(0, 5).map(col1 => {
          const row: any = { column: col1 };
          numericColumns.slice(0, 5).forEach(col2 => {
            const values1 = currentData.map(r => Number(r[col1]));
            const values2 = currentData.map(r => Number(r[col2]));
            row[col2] = calculateCorrelation(values1, values2).toFixed(2);
          });
          return row;
        });

        return (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted">
                  <th className="border border-border px-4 py-2">Feature</th>
                  {numericColumns.slice(0, 5).map(col => (
                    <th key={col} className="border border-border px-4 py-2">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlationData.map((row, i) => (
                  <tr key={i}>
                    <td className="border border-border px-4 py-2 font-medium">{row.column}</td>
                    {numericColumns.slice(0, 5).map(col => {
                      const val = parseFloat(row[col]);
                      const bgColor = val > 0.7 ? 'bg-green-100' : val < -0.7 ? 'bg-red-100' : '';
                      return (
                        <td key={col} className={`border border-border px-4 py-2 text-center ${bgColor}`}>
                          {row[col]}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Data Visualization</h1>

      <Card>
        <CardHeader>
          <CardTitle>Visualization Controls</CardTitle>
          <CardDescription>Select chart type and columns to visualize</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Chart Type</Label>
              <Select value={selectedChart} onValueChange={setSelectedChart}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="histogram">Histogram</SelectItem>
                  <SelectItem value="boxplot">Box Plot</SelectItem>
                  <SelectItem value="scatter">Scatter Plot</SelectItem>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="pie">Pie Chart</SelectItem>
                  <SelectItem value="correlation">Correlation Heatmap</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Primary Column</Label>
              <Select value={selectedColumn} onValueChange={setSelectedColumn}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {columns.map(col => (
                    <SelectItem key={col} value={col}>{col}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedChart === 'scatter' && (
              <div className="space-y-2">
                <Label>Secondary Column</Label>
                <Select value={selectedColumn2} onValueChange={setSelectedColumn2}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {numericColumns.map(col => (
                      <SelectItem key={col} value={col}>{col}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedChart === 'histogram' && 'Histogram'}
            {selectedChart === 'boxplot' && 'Box Plot'}
            {selectedChart === 'scatter' && 'Scatter Plot'}
            {selectedChart === 'line' && 'Line Chart'}
            {selectedChart === 'pie' && 'Pie Chart'}
            {selectedChart === 'correlation' && 'Correlation Matrix'}
          </CardTitle>
          <CardDescription>
            {selectedChart === 'correlation' 
              ? 'Correlation between features (first 5 numeric columns)'
              : `Visualizing: ${selectedColumn}${selectedChart === 'scatter' ? ` vs ${selectedColumn2}` : ''}`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {numericColumns.slice(0, 3).map(col => {
          const stats = calculateColumnStats(currentData, col);
          return (
            <Card key={col}>
              <CardHeader>
                <CardTitle className="text-lg">{col}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mean:</span>
                  <span className="font-semibold">{stats.mean?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Std Dev:</span>
                  <span className="font-semibold">{stats.std?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Min:</span>
                  <span className="font-semibold">{stats.min?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Max:</span>
                  <span className="font-semibold">{stats.max?.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function calculateCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  return denominator === 0 ? 0 : numerator / denominator;
}
