import { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import simplify from "simplify-js";

import {
  processGPSTrajectory,
  createGeoJSONFromPoints,
} from "../../../../utils/gpsCorrectionUtils";
import { transformDataToCarEndpoint } from "../../../../utils/dataTransformUtils";

const DEFAULT_TOKEN = "pk.eyJ1IjoibWFydGlubW4iLCJhIjoiY2xkZzNna2N2MG5sODN0bXN6N25icW9qdyJ9.LmRRBi8cDi2qYzn2PbEoZg";

const gpsProcessingOptions = {
  enableFiltering: true,
  enableSmoothing: true,
  enableRoadSnapping: true,
  filterOptions: {
    maxSpeed: 150,
    maxAcceleration: 30,
    minDistance: 10,
    maxJumpDistance: 300,
    accuracyThreshold: 100,
  },
  smoothingWindowSize: 5,
  snapOptions: {
    radiusMeters: 50,
    steps: true,
    geometries: "geojson",
    overview: "full",
  },
};

const validatePoint = (point) => {
  return point &&
    !isNaN(point.latitude) &&
    !isNaN(point.longitude) &&
    point.latitude !== 0 &&
    point.longitude !== 0 &&
    Math.abs(point.latitude) <= 90 &&
    Math.abs(point.longitude) <= 180;
};

const processPointsFromFeatures = (features) => {
  return features
    .map((feature) => {
      const coordinates = feature.geometry?.coordinates;
      if (!Array.isArray(coordinates)) return null;
      
      const [longitude, latitude] = coordinates;
      const properties = feature.properties || {};
      
      return {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        timestamp: properties.timestamp || new Date().toISOString(),
        speed: parseFloat(properties.speed) || 0,
        accuracy: properties.accuracy ? parseFloat(properties.accuracy) : null,
      };
    })
    .filter(validatePoint);
};

export default function VehicleTrajectoryManager({
  onCarsUpdate = () => {},
  onTrajectoriesUpdate = () => {},
  onRawTrajectoriesUpdate = () => {},
  mapboxToken = DEFAULT_TOKEN,
  autoLoad = true,
  courses = [],
  vehicleId = null, // Nouveau prop pour cibler un véhicule spécifique
}) {
  const [state, setState] = useState({
    loading: false,
    error: null,
    processed: false,
    stats: null,
    trajectoriesLoaded: false, // Nouvel état
  });

  const callbacksRef = useRef({
    onCarsUpdate,
    onTrajectoriesUpdate,
    onRawTrajectoriesUpdate,
  });

  useEffect(() => {
    callbacksRef.current = {
      onCarsUpdate,
      onTrajectoriesUpdate,
      onRawTrajectoriesUpdate,
    };
  }, [onCarsUpdate, onTrajectoriesUpdate, onRawTrajectoriesUpdate]);

  const validateMapboxToken = (token) => {
    if (!token || !token.startsWith("pk.")) {
      throw new Error("Token Mapbox invalide ou manquant");
    }
  };

  const processVehicleTrajectories = useCallback(async (vehicles) => {
    if (!vehicles?.length) {
      console.warn("Aucun véhicule à traiter");
      return { processed: {}, raw: {}, stats: { successCount: 0, errorCount: 0, total: 0 } };
    }

    try {
      validateMapboxToken(mapboxToken);
    } catch (err) {
      console.error("Erreur de validation du token:", err.message);
      setState(prev => ({ ...prev, error: err.message }));
      return null;
    }

    const processedTrajectories = {};
    const rawTrajectories = {};
    const stats = { successCount: 0, errorCount: 0, total: vehicles.length };

    for (const vehicle of vehicles) {
      // Si vehicleId est spécifié, ne traiter que ce véhicule
      if (vehicleId && vehicle.device_uid !== vehicleId) continue;

      if (!vehicle.device_uid) {
        console.warn("Véhicule sans device_uid ignoré:", vehicle);
        stats.errorCount++;
        continue;
      }

      try {
        console.log(`Traitement du véhicule ${vehicle.device_uid}...`);
        const response = await axios.get(
          `http://31.97.54.87:8000/api/trajectory/${vehicle.device_uid}`,
          { timeout: 30000 }
        );

        if (!response.data?.features) {
          console.warn(`Réponse GeoJSON invalide pour ${vehicle.device_uid}`);
          stats.errorCount++;
          continue;
        }

        const points = processPointsFromFeatures(response.data.features);
        if (points.length < 2) {
          console.warn(`Pas assez de points GPS valides pour ${vehicle.device_uid} (${points.length} points)`);
          stats.errorCount++;
          continue;
        }

        let correctedPoints;
        try {
          correctedPoints = await processGPSTrajectory(
            points,
            mapboxToken,
            gpsProcessingOptions
          );
        } catch (gpsError) {
          console.error(`Erreur lors du traitement GPS pour ${vehicle.device_uid}:`, gpsError);
          correctedPoints = points; // Utiliser les points bruts en cas d'erreur
        }

        // Créer une seule trajectoire plutôt qu'un tableau
        processedTrajectories[vehicle.device_uid] = {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: correctedPoints.map(p => [p.longitude, p.latitude]),
          },
          properties: {
            vehicleId: vehicle.device_uid,
            type: "processed",
            pointsCount: correctedPoints.length,
          }
        };

        rawTrajectories[vehicle.device_uid] = {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: points.map(p => [p.longitude, p.latitude]),
          },
          properties: {
            vehicleId: vehicle.device_uid,
            type: "raw",
            pointsCount: points.length,
          }
        };

        stats.successCount++;
        console.log(`Véhicule ${vehicle.device_uid} traité avec succès`);
      } catch (error) {
        stats.errorCount++;
        console.error(`Erreur lors du traitement du véhicule ${vehicle.device_uid}:`, error);
      }
    }

    const callbacks = callbacksRef.current;
    if (stats.successCount > 0) {
      callbacks.onTrajectoriesUpdate(processedTrajectories);
      callbacks.onRawTrajectoriesUpdate(rawTrajectories);
      setState(prev => ({ ...prev, trajectoriesLoaded: true }));
    } else {
      setState(prev => ({ ...prev, error: "Aucune trajectoire valide trouvée" }));
    }

    return { processed: processedTrajectories, raw: rawTrajectories, stats };
  }, [mapboxToken, courses, vehicleId]);

  const loadVehicles = useCallback(async () => {
    if (state.loading || state.processed) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await axios.get("http://31.97.54.87:8000/api/last-trajets", {
        timeout: 15000
      });

      if (!Array.isArray(response.data)) {
        throw new Error("Réponse API invalide: données non-tableau");
      }

      const transformedData = response.data.map(transformDataToCarEndpoint);
      callbacksRef.current.onCarsUpdate(transformedData);

      const result = await processVehicleTrajectories(transformedData);
      setState(prev => ({
        ...prev,
        processed: true,
        stats: result?.stats || null,
      }));
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error("Erreur lors du chargement des véhicules:", error);
      setState(prev => ({ ...prev, error: errorMessage }));
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [state.loading, state.processed, processVehicleTrajectories]);

  useEffect(() => {
    if (autoLoad && !state.processed && !state.loading) {
      loadVehicles();
    }
  }, [autoLoad, state.processed, state.loading, loadVehicles]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.reloadVehicleTrajectories = loadVehicles;
    }
  }, [loadVehicles]);

  // Pour le débogage en développement
  if (process.env.NODE_ENV === "development") {
    return {
      loading: state.loading,
      error: state.error,
      processed: state.processed,
      trajectoriesLoaded: state.trajectoriesLoaded,
      reload: loadVehicles,
    };
  }

  return null;
}