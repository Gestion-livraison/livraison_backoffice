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
import 'moment/locale/fr' // Import de la localisation française pour moment

export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"
// Fonction pour filtrer les données du trajet en fonction de l'ignition
const filterRouteDataByIgnition = (data) => {
  if (!data || data.length < 2) return [];
  
  const filteredData = [];
  let ignitionStarted = false;
  let ignitionEnded = false;
  
  for (let i = 0; i < data.length; i++) {
    const point = data[i];
    
    // Commencer à capturer les points quand l'ignition passe à 1
    if (!ignitionStarted && point.ignition === 1) {
      ignitionStarted = true;
    }
    
    // Ajouter le point si l'ignition a commencé et n'est pas encore terminée
    if (ignitionStarted && !ignitionEnded) {
      filteredData.push(point);
      
      // Si l'ignition passe à 0, marquer la fin pour arrêter la capture
      if (point.ignition === 0) {
        ignitionEnded = true;
      }
    }
  }
  
  return filteredData;
};

// Fonction pour formater la date et l'heure avec le nom du jour
const formatDateTime = (timestamp) => {
  if (!timestamp) return 'Date inconnue';
  
  // Utiliser moment.js pour formater la date
  moment.locale('fr'); // Définir la locale en français
  const date = moment(timestamp);
  
  // Format: Jour de la semaine, Date (JJ/MM/YYYY) à HH:MM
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
                  ? filteredRouteData.map((point) => [point.longitude, point.latitude]) 
                  : [],
            },
         },
      ],
   }

   // Calculer les limites pour le cadrage automatique
   const getBounds = () => {
      if (!filteredRouteData || filteredRouteData.length === 0) return null
      
      // Trouver les coordonnées min et max
      let minLng = filteredRouteData[0].longitude
      let maxLng = filteredRouteData[0].longitude
      let minLat = filteredRouteData[0].latitude
      let maxLat = filteredRouteData[0].latitude
      
      filteredRouteData.forEach(point => {
         minLng = Math.min(minLng, point.longitude)
         maxLng = Math.max(maxLng, point.longitude)
         minLat = Math.min(minLat, point.latitude)
         maxLat = Math.max(maxLat, point.latitude)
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
        // Point de départ (premier point filtré)
        { ...filteredRouteData[0], type: 'start' },
        // Point d'arrivée (dernier point filtré)
        { ...filteredRouteData[filteredRouteData.length - 1], type: 'end' }
      ];
      
      return points;
    };
  
    const keyPoints = getKeyPoints();

   // Function to calculate distance between two points in kilometers
   const haversineDistance = (coords1, coords2) => {
      const toRad = (value) => (value * Math.PI) / 180
      const R = 6371 // Radius of the Earth in kilometers
      const dLat = toRad(coords2?.latitude - coords1.latitude)
      const dLon = toRad(coords2?.longitude - coords1.longitude)

      const a =
         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
         Math.cos(toRad(coords1?.latitude)) *
            Math.cos(toRad(coords2?.latitude)) *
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
            { latitude: data[i].latitude, longitude: data[i].longitude },
            { latitude: data[i + 1].latitude, longitude: data[i + 1].longitude },
         )
      }
      return totalDistance.toFixed(2) // Return distance rounded to 2 decimal places
   }
   // Calculate total time
   const calculateTotalTime = (data) => {
      if (!data || data.length < 2) return 0

      const startTime = new Date(data[0].timestamp) // Assuming 'timestamp' is in a valid format
      const endTime = new Date(data[data.length - 1].timestamp)

      const totalTime = (endTime - startTime) / 1000 // Time in seconds
      return totalTime
   }

   // Calculate maximum speed
   const calculateMaxSpeed = (data) => {
      if (!data || data.length === 0) return 0

      let maxSpeed = 0

      data.forEach((point) => {
         if (point.speed > maxSpeed) {
            maxSpeed = point.speed
         }
      })

      return maxSpeed // Return maximum speed
   }
   
   // Calculate fuel consumption
   const calculateFuelConsumption = (distance) => {
      const consumptionPerKm = 8
      if (consumptionPerKm <= 0) return 0
      return ((distance / 100) * consumptionPerKm).toFixed(2) // Fuel consumption in liters
   }
   
   // Utiliser les données filtrées pour les calculs
   const totalDistance = calculateTotalDistance(filteredRouteData)
   const totalTimeInSeconds = calculateTotalTime(filteredRouteData)
   const totalHours = Math.floor(totalTimeInSeconds / 3600)
   const totalMinutes = Math.floor((totalTimeInSeconds % 3600) / 60)
   const totalTime = `${totalHours}h ${totalMinutes}min`
   const maxSpeed = calculateMaxSpeed(filteredRouteData)
   const fuelConsumption = calculateFuelConsumption(totalDistance)
   
   const styles = {
      wrapper: {
         width: "35%",
         position: "absolute",
         zIndex: 1,
         backgroundColor: "white",
         borderRadius: 12,
         padding: 12,
         marginLeft: 8,
         marginTop: "1.5%",
      },
      row: {
         display: "flex",
         gap: "8px",
         height: "30%",
      },
      card: {
         borderRadius: 12,
         padding: 10,
         flex: 1,
         color: "white",
         minWidth: "30%",
         display: "flex",
         flexDirection: "column",
         justifyContent: "space-between",
      },
      gradientPurple: {
         background: "linear-gradient(to bottom, #ece5e2, #611774)",
      },
      gradientBlue: {
         background: "linear-gradient(to bottom, #ece5e2, #305383)",
      },
      gradientDarkBlue: {
         background: "linear-gradient(to bottom, #ece5e2, #070668)",
      },
      profile: {
         display: "flex",
         alignItems: "center",
         gap: 8,
      },
      avatar: {
         borderRadius: "50%",
         width: 30,
         height: 30,
         objectFit: "cover",
      },
      infoBlock: {
         fontSize: 12,
         fontWeight: "bold",
         marginTop: 6,
      },
      textWhite: {
         color: "white",
      },
      statsRow: {
         display: "flex",
         justifyContent: "space-between",
         flexWrap: "wrap",
         marginTop: 16,
         marginBottom: 8,
         padding: "0 4px",
      },
      statItem: {
         display: "flex",
         alignItems: "center",
         gap: 6,
         minWidth: "24%",
         marginBottom: 8,
      },
      mapContainer: {
         border: "1px solid #ddd",
         borderRadius: 12,
         height: "50vh",
         marginTop: 8,
         padding: 6,
      },
      label: {
         fontSize: 12,
         color: "#333",
      },
      value: {
         fontSize: 12,
         color: "#777",
      },
      closeButton: {
         cursor: "pointer",
         padding: "5px",
         borderRadius: "50%",
         transition: "background-color 0.2s",
      },
      markerStart: {
         width: "20px",
         height: "20px",
         backgroundColor: "#4CAF50",
         borderRadius: "50%",
         border: "2px solid white",
         boxShadow: "0 0 5px rgba(0,0,0,0.3)",
      },
      markerEnd: {
         width: "20px",
         height: "20px",
         backgroundColor: "#F44336",
         borderRadius: "50%",
         border: "2px solid white",
         boxShadow: "0 0 5px rgba(0,0,0,0.3)",
      },
      markerIgnitionOn: {
         width: "16px",
         height: "16px",
         backgroundColor: "#4CAF50",
         borderRadius: "50%",
         border: "2px solid white",
         boxShadow: "0 0 3px rgba(0,0,0,0.3)",
      },
      markerIgnitionOff: {
         width: "16px",
         height: "16px",
         backgroundColor: "#F44336",
         borderRadius: "50%",
         border: "2px solid white",
         boxShadow: "0 0 3px rgba(0,0,0,0.3)",
      },
      popupContent: {
         maxWidth: "250px",
         fontSize: "12px",
      },
      popupAddress: {
         marginTop: "8px",
         display: "flex",
         alignItems: "flex-start",
         gap: "5px",
      },
      popupDateTime: {
         marginTop: "8px",
         display: "flex",
         alignItems: "flex-start",
         gap: "5px",  
      },
      popupSection: {
         borderTop: "1px solid #eee",
         paddingTop: "5px",
         marginTop: "5px",
      }
   }
   
   const StatItem = ({ icon, label, value }) => (
      <div style={styles.statItem}>
         <img src={icon} alt={label} style={{ width: 20, height: 20 }} />
         <div>
            <div style={styles.label}>{label}</div>
            <div style={styles.value}>{value}</div>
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
         case 'ignition_on':
            return styles.markerIgnitionOn
         case 'ignition_off':
            return styles.markerIgnitionOff
         default:
            return styles.markerIgnitionOn
      }
   }

   // Générer des segments de route pour la visualisation, avec différenciation par vitesse
   const getRouteLayerProps = () => {
      // Utiliser les données filtrées
      if (!filteredRouteData || filteredRouteData.length < 2) return []
      
      const segments = []
      let currentSegment = [filteredRouteData[0]]
      let currentState = filteredRouteData[0].ignition
      let currentHighSpeed = filteredRouteData[0].speed > 50
      
      for (let i = 1; i < filteredRouteData.length; i++) {
         const isHighSpeed = filteredRouteData[i].speed > 50
         
         // Changement soit d'état d'ignition, soit de statut de vitesse élevée
         if (filteredRouteData[i].ignition !== currentState || isHighSpeed !== currentHighSpeed) {
            // Fermer le segment actuel
            currentSegment.push(filteredRouteData[i])
            segments.push({
               coordinates: currentSegment.map(p => [p.longitude, p.latitude]),
               ignition: currentState,
               highSpeed: currentHighSpeed,
               points: currentSegment // Stocker les points complets pour accéder aux données lors du clic
            })
            
            // Commencer un nouveau segment
            currentSegment = [filteredRouteData[i]]
            currentState = filteredRouteData[i].ignition
            currentHighSpeed = isHighSpeed
         } else {
            currentSegment.push(filteredRouteData[i])
         }
      }
      
      // Ajouter le dernier segment s'il n'est pas vide
      if (currentSegment.length > 0) {
         segments.push({
            coordinates: currentSegment.map(p => [p.longitude, p.latitude]),
            ignition: currentState,
            highSpeed: currentHighSpeed,
            points: currentSegment
         })
      }
      
      return segments
   }
   
   const routeSegments = getRouteLayerProps()
   
   const [popupData, setPopupData] = useState(null)

   const [selectedPoint, setSelectedPoint] = useState(null);
   const [selectedAddress, setSelectedAddress] = useState(null);
   const [selectedDateTime, setSelectedDateTime] = useState(null);
   
   const handleMarkerClick = async (point) => {
      setSelectedPoint(point);
      setSelectedAddress("Chargement...");
      
      // Formater la date et l'heure du point sélectionné
      setSelectedDateTime(formatDateTime(point.timestamp));
    
      try {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${point.longitude},${point.latitude}.json?access_token=${MAPBOX_TOKEN}`
        );
        const data = await res.json();
        const address = data.features?.[0]?.place_name || "Adresse non trouvée";
        setSelectedAddress(address);
      } catch (error) {
        setSelectedAddress("Erreur lors du géocodage");
      }
    };
    
   // Fonction pour afficher le popup avec date et adresse quand on clique sur un segment
   const showSegmentPopup = async (event, segment) => {
      // Obtenir les coordonnées du clic
      const {lngLat} = event
      
      // Trouver le point du segment le plus proche du clic
      let closestPoint = segment.points[0]
      let closestDistance = Infinity
      
      segment.points.forEach(point => {
         const distance = Math.sqrt(
            Math.pow(point.longitude - lngLat.lng, 2) + 
            Math.pow(point.latitude - lngLat.lat, 2)
         )
         
         if (distance < closestDistance) {
            closestDistance = distance
            closestPoint = point
         }
      })
      
      // Formater la date et l'heure du point sélectionné
      const formattedDateTime = formatDateTime(closestPoint.timestamp);
      
      // Obtenir l'adresse pour ce point
      try {
         const address = await reverseGeocode(closestPoint.longitude, closestPoint.latitude);
         
         // Mettre à jour les données du popup
         setSelectedPoint({
            ...closestPoint,
            formattedDateTime,
            address
         });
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
               
                  <StatItem icon={distance} label="Distance" value={`${totalDistance} km`} />
                  <StatItem icon={clock} label="Temps" value={totalTime} />
                  <StatItem icon={speed} label="Vitesse Max" value={`${maxSpeed} km/h`} />
                  <StatItem icon={fuel} label="Carburant" value={`${fuelConsumption} litres`} />
               <div 
                  onClick={() => setShowDetail(false)}
                  style={styles.closeButton}
                  // className="hover:bg-gray-200"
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
                     longitude: filteredRouteData && filteredRouteData.length > 0 ? filteredRouteData[0].longitude : 29.3801993,
                     latitude: filteredRouteData && filteredRouteData.length > 0 ? filteredRouteData[0].latitude : -3.3870279,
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

                  {/* Tracer les segments de trajet avec des couleurs différentes selon l'état d'allumage et la vitesse */}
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
                              "line-color": segment.highSpeed ? "#1E90FF" : // Bleu pour vitesse > 50km/h
                                          (segment.ignition === 1 ? "#4CAF50" : "#F44336"), // Vert pour allumé, rouge pour éteint
                              "line-width": 4,
                              "line-opacity": 0.8,
                              "line-cursor": "pointer" // Changement de curseur pour indiquer qu'on peut cliquer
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

                  {/* Afficher les points clés */}
                  {keyPoints.map((point, index) => (
                     <Marker 
                        key={`marker-${index}`} 
                        longitude={point.longitude} 
                        latitude={point.latitude}
                        onClick={() => handleMarkerClick(point)}
                     >
                        <div style={getMarkerStyle(point.type)} title={
                           point.type === 'start' ? 'Départ' : 
                           point.type === 'end' ? 'Arrivée' : 
                           point.type === 'ignition_on' ? 'Démarrage moteur' : 'Arrêt moteur'
                        } />
                     </Marker>
                  ))}
                  
                  {/* Afficher le popup avec la date/heure et l'adresse */}
                  {selectedPoint && (
                  <Popup
                     longitude={selectedPoint.longitude}
                     latitude={selectedPoint.latitude}
                     closeOnClick={false}
                     onClose={() => {
                        setSelectedPoint(null);
                        setSelectedAddress(null);
                        setSelectedDateTime(null);
                     }}
                  >
                     <div style={styles.popupContent}>
                     
                        
                      
                        {/* Ligne de séparation */}
                        <div >
                           {/* Afficher l'adresse */}
                           <div className="d-flex" style={styles.popupAddress}>
                              <i className="pi pi-map-marker ml-2" style={{ fontSize: "1rem" }}></i>
                              <div>{selectedAddress || "Chargement..."}</div>
                           </div>
                        </div>
                           {/* Afficher la date et l'heure */}
                        <div style={styles.popupDateTime}>
                           <i className="pi pi-calendar ml-2" style={{ fontSize: "0.8rem" }}></i>
                           <div>{selectedDateTime || formatDateTime(selectedPoint.timestamp)}</div>
                        </div>
                        
                        {/* Afficher la vitesse si disponible */}
                        {/* {selectedPoint.speed !== undefined && (
                           <div style={styles.popupSection}>
                              <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                 <img src={speed} alt="speed" style={{ width: 14, height: 14 }} />
                                 <div>Vitesse: {selectedPoint.speed} km/h</div>
                              </div>
                           </div>
                        )} */}
                     </div>
                  </Popup>
                  )}
               </Map>
            </div>
         </div>
      </>
   )
}