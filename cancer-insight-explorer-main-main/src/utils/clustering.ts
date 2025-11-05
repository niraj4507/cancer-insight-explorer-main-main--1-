export interface ClusterResult {
  labels: number[];
  centers: number[][];
  inertia?: number;
}

export function kMeansClustering(
  data: number[][],
  k: number,
  maxIterations: number = 100
): ClusterResult {
  const n = data.length;
  const dimensions = data[0].length;
  
  // Initialize centroids randomly
  let centers: number[][] = [];
  const usedIndices = new Set<number>();
  while (centers.length < k) {
    const idx = Math.floor(Math.random() * n);
    if (!usedIndices.has(idx)) {
      centers.push([...data[idx]]);
      usedIndices.add(idx);
    }
  }
  
  let labels = new Array(n).fill(0);
  let iterations = 0;
  let changed = true;
  
  while (changed && iterations < maxIterations) {
    changed = false;
    
    // Assign points to nearest centroid
    for (let i = 0; i < n; i++) {
      let minDist = Infinity;
      let closestCluster = 0;
      
      for (let j = 0; j < k; j++) {
        const dist = euclideanDistance(data[i], centers[j]);
        if (dist < minDist) {
          minDist = dist;
          closestCluster = j;
        }
      }
      
      if (labels[i] !== closestCluster) {
        labels[i] = closestCluster;
        changed = true;
      }
    }
    
    // Update centroids
    for (let j = 0; j < k; j++) {
      const clusterPoints = data.filter((_, i) => labels[i] === j);
      if (clusterPoints.length > 0) {
        centers[j] = new Array(dimensions).fill(0);
        for (const point of clusterPoints) {
          for (let d = 0; d < dimensions; d++) {
            centers[j][d] += point[d];
          }
        }
        for (let d = 0; d < dimensions; d++) {
          centers[j][d] /= clusterPoints.length;
        }
      }
    }
    
    iterations++;
  }
  
  // Calculate inertia (within-cluster sum of squares)
  let inertia = 0;
  for (let i = 0; i < n; i++) {
    inertia += Math.pow(euclideanDistance(data[i], centers[labels[i]]), 2);
  }
  
  return { labels, centers, inertia };
}

function euclideanDistance(a: number[], b: number[]): number {
  return Math.sqrt(
    a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0)
  );
}

export function hierarchicalClustering(
  data: number[][],
  k: number
): ClusterResult {
  const n = data.length;
  let clusters = data.map((point, i) => ({ points: [i], centroid: point }));
  
  while (clusters.length > k) {
    let minDist = Infinity;
    let mergeI = 0;
    let mergeJ = 1;
    
    // Find closest pair of clusters
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const dist = euclideanDistance(clusters[i].centroid, clusters[j].centroid);
        if (dist < minDist) {
          minDist = dist;
          mergeI = i;
          mergeJ = j;
        }
      }
    }
    
    // Merge clusters
    const newPoints = [...clusters[mergeI].points, ...clusters[mergeJ].points];
    const newCentroid = clusters[mergeI].centroid.map((val, dim) => {
      const sum = newPoints.reduce((s, pointIdx) => s + data[pointIdx][dim], 0);
      return sum / newPoints.length;
    });
    
    clusters[mergeI] = { points: newPoints, centroid: newCentroid };
    clusters.splice(mergeJ, 1);
  }
  
  // Create labels array
  const labels = new Array(n).fill(0);
  clusters.forEach((cluster, clusterIdx) => {
    cluster.points.forEach(pointIdx => {
      labels[pointIdx] = clusterIdx;
    });
  });
  
  const centers = clusters.map(c => c.centroid);
  
  return { labels, centers };
}
