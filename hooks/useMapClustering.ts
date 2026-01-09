import { PropertyLocation } from '@/types/Property';
import { useEffect, useMemo, useRef } from 'react';
import Supercluster from 'supercluster';

interface ClusterPoint {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    cluster: boolean;
    point_count?: number;
    cluster_id?: number;
    property?: PropertyLocation;
  };
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export const useMapClustering = (
  properties: PropertyLocation[],
  region: MapRegion | null,
  minZoom: number = 0,
  maxZoom: number = 20
) => {
  const superclusterRef = useRef<Supercluster | null>(null);

  // Crear instancia de supercluster
  useEffect(() => {
    superclusterRef.current = new Supercluster({
      radius: 60,
      maxZoom: 15,
      minZoom: 0,
      minPoints: 2,
    });
  }, []);

  // Convertir propiedades a puntos GeoJSON
  const points: ClusterPoint[] = useMemo(() => {
    return properties.map((property) => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Point' as const,
        coordinates: [property.coordinates.longitude, property.coordinates.latitude],
      },
      properties: {
        cluster: false,
        property,
      },
    }));
  }, [properties]);

  // Calcular nivel de zoom basado en la región
  const getZoomLevel = (region: MapRegion): number => {
    const angle = region.longitudeDelta;
    const zoom = Math.round(Math.log(360 / angle) / Math.LN2);
    return Math.max(0, Math.min(20, zoom));
  };

  // Obtener clusters para la región actual
  const clusters = useMemo(() => {
    if (!superclusterRef.current || !region || points.length === 0) {
      return [];
    }

    try {
      // Cargar puntos en supercluster
      superclusterRef.current.load(points);

      const zoom = getZoomLevel(region);
      
      // Obtener bounds de la región
      const bounds = [
        region.longitude - region.longitudeDelta / 2, // oeste
        region.latitude - region.latitudeDelta / 2,   // sur
        region.longitude + region.longitudeDelta / 2, // este
        region.latitude + region.latitudeDelta / 2,   // norte
      ] as [number, number, number, number];

      // Obtener clusters
      const clusteredPoints = superclusterRef.current.getClusters(bounds, zoom);

      return clusteredPoints.map((point) => {
        const [longitude, latitude] = point.geometry.coordinates;
        
        if (point.properties.cluster) {
          return {
            type: 'cluster' as const,
            coordinate: { latitude, longitude },
            pointCount: point.properties.point_count || 0,
            clusterId: point.properties.cluster_id || 0,
          };
        } else {
          return {
            type: 'property' as const,
            coordinate: { latitude, longitude },
            property: point.properties.property!,
          };
        }
      });
    } catch (error) {
      console.error('Error clustering points:', error);
      return [];
    }
  }, [points, region]);

  // Expandir cluster
  const expandCluster = (clusterId: number): MapRegion | null => {
    if (!superclusterRef.current || !region) return null;

    try {
      const zoom = getZoomLevel(region);
      const expansionZoom = superclusterRef.current.getClusterExpansionZoom(clusterId);
      const clusterChildren = superclusterRef.current.getChildren(clusterId);
      
      if (clusterChildren.length === 0) return null;

      // Calcular centro del cluster
      const centerLng = clusterChildren.reduce((sum, child) => sum + child.geometry.coordinates[0], 0) / clusterChildren.length;
      const centerLat = clusterChildren.reduce((sum, child) => sum + child.geometry.coordinates[1], 0) / clusterChildren.length;

      // Calcular nueva región basada en el zoom de expansión
      const zoomDelta = Math.pow(2, Math.max(0, zoom - expansionZoom));
      
      return {
        latitude: centerLat,
        longitude: centerLng,
        latitudeDelta: region.latitudeDelta / zoomDelta,
        longitudeDelta: region.longitudeDelta / zoomDelta,
      };
    } catch (error) {
      console.error('Error expanding cluster:', error);
      return null;
    }
  };

  return {
    clusters,
    expandCluster,
  };
}; 