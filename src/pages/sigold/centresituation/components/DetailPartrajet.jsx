import { useRef, useState, useEffect } from "react"
import {
   Marker,
   AttributionControl,
   FullscreenControl,
   GeolocateControl,
   NavigationControl,
   Source,
   Layer,
   Map,
   ScaleControl,
   Popup
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import fuel from "../../../../../public/images/gas-pump.png"
import speed from "../../../../../public/images/speed.png"
import clock from "../../../../../public/images/clock.png"
import distance from "../../../../../public/images/distance.png"
import moment from "moment"
import 'moment/locale/fr'

export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

// Fonction pour filtrer les données du trajet en fonction de l'ignition
const filterRouteDataByIgnition = (data) => {
  if (!data || data.length < 2) return [];
  
  const filteredData = [];
  let ignitionStarted = false;
  let ignitionEnded = false;
  
  for (let i = 0; i < data.length; i++) {
    const point = data[i];
    const ignition = point.properties.ignition;
    
    // Commencer à capturer les points quand l'ignition passe à 1
    if (!ignitionStarted && ignition === 1) {
      ignitionStarted = true;
    }
    
    // Ajouter le point si l'ignition a commencé et n'est pas encore terminée
    if (ignitionStarted && !ignitionEnded) {
      filteredData.push(point);
      
      // Si l'ignition passe à 0, marquer la fin pour arrêter la capture
      if (ignition === 0) {
        ignitionEnded = true;
      }
    }
  }
  
  return filteredData;
};

// Fonction pour formater la date et l'heure avec le nom du jour
const formatDateTime = (timestamp) => {
  if (!timestamp) return 'Date inconnue';
  moment.locale('fr');
  const date = moment(timestamp);
  return date.format('dddd, DD/MM/YYYY [à] HH:mm');
};

// Fonction pour le géocodage inverse
const reverseGeocode = async (longitude, latitude) => {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}`
    );
    const data = await response.json();
    return data.features?.[0]?.place_name || "Adresse non trouvée";
  } catch (error) {
    console.error("Erreur lors du géocodage inverse:", error);
    return "Erreur lors du géocodage";
  }
};

export default function DetailPartrajet({detaibyimei, routeData, setShowDetail, showDetail }) {
   console.log(routeData,'les donneess')
   const mapRef = useRef(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v12",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })
   
   // Filtrer les données du trajet pour ne conserver que la partie où ignition = 1 jusqu'à 0
   const filteredRouteData = filterRouteDataByIgnition(routeData);
   
   // Préparer les coordonnées pour la ligne avec les données filtrées
   const lineData = {
      type: "FeatureCollection",
      features: [
         {
            type: "Feature",
            geometry: {
               type: "LineString",
               coordinates: filteredRouteData.length > 0 
                  ? filteredRouteData.map((point) => point.geometry.coordinates) 
                  : [],
            },
         },
      ],
   }

   // Calculer les limites pour le cadrage automatique
   const getBounds = () => {
      if (!filteredRouteData || filteredRouteData.length === 0) return null
      
      // Trouver les coordonnées min et max
      const firstCoords = filteredRouteData[0].geometry.coordinates;
      let minLng = firstCoords[0]
      let maxLng = firstCoords[0]
      let minLat = firstCoords[1]
      let maxLat = firstCoords[1]
      
      filteredRouteData.forEach(point => {
         const coords = point.geometry.coordinates;
         minLng = Math.min(minLng, coords[0])
         maxLng = Math.max(maxLng, coords[0])
         minLat = Math.min(minLat, coords[1])
         maxLat = Math.max(maxLat, coords[1])
      })
      
      // Ajouter une marge de 10%
      const lngDiff = maxLng - minLng
      const latDiff = maxLat - minLat
      
      return {
         minLng: minLng - lngDiff * 0.1,
         maxLng: maxLng + lngDiff * 0.1,
         minLat: minLat - latDiff * 0.1,
         maxLat: maxLat + latDiff * 0.1
      }
   }
   
   // Effet pour ajuster la vue lorsque les données de trajet changent
   useEffect(() => {
      if (mapRef.current && filteredRouteData && filteredRouteData.length > 0) {
         const bounds = getBounds()
         if (bounds) {
            mapRef.current.fitBounds(
               [
                  [bounds.minLng, bounds.minLat],
                  [bounds.maxLng, bounds.maxLat]
               ],
               { padding: 40, duration: 1000 }
            )
         }
      }
   }, [filteredRouteData])

   // Simplifier la fonction getKeyPoints pour ne marquer que le début et la fin du trajet filtré
   const getKeyPoints = () => {
      if (!filteredRouteData || filteredRouteData.length < 2) return [];
      
      const points = [
        // Point de départ (premier point filtré) - vert
        { ...filteredRouteData[0], type: 'start' },
        // Point d'arrivée (dernier point filtré) - rouge
        { ...filteredRouteData[filteredRouteData.length - 1], type: 'end' }
      ];
      
      return points;
    };
  
    const keyPoints = getKeyPoints();

   // Function to calculate distance between two points in kilometers
   const haversineDistance = (coords1, coords2) => {
      const toRad = (value) => (value * Math.PI) / 180
      const R = 6371 // Radius of the Earth in kilometers
      const dLat = toRad(coords2[1] - coords1[1])
      const dLon = toRad(coords2[0] - coords1[0])

      const a =
         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
         Math.cos(toRad(coords1[1])) *
            Math.cos(toRad(coords2[1])) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      return R * c // Distance in kilometers
   }
   
   // Calculate total distance
   const calculateTotalDistance = (data) => {
      if (!data || data.length < 2) return 0  
      let totalDistance = 0
      for (let i = 0; i < data.length - 1; i++) {
         totalDistance += haversineDistance(
            data[i].geometry.coordinates,
            data[i + 1].geometry.coordinates
         )
      }
      return totalDistance.toFixed(2)
   }
   
   // Fonction pour calculer la durée exacte basée sur l'ignition (1 à 0) - utilise les données ORIGINALES
   const calculateIgnitionBasedDuration = (originalData) => {
      if (!originalData || originalData.length < 2) return { totalSeconds: 0, details: null };

      let ignitionStartTime = null;
      let ignitionEndTime = null;
      let ignitionStarted = false;

      console.log('Analyse des données d\'ignition:', originalData.map(p => ({
         timestamp: p.properties.timestamp,
         ignition: p.properties.ignition
      })));

      // Trouver le premier point où ignition = 1
      for (let i = 0; i < originalData.length; i++) {
         const currentPoint = originalData[i];
         const ignition = currentPoint.properties.ignition;
         const timestamp = new Date(currentPoint.properties.timestamp);

         if (!ignitionStarted && ignition === 1) {
            ignitionStartTime = timestamp;
            ignitionStarted = true;
            console.log('Ignition START trouvée à:', ignitionStartTime);
         }
         
         // Après avoir trouvé le début, chercher la fin (ignition = 0)
         if (ignitionStarted && ignition === 0) {
            ignitionEndTime = timestamp;
            console.log('Ignition END trouvée à:', ignitionEndTime);
            break; // Arrêter dès qu'on trouve ignition = 0
         }
      }

      // Si on n'a pas trouvé de fin (ignition reste à 1), utiliser le dernier point
      if (ignitionStarted && !ignitionEndTime && originalData.length > 0) {
         ignitionEndTime = new Date(originalData[originalData.length - 1].properties.timestamp);
         console.log('Ignition END par défaut (dernier point):', ignitionEndTime);
      }

      // Calculer la durée totale
      let totalDuration = 0;
      if (ignitionStartTime && ignitionEndTime) {
         totalDuration = (ignitionEndTime - ignitionStartTime) / 1000; // en secondes
         console.log('Durée calculée:', totalDuration, 'secondes');
      }

      return {
         totalSeconds: Math.abs(totalDuration), // Utiliser valeur absolue pour éviter les négatifs
         details: {
            ignitionStartTime: ignitionStartTime,
            ignitionEndTime: ignitionEndTime,
            startPoint: originalData.find(p => p.properties.ignition === 1),
            endPoint: originalData[originalData.length - 1]
         }
      };
   };

   // Fonction pour formater le temps en format lisible
   const formatDuration = (seconds) => {
      if (seconds < 60) {
         return `${Math.round(seconds)}s`;
      }
      
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const remainingSeconds = Math.round(seconds % 60);
      
      if (hours > 0) {
         if (remainingSeconds > 0) {
            return `${hours}h ${minutes}min ${remainingSeconds}s`;
         }
         return `${hours}h ${minutes}min`;
      } else {
         if (remainingSeconds > 0) {
            return `${minutes}min ${remainingSeconds}s`;
         }
         return `${minutes}min`;
      }
   };

   // Calculate maximum speed
   const calculateMaxSpeed = (data) => {
      if (!data || data.length === 0) return 0

      let maxSpeed = 0

      data.forEach((point) => {
         const speed = point.properties.speed;
         if (speed > maxSpeed) {
            maxSpeed = speed
         }
      })

      return maxSpeed
   }
   
   // Calculate fuel consumption
   const calculateFuelConsumption = (distance) => {
      const consumptionPerKm = 8
      if (consumptionPerKm <= 0) return 0
      return ((distance / 100) * consumptionPerKm).toFixed(2)
   }
   
   // Utiliser les données ORIGINALES pour le calcul de durée d'ignition
   const totalDistance = calculateTotalDistance(filteredRouteData)
   const ignitionTimeResult = calculateIgnitionBasedDuration(routeData); // Utiliser routeData au lieu de filteredRouteData
   const totalTime = formatDuration(ignitionTimeResult.totalSeconds);
   const maxSpeed = calculateMaxSpeed(filteredRouteData)
   const fuelConsumption = calculateFuelConsumption(totalDistance)
   
   // Calculer la vitesse moyenne basée sur la durée totale d'ignition
   const averageSpeed = ignitionTimeResult.totalSeconds > 0 
      ? (parseFloat(totalDistance) / (ignitionTimeResult.totalSeconds / 3600)).toFixed(1)
      : 0;

   // Informations détaillées pour le debug
   console.log('Détails de la durée:', {
      ignitionStart: ignitionTimeResult.details?.ignitionStartTime,
      ignitionEnd: ignitionTimeResult.details?.ignitionEndTime,
      durationInSeconds: ignitionTimeResult.totalSeconds,
      formattedDuration: totalTime
   });
   
   const styles = {
      statsRow: {
         display: 'flex',
         justifyContent: 'space-between',
         alignItems: 'center',
         padding: '10px 20px',
         backgroundColor: '#f8f9fa',
         borderBottom: '1px solid #dee2e6',
         position: 'relative'
      },
      statItem: {
         display: 'flex',
         alignItems: 'center',
         gap: '10px'
      },
      label: {
         fontSize: '12px',
         color: '#6c757d'
      },
      value: {
         fontSize: '14px',
         fontWeight: 'bold',
         color: '#212529'
      },
      closeButton: {
         position: 'absolute',
         right: '10px',
         top: '10px',
         cursor: 'pointer',
         fontSize: '16px',
         color: '#6c757d',
         zIndex: 100
      },
      markerStart: {
         width: '23px',
         height: '23px',
         borderRadius: '50%',
         backgroundColor: '#4CAF50', // Vert pour le départ
         border: '2px solid white',
         cursor: 'pointer'
      },
      markerEnd: {
         width: '23px',
         height: '23px',
         borderRadius: '50%',
         backgroundColor: '#F44336', // Rouge pour l'arrivée
         border: '2px solid white',
         cursor: 'pointer'
      },
      popupContent: {
         padding: '5px',
         fontSize: '14px'
      },
      popupAddress: {
         fontWeight: 'bold',
         marginBottom: '5px'
      },
      popupDateTime: {
         color: '#6c757d',
         fontSize: '12px',
         display: 'flex',
         alignItems: 'center',
         gap: '5px'
      },
      detailedStats: {
         fontSize: '11px',
         color: '#6c757d',
         marginTop: '2px'
      }
   }
   
   const StatItem = ({ icon, label, value, details }) => (
      <div style={styles.statItem}>
         <img src={icon} alt={label} style={{ width: 20, height: 20 }} />
         <div>
            <div style={styles.label}>{label}</div>
            <div style={styles.value}>{value}</div>
            {details && <div style={styles.detailedStats}>{details}</div>}
         </div>
      </div>
   )

   // Fonction pour obtenir le style du marqueur selon son type
   const getMarkerStyle = (type) => {
      switch(type) {
         case 'start':
            return styles.markerStart
         case 'end':
            return styles.markerEnd
         default:
            return styles.markerStart
      }
   }

   // Générer des segments de route pour la visualisation, avec différenciation par vitesse
   const getRouteLayerProps = () => {
      if (!filteredRouteData || filteredRouteData.length < 2) return []
      
      const segments = []
      let currentSegment = [filteredRouteData[0]]
      let currentState = filteredRouteData[0].properties.ignition
      let currentHighSpeed = filteredRouteData[0].properties.speed > 50
      
      for (let i = 1; i < filteredRouteData.length; i++) {
         const isHighSpeed = filteredRouteData[i].properties.speed > 50
         
         // Changement soit d'état d'ignition, soit de statut de vitesse élevée
         if (filteredRouteData[i].properties.ignition !== currentState || isHighSpeed !== currentHighSpeed) {
            // Fermer le segment actuel
            currentSegment.push(filteredRouteData[i])
            segments.push({
               coordinates: currentSegment.map(p => p.geometry.coordinates),
               ignition: currentState,
               highSpeed: currentHighSpeed,
               points: currentSegment
            })
            
            // Commencer un nouveau segment
            currentSegment = [filteredRouteData[i]]
            currentState = filteredRouteData[i].properties.ignition
            currentHighSpeed = isHighSpeed
         } else {
            currentSegment.push(filteredRouteData[i])
         }
      }
      
      // Ajouter le dernier segment s'il n'est pas vide
      if (currentSegment.length > 0) {
         segments.push({
            coordinates: currentSegment.map(p => p.geometry.coordinates),
            ignition: currentState,
            highSpeed: currentHighSpeed,
            points: currentSegment
         })
      }
      
      return segments
   }
   
   const routeSegments = getRouteLayerProps()
   
   const [selectedPoint, setSelectedPoint] = useState(null);
   const [selectedAddress, setSelectedAddress] = useState(null);
   const [selectedDateTime, setSelectedDateTime] = useState(null);
   
   const handleMarkerClick = async (point) => {
      const coords = point.geometry.coordinates;
      setSelectedPoint(point);
      setSelectedAddress("Chargement...");
      setSelectedDateTime(formatDateTime(point.properties.timestamp));
    
      try {
        const address = await reverseGeocode(coords[0], coords[1]);
        setSelectedAddress(address);
      } catch (error) {
        setSelectedAddress("Erreur lors du géocodage");
      }
    };
    
   // Fonction pour afficher le popup avec date et adresse quand on clique sur un segment
   const showSegmentPopup = async (event, segment) => {
      const {lngLat} = event
      
      // Trouver le point du segment le plus proche du clic
      let closestPoint = segment.points[0]
      let closestDistance = Infinity
      
      segment.points.forEach(point => {
         const coords = point.geometry.coordinates;
         const distance = Math.sqrt(
            Math.pow(coords[0] - lngLat.lng, 2) + Math.pow(coords[1] - lngLat.lat, 2))
         
         if (distance < closestDistance) {
            closestDistance = distance
            closestPoint = point
         }
      })
      
      // Formater la date et l'heure du point sélectionné
      const formattedDateTime = formatDateTime(closestPoint.properties.timestamp);
      
      // Obtenir l'adresse pour ce point
      try {
         const coords = closestPoint.geometry.coordinates;
         const address = await reverseGeocode(coords[0], coords[1]);
         
         setSelectedPoint(closestPoint);
         setSelectedAddress(address);
         setSelectedDateTime(formattedDateTime);
      } catch (error) {
         setSelectedAddress("Erreur lors du géocodage");
         setSelectedDateTime(formattedDateTime);
         setSelectedPoint(closestPoint);
      }
   }
   
   return (
      <>
         <div
            className="bg-white"
            style={{marginBottom:'1%', zIndex: 1, 
               position: "absolute",
               width:`${detaibyimei?'800px':'50%'}`,
                bottom: 0,
               marginLeft: `${detaibyimei?'100%':'27%'}`,
               height: "55vh",
               borderRadius: 12, 
               boxShadow: "0 0 10px rgba(0,0,0,0.1)" }}
         >
            <div style={{...styles.statsRow}}>
               <StatItem 
                  icon={distance} 
                  label="Distance" 
                  value={`${totalDistance} km`} 
               />
               <StatItem 
                  icon={clock} 
                  label="Durée totale" 
                  value={totalTime}
                  details={`Vitesse moy: ${averageSpeed} km/h`}
               />
               <StatItem 
                  icon={speed} 
                  label="Vitesse Max" 
                  value={`${maxSpeed} km/h`} 
               />
               <StatItem 
                  icon={fuel} 
                  label="Carburant" 
                  value={`${fuelConsumption} litres`} 
               />
               <div 
                  onClick={() => setShowDetail(false)}
                  style={styles.closeButton}
               >
                  <i className="pi pi-times "></i>
               </div>
            </div>
            <div
               style={{
                  height: "80%",
                  padding: "0 10px 10px 10px"
               }}
               className="container"
            >
               <Map
                  ref={mapRef}
                  initialViewState={{
                     longitude: filteredRouteData && filteredRouteData.length > 0 ? filteredRouteData[0].geometry.coordinates[0] : 29.3801993,
                     latitude: filteredRouteData && filteredRouteData.length > 0 ? filteredRouteData[0].geometry.coordinates[1] : -3.3870279,
                     zoom: 14,
                  }}
                  mapStyle={mapStyle.style}
                  mapboxAccessToken={MAPBOX_TOKEN}
                  style={{ width: "100%", height: "100%", borderRadius: "8px" }}
               >
                  <AttributionControl />
                  <GeolocateControl />
                  <NavigationControl />
                  <FullscreenControl />
                  <ScaleControl />

                  {/* Tracer les segments de trajet */}
                  {routeSegments.map((segment, index) => (
                     <Source 
                        key={`segment-${index}`} 
                        id={`route-segment-${index}`} 
                        type="geojson" 
                        data={{
                           type: "Feature",
                           properties: {},
                           geometry: {
                              type: "LineString",
                              coordinates: segment.coordinates
                           }
                        }}
                        onClick={(event) => showSegmentPopup(event, segment)}
                     >
                        <Layer
                           id={`line-segment-${index}`}
                           type="line"
                           layout={{
                              "line-cap": "round",
                              "line-join": "round",
                           }}
                           paint={{
                              "line-color": segment.highSpeed ? "#1E90FF" : 
                                          (segment.ignition === 1 ? "#4CAF50" : "#F44336"),
                              "line-width": 4,
                              "line-opacity": 0.8,
                              "line-cursor": "pointer"
                           }}
                        />
                     </Source>
                  ))}
                  
                  {/* Ajouter une couche pour visualiser la direction avec des flèches */}
                  {filteredRouteData && filteredRouteData.length > 1 && (
                     <Source
                        id="route-direction"
                        type="geojson"
                        data={lineData}
                     >
                        <Layer
                           id="route-direction-arrows"
                           type="symbol"
                           layout={{
                              "symbol-placement": "line",
                              "symbol-spacing": 100,
                              "icon-image": "arrow-right",
                              "icon-size": 0.5,
                              "icon-allow-overlap": true,
                              "icon-ignore-placement": true
                           }}
                        />
                     </Source>
                  )}

                  {/* Afficher les points clés (départ vert et arrivée rouge) */}
                  {keyPoints.map((point, index) => (
                     <Marker 
                        key={`marker-${index}`} 
                        longitude={point.geometry.coordinates[0]} 
                        latitude={point.geometry.coordinates[1]}
                        onClick={() => handleMarkerClick(point)}
                     >
                        <div style={getMarkerStyle(point.type)} title={
                           point.type === 'start' ? 'Départ' : 'Arrivée'
                        } />
                     </Marker>
                  ))}
                  
                  {/* Afficher le popup avec la date/heure et l'adresse */}
                  {selectedPoint && (
                  <Popup
                     longitude={selectedPoint.geometry.coordinates[0]}
                     latitude={selectedPoint.geometry.coordinates[1]}
                     closeOnClick={false}
                     onClose={() => {
                        setSelectedPoint(null);
                        setSelectedAddress(null);
                        setSelectedDateTime(null);
                     }}
                  >
                     <div style={styles.popupContent}>
                        <div>
                           <div className="d-flex" style={styles.popupAddress}>
                              <i className="pi pi-map-marker ml-2" style={{ fontSize: "1rem" }}></i>
                              <div>{selectedAddress || "Chargement..."}</div>
                           </div>
                        </div>
                        <div style={styles.popupDateTime}>
                           <i className="pi pi-calendar ml-2" style={{ fontSize: "0.8rem" }}></i>
                           <div>{selectedDateTime || formatDateTime(selectedPoint.properties.timestamp)}</div>
                        </div>
                     </div>
                  </Popup>
                  )}
               </Map>
            </div>
         </div>
      </>
   )
}