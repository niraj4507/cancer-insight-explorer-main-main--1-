import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import { Play } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function OLAP() {
  const { rawData, processedData } = useData();
  const currentData = processedData || rawData;

  const [rowDimension, setRowDimension] = useState('');
  const [aggregateColumn, setAggregateColumn] = useState('');
  const [aggregateFunction, setAggregateFunction] = useState<'sum' | 'avg' | 'count' | 'min' | 'max'>('avg');
  const [pivotTable, setPivotTable] = useState<any>(null);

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
    const values = currentData.map(row => row[col]);
    return values.every(v => !isNaN(Number(v)));
  });

  if (!rowDimension && columns.length > 0) {
    setRowDimension(columns[0]);
  }
  if (!aggregateColumn && numericColumns.length > 0) {
    setAggregateColumn(numericColumns[0]);
  }

  const generatePivotTable = () => {
    if (!rowDimension || !aggregateColumn) {
      toast.error("Please select row dimension and aggregate column");
      return;
    }

    try {
      // Group by row dimension
      const groups: Record<string, any[]> = {};
      currentData.forEach(row => {
        const key = String(row[rowDimension]);
        if (!groups[key]) {
          groups[key] = [];
        }
        groups[key].push(row);
      });

      // Calculate aggregates
      const result = Object.entries(groups).map(([key, rows]) => {
        const values = rows.map(r => Number(r[aggregateColumn])).filter(v => !isNaN(v));
        
        let aggregateValue;
        switch (aggregateFunction) {
          case 'sum':
            aggregateValue = values.reduce((a, b) => a + b, 0);
            break;
          case 'avg':
            aggregateValue = values.reduce((a, b) => a + b, 0) / values.length;
            break;
          case 'count':
            aggregateValue = values.length;
            break;
          case 'min':
            aggregateValue = Math.min(...values);
            break;
          case 'max':
            aggregateValue = Math.max(...values);
            break;
        }

        return {
          dimension: key,
          value: aggregateValue,
          count: rows.length,
        };
      }).sort((a, b) => b.value - a.value);

      setPivotTable(result);
      toast.success("Pivot table generated successfully");
    } catch (error) {
      toast.error("Failed to generate pivot table");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">OLAP Analysis</h1>

      <Card>
        <CardHeader>
          <CardTitle>OLAP Configuration</CardTitle>
          <CardDescription>
            Configure dimensions and aggregations for OLAP-style analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Row Dimension</Label>
              <Select value={rowDimension} onValueChange={setRowDimension}>
                <SelectTrigger>
                  <SelectValue placeholder="Select dimension" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map(col => (
                    <SelectItem key={col} value={col}>{col}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Aggregate Column</Label>
              <Select value={aggregateColumn} onValueChange={setAggregateColumn}>
                <SelectTrigger>
                  <SelectValue placeholder="Select column" />
                </SelectTrigger>
                <SelectContent>
                  {numericColumns.map(col => (
                    <SelectItem key={col} value={col}>{col}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Aggregation Function</Label>
              <Select value={aggregateFunction} onValueChange={(v: any) => setAggregateFunction(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="avg">Average</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="min">Minimum</SelectItem>
                  <SelectItem value="max">Maximum</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={generatePivotTable} size="lg">
            <Play className="h-4 w-4 mr-2" />
            Generate Pivot Table
          </Button>
        </CardContent>
      </Card>

      {pivotTable && (
        <>
          {/* Pivot Table Visualization */}
          <Card>
            <CardHeader>
              <CardTitle>Aggregation Visualization</CardTitle>
              <CardDescription>
                {aggregateFunction.toUpperCase()} of {aggregateColumn} by {rowDimension}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={pivotTable.slice(0, 15)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="dimension" 
                    angle={-45} 
                    textAnchor="end" 
                    height={100}
                    interval={0}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#3b82f6" name={`${aggregateFunction}(${aggregateColumn})`} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Pivot Table Data */}
          <Card>
            <CardHeader>
              <CardTitle>Pivot Table</CardTitle>
              <CardDescription>Aggregated data summary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-muted">
                      <th className="border border-border px-4 py-2 text-left">{rowDimension}</th>
                      <th className="border border-border px-4 py-2 text-right">
                        {aggregateFunction.toUpperCase()}({aggregateColumn})
                      </th>
                      <th className="border border-border px-4 py-2 text-right">Record Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pivotTable.map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-muted/50">
                        <td className="border border-border px-4 py-2 font-medium">
                          {row.dimension}
                        </td>
                        <td className="border border-border px-4 py-2 text-right">
                          {row.value.toFixed(2)}
                        </td>
                        <td className="border border-border px-4 py-2 text-right">
                          {row.count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Groups
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{pivotTable.length}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {pivotTable.reduce((sum: number, row: any) => sum + row.value, 0).toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Average Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {(pivotTable.reduce((sum: number, row: any) => sum + row.value, 0) / pivotTable.length).toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Max Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {Math.max(...pivotTable.map((row: any) => row.value)).toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
