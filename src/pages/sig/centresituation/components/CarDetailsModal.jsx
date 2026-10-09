import React, { useState, useEffect, useRef } from "react"
import Map, { FullscreenControl, GeolocateControl, Layer, Marker, NavigationControl, Source, Popup } from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import { Dialog } from "primereact/dialog"
import { Button } from "primereact/button"
import { Badge } from "primereact/badge"
import { ProgressSpinner } from "primereact/progressspinner"
import { Card } from "primereact/card"
import { Toast } from "primereact/toast"
import { Tooltip } from "primereact/tooltip"
import { Dropdown } from "primereact/dropdown"
import { Menu } from "primereact/menu"
import { Divider } from "primereact/divider"
import { Panel } from "primereact/panel"
import { Image } from "primereact/image"
import {
   Car,
   Clock,
   Route,
   X,
   MapPin,
   Calendar,
   Loader2,
   Undo2,
   CheckCircle,
   AlertCircle,
   RotateCcw,
   Trash2,
   Activity,
   Navigation,
   Play,
   Square,
   Circle,
   Shield,
   AlertTriangle,
   Fuel,
   User,
   ChevronsUpDown,
} from "lucide-react"
import axios from "axios"
import * as turf from "@turf/turf"
import { formatDateTime } from "../../../../lib/dates"
import "bootstrap/dist/css/bootstrap.min.css"
import "primereact/resources/themes/saga-blue/theme.css"
import "primereact/resources/primereact.min.css"
import fetchApi from "../../../../helpers/fetchApi"

const TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"
const API_BASE_URL = "https://metebusiness.com:8443"

// Map styles options
const mapStyles = [
   { label: "Navigation Night", value: "mapbox://styles/mapbox/navigation-night-v1" },
   { label: "Streets", value: "mapbox://styles/mapbox/streets-v12" },
   { label: "Satellite", value: "mapbox://styles/mapbox/satellite-streets-v12" },
   { label: "Outdoors", value: "mapbox://styles/mapbox/outdoors-v12" },
]

// Utility functions
const convertPath = (originalPath) => {
   const prefixToReplace = "/var/www/html/api_teltonika_v2/IMEI/"
   if (originalPath.startsWith(prefixToReplace)) {
      const imeiAndFile = originalPath.replace(prefixToReplace, "")
      return `/media/${imeiAndFile}`
   }
   return originalPath
}

const reverseGeocode = async (lng, lat) => {
   try {
      const response = await fetch(
         `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${TOKEN}`,
      )
      const data = await response.json()
      if (data.features && data.features.length > 0) {
         return { loading: false, locationName: data.features[0].place_name }
      }
   } catch (error) {
      console.error("Geocoding error:", error)
   }
   return { loading: false, locationName: "" }
}

const isValidCoordinate = (coord) => {
   return typeof coord === "number" && !isNaN(coord) && isFinite(coord)
}

const isValidLngLat = (lng, lat) => {
   return (
      isValidCoordinate(lng) &&
      isValidCoordinate(lat) &&
      lng >= -180 &&
      lng <= 180 &&
      lat >= -90 &&
      lat <= 90
   )
}

// Map Style Selector Component
function MapStyleSelector({ mapStyle, setMapStyle }) {
   return (
      <div className="position-absolute" style={{ top: "10px", left: "10px", zIndex: 10 }}>
         <Dropdown
            value={mapStyle}
            onChange={(e) => setMapStyle(e.value)}
            options={mapStyles}
            placeholder="Style"
            className="p-inputtext-sm"
            style={{ minWidth: "120px" }}
         />
      </div>
   )
}

// Status Badge Component
function StatusBadge({ isCorrect, className = "" }) {
   return (
      <Badge
         value={
            <div className="d-flex align-items-center gap-1">
               {isCorrect ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
               <span>{isCorrect ? "Corrigé" : "Original"}</span>
            </div>
         }
         severity={isCorrect ? "success" : "info"}
         className={className}
      />
   )
}

// Point Details Popup Component
function PointDetailsPopup({ point, onClose }) {
   const [locationName, setLocationName] = useState("")
   const [loadingLocation, setLoadingLocation] = useState(false)

   useEffect(() => {
      const fetchLocation = async () => {
         if (point?.geometry?.coordinates) {
            const [lng, lat] = point.geometry.coordinates
            if (isValidLngLat(lng, lat)) {
               setLoadingLocation(true)
               const { locationName } = await reverseGeocode(lng, lat)
               setLocationName(locationName)
               setLoadingLocation(false)
            }
         }
      }
      fetchLocation()
   }, [point?.geometry?.coordinates])

   if (!point || !point.geometry || !point.geometry.coordinates) return null

   const [lng, lat] = point.geometry.coordinates
   const props = point.properties || {}

   if (!isValidLngLat(lng, lat)) return null

   return (
      <Popup
         longitude={lng}
         latitude={lat}
         onClose={onClose}
         closeButton={true}
         closeOnClick={false}
         className="trip-popup"
      >
         <div className="p-3" style={{ maxWidth: "300px" }}>
            <div className="mb-2">
               <div className="d-flex align-items-center gap-2 mb-2">
                  {props.is_start_point ? (
                     <>
                        <Play size={16} className="text-success" />
                        <span className="fw-bold text-success">Point de départ</span>
                     </>
                  ) : props.is_end_point ? (
                     <>
                        <Square size={16} className="text-danger" />
                        <span className="fw-bold text-danger">Point d'arrivée</span>
                     </>
                  ) : (
                     <>
                        <Circle size={16} className="text-primary" />
                        <span className="fw-bold text-primary">Point de trajet</span>
                     </>
                  )}
               </div>

               {/* Speed */}
               <div className="d-flex align-items-center gap-2 p-2 bg-primary-subtle rounded mb-2">
                  <Activity size={16} className="text-primary" />
                  <div>
                     <p className="small text-primary fw-bold mb-0">Vitesse</p>
                     <p className="fw-bold mb-0">{props.speed || 0} km/h</p>
                  </div>
               </div>

               {/* Time */}
               {props.timestamp && (
                  <div className="d-flex align-items-center gap-2 mb-2">
                     <Clock size={16} className="text-muted" />
                     <span className="small">{formatDateTime(props.timestamp)}</span>
                  </div>
               )}

               {/* Location */}
               <div className="d-flex align-items-start gap-2 mb-2">
                  <MapPin size={16} className="text-success mt-1" />
                  <div className="flex-grow-1">
                     {loadingLocation ? (
                        <div className="d-flex align-items-center">
                           <ProgressSpinner style={{ width: "12px", height: "12px" }} className="me-1" />
                           <span className="small">Localisation...</span>
                        </div>
                     ) : locationName ? (
                        <span className="small">{locationName}</span>
                     ) : (
                        <span className="small">{lat.toFixed(6)}, {lng.toFixed(6)}</span>
                     )}
                  </div>
               </div>

               {/* Additional properties */}
               {props.angle !== undefined && (
                  <div className="d-flex align-items-center gap-2 mb-2">
                     <Navigation size={16} className="text-muted" />
                     <span className="small">Direction: {props.angle}°</span>
                  </div>
               )}

               {props.satellites !== undefined && (
                  <div className="d-flex align-items-center gap-2">
                     <span className="small">🛰️ Satellites: {props.satellites}</span>
                  </div>
               )}
            </div>
         </div>
      </Popup>
   )
}

// Rest Card Component
function RestCard({ rest, onClick }) {
   const [locationName, setLocationName] = useState("")
   const [loadingLocation, setLoadingLocation] = useState(false)

   useEffect(() => {
      const fetchLocation = async () => {
         if (rest && isValidLngLat(rest.longitude, rest.latitude)) {
            setLoadingLocation(true)
            const { locationName } = await reverseGeocode(rest.longitude, rest.latitude)
            setLocationName(locationName)
            setLoadingLocation(false)
         }
      }
      fetchLocation()
   }, [rest])

   const formatRestDuration = (duration) => {
      const hours = Math.floor(duration / (1000 * 60 * 60))
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
      return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`
   }

   return (
      <Card
         className="mb-2 cursor-pointer border-warning"
         style={{ 
            cursor: "pointer",
            backgroundColor: "#fff3cd",
            borderColor: "#ffc107"
         }}
         onClick={() => onClick(rest)}
      >
         <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
               <div className="rounded-circle bg-warning" style={{ width: "12px", height: "12px" }}></div>
               <span className="small fw-bold text-warning-emphasis">Arrêt</span>
            </div>
            <span className="small text-warning-emphasis fw-bold">
               {formatRestDuration(rest.duration)}
            </span>
         </div>
         <div className="mt-2">
            <div className="d-flex align-items-center gap-1 mb-1">
               <Clock size={12} />
               <span className="small">
                  {rest.restStart.toLocaleTimeString('fr-FR', { hour: "2-digit", minute: "2-digit" })}
                  {" - "}
                  {rest.restEnd.toLocaleTimeString('fr-FR', { hour: "2-digit", minute: "2-digit" })}
               </span>
            </div>
            <div className="d-flex align-items-center gap-1">
               <MapPin size={12} />
               {loadingLocation ? (
                  <div className="d-flex align-items-center">
                     <ProgressSpinner style={{ width: "12px", height: "12px" }} className="me-1" />
                     <span className="small">Localisation...</span>
                  </div>
               ) : (
                  <span className="small text-truncate">{locationName}</span>
               )}
            </div>
         </div>
      </Card>
   )
}

// Rest Details Popup Component
function RestDetailsPopup({ rest, onClose }) {
   const [locationName, setLocationName] = useState("")
   const [loadingLocation, setLoadingLocation] = useState(false)

   useEffect(() => {
      const fetchLocation = async () => {
         if (rest && isValidLngLat(rest.longitude, rest.latitude)) {
            setLoadingLocation(true)
            const { locationName } = await reverseGeocode(rest.longitude, rest.latitude)
            setLocationName(locationName)
            setLoadingLocation(false)
         }
      }
      fetchLocation()
   }, [rest])

   const formatRestDuration = (duration) => {
      const hours = Math.floor(duration / (1000 * 60 * 60))
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
      return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`
   }

   return (
      <Popup
         longitude={rest.longitude}
         latitude={rest.latitude}
         anchor="bottom"
         onClose={onClose}
         closeButton={true}
         closeOnClick={false}
         className="rest-popup"
      >
         <div className="p-3" style={{ minWidth: "200px" }}>
            <div className="d-flex align-items-center gap-2 mb-2">
               <div className="rounded-circle bg-warning" style={{ width: "12px", height: "12px" }}></div>
               <span className="fw-bold text-warning-emphasis">Période d'Arrêt</span>
            </div>
            <div className="mb-2">
               <div className="d-flex align-items-center gap-2 mb-1">
                  <Clock size={16} className="text-muted" />
                  <span className="small">Durée: {formatRestDuration(rest.duration)}</span>
               </div>
               <div className="d-flex align-items-center gap-2 mb-1">
                  <Calendar size={16} className="text-muted" />
                  <span className="small">
                     {rest.restStart.toLocaleString('fr-FR', {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                     })}
                  </span>
               </div>
               <div className="d-flex align-items-center gap-2">
                  <MapPin size={16} className="text-muted" />
                  {loadingLocation ? (
                     <div className="d-flex align-items-center">
                        <ProgressSpinner style={{ width: "12px", height: "12px" }} className="me-1" />
                        <span className="small">Localisation...</span>
                     </div>
                  ) : (
                     <span className="small">{locationName ?? rest.location}</span>
                  )}
               </div>
            </div>
         </div>
      </Popup>
   )
}

// Course Card Component with integrated trip data
function CourseCard({ course, onClick, isSelected, isLoading, trajectoryStatus }) {
   const [startLocationName, setStartLocationName] = useState("")
   const [endLocationName, setEndLocationName] = useState("")
   const [loadingLocations, setLoadingLocations] = useState(false)
   const [tripDistance, setTripDistance] = useState(0)
   const [fuelConsumption, setFuelConsumption] = useState(0)

   useEffect(() => {
      const fetchTripData = async () => {
         setLoadingLocations(true)
         try {
            if (course.PATH_FILE) {
               const path = convertPath(course.PATH_FILE)
               const response = await fetch(`${API_BASE_URL}${path}`)
               const geoJson = await response.json()

               if (geoJson && geoJson.features && geoJson.features.length > 1) {
                  // Calculate total distance
                  let totalDistance = 0
                  for (let i = 1; i < geoJson.features.length; i++) {
                     const prev = geoJson.features[i - 1].geometry.coordinates
                     const curr = geoJson.features[i].geometry.coordinates

                     if (isValidLngLat(prev[0], prev[1]) && isValidLngLat(curr[0], curr[1])) {
                        const R = 6371
                        const dLat = ((curr[1] - prev[1]) * Math.PI) / 180
                        const dLon = ((curr[0] - prev[0]) * Math.PI) / 180
                        const a =
                           Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                           Math.cos((prev[1] * Math.PI) / 180) *
                           Math.cos((curr[1] * Math.PI) / 180) *
                           Math.sin(dLon / 2) * Math.sin(dLon / 2)
                        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
                        totalDistance += R * c
                     }
                  }

                  setTripDistance(totalDistance)
                  setFuelConsumption(totalDistance * 0.08)

                  // Get start and end addresses
                  const startCoords = geoJson.features[0].geometry.coordinates
                  const endCoords = geoJson.features[geoJson.features.length - 2].geometry.coordinates

                  if (isValidLngLat(startCoords[0], startCoords[1])) {
                     const startLocation = await reverseGeocode(startCoords[0], startCoords[1])
                     setStartLocationName(startLocation.locationName)
                  }

                  if (isValidLngLat(endCoords[0], endCoords[1])) {
                     const endLocation = await reverseGeocode(endCoords[0], endCoords[1])
                     setEndLocationName(endLocation.locationName)
                  }
               }
            }
         } catch (error) {
            console.error("Error loading trip data:", error)
         } finally {
            setLoadingLocations(false)
         }
      }

      fetchTripData()
   }, [course.PATH_FILE])

   const getDuration = (start, end) => {
      const startTime = new Date(start)
      const endTime = new Date(end)
      const durationMs = endTime - startTime
      const totalMinutes = Math.floor(durationMs / 60000)
      const hours = Math.floor(totalMinutes / 60)
      const minutes = totalMinutes % 60
      return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
   }

   const formatDistance = (distance) => {
      return distance >= 1 ? `${distance.toFixed(1)} km` : `${(distance * 1000).toFixed(0)} m`
   }

   const formatFuel = (fuel) => {
      return fuel >= 1 ? `${fuel.toFixed(1)} L` : `${(fuel * 1000).toFixed(0)} mL`
   }

   const isCorrect = trajectoryStatus?.is_corrected || course.IS_CORRECTED === 1

   const cardHeader = (
      <div className="d-flex justify-content-between align-items-start">
         <div className="d-flex align-items-center gap-2">
            <Calendar size={16} className="text-primary" />
            <span className="small fw-medium">{formatDateTime(course.TRIP_START)}</span>
         </div>
         <div className="d-flex align-items-center gap-2">
            <StatusBadge isCorrect={isCorrect} />
            {isSelected && isLoading && <ProgressSpinner style={{ width: "16px", height: "16px" }} />}
            <div
               className={`rounded-circle ${isSelected ? "bg-primary" : "bg-secondary"}`}
               style={{ width: "8px", height: "8px" }}
            />
         </div>
      </div>
   )

   const cardContent = (
      <div className="mt-2">
         {/* Duration */}
         <div className="d-flex align-items-center gap-2 mb-2">
            <Clock size={16} className="text-success" />
            <span className="text-muted small">Durée: {getDuration(course.TRIP_START, course.TRIP_END)}</span>
         </div>

         {/* Locations */}
         {loadingLocations ? (
            <div className="d-flex justify-content-center py-2">
               <ProgressSpinner style={{ width: "16px", height: "16px" }} className="me-2" />
               <span className="small text-muted">Chargement...</span>
            </div>
         ) : (
            <div className="d-flex align-items-start gap-2 mb-2">
               <div className="d-flex flex-column align-items-center mt-1">
                  <div className="rounded-circle bg-success" style={{ width: "8px", height: "8px" }}></div>
                  <div className="bg-muted my-1" style={{ width: "2px", height: "24px" }}></div>
                  <div className="rounded-circle bg-danger" style={{ width: "8px", height: "8px" }}></div>
               </div>
               <div className="flex-grow-1">
                  <div className="mb-2">
                     <p className="text-muted small mb-0">Départ</p>
                     <p className="fw-medium small mb-0 text-truncate">
                        {startLocationName || "Adresse non disponible"}
                     </p>
                  </div>
                  <div>
                     <p className="text-muted small mb-0">Arrivée</p>
                     <p className="fw-medium small mb-0 text-truncate">
                        {endLocationName || "Adresse non disponible"}
                     </p>
                  </div>
               </div>
            </div>
         )}

         {/* Distance and Fuel */}
         <div className="d-flex gap-3">
            <div className="d-flex align-items-center gap-2 flex-grow-1">
               <Route size={16} className="text-primary" />
               <div>
                  <p className="text-muted small mb-0">Distance</p>
                  <p className="fw-medium small mb-0">
                     {tripDistance > 0 ? formatDistance(tripDistance) : "0 km"}
                  </p>
               </div>
            </div>
            <div className="d-flex align-items-center gap-2 flex-grow-1">
               <Fuel size={16} className="text-warning" />
               <div>
                  <p className="text-muted small mb-0">Carburant</p>
                  <p className="fw-medium small mb-0">
                     {fuelConsumption > 0 ? formatFuel(fuelConsumption) : "0 L"}
                  </p>
               </div>
            </div>
         </div>
      </div>
   )

   return (
      <Card
         header={cardHeader}
         className={`mb-3 cursor-pointer transition-all ${
            isSelected ? "border-primary shadow-sm" : "border-secondary-subtle"
         }`}
         style={{
            cursor: "pointer",
            transform: isSelected ? "scale(1.02)" : "scale(1)",
            transition: "all 0.2s ease",
         }}
         onClick={() => onClick(course)}
      >
         {cardContent}
      </Card>
   )
}

export default function CarDetailsModal({ car, isOpen, onClose }) {
   console.log("Rendering CarDetailsModal with car:", car)
   const [selectedCourse, setSelectedCourse] = useState(null)
   const [loadingCourses, setLoadingCourses] = useState(true)
   const [loadingCourse, setLoadingCourse] = useState(false)
   const [courses, setCourses] = useState([])
   const [courseData, setCourseData] = useState(null)
   const [selectedPoint, setSelectedPoint] = useState(null)
   const [showPointPopup, setShowPointPopup] = useState(false)
   const [showZone, setShowZone] = useState(false)
   const [selectedRest, setSelectedRest] = useState(null)
   const [showRestPopup, setShowRestPopup] = useState(false)
   const [loadingCorrection, setLoadingCorrection] = useState(false)
   const [loadingUndo, setLoadingUndo] = useState(false)
   const [loadingUndoAll, setLoadingUndoAll] = useState(false)
   const [trajectoryStatuses, setTrajectoryStatuses] = useState({})
   const [correctedTrajectories, setCorrectedTrajectories] = useState([])

   const mapRef = useRef(null)
   const toast = useRef(null)
   const [currentMapStyle, setCurrentMapStyle] = useState("mapbox://styles/mapbox/navigation-night-v1")

   // Default coordinates for fallback
   const defaultCoordinates = { longitude: 2.3522, latitude: 48.8566 }

   // Get valid coordinates or use defaults
   const getValidCoordinates = () => {
      if (car && isValidLngLat(car.longitude, car.latitude)) {
         return { longitude: car.longitude, latitude: car.latitude }
      }
      return defaultCoordinates
   }

   const [locationName, setLocationName] = useState("")
   const [loadingLocation, setLoadingLocation] = useState(false)

   useEffect(() => {
      const fetchLocation = async () => {
         if (car && isValidLngLat(car.longitude, car.latitude)) {
            setLoadingLocation(true)
            const { locationName } = await reverseGeocode(car.longitude, car.latitude)
            setLocationName(locationName)
            setLoadingLocation(false)
         }
      }
      fetchLocation()
   }, [car])

   // Fetch driver details
   const [vehicules, setVehicules] = useState([])
   const [chauffeurinf, setChauffeur] = useState(null)

   const fetchalltrucking = async () => {
      const res = await fetchApi(`/admin/vehicule/bycode/${car?.device_uid}`)
      setVehicules(res.result.data)
      setChauffeur(res?.result?.chauffeurs)
   }

   useEffect(() => {
      if (car?.device_uid) fetchalltrucking()
   }, [car?.device_uid])

   // Calculate rest periods between courses
   const calculateRestPeriods = (courses) => {
      if (!courses || courses.length < 2) return []

      const restPeriods = []
      const sortedCourses = [...courses].sort(
         (a, b) => new Date(a.TRIP_START) - new Date(b.TRIP_START)
      )

      for (let i = 0; i < sortedCourses.length - 1; i++) {
         const currentCourse = sortedCourses[i]
         const nextCourse = sortedCourses[i + 1]

         const restStart = new Date(currentCourse.TRIP_END)
         const restEnd = new Date(nextCourse.TRIP_START)
         const restDuration = restEnd - restStart

         if (restDuration > 60000) {
            restPeriods.push({
               id: `rest-${currentCourse.ID}-${nextCourse.ID}`,
               restStart: restStart,
               restEnd: restEnd,
               duration: restDuration,
               latitude: parseFloat(currentCourse.LATITUDE),
               longitude: parseFloat(currentCourse.LONGITUDE),
               afterCourse: currentCourse,
               beforeCourse: nextCourse,
               location: `${currentCourse.LATITUDE}, ${currentCourse.LONGITUDE}`,
            })
         }
      }

      return restPeriods
   }

   const restPeriods = calculateRestPeriods(courses)

   // Parse zone coordinates from COORD string
   const parseZoneCoordinates = (coordString) => {
      if (!coordString) return null

      const coords = coordString.split(",")
      const coordinates = []

      for (let i = 0; i < coords.length; i += 2) {
         if (i + 1 < coords.length) {
            const lng = parseFloat(coords[i])
            const lat = parseFloat(coords[i + 1])
            if (isValidLngLat(lng, lat)) {
               coordinates.push([lng, lat])
            }
         }
      }

      return coordinates.length > 0 ? coordinates : null
   }

   // Get zone polygon GeoJSON
   const getZonePolygon = () => {
      if (!chauffeurinf?.rows?.[0]?.COORD) return null

      const coordinates = parseZoneCoordinates(chauffeurinf.rows[0].COORD)
      if (!coordinates) return null

      return {
         type: "Feature",
         geometry: {
            type: "Polygon",
            coordinates: [coordinates],
         },
         properties: {
            name: chauffeurinf.rows[0].DESCR_ZONE_AFFECTATION,
            color: `#${chauffeurinf.rows[0].COULEUR || "0022ff"}`,
         },
      }
   }

   // Check if a point is inside polygon
   const isPointInPolygon = (point, polygon) => {
      const [x, y] = point
      const vertices = polygon[0]
      let inside = false

      for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
         const [xi, yi] = vertices[i]
         const [xj, yj] = vertices[j]

         if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
            inside = !inside
         }
      }

      return inside
   }

   // Check if course is outside zone
   const isCourseOutsideZone = () => {
      if (!courseData || !chauffeurinf?.rows?.[0]?.COORD) return false

      const zoneCoords = parseZoneCoordinates(chauffeurinf.rows[0].COORD)
      if (!zoneCoords) return false

      const polygon = [zoneCoords]

      // Check if any point of the course is outside the zone
      for (const feature of courseData.allFeatures || courseData.features || []) {
         if (feature?.geometry?.coordinates) {
            const coords = feature.geometry.coordinates
            if (!isPointInPolygon(coords, polygon)) {
               return true
            }
         }
      }

      return false
   }

   // Show notification
   const showNotification = (message, type = "success") => {
      toast.current.show({
         severity: type,
         summary: type === "success" ? "Succès" : type === "warn" ? "Attention" : "Erreur",
         detail: message,
         life: 4000,
      })
   }

   // Fetch trajectory status
   const fetchTrajectoryStatus = async (deviceUid, tripId) => {
      try {
         const response = await axios.get(`${API_BASE_URL}/api/trajectory-status/${deviceUid}/${tripId}`)
         return response.data
      } catch (error) {
         console.error("Error fetching trajectory status:", error)
         return null
      }
   }

   // Fetch corrected trajectories
   const fetchCorrectedTrajectories = async (deviceUid) => {
      try {
         const response = await axios.get(`${API_BASE_URL}/api/corrected-trajectories/${deviceUid}`)
         setCorrectedTrajectories(response.data.trajectories || [])
      } catch (error) {
         console.error("Error fetching corrected trajectories:", error)
         setCorrectedTrajectories([])
      }
   }

   // Load courses and their statuses
   useEffect(() => {
      if (car?.device_uid && isOpen) {
         setLoadingCourses(true)
         Promise.all([
            axios.get(`${API_BASE_URL}/api/get_historiques_trajets/?device_uid=${car.device_uid}`),
            fetchCorrectedTrajectories(car.device_uid),
         ])
            .then(async ([coursesRes]) => {
               const coursesData = coursesRes.data || []
               setCourses(coursesData)

               // Fetch status for each trajectory
               const statuses = {}
               await Promise.all(
                  coursesData.map(async (course) => {
                     const status = await fetchTrajectoryStatus(car.device_uid, course.ID)
                     if (status) {
                        statuses[course.ID] = status
                     }
                  }),
               )
               setTrajectoryStatuses(statuses)
            })
            .catch((err) => {
               console.error(err)
               setCourses([])
               setCorrectedTrajectories([])
            })
            .finally(() => setLoadingCourses(false))
      } else {
         setCourses([])
         setCorrectedTrajectories([])
         setSelectedCourse(null)
         setCourseData(null)
         setTrajectoryStatuses({})
      }
   }, [car?.device_uid, isOpen])

   // Load selected course data
   useEffect(() => {
      if (!selectedCourse) {
         setCourseData(null)
         return
      }

      const loadAndDisplayTrip = async () => {
         setLoadingCourse(true)
         setCourseData(null)
         setSelectedPoint(null)
         setShowPointPopup(false)

         try {
            const path = convertPath(selectedCourse.PATH_FILE)
            const response = await fetch(`${API_BASE_URL}${path}`)
            const geoJson = await response.json()

            // Filter out invalid coordinates
            const validFeatures = geoJson.features?.filter((feature) => {
               if (feature.geometry && feature.geometry.coordinates) {
                  const [lng, lat] = feature.geometry.coordinates
                  return isValidLngLat(lng, lat)
               }
               return false
            }) || []

            // Separate points and linestring
            const points = validFeatures.filter(
               (feature) =>
                  feature.properties?.layer === "point" ||
                  feature.geometry.type === "Point"
            )
            const lineString = validFeatures.find(
               (feature) =>
                  feature.properties?.layer === "path" ||
                  feature.geometry.type === "LineString"
            )

            // Process the data
            const processedData = {
               points: points.length > 0 ? points : validFeatures,
               lineString: lineString,
               allFeatures: validFeatures,
               features: validFeatures,
            }

            setCourseData(processedData)
         } catch (error) {
            console.error("Error loading trip data:", error)
            setCourseData({ features: [], allFeatures: [] })
         } finally {
            setLoadingCourse(false)
         }
      }

      loadAndDisplayTrip()
   }, [selectedCourse])

   // Fit map bounds to course data
   useEffect(() => {
      if (courseData?.allFeatures?.length > 0 && mapRef.current) {
         const points = courseData.allFeatures
            .map((feature) => feature.geometry?.coordinates)
            .filter((coords) => coords && isValidLngLat(coords[0], coords[1]))

         if (points.length === 0) return

         const map = mapRef.current.getMap()

         setTimeout(() => {
            if (points.length >= 2) {
               const lngs = points.map((p) => p[0])
               const lats = points.map((p) => p[1])
               const bounds = [
                  [Math.min(...lngs), Math.min(...lats)],
                  [Math.max(...lngs), Math.max(...lats)],
               ]

               try {
                  map.fitBounds(bounds, { padding: 40 })
               } catch (error) {
                  console.error("Error fitting bounds:", error)
               }
            } else if (points.length === 1) {
               try {
                  map.flyTo({ center: points[0], zoom: 15 })
               } catch (error) {
                  console.error("Error flying to point:", error)
               }
            }
         }, 100)
      }
   }, [courseData])

   // Handle trajectory correction
   const handleCorrectTrajectory = async () => {
      if (!selectedCourse) return
      setLoadingCorrection(true)
      try {
         const response = await axios.post(
            `${API_BASE_URL}/api/correct-trajectory/${selectedCourse.DEVICE_UID}/${selectedCourse.ID}`,
         )

         if (response.data && response.data.corrected_file) {
            const path = convertPath(response.data.corrected_file)
            const res = await fetch(`${API_BASE_URL}${path}`)
            const geojson = await res.json()

            if (geojson && typeof geojson === "object") {
               const validFeatures = geojson.features?.filter((feature) => {
                  if (feature.geometry && feature.geometry.coordinates) {
                     const [lng, lat] = feature.geometry.coordinates
                     return isValidLngLat(lng, lat)
                  }
                  return false
               }) || []

               setCourseData({
                  features: validFeatures,
                  allFeatures: validFeatures,
               })

               // Update trajectory status
               const newStatus = await fetchTrajectoryStatus(selectedCourse.DEVICE_UID, selectedCourse.ID)
               if (newStatus) {
                  setTrajectoryStatuses((prev) => ({
                     ...prev,
                     [selectedCourse.ID]: newStatus,
                  }))
               }

               await fetchCorrectedTrajectories(car.device_uid)
               showNotification("Trajectoire corrigée avec succès!", "success")
            }
         } else {
            showNotification("Aucun fichier corrigé reçu", "warn")
         }
      } catch (error) {
         console.error("Erreur lors de la correction :", error)
         showNotification("Erreur lors de la correction", "error")
      } finally {
         setLoadingCorrection(false)
      }
   }

   // Handle undo trajectory correction
   const handleUndoCorrection = async () => {
      if (!selectedCourse) return
      setLoadingUndo(true)
      try {
         const response = await axios.post(
            `${API_BASE_URL}/api/undo-correction/${selectedCourse.DEVICE_UID}/${selectedCourse.ID}`,
         )

         if (response.data && response.data.trajectory?.original_geojson) {
            const geojson = response.data.trajectory.original_geojson
            const validFeatures = geojson.features?.filter((feature) => {
               if (feature.geometry && feature.geometry.coordinates) {
                  const [lng, lat] = feature.geometry.coordinates
                  return isValidLngLat(lng, lat)
               }
               return false
            }) || []

            setCourseData({
               features: validFeatures,
               allFeatures: validFeatures,
            })
         } else {
            // Reload the original trajectory
            const path = convertPath(selectedCourse.PATH_FILE)
            const res = await fetch(`${API_BASE_URL}${path}`)
            const geojson = await res.json()
            
            const validFeatures = geojson.features?.filter((feature) => {
               if (feature.geometry && feature.geometry.coordinates) {
                  const [lng, lat] = feature.geometry.coordinates
                  return isValidLngLat(lng, lat)
               }
               return false
            }) || []

            setCourseData({
               features: validFeatures,
               allFeatures: validFeatures,
            })
         }

         // Update trajectory status
         const newStatus = await fetchTrajectoryStatus(selectedCourse.DEVICE_UID, selectedCourse.ID)
         if (newStatus) {
            setTrajectoryStatuses((prev) => ({
               ...prev,
               [selectedCourse.ID]: newStatus,
            }))
         }

         await fetchCorrectedTrajectories(car.device_uid)
         showNotification("Correction annulée avec succès!", "success")
      } catch (error) {
         console.error("Erreur lors de l'annulation :", error)
         showNotification("Erreur lors de l'annulation", "error")
      } finally {
         setLoadingUndo(false)
      }
   }

   // Handle undo all corrections
   const handleUndoAllCorrections = async () => {
      if (!car?.device_uid) return
      setLoadingUndoAll(true)
      try {
         const response = await axios.post(`${API_BASE_URL}/api/undo-all-corrections/${car.device_uid}`)

         if (response.data) {
            const { undone, failed, total_processed } = response.data

            // Refresh all trajectory statuses
            const statuses = {}
            await Promise.all(
               courses.map(async (course) => {
                  const status = await fetchTrajectoryStatus(car.device_uid, course.ID)
                  if (status) {
                     statuses[course.ID] = status
                  }
               }),
            )
            setTrajectoryStatuses(statuses)

            await fetchCorrectedTrajectories(car.device_uid)

            // If currently selected course was corrected, reload it
            if (selectedCourse && trajectoryStatuses[selectedCourse.ID]?.is_corrected) {
               const path = convertPath(selectedCourse.PATH_FILE)
               const res = await fetch(`${API_BASE_URL}${path}`)
               const geojson = await res.json()
               const validFeatures = geojson.features?.filter((feature) => {
                  if (feature.geometry && feature.geometry.coordinates) {
                     const [lng, lat] = feature.geometry.coordinates
                     return isValidLngLat(lng, lat)
                  }
                  return false
               }) || []

               setCourseData({
                  features: validFeatures,
                  allFeatures: validFeatures,
               })
            }

            showNotification(
               `${undone} corrections annulées sur ${total_processed} trajectoires${
                  failed > 0 ? `, ${failed} échecs` : ""
               }`,
               failed > 0 ? "warn" : "success",
            )
         }
      } catch (error) {
         console.error("Erreur lors de l'annulation globale :", error)
         showNotification("Erreur lors de l'annulation globale", "error")
      } finally {
         setLoadingUndoAll(false)
      }
   }

   const handleCourseClick = (course) => {
      setSelectedCourse(course)
      setShowPointPopup(false)
      setShowRestPopup(false)
   }

   const handlePointClick = (point) => {
      setSelectedPoint(point)
      setShowPointPopup(true)
      setShowRestPopup(false)
   }

   const handleRestClick = (rest) => {
      setSelectedRest(rest)
      setShowRestPopup(true)
      setShowPointPopup(false)
      setSelectedCourse(null)
      setCourseData(null)
      mapRef?.current?.getMap()?.flyTo({
         center: [rest.longitude, rest.latitude],
         essential: true,
         duration: 2000,
         zoom: 12,
      })
   }

   // Generate LineString from points for display
   const getLineString = () => {
      if (
         !courseData ||
         !courseData.allFeatures ||
         courseData.allFeatures.length < 2
      )
         return null

      // If we have an explicit LineString, use it
      if (courseData.lineString) {
         return courseData.lineString
      }

      // Otherwise, create LineString from points
      const validCoordinates = courseData.allFeatures
         .map((f) => f.geometry?.coordinates)
         .filter((coords) => coords && isValidLngLat(coords[0], coords[1]))

      if (validCoordinates.length < 2) return null

      return {
         type: "Feature",
         geometry: {
            type: "LineString",
            coordinates: validCoordinates,
         },
         properties: {
            total_points: validCoordinates.length,
         },
      }
   }

   // Get marker style based on point properties
   const getMarkerStyle = (point, index, totalPoints) => {
      const props = point.properties || {}

      if (props.is_start_point || index === 0) {
         return { color: "bg-success", size: "16px", icon: Play }
      } else if (props.is_end_point || index === totalPoints - 1) {
         return { color: "bg-danger", size: "16px", icon: Square }
      } else {
         return { color: "bg-primary", size: "12px", icon: Circle }
      }
   }

   // Create courses and rest periods list for display
   const createCoursesAndRestsList = () => {
      if (!courses || courses.length === 0) return []

      const sortedCourses = [...courses].sort(
         (a, b) => new Date(a.TRIP_START) - new Date(b.TRIP_START)
      )

      const items = []

      for (let i = 0; i < sortedCourses.length; i++) {
         // Add course
         items.push({
            type: "course",
            data: sortedCourses[i],
            key: `course-${sortedCourses[i].ID}`,
         })

         // Add rest period if there's a next course
         if (i < sortedCourses.length - 1) {
            const currentCourse = sortedCourses[i]
            const nextCourse = sortedCourses[i + 1]

            const restStart = new Date(currentCourse.TRIP_END)
            const restEnd = new Date(nextCourse.TRIP_START)
            const restDuration = restEnd - restStart

            if (restDuration > 60000) {
               const restPeriod = {
                  id: `rest-${currentCourse.ID}-${nextCourse.ID}`,
                  restStart: restStart,
                  restEnd: restEnd,
                  duration: restDuration,
                  latitude: parseFloat(currentCourse.LATITUDE),
                  longitude: parseFloat(currentCourse.LONGITUDE),
                  afterCourse: currentCourse,
                  beforeCourse: nextCourse,
                  location: `${currentCourse.LATITUDE}, ${currentCourse.LONGITUDE}`,
               }

               items.push({
                  type: "rest",
                  data: restPeriod,
                  key: `rest-${currentCourse.ID}-${nextCourse.ID}`,
               })
            }
         }
      }

      return items
   }

   if (!car) return null

   const coordinates = getValidCoordinates()
   const zonePolygon = getZonePolygon()
   const courseOutsideZone = isCourseOutsideZone()
   const coursesAndRestsList = createCoursesAndRestsList()
   const selectedTrajectoryStatus = selectedCourse ? trajectoryStatuses[selectedCourse.ID] : null
   const canCorrect = selectedCourse && !selectedTrajectoryStatus?.is_corrected
   const canUndo = selectedCourse && selectedTrajectoryStatus?.is_corrected
   const hasCorrections = correctedTrajectories.length > 0

   const dialogHeader = (
      <div className="d-flex justify-content-between align-items-center w-100">
         <div className="d-flex align-items-center gap-3">
            <div
               className={`rounded-circle ${car.status === "online" ? "bg-success" : "bg-secondary"}`}
               style={{ width: "12px", height: "12px" }}
            ></div>
            {chauffeurinf?.rows?.[0] && (
               <h5 className="mb-0">
                  {chauffeurinf?.rows?.[0]?.chauffeur?.NOM}{" "}
                  {chauffeurinf?.rows?.[0]?.chauffeur?.PRENOM}
               </h5>
            )}
         </div>
         <div className="d-flex align-items-center gap-2">
            <Image
               src={vehicules?.[0]?.PHOTO}
               className="rounded object-fit-cover"
               imageClassName="rounded object-fit-cover"
               imageStyle={{ width: "35px", height: "35px" }}
               style={{ width: "35px", height: "35px" }}
               preview
            />
            <div>
               <div className="fw-bold small">
                  {vehicules?.[0]?.marques?.DESC_MARQUE} {vehicules?.[0]?.modele?.DESC_MODELE}
               </div>
               {correctedTrajectories.length > 0 && (
                  <small className="text-muted">{correctedTrajectories.length} trajectoire(s) corrigée(s)</small>
               )}
            </div>
         </div>
      </div>
   )

   const actionButtons = (
      <div className="p-3 border-bottom">
         <div className="d-flex gap-2 flex-wrap">
            <Button
               label="Corriger Trajet"
               icon="pi pi-wrench"
               size="small"
               disabled={!canCorrect || loadingCorrection}
               loading={loadingCorrection}
               onClick={handleCorrectTrajectory}
               className="p-button-success"
            />
            <Button
               label="Annuler"
               icon="pi pi-undo"
               size="small"
               disabled={!canUndo || loadingUndo}
               loading={loadingUndo}
               onClick={handleUndoCorrection}
               className="p-button-warning"
            />
            <Button
               label="Tout Annuler"
               icon="pi pi-refresh"
               size="small"
               disabled={!hasCorrections || loadingUndoAll}
               loading={loadingUndoAll}
               onClick={handleUndoAllCorrections}
               className="p-button-danger"
            />
         </div>
         {selectedCourse && (
            <div className="mt-2">
               <Button
                  label={showZone ? "Masquer Zone" : "Afficher Zone"}
                  icon="pi pi-shield"
                  size="small"
                  disabled={!zonePolygon}
                  onClick={() => setShowZone(!showZone)}
                  className={showZone ? "p-button-info" : "p-button-outlined"}
               />
            </div>
         )}
      </div>
   )

   return (
      <>
         <Toast ref={toast} />

         <Dialog
            visible={isOpen}
            style={{ width: "85vw", height: "90vh" }}
            maximizable
            modal
            header={dialogHeader}
            onHide={() => {
               onClose()
               setSelectedCourse(null)
               setCourses([])
               setTrajectoryStatuses({})
               setCorrectedTrajectories([])
               setShowPointPopup(false)
               setShowRestPopup(false)
            }}
            className="car-details-modal"
         >
            <div className="row h-100 g-0">
               {/* Map */}
               <div className="col-md-8 position-relative">
                  {loadingCourse && (
                     <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-light bg-opacity-50" style={{ zIndex: 20 }}>
                        <div className="bg-white p-3 rounded shadow d-flex align-items-center">
                           <ProgressSpinner style={{ width: "20px", height: "20px" }} className="me-2" />
                           <span>Chargement du trajet...</span>
                        </div>
                     </div>
                  )}

                  {/* Course Status Badge */}
                  {selectedCourse && courseData && (
                     <div className="position-absolute bottom-0 start-0 m-3" style={{ zIndex: 10 }}>
                        <Badge
                           value={
                              <div className="d-flex align-items-center gap-1">
                                 {courseOutsideZone ? (
                                    <>
                                       <AlertTriangle size={16} />
                                       <span>Hors Zone</span>
                                    </>
                                 ) : (
                                    <>
                                       <CheckCircle size={16} />
                                       <span>Dans Zone</span>
                                    </>
                                 )}
                              </div>
                           }
                           severity={courseOutsideZone ? "danger" : "success"}
                           className="p-2"
                        />
                     </div>
                  )}

                  <Map
                     ref={mapRef}
                     initialViewState={{
                        longitude: coordinates.longitude,
                        latitude: coordinates.latitude,
                        zoom: 14,
                     }}
                     style={{ width: "100%", height: "100%" }}
                     mapStyle={currentMapStyle}
                     mapboxAccessToken={TOKEN}
                     attributionControl={true}
                  >
                     <NavigationControl position="top-right" />
                     <GeolocateControl position="top-right" />
                     <FullscreenControl position="top-right" />

                     {/* Map Style Selector */}
                     <MapStyleSelector mapStyle={currentMapStyle} setMapStyle={setCurrentMapStyle} />

                     {/* Current car position */}
                     <Marker longitude={coordinates.longitude} latitude={coordinates.latitude} anchor="center">
                        <div
                           className={`rounded-circle d-flex align-items-center justify-content-center shadow ${
                              car.status === "online" ? "bg-success" : "bg-secondary"
                           }`}
                           style={{ width: "40px", height: "40px" }}
                        >
                           <Car size={20} className="text-white" />
                        </div>
                     </Marker>

                     {/* Zone Polygon */}
                     {showZone && zonePolygon && (
                        <Source id="zone" type="geojson" data={zonePolygon}>
                           <Layer
                              id="zone-fill"
                              type="fill"
                              paint={{
                                 "fill-color": zonePolygon.properties.color,
                                 "fill-opacity": 0.1,
                              }}
                           />
                           <Layer
                              id="zone-stroke"
                              type="line"
                              paint={{
                                 "line-color": zonePolygon.properties.color,
                                 "line-width": 2,
                                 "line-opacity": 0.8,
                              }}
                           />
                        </Source>
                     )}

                     {/* Rest period markers */}
                     {restPeriods.map((rest) => {
                        if (!isValidLngLat(rest.longitude, rest.latitude)) return null

                        return (
                           <Marker
                              key={rest.id}
                              longitude={rest.longitude}
                              latitude={rest.latitude}
                              anchor="center"
                           >
                              <div
                                 onClick={() => handleRestClick(rest)}
                                 className={`rounded-circle d-flex align-items-center justify-content-center cursor-pointer shadow ${
                                    selectedRest === rest ? "ring-2 ring-warning" : ""
                                 }`}
                                 style={{
                                    width: "20px",
                                    height: "20px",
                                    backgroundColor: "#ffc107",
                                    border: "2px solid white",
                                    cursor: "pointer"
                                 }}
                              >
                                 <Clock size={12} className="text-white" />
                              </div>
                           </Marker>
                        )
                     })}

                     {/* Trip route LineString */}
                     {getLineString() && (
                        <Source id="route" type="geojson" data={getLineString()}>
                           <Layer
                              id="route"
                              type="line"
                              layout={{
                                 "line-join": "round",
                                 "line-cap": "round",
                              }}
                              paint={{
                                 "line-color": courseOutsideZone 
                                    ? "#dc3545" 
                                    : selectedTrajectoryStatus?.is_corrected 
                                    ? "#198754" 
                                    : "#0d6efd",
                                 "line-width": 4,
                                 "line-opacity": 0.8,
                              }}
                           />
                        </Source>
                     )}

                     {/* Trip point markers */}
                     {courseData &&
                        courseData.allFeatures?.map((point, index) => {
                           const coords = point.geometry?.coordinates
                           if (!coords || !isValidLngLat(coords[0], coords[1])) return null

                           const style = getMarkerStyle(point, index, courseData.allFeatures.length)
                           const IconComponent = style.icon

                           return (
                              <Marker key={index} longitude={coords[0]} latitude={coords[1]} anchor="center">
                                 <div
                                    onClick={() => handlePointClick(point)}
                                    className={`rounded-circle d-flex align-items-center justify-content-center cursor-pointer shadow border border-white ${
                                       style.color
                                    } ${selectedPoint === point ? "ring-2 ring-dark" : ""}`}
                                    style={{
                                       width: style.size,
                                       height: style.size,
                                       cursor: "pointer"
                                    }}
                                 >
                                    <IconComponent size={8} className="text-white" />
                                 </div>
                              </Marker>
                           )
                        })}

                     {/* Point details popup */}
                     {showPointPopup && selectedPoint && (
                        <PointDetailsPopup
                           point={selectedPoint}
                           onClose={() => setShowPointPopup(false)}
                        />
                     )}

                     {/* Rest details popup */}
                     {showRestPopup && selectedRest && (
                        <RestDetailsPopup
                           rest={selectedRest}
                           onClose={() => setShowRestPopup(false)}
                        />
                     )}
                  </Map>

                  {/* Map legend */}
                  <div className="position-absolute end-0 bottom-0 m-3 bg-white rounded p-2 shadow" style={{ zIndex: 10 }}>
                     <div className="small">
                        <div className="d-flex align-items-center gap-2 mb-1">
                           <div className="rounded-circle bg-success" style={{ width: "12px", height: "12px" }}></div>
                           <span>Départ</span>
                        </div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                           <div className="rounded-circle bg-danger" style={{ width: "12px", height: "12px" }}></div>
                           <span>Arrivée</span>
                        </div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                           <div className="rounded-circle bg-primary" style={{ width: "12px", height: "12px" }}></div>
                           <span>Points trajet</span>
                        </div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                           <div className="rounded-circle bg-warning" style={{ width: "12px", height: "12px" }}></div>
                           <span>Arrêt</span>
                        </div>
                        {showZone && (
                           <div className="d-flex align-items-center gap-2">
                              <div className="border border-primary bg-primary bg-opacity-25" style={{ width: "12px", height: "12px" }}></div>
                              <span>Zone affectée</span>
                           </div>
                        )}
                     </div>
                  </div>
               </div>

               {/* Sidebar */}
               <div className="col-md-4 bg-light border-start d-flex flex-column" style={{ height: "78vh" }}>
                  {/* Header Info */}
                  <div className="p-3 border-bottom">
                     <div className="d-flex align-items-center gap-2 mb-2">
                        <div className="border border-primary bg-primary bg-opacity-25" style={{ width: "12px", height: "12px" }}></div>
                        <span className="fw-medium small">
                           {chauffeurinf?.rows?.[0]?.DESCR_ZONE_AFFECTATION}
                        </span>
                     </div>
                     <div className="d-flex align-items-center gap-2">
                        <MapPin size={16} className="text-muted" />
                        {loadingLocation ? (
                           <div className="d-flex align-items-center">
                              <ProgressSpinner style={{ width: "12px", height: "12px" }} className="me-1" />
                              <span className="small">Localisation...</span>
                           </div>
                        ) : (
                           <span className="small text-truncate">{locationName}</span>
                        )}
                     </div>
                  </div>

                  {/* Action Buttons */}
                  {actionButtons}

                  {/* Courses and Rest periods list */}
                  <div className="flex-grow-1 overflow-auto p-3">
                     <div className="d-flex align-items-center justify-content-between mb-3">
                        <h6 className="mb-0">Trajets & Arrêts</h6>
                        <Badge 
                           value={`${courses.length} disponibles`}
                           className="p-badge-info"
                        />
                     </div>

                     {loadingCourses ? (
                        <div className="d-flex flex-column align-items-center justify-content-center py-5">
                           <ProgressSpinner style={{ width: "32px", height: "32px" }} className="mb-2" />
                           <p className="text-muted small">Chargement des trajets & Arrêts...</p>
                        </div>
                     ) : courses.length > 0 ? (
                        <div>
                           {coursesAndRestsList?.slice().reverse().map((item) =>
                              item.type === "course" ? (
                                 <div key={item.key} className="position-relative">
                                    <CourseCard
                                       course={item.data}
                                       onClick={handleCourseClick}
                                       isSelected={selectedCourse === item.data}
                                       isLoading={selectedCourse === item.data && loadingCourse}
                                       trajectoryStatus={trajectoryStatuses[item.data.ID]}
                                    />
                                    {selectedCourse === item.data && courseData && (
                                       <div
                                          className={`position-absolute bottom-0 end-0 p-2 rounded-circle d-flex align-items-center justify-content-center ${
                                             courseOutsideZone ? "bg-danger" : "bg-success"
                                          }`}
                                          style={{ transform: "translate(8px, 8px)" }}
                                       >
                                          {courseOutsideZone ? (
                                             <AlertTriangle size={16} className="text-white" />
                                          ) : (
                                             <CheckCircle size={16} className="text-white" />
                                          )}
                                       </div>
                                    )}
                                 </div>
                              ) : (
                                 <RestCard key={item.key} rest={item.data} onClick={handleRestClick} />
                              )
                           )}
                        </div>
                     ) : (
                        <div className="text-center py-5">
                           <Route size={40} className="text-muted mb-2" />
                           <p className="text-muted">Pas de courses disponibles</p>
                        </div>
                     )}
                  </div>
               </div>
            </div>
         </Dialog>

         <style jsx global>{`
            .car-details-modal .p-dialog-content {
               height: calc(90vh - 120px);
               padding: 0;
            }

            .car-details-modal .p-dialog-header {
               padding: 1rem;
            }

            .cursor-pointer {
               cursor: pointer;
            }

            .transition-all {
               transition: all 0.2s ease;
            }

            .trip-popup .mapboxgl-popup-content {
               padding: 0;
               border-radius: 8px;
            }

            .rest-popup .mapboxgl-popup-content {
               padding: 0;
               border-radius: 8px;
            }

            .ring-2 {
               box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.3);
            }

            .ring-warning {
               box-shadow: 0 0 0 2px #ffc107;
            }

            .ring-dark {
               box-shadow: 0 0 0 2px #212529;
            }
         `}</style>
      </>
   )
}