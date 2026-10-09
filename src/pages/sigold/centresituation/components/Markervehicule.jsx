import { Marker } from "react-map-gl/mapbox"
import { io } from "socket.io-client"
import fetchApi, { API_URL } from "../../../../helpers/fetchApi"
import car123 from "../../../../../public/images/transport2.png"
import { useEffect, useRef, useState } from "react"

export default function Markervehicule({
  feature,
  isPointInClusters,
  setShowDetail,
  showPopup,
  fetchmarque,
  loadRouteDataByIMEI,
  fetchalltrucking
}) {
  // Coordonnées initiales
  const initialLongitude = feature.geometry.coordinates[0]
  const initialLatitude = feature.geometry.coordinates[1]
  
  // État pour les coordonnées dynamiques
  const [currentCoords, setCurrentCoords] = useState({
    longitude: initialLongitude,
    latitude: initialLatitude
  })

  const imei = feature.properties.imei
  const angle = feature.properties.angle
  // const vehicleImage = feature.properties.vehicleImage || car123
  const vehicleImage =  car123

  const [coordsData, setCoordsData] = useState(null)
  const markerRef = useRef(null)
  const socketRef = useRef(null)

  // Couleur de bordure basée sur coordsData ou feature.properties en fallback
  const borderColor = coordsData?.ignition !== undefined 
    ? (coordsData.ignition === 1 ? "#10B981" : "red") // Vert si allumé, rouge si éteint
    : (feature.properties.ignition === 1 ? "#10B981" : "#EF4444") // Fallback aux propriétés statiques

  // Effet pour mettre à jour les coordonnées du marker
  useEffect(() => {
    if (coordsData && coordsData.longitude && coordsData.latitude) {
      console.log("Mise à jour des coordonnées:", {
        ancienne: currentCoords,
        nouvelle: { longitude: coordsData.longitude, latitude: coordsData.latitude }
      })
      
      // Mettre à jour l'état des coordonnées (cela va re-render le composant)
      setCurrentCoords({
        longitude: coordsData.longitude,
        latitude: coordsData.latitude
      })
      
      // Si tu veux accéder aux propriétés du marker via la ref
      if (markerRef.current) {
        // La ref contient maintenant l'instance du composant Marker
        console.log("Ref du marker:", markerRef.current)
        // Tu peux accéder aux props actuelles si besoin
        console.log("Coordonnées du marker:", {
          longitude: currentCoords.longitude,
          latitude: currentCoords.latitude
        })
      }
    }
  }, [coordsData])

  useEffect(() => {
    // Créer la connexion socket si elle n'existe pas
    if (!socketRef.current) {
      socketRef.current = io(API_URL)
    }
    
    const socket = socketRef.current

    const handleConnect = () => {
      socket.emit("join", { userId: `vehicule_change_${imei}`, userType: "admin" })
      console.log("Connecté au serveur Socket.IO pour IMEI:", imei)
    }

    const handleConnectError = (err) => {
      console.error("Erreur de connexion:", err.message)
    }

    // Réception des données véhicule
    const handleDriverData = (data) => {
      console.log("Nouvelles données véhicule pour", imei, ":", data)
      
      // Traitement selon ta structure de données
      if (data.position) {
        const newCoordsData = {
          longitude: data.position.longitude,
          latitude: data.position.latitude,
          angle: data.position.angle,
          speed: data.position.speed || 0,
          ignition: data.status?.ioElements?.find(el => el.id === 239)?.value || 0,
          altitude: data.position.altitude,
          satellites: data.position.satellites
        }
        
        console.log("Nouvelles coordonnées extraites:", newCoordsData)
        setCoordsData(newCoordsData)
      } else {
        // Gestion du format alternatif si data.coordsData existe
        setCoordsData(data.coordsData || data)
      }
    }

    // Ajouter les listeners
    socket.on("connect", handleConnect)
    socket.on("connect_error", handleConnectError)
    socket.on("DRIVVER", handleDriverData)

    // Si déjà connecté, rejoindre immédiatement
    if (socket.connected) {
      handleConnect()
    }

    return () => {
      // Nettoyer les listeners
      socket.off("connect", handleConnect)
      socket.off("connect_error", handleConnectError)
      socket.off("DRIVVER", handleDriverData)
    }
  }, [imei])

  // Nettoyer la connexion au démontage du composant
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
    }
  }, [])

  // Vérifier si le point est dans un cluster APRÈS tous les hooks
  if (isPointInClusters(currentCoords.longitude, currentCoords.latitude)) {
    return null
  }

  return (
    <Marker
      longitude={currentCoords.longitude}
      latitude={currentCoords.latitude}
      onClick={() => {
        showPopup({
          coordsData: coordsData || { // Fallback si coordsData est null
            longitude: currentCoords.longitude,
            latitude: currentCoords.latitude,
            speed: feature.properties.speed,
            ignition: feature.properties.ignition
          },
          imei
        })
        setShowDetail(true)
        fetchmarque(imei)
        loadRouteDataByIMEI(imei)
        fetchalltrucking(imei)
      }}
      ref={markerRef}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: `3px solid ${borderColor}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "white",
          transform: `rotate(${coordsData?.angle || angle}deg)`,
          transition: "all 0.3s ease",
          boxShadow: `0 0 8px ${borderColor}`,
          cursor: "pointer"
        }}
      >
        <img
          src={vehicleImage}
          alt="Vehicle"
          style={{
            width: 30,
            height: 30,
            objectFit: "contain"
          }}
        />
      </div>
    </Marker>
  )
}