"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import { kMeansClustering, hierarchicalClustering } from "@/utils/clustering";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";
import { Play } from "lucide-react";

const CLUSTER_COLORS = ['#3b82f6', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#10b981', '#f97316'];

export default function Clustering() {
  const { rawData, processedData } = useData();
  const currentData = processedData || rawData;

  const [algorithm, setAlgorithm] = useState<'kmeans' | 'hierarchical'>('kmeans');
  const [numClusters, setNumClusters] = useState(3);
  const [feature1, setFeature1] = useState('');
  const [feature2, setFeature2] = useState('');
  const [clusterResult, setClusterResult] = useState<any>(null);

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

  if (!feature1 && numericColumns.length > 0) {
    setFeature1(numericColumns[0]);
  }
  if (!feature2 && numericColumns.length > 1) {
    setFeature2(numericColumns[1]);
  }

  const runClustering = () => {
    if (!feature1 || !feature2) {
      toast.error("Please select two features for clustering");
      return;
    }

    try {
      // Prepare data: extract selected features
      const data = currentData.map(row => [
        Number(row[feature1]),
        Number(row[feature2])
      ]).filter(point => !isNaN(point[0]) && !isNaN(point[1]));

      let result;
      if (algorithm === 'kmeans') {
        result = kMeansClustering(data, numClusters);
      } else {
        result = hierarchicalClustering(data, numClusters);
      }

      setClusterResult({
        data,
        labels: result.labels,
        centers: result.centers,
        inertia: result.inertia,
      });

      toast.success(`${algorithm === 'kmeans' ? 'K-Means' : 'Hierarchical'} clustering completed`);
    } catch (error) {
      toast.error("Clustering failed");
      console.error(error);
    }
  };

  const chartData = clusterResult?.data.map((point: number[], i: number) => ({
    x: point[0],
    y: point[1],
    cluster: clusterResult.labels[i],
  })) || [];

  const centerData = clusterResult?.centers.map((center: number[], i: number) => ({
    x: center[0],
    y: center[1],
    cluster: i,
  })) || [];

  // Group data by cluster
  const dataByCluster = clusterResult 
    ? Array.from({ length: numClusters }, (_, i) => 
        chartData.filter((d: any) => d.cluster === i)
      )
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Clustering Analysis</h1>

      <Card>
        <CardHeader>
          <CardTitle>Clustering Configuration</CardTitle>
          <CardDescription>Configure and run clustering algorithms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Algorithm</Label>
              <Select value={algorithm} onValueChange={(v: any) => setAlgorithm(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kmeans">K-Means</SelectItem>
                  <SelectItem value="hierarchical">Hierarchical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Number of Clusters</Label>
              <Input
                type="number"
                min="2"
                max="8"
                value={numClusters}
                onChange={(e) => setNumClusters(parseInt(e.target.value) || 3)}
              />
            </div>

            <div className="space-y-2">
              <Label>Feature 1 (X-axis)</Label>
              <Select value={feature1} onValueChange={setFeature1}>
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

            <div className="space-y-2">
              <Label>Feature 2 (Y-axis)</Label>
              <Select value={feature2} onValueChange={setFeature2}>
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
          </div>

          <Button onClick={runClustering} size="lg">
            <Play className="h-4 w-4 mr-2" />
            Run {algorithm === 'kmeans' ? 'K-Means' : 'Hierarchical'} Clustering
          </Button>
        </CardContent>
      </Card>

      {clusterResult && (
        <>
          {/* Cluster Visualization */}
          <Card>
            <CardHeader>
              <CardTitle>Cluster Visualization</CardTitle>
              <CardDescription>
                2D visualization of clusters ({feature1} vs {feature2})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={500}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" name={feature1} />
                  <YAxis dataKey="y" name={feature2} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Legend />
                  
                  {/* Plot each cluster separately */}
                  {dataByCluster.map((clusterData, i) => (
                    <Scatter
                      key={`cluster-${i}`}
                      name={`Cluster ${i + 1}`}
                      data={clusterData}
                      fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
                    />
                  ))}

                  {/* Plot cluster centers */}
                  <Scatter
                    name="Centers"
                    data={centerData}
                    fill="#000000"
                    shape="star"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Cluster Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Cluster Statistics</CardTitle>
              <CardDescription>Summary of clustering results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {Array.from({ length: numClusters }, (_, i) => {
                  const size = clusterResult.labels.filter((l: number) => l === i).length;
                  return (
                    <div key={i} className="p-4 rounded-lg" style={{ backgroundColor: `${CLUSTER_COLORS[i % CLUSTER_COLORS.length]}15` }}>
                      <h3 className="font-semibold mb-2" style={{ color: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}>
                        Cluster {i + 1}
                      </h3>
                      <p className="text-2xl font-bold">{size}</p>
                      <p className="text-sm text-muted-foreground">data points</p>
                    </div>
                  );
                })}
              </div>

              {clusterResult.inertia && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Within-cluster Sum of Squares (Inertia)</p>
                  <p className="text-2xl font-bold">{clusterResult.inertia.toFixed(2)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cluster Centers */}
          <Card>
            <CardHeader>
              <CardTitle>Cluster Centers</CardTitle>
              <CardDescription>Centroid coordinates for each cluster</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-muted">
                      <th className="border border-border px-4 py-2 text-left">Cluster</th>
                      <th className="border border-border px-4 py-2 text-left">{feature1}</th>
                      <th className="border border-border px-4 py-2 text-left">{feature2}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clusterResult.centers.map((center: number[], i: number) => (
                      <tr key={i} className="hover:bg-muted/50">
                        <td className="border border-border px-4 py-2 font-semibold">
                          <span 
                            className="inline-block w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}
                          />
                          Cluster {i + 1}
                        </td>
                        <td className="border border-border px-4 py-2">{center[0].toFixed(4)}</td>
                        <td className="border border-border px-4 py-2">{center[1].toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
