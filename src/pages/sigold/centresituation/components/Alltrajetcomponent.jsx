import React, { useState, useEffect } from "react"
import { Skeleton } from "primereact/skeleton"
import DetailPartrajet from "./DetailPartrajet"
import { Image } from "primereact/image"

// Fonction améliorée pour calculer la distance haversine avec plus de précision
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
   const R = 6371 // Rayon de la Terre en km
   const φ1 = (lat1 * Math.PI) / 180
   const φ2 = (lat2 * Math.PI) / 180
   const Δφ = ((lat2 - lat1) * Math.PI) / 180
   const Δλ = ((lon2 - lon1) * Math.PI) / 180

   const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + 
             Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

   return R * c // Distance en km
}

// Fonction pour valider les coordonnées GPS
function isValidCoordinate(lat, lon) {
   return !isNaN(lat) && !isNaN(lon) && 
          lat >= -90 && lat <= 90 && 
          lon >= -180 && lon <= 180 &&
          Math.abs(lat) > 0.001 && Math.abs(lon) > 0.001 // Exclure les coordonnées trop proches de (0,0)
}

// Fonction pour calculer la durée exacte d'un trajet
function calculateTripDuration(features) {
   if (!features || features.length < 2) return 0

   // Obtenir les timestamps de début et fin
   const startTime = features[0]?.properties?.timestamp || features[0]?.properties?.time
   const endTime = features[features.length - 1]?.properties?.timestamp || 
                   features[features.length - 1]?.properties?.time

   if (!startTime || !endTime) return 0

   const start = new Date(startTime)
   const end = new Date(endTime)
   
   return end - start // Durée en millisecondes
}

// Fonction pour calculer la distance exacte d'un trajet
function calculateTripDistance(features) {
   if (!features || features.length < 2) return 0

   let totalDistance = 0
   let validSegments = 0

   for (let i = 0; i < features.length - 1; i++) {
      const current = features[i]
      const next = features[i + 1]

      if (current?.geometry?.coordinates && next?.geometry?.coordinates) {
         const [lon1, lat1] = current.geometry.coordinates
         const [lon2, lat2] = next.geometry.coordinates
         // Vérifier que les coordonnées sont valides
         if (isValidCoordinate(lat1, lon1) && isValidCoordinate(lat2, lon2)) {
            const segmentDistance = calculateHaversineDistance(lat1, lon1, lat2, lon2)        
            // Filtrer les segments anormalement longs (possibles erreurs GPS)
            if (segmentDistance > 0 && segmentDistance < 10) { // Max 10km entre deux points
               totalDistance += segmentDistance
               validSegments++
            }
         }
      }
   }
   console.log(`Distance calculée: ${totalDistance.toFixed(3)} km sur ${validSegments} segments valides`)
   return totalDistance
}
// Fonction pour formater la durée avec plus de précision
function formatDurationPrecise(milliseconds) {
   if (!milliseconds || milliseconds <= 0) return "0 min"
   const totalSeconds = Math.floor(milliseconds / 1000)
   const hours = Math.floor(totalSeconds / 3600)
   const minutes = Math.floor((totalSeconds % 3600) / 60)
   const seconds = totalSeconds % 60
   const parts = []
   if (hours > 0) parts.push(`${hours}h`)
   if (minutes > 0) parts.push(`${minutes}min`)
   if (seconds > 0 && hours === 0) parts.push(`${seconds}s`) // Afficher les secondes seulement si < 1h
   return parts.join(' ') || "0 min"
}

// Fonction pour formater la distance avec précision appropriée
function formatDistance(km) {
   if (km < 1) {
      return `${Math.round(km * 1000)} m`
   } else if (km < 10) {
      return `${km.toFixed(2)} km`
   } else {
      return `${km.toFixed(1)} km`
   }
}

// Skeleton Loader Component
const TrajetSkeleton = () => (
   <div 
      className="mb-3"
      style={{
         border: "1px solid #ddd",
         borderRadius: 6,
         backgroundColor: "#f9f9f9",
         padding: "10px",
         boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
      }}
   >
      {/* Header Section */}
      <div className="d-flex align-items-center mb-2">
         <Skeleton shape="circle" size="3rem" className="mr-2" />
         <div className="flex-grow-1">
            <Skeleton width="60%" height="1rem" className="mb-1" />
            <Skeleton width="40%" height="0.75rem" />
         </div>
         <div className="d-flex">
            <Skeleton shape="circle" size="2rem" className="mr-2" />
            <Skeleton shape="circle" size="2rem" />
         </div>
      </div>

      {/* Details Section */}
      <div className="d-flex justify-content-between mt-2">
         <div className="d-flex align-items-center">
            <Skeleton shape="circle" size="1.5rem" className="mr-1" />
            <Skeleton width="6rem" height="0.9rem" />
         </div>
         <div className="d-flex align-items-center">
            <Skeleton shape="circle" size="1.5rem" className="mr-1" />
            <Skeleton width="4rem" height="0.9rem" />
         </div>
         <div className="d-flex align-items-center">
            <Skeleton shape="circle" size="1.5rem" className="mr-1" />
            <Skeleton width="5rem" height="0.9rem" />
         </div>
      </div>
   </div>
)

export default function Alltrajetcomponent({ truckingcar, isLoading = false }) {
   const [showDetaildata, setShowDetaildata] = useState()
   const [showDetail, setShowDetail] = useState(false)
   const [detaibyimei, setDetailbyimei] = useState(false)
   const [validTrajets, setValidTrajets] = useState([])

   const showdetailtrajetdata = (data) => {
      setShowDetaildata(data)
   }

   const showmodaltrajep = () => {
      setShowDetail(true)
      setDetailbyimei(true)
   }

   useEffect(() => {
      if (!truckingcar || truckingcar.length === 0) return

      const processedTrajets = truckingcar.map((chauf) => {
         const routePoints = chauf?.fileData?.features || []
         
         // Calculs avec les nouvelles fonctions améliorées
         const totalDistance = calculateTripDistance(routePoints)
         const totalDuration = calculateTripDuration(routePoints)
         
         // Informations détaillées du trajet
         const startTime = routePoints[0]?.properties?.timestamp || routePoints[0]?.properties?.time
         const endTime = routePoints[routePoints.length - 1]?.properties?.timestamp || 
                         routePoints[routePoints.length - 1]?.properties?.time
         
         const tripDetails = {
            startTime,
            endTime,
            pointCount: routePoints.length,
            avgSpeed: totalDuration > 0 ? (totalDistance / (totalDuration / 1000 / 3600)) : 0 // km/h
         }

         let validPoints = []
         // Filtrer les points valides pour l'affichage
         for (let i = 0; i < routePoints.length; i++) {
            const point = routePoints[i]
            if (point?.geometry?.coordinates) {
               const [lon, lat] = point.geometry.coordinates
               if (isValidCoordinate(lat, lon)) {
                  validPoints.push(point)
               }
            }
         }

         return {
            ...chauf,
            distance: totalDistance,
            duration: totalDuration,
            tripDetails,
            validPoints,
            isValid: totalDistance > 0 && totalDuration > 0,
            formattedDistance: formatDistance(totalDistance),
            formattedDuration: formatDurationPrecise(totalDuration)
         }
      })

      // Filtrer uniquement les trajets valides (distance > 0 et durée > 0)
      const filtered = processedTrajets.filter((traj) => traj.isValid)

      // Calcul des temps de repos entre trajets valides
      const restTimes = []
      for (let i = 0; i < filtered.length - 1; i++) {
         const currentEnd = filtered[i].tripDetails.endTime
         const nextStart = filtered[i + 1].tripDetails.startTime

         if (currentEnd && nextStart) {
            const endTime = new Date(currentEnd)
            const startTime = new Date(nextStart)
            restTimes[i] = startTime - endTime
         } else {
            restTimes[i] = null
         }
      }

      setValidTrajets(
         filtered.map((traj, index) => ({
            ...traj,
            restTime: restTimes[index - 1], // Le repos précédant le trajet
         })),
      )
   }, [truckingcar])

   const formatDuration = (ms) => {
      if (!ms || ms <= 0) return "Pas de données"

      const seconds = Math.floor(ms / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)

      return (
         [
            hours > 0 ? `${hours}h` : null,
            minutes % 60 > 0 ? `${minutes % 60}m` : null,
            seconds % 60 > 0 ? `${seconds % 60}s` : null,
         ]
            .filter(Boolean)
            .join(" ") || "0s"
      )
   }

   const formatTime = (timestamp) => {
      if (!timestamp) return "N/A"
      const date = new Date(timestamp)
      return date.toLocaleTimeString("fr-FR", {
         hour: "2-digit",
         minute: "2-digit",
         second: "2-digit"
      })
   }

   const formatTimeRange = (startTime, endTime) => {
      if (!startTime || !endTime) return "N/A"
      return `${formatTime(startTime)} - ${formatTime(endTime)}`
   }

   return (
      <>
         <div
            className="container mt-3"
            style={{
               border: "1px solid #ddd",
               borderRadius: 8,
               padding: "15px",
               maxHeight: "400px",
               overflowY: "auto",
            }}
         >
            {isLoading ? (
               // Skeleton Loaders
               <>
                  <TrajetSkeleton />
                  <TrajetSkeleton />
                  <TrajetSkeleton />
               </>
            ) : validTrajets.length === 0 ? (
               // Empty State
               <div className="text-center text-muted p-4">
                  <i className="pi pi-info-circle mr-2"></i>
                  Aucun trajet valide à afficher
               </div>
            ) : (
               // Actual Trajets
               validTrajets.map((traj, index) => {
                  return (
                     <React.Fragment key={index}>
                        <div
                           className="mb-3"
                           style={{
                              border: "1px solid #ddd",
                              borderRadius: 6,
                              backgroundColor: "#f9f9f9",
                              padding: "10px",
                              boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                              cursor: "pointer",
                           }}
                           onClick={() => {
                              setShowDetaildata(traj.validPoints)
                              showmodaltrajep()
                           }}
                        >
                           <div className="d-flex align-items-center">
                              <Image
                                 src={traj.chauffeurs?.rows[0]?.chauffeur?.PHOTO_PASSPORT}
                                 imageStyle={{ width: 30, height: 30, borderRadius: "50%" }}
                                 preview
                              />
                              <div className="ml-2">
                                 <div style={{ fontSize: 15, color: "#333" }}>
                                    {traj.chauffeurs?.rows[0]?.chauffeur?.NOM}{" "}
                                    {traj.chauffeurs?.rows[0]?.chauffeur?.PRENOM}
                                 </div>
                                 <div className="text-muted" style={{ fontSize: "12px" }}>
                                    {formatTimeRange(traj.tripDetails.startTime, traj.tripDetails.endTime)}
                                 </div>
                              </div>
                              <div className="ml-auto d-flex align-items-center">
                                 <i className="pi pi-phone" style={{ fontSize: "1rem" }}></i>
                                 <i className="pi pi-compass ml-3" style={{ fontSize: "1rem" }}></i>
                              </div>
                           </div>

                           <div className="d-flex align-items-center mt-2 justify-content-between">
                              <div className="d-flex align-items-center">
                                 <i className="pi pi-car ml-1" style={{ fontSize: "0.8rem" }}></i>
                                 <div className="ml-1">
                                    <span style={{ fontSize: 12 }}>
                                       {traj.vehicule?.marques?.DESC_MARQUE} - {traj.vehicule?.modele?.DESC_MODELE}
                                    </span>
                                 </div>
                              </div>
                              
                              <div className="d-flex align-items-center ml-2">
                                 <i className="pi pi-map-marker text-primary" style={{ fontSize: "0.8rem" }}></i>
                                 <div className="ml-1" style={{ fontSize: 14, fontWeight: 600 }}>
                                    {traj.formattedDistance}
                                 </div>
                              </div>
                              
                              <div className="d-flex align-items-center ml-2">
                                 <i className="pi pi-clock text-primary" style={{ fontSize: "0.8rem" }}></i>
                                 <div className="ml-1" style={{ fontSize: 14, fontWeight: 600 }}>
                                    {traj.formattedDuration}
                                 </div>
                              </div>
                              
                              <div className="d-flex align-items-center ml-2">
                                 <i className="pi pi-gauge text-success" style={{ fontSize: "0.8rem" }}></i>
                                 <div className="ml-1" style={{ fontSize: 12, color: "#28a745" }}>
                                    {traj.tripDetails.avgSpeed.toFixed(1)} km/h
                                 </div>
                              </div>
                           </div>
                           
                           {/* Informations supplémentaires */}
                           <div className="mt-2 pt-2" style={{ borderTop: "1px solid #eee" }}>
                              <div className="d-flex align-items-center text-muted" style={{ fontSize: "11px" }}>
                                 <i className="pi pi-info-circle mr-1"></i>
                                 <span>{traj.tripDetails.pointCount} points GPS</span>
                              </div>
                           </div>
                        </div>

                        {index > 0 && traj.restTime && (
                           <div
                              className="mt-3 p-2 container mb-3"
                              style={{
                                 backgroundColor: "#e8f4fc",
                                 borderRadius: 4,
                              }}
                           >
                              <div className="d-flex align-items-center">
                                 <i className="pi pi-clock text-primary mr-2"></i>
                                 <div style={{ fontSize: 13, fontWeight: 500 }}>Temps de repos</div>
                                 <div
                                    className="ml-2"
                                    style={{
                                       fontSize: 13,
                                       fontWeight: 600,
                                       color: traj.restTime > 0 ? "#28a745" : "#6c757d",
                                    }}
                                 >
                                    {formatDuration(traj.restTime)}
                                 </div>
                              </div>
                           </div>
                        )}
                     </React.Fragment>
                  )
               })
            )}
         </div>

         {showDetail && (
            <DetailPartrajet
               routeData={showDetaildata}
               setShowDetail={setShowDetail}
               showDetail={showDetail}
               detaibyimei={detaibyimei}
            />
         )}
      </>
   )
}