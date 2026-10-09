import { useRef, useState } from "react"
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
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import fuel from "../../../../../public/images/gas-pump.png"
import speed from "../../../../../public/images/speed.png"
import clock from "../../../../../public/images/clock.png"
import distance from "../../../../../public/images/distance.png"
export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

export default function DetailtrajetMap({ routeData }) {
   const mapRef = useRef(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v12",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })

   // Préparer les coordonnées pour la ligne
   const lineData = {
      type: "FeatureCollection",
      features: [
         {
            type: "Feature",
            geometry: {
               type: "LineString",
               coordinates: routeData.map((point) => [point.longitude, point.latitude]), // [longitude, latitude]
            },
         },
      ],
   }

   // Définir les coordonnées initiales
   const initialCoordinates =
      routeData.length > 0
         ? {
              longitude: routeData[0].longitude,
              latitude: routeData[0].latitude,
           }
         : { longitude: 0, latitude: 0 }

   // Ajuster le niveau de zoom initial
   const zoomLevel = routeData.length > 0 ? 23 : 2 // Plus large si pas de données

   // Traiter routeData pour créer des marqueurs uniques basés sur l'état d'allumage
   const uniqueMarkers = []
   let lastIgnitionState = null

   routeData.forEach((point) => {
      if (point.ignition !== lastIgnitionState) {
         uniqueMarkers.push(point)
         lastIgnitionState = point.ignition // Mettre à jour l'état précédent
      }
   })

   // Function to calculate distance between two points in kilometers
   const haversineDistance = (coords1, coords2) => {
      const toRad = (value) => (value * Math.PI) / 180
      const R = 6371 // Radius of the Earth in kilometers

      const dLat = toRad(coords2.latitude - coords1.latitude)
      const dLon = toRad(coords2.longitude - coords1.longitude)

      const a =
         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
         Math.cos(toRad(coords1.latitude)) * Math.cos(toRad(coords2.latitude)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

      return R * c // Distance in kilometers
   }

   // Calculate total distance
   const calculateTotalDistance = (data) => {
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
      if (data.length === 0) return 0

      const startTime = new Date(data[0].timestamp) // Assuming 'timestamp' is in a valid format
      const endTime = new Date(data[data.length - 1].timestamp)

      const totalTime = (endTime - startTime) / 1000 // Time in seconds
      return totalTime // You can convert to hours, minutes, etc. as needed
   }

    // Calculate maximum speed
    const calculateMaxSpeed = (data) => {
      if (data.length === 0) return 0;

      let maxSpeed = 0;

      data.forEach(point => {
         if (point.speed > maxSpeed) { // Assuming 'speed' is in km/h
            maxSpeed = point.speed;
         }
      });

      return maxSpeed; // Return maximum speed
   };
  // Calculate fuel consumption
  const calculateFuelConsumption = (distance) => {
   const consumptionPerKm =8
   if (consumptionPerKm  <= 0) return 0; // Handle case where consumption is invalid
   return ((distance / 100) * consumptionPerKm).toFixed(2); // Fuel consumption in liters
};
   const totalDistance = calculateTotalDistance(routeData)
   const totalTimeInSeconds = calculateTotalTime(routeData)
   const totalHours = Math.floor(totalTimeInSeconds / 3600)
   const totalMinutes = Math.floor((totalTimeInSeconds % 3600) / 60)
   const totalTime = `${totalHours}h ${totalMinutes}min`
   const maxSpeed = calculateMaxSpeed(routeData);
   const fuelConsumption = calculateFuelConsumption(totalDistance);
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
         padding: "0 8px",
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
   return (
      <>
         <div style={styles.statsRow}>
            <StatItem icon={distance} label="Distance" value={`${totalDistance} km`} />
            <StatItem icon={clock} label="Temps" value={totalTime} />
            <StatItem icon={speed} label="Vitesse Max" value={`${maxSpeed} km/h`} />
            <StatItem icon={fuel} label="Carburant" value={`${fuelConsumption} litres`} />
         </div>
         <div
            style={{
               height: "85%",
            }}
         >
            <Map
               initialViewState={{
                  longitude: 29.3801993,
                  latitude: -3.3870279,
                  zoom: 14,
               }}
               mapStyle={mapStyle.style}
               mapboxAccessToken={MAPBOX_TOKEN}
               style={{ width: "100%", height: "100%" }}
            >
               <AttributionControl />
               <GeolocateControl />
               <NavigationControl />
               <FullscreenControl />
               <ScaleControl />

               {/* Tracer la ligne du trajet si suffisamment de points */}
               {routeData.length > 1 && (
                  <Source id="route" type="geojson" data={lineData}>
                     <Layer
                        id="line"
                        type="line"
                        layout={{
                           "line-cap": "round",
                           "line-join": "round",
                        }}
                        paint={{
                           "line-color": "red", // Couleur de la ligne
                           "line-width": 4, // Largeur de la ligne
                        }}
                     />
                  </Source>
               )}

               {/* Rendre des marqueurs uniques */}
               {uniqueMarkers.map((point, index) => (
                  <Marker key={index} longitude={point.longitude} latitude={point.latitude}>
                     <div
                        style={{
                           width: "20px",
                           height: "20px",
                           backgroundColor: point.ignition === 1 ? "green" : "red",
                           borderRadius: "50%",
                        }}
                     />
                     {/* {point.ignition === 1 ?<i className="pi pi-map-marker text-success" style={{fontSize:'1.9rem'}}></i>:<i className="pi pi-map-marker bg-danger" style={{fontSize:'1.9rem'}}></i>} */}
                  </Marker>
               ))}
            </Map>
         </div>
      </>
   )
}
