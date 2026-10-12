import {
   Map,
   Marker,
   NavigationControl,
   FullscreenControl,
   GeolocateControl,
   AttributionControl,
   ScaleControl,
   Popup,
   Source,
   Layer,
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import { useEffect, useRef, useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import car123 from "../../../../public/images/transport2.png"
import markercar from "../../../../public/images/markercar.webp"
import { Image } from "primereact/image"
import fuel from "../../../../public/images/gas-pump.png"
import speed from "../../../../public/images/speed.png"
import distance from "../../../../public/images/distance.png"
import SideCentreSituation from "./components/SideCentresituation"
import DetailTrajetVoiture from "./components/DetailTrajetvoiture"
import { useCallback } from "react"
import Legende from "./components/Legende"

export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

export default function TrackingCourseCorrige() {
   const mapRef = useRef(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v12",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })

   // Initialiser les positions à partir du localStorage ou avec un objet vide
   const [latestPositions, setLatestPositions] = useState(() => {
      try {
         const stored = localStorage.getItem("latestPositions")
         return stored ? JSON.parse(stored) : {}
      } catch (error) {
         console.error("Erreur lors de la lecture du localStorage:", error)
         return {}
      }
   })

   // Charger les données des trajets depuis le localStorage
   const [vehicleTrajets, setVehicleTrajets] = useState(() => {
      try {
         const stored = localStorage.getItem("vehiculeTrajets")
         return stored ? JSON.parse(stored) : {}
      } catch (error) {
         console.error("Erreur lors de la lecture des trajets:", error)
         return {}
      }
   })

   // État pour stocker les images des véhicules
   const [vehicleImages, setVehicleImages] = useState({})

   // État pour stocker les données GeoJSON pour le clustering
   const [clusterData, setClusterData] = useState({
      type: "FeatureCollection",
      features: [],
   })

   // État pour stocker les clusters visibles sur la carte
   const [visibleClusters, setVisibleClusters] = useState([])

   // État pour stocker l'identifiant du cluster cliqué
   const [clickedClusterId, setClickedClusterId] = useState(null)

   const [popupData, setPopupData] = useState(null)
   const [newdata, setNewdata] = useState()
   const [showDetail, setShowDetail] = useState(false)
   const [utilisateur, setUtilisateur] = useState([])
   const [chauffeur, setChauffeur] = useState([])
   const [routeData, setRouteData] = useState([])
   const [loading, setLoading] = useState(false)
   const [truckingcar, setTrucking] = useState()

   // Charger les images des véhicules au démarrage
   useEffect(() => {
      const loadVehicleImages = () => {
         const images = {}
         // Parcourir le localStorage pour trouver les images des véhicules
         for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key && key.startsWith("vehicleImage_")) {
               const imei = key.replace("vehicleImage_", "")
               images[imei] = localStorage.getItem(key)
            }
         }
         setVehicleImages(images)
      }

      loadVehicleImages()
   }, [])

   // Mettre à jour les données GeoJSON pour le clustering
   useEffect(() => {
      const features = Object.entries(latestPositions)
         .map(([imei, vehicle]) => {
            const { gps } = vehicle

            // Vérifier que les coordonnées sont valides
            if (!isValidCoordinate(gps.latitude) || !isValidCoordinate(gps.longitude)) {
               return null
            }

            // Trouver l'état de l'allumage
            const ignitionElement = vehicle.ioElements?.find((io) => io.id === 239)

            return {
               type: "Feature",
               properties: {
                  imei,
                  speed: gps.speed || 0,
                  ignition: ignitionElement ? ignitionElement.value : 0,
                  vehicleImage: vehicleImages[imei] || localStorage.getItem(`vehicleImage_${imei}`) || car123,
                  timestamp: vehicle.timestamp,
               },
               geometry: {
                  type: "Point",
                  coordinates: [gps.longitude, gps.latitude],
               },
            }
         })
         .filter((feature) => feature !== null)

      setClusterData({
         type: "FeatureCollection",
         features,
      })
   }, [latestPositions, vehicleImages])

   // Mettre à jour la liste des clusters visibles à chaque rendu de la carte
   const updateVisibleClusters = useCallback(() => {
      if (!mapRef.current) return

      const map = mapRef.current
      const bounds = map.getBounds()

      // Récupérer tous les clusters visibles
      const clusters = map.queryRenderedFeatures({
         layers: ["clusters"],
      })

      // Extraire les coordonnées des clusters
      const visibleClusterCoords = clusters.map((cluster) => {
         return {
            id: cluster.properties.cluster_id,
            coordinates: cluster.geometry.coordinates,
            count: cluster.properties.point_count,
            radius: Math.min(0.05, 0.005 * Math.sqrt(cluster.properties.point_count)),
         }
      })

      setVisibleClusters(visibleClusterCoords)
   }, [])

   // Fonction pour vérifier si les coordonnées sont valides
   const isValidCoordinate = (value) => !isNaN(value) && value !== 0 && Math.abs(value) <= 180

   // Fonction de géocodage inversé
   const reverseGeocode = async (longitude, latitude) => {
      try {
         const res = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}`,
         )
         const data = await res.json()
         return data.features?.[0]?.place_name || "Adresse non trouvée"
      } catch {
         return "Erreur de géocodage"
      }
   }

   // Fonction pour afficher le popup avec toutes les informations GPS
   const showPopup = async (record, imei) => {
      const vehicleData = latestPositions[imei]
      const address = await reverseGeocode(vehicleData.gps.longitude, vehicleData.gps.latitude)

      // Trouver les différents états IO
      const ignitionElement = vehicleData.ioElements?.find((io) => io.id === 239)
      const movementElement = vehicleData.ioElements?.find((io) => io.id === 240)
      const gnssElement = vehicleData.ioElements?.find((io) => io.id === 69)

      setPopupData({
         ...vehicleData.gps,
         address,
         imei,
         ignitionStatus: ignitionElement ? ignitionElement.valueHuman : "Inconnu",
         movementStatus: movementElement ? movementElement.valueHuman : "Inconnu",
         gnssStatus: gnssElement ? gnssElement.valueHuman : "Inconnu",
         timestamp: vehicleData.timestamp,
         altitude: vehicleData.gps.altitude,
         angle: vehicleData.gps.angle,
         satellites: vehicleData.gps.satellites,
      })
   }

   // Fonction pour vérifier si un point est à l'intérieur d'un cluster
   const isPointInClusters = useCallback(
      (longitude, latitude) => {
         if (!visibleClusters.length) return false

         return visibleClusters.some((cluster) => {
            const distance = Math.sqrt(
               Math.pow(longitude - cluster.coordinates[0], 2) + Math.pow(latitude - cluster.coordinates[1], 2),
            )
            return distance < cluster.radius
         })
      },
      [visibleClusters],
   )

   // Gestion du clic sur un cluster
   const handleClusterClick = (e) => {
      const features = mapRef.current.queryRenderedFeatures(e.point, {
         layers: ["clusters"],
      })

      if (!features.length) return

      const clusterId = features[0].properties.cluster_id
      const [longitude, latitude] = features[0].geometry.coordinates

      mapRef.current.getSource("vehicles").getClusterExpansionZoom(clusterId, (err, zoom) => {
         if (err) return

         mapRef.current.easeTo({
            center: [longitude, latitude],
            zoom: zoom + 1,
         })

         setTimeout(updateVisibleClusters, 300)
      })
   }

   // Gestion du clic sur un point individuel
   const handlePointClick = async (e) => {
      const features = mapRef.current.queryRenderedFeatures(e.point, {
         layers: ["unclustered-point"],
      })

      if (!features.length) return

      const { properties, geometry } = features[0]
      const imei = properties.imei
      const coordinates = geometry.coordinates.slice()

      await showPopup(
         {
            longitude: coordinates[0],
            latitude: coordinates[1],
            speed: properties.speed,
         },
         imei,
      )

      setShowDetail(true)
      fetchmarque(imei)
      loadRouteDataByIMEI(imei)
      fetchalltrucking(imei)
   }

   // Connexion WebSocket pour les mises à jour en temps réel
   useEffect(() => {
      const wsUrl = "wss://apps.livraison.bi:2355"
      let socket
      let reconnectTimeout
      let isManuallyClosed = false

      const connectWebSocket = () => {
         socket = new WebSocket(wsUrl)

         socket.onopen = () => {
            console.log("✅ WebSocket connecté")
         }

         socket.onerror = (e) => {
            console.error("🚨 WebSocket erreur:", e)
            if (!isManuallyClosed) attemptReconnect()
         }

         socket.onclose = () => {
            console.log("❌ WebSocket déconnecté")
            if (!isManuallyClosed) attemptReconnect()
         }

         socket.onmessage = async (event) => {
            try {
               const data = JSON.parse(event.data)
               const { imei, gps, ioElements } = data
               const ignition = ioElements?.[0]?.value

               if (!isValidCoordinate(gps.latitude) || !isValidCoordinate(gps.longitude)) return

               setNewdata(gps)

               setLatestPositions((prev) => {
                  const updated = { ...prev }
                  const trajets = { ...vehicleTrajets }

                  if (!trajets[imei]) trajets[imei] = []
                  trajets[imei].push({ ...gps, timestamp: Date.now(), ignition })

                  const prevIgnition = updated[imei]?.ioElements?.[0]?.value
                  if (prevIgnition === 1 && ignition === 0) {
                     console.log(`🛑 Ignition OFF pour ${imei}`)
                     const trajet = trajets[imei] || []
                  }

                  updated[imei] = data
                  localStorage.setItem("latestPositions", JSON.stringify(updated))
                  setVehicleTrajets(trajets)
                  return updated
               })
            } catch (err) {
               console.error("Erreur parsing WebSocket:", err)
            }
         }
      }

      const attemptReconnect = () => {
         console.log("🔄 Tentative de reconnexion dans 5s...")
         reconnectTimeout = setTimeout(() => {
            connectWebSocket()
         }, 5000)
      }

      connectWebSocket()

      return () => {
         isManuallyClosed = true
         if (socket) socket.close()
         if (reconnectTimeout) clearTimeout(reconnectTimeout)
      }
   }, [])

   // Fonction pour récupérer les informations du véhicule
   const fetchmarque = useCallback(async (id) => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule/bycode/${id}`

         const res = await fetchApi(baseurl)
         setUtilisateur(res.result.data)
         setChauffeur(res.result.chauffeurs.rows)

         if (res.result.data && res.result.data[0]?.PHOTO) {
            localStorage.setItem(`vehicleImage_${id}`, res.result.data[0].PHOTO)
            setVehicleImages((prev) => ({
               ...prev,
               [id]: res.result.data[0].PHOTO,
            }))
         }
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   // Fonction pour charger l'historique des trajets
   const loadRouteDataByIMEI = async (imei) => {
      try {
         const response = await fetchApi(`/admin/tracking/gethisto?imei=${imei}`)

         if (response.statusCode === 200) {
            const allRoutes = response.result.data
            const routes = []

            for (const route of allRoutes) {
               if (route.file_path) {
                  try {
                     const fileData = await fetchApi(
                        `/admin/tracking/get-file?path=${encodeURIComponent(route.file_path)}`,
                     )
                     if (fileData.route) {
                        routes.push(...fileData.route)
                     }
                  } catch (fileError) {
                     console.error("Erreur lors du chargement du fichier:", fileError)
                  }
               } else if (route.data_json) {
                  try {
                     const parsedData =
                        typeof route.data_json === "string" ? JSON.parse(route.data_json) : route.data_json

                     if (parsedData.route) {
                        routes.push(...parsedData.route)
                     }
                  } catch (parseError) {
                     console.error("Erreur lors du parsing des données JSON:", parseError)
                  }
               }
            }

            if (vehicleTrajets[imei] && vehicleTrajets[imei].length > 0) {
               routes.push(...vehicleTrajets[imei])
            }

            setRouteData(routes)
         }
      } catch (error) {
         console.error("Erreur lors de l'appel de l'API:", error)
      }
   }

   // Fonction pour récupérer les données de trucking
   const fetchalltrucking = useCallback(async (id) => {
      try {
         setLoading(true)
         const baseurl = `/admin/tracking/alltruckbyimei/${id}`
         const res = await fetchApi(url)
         setTrucking(res.result)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   // Précharger les images des véhicules
   useEffect(() => {
      const preloadImages = async () => {
         const imeis = Object.keys(latestPositions)

         for (const imei of imeis) {
            if (!vehicleImages[imei]) {
               const storedImage = localStorage.getItem(`vehicleImage_${imei}`)

               if (storedImage) {
                  setVehicleImages((prev) => ({
                     ...prev,
                     [imei]: storedImage,
                  }))
               } else {
                  try {
                     const res = await fetchApi(`/admin/vehicule/bycode/${imei}`)
                     if (res.result && res.result.data && res.result.data[0]?.PHOTO) {
                        localStorage.setItem(`vehicleImage_${imei}`, res.result.data[0].PHOTO)
                        setVehicleImages((prev) => ({
                           ...prev,
                           [imei]: res.result.data[0].PHOTO,
                        }))
                     }
                  } catch (error) {
                     console.error(`Erreur lors de la récupération de l'image pour ${imei}:`, error)
                  }
               }
            }
         }
      }

      preloadImages()
   }, [latestPositions])

   // Gestion des événements de la carte
   useEffect(() => {
      if (!mapRef.current) return
      const map = mapRef.current
      const updateClusters = () => {
         updateVisibleClusters()
      }
      map.on("moveend", updateClusters)
      map.on("zoomend", updateClusters)
      map.on("render", updateClusters)
      updateVisibleClusters()
      return () => {
         map.off("moveend", updateClusters)
         map.off("zoomend", updateClusters)
         map.off("render", updateClusters)
      }
   }, [updateVisibleClusters])

   return (
      <div className="main_content d-flex" style={{ height: "100vh" }}>
         <div className="d-flex w-full flex-column" style={{ height: "100%" }}>
            {showDetail ? (
               <DetailTrajetVoiture
                  truckingcar={truckingcar}
                  setShowDetail={setShowDetail}
                  showDetail={showDetail}
                  utilisateur={utilisateur}
                  chauffeur={chauffeur}
                  data={routeData}
               />
            ) : (
               <SideCentreSituation />
            )}
            <Map
               ref={mapRef}
               mapboxAccessToken={MAPBOX_TOKEN}
               initialViewState={{
                  longitude: 29.3801993,
                  latitude: -3.3870279,
                  zoom: 12,
               }}
               mapStyle={mapStyle.style}
               style={{ width: "100%", height: "100%" }}
               onClick={(e) => {
                  const features = mapRef.current.queryRenderedFeatures(e.point, {
                     layers: ["clusters", "unclustered-point"],
                  })

                  if (features.length > 0) {
                     if (features[0].layer.id === "clusters") {
                        handleClusterClick(e)
                     } else if (features[0].layer.id === "unclustered-point") {
                        handlePointClick(e)
                     }
                  }
               }}
               onRender={(event) => {
                  if (mapRef.current && mapRef.current.getSource("vehicles")) {
                     updateVisibleClusters()
                  }
               }}
            >
               <AttributionControl />
               <GeolocateControl />
               <NavigationControl />
               <FullscreenControl />
               <ScaleControl />

               {/* Configuration du clustering */}
               <Source
                  id="vehicles"
                  type="geojson"
                  data={clusterData}
                  cluster={true}
                  clusterMaxZoom={14}
                  clusterRadius={50}
               >
                  <Layer
                     id="clusters"
                     type="circle"
                     filter={["has", "point_count"]}
                     paint={{
                        "circle-color": ["step", ["get", "point_count"], "#51bbd6", 5, "#f1f075", 15, "#f28cb1"],
                        "circle-radius": ["step", ["get", "point_count"], 25, 5, 35, 15, 45],
                        "circle-stroke-width": 3,
                        "circle-stroke-color": "#fff",
                        "circle-opacity": 0.9,
                     }}
                  />

                  <Layer
                     id="cluster-count"
                     type="symbol"
                     filter={["has", "point_count"]}
                     layout={{
                        "text-field": "{point_count_abbreviated}",
                        "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
                        "text-size": 12,
                     }}
                     paint={{
                        "text-color": "#ffffff",
                     }}
                  />

                  <Layer
                     id="unclustered-point"
                     type="circle"
                     filter={["!", ["has", "point_count"]]}
                     paint={{
                        "circle-color": "rgba(0,0,0,0)",
                        "circle-radius": 4,
                        "circle-stroke-width": 0,
                        "circle-opacity": 0,
                     }}
                  />
               </Source>

               {/* Afficher les marqueurs de véhicules individuels */}
               {clusterData.features.map((feature) => {
                  const longitude = feature.geometry.coordinates[0]
                  const latitude = feature.geometry.coordinates[1]
                  if (isPointInClusters(longitude, latitude)) {
                     return null
                  }
                  const imei = feature.properties.imei
                  const angle= feature.properties.angle
                  const borderColor = feature.properties.ignition === 1 ? "green" : "red"
                  const vehicleImage = feature.properties.vehicleImage || car123
                  return (
                     <Marker
                        key={imei}
                        longitude={longitude}
                        latitude={latitude}
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                           showPopup(
                              {
                                 longitude,
                                 latitude,
                                 speed: feature.properties.speed,
                              },
                              imei,
                           )
                           setShowDetail(true)
                           fetchmarque(imei)
                           loadRouteDataByIMEI(imei)
                           fetchalltrucking(imei)
                        }}
                     >
                        <div
                           style={{
                              width: 40,
                              height: 40,
                              borderRadius: "50%",
                              border: `4px solid ${borderColor}`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: `0 0 10px ${borderColor}`,
                              transform: "rotate(12deg)",
                              transition: "transform 0.53s ease, border 0.3s ease",
                              backgroundColor: "white",
                           }}
                        >
                           <img
                              src={vehicleImage}
                              alt="car"
                              style={{
                                 width: 30,
                                 height: 30,
                                 objectFit: "cover",
                                 borderRadius: "50%",
                                 border: `2px solid ${borderColor}`,
                              }}
                           />
                        </div>
                     </Marker>
                  )
               })}

               {/* Popup d'information du véhicule */}
               {popupData && (
                  <Popup
                     longitude={popupData.longitude}
                     latitude={popupData.latitude}
                     onClose={() => {
                        setPopupData(null)
                        setShowDetail(false)
                     }}
                     anchor="top"
                     style={{ borderRadius: 40, width: 300 }}
                  >
                     <div className="ml-1 d-flex" style={{ border: "1px solid white", height: 23, marginBottom: 50 }}>
                        <Image
                           src={utilisateur && utilisateur[0]?.PHOTO ? utilisateur[0].PHOTO : car123}
                           alt="Image"
                           className="mt-1 mb-4"
                           imageClassName="rounded-5 object-fit-cover"
                           imageStyle={{ width: "50px", height: "50px" }}
                           style={{ width: "50px", height: "50px" }}
                           preview
                        />
                        <div className="mb-5">
                           <div className="ml-2" style={{ fontSize: 14, fontWeight: "bold" }}>
                              {utilisateur && utilisateur[0]?.marques?.DESC_MARQUE
                                 ? utilisateur[0].marques.DESC_MARQUE
                                 : "Véhicule inconnu"}
                              -{" "}
                              {utilisateur && utilisateur[0]?.modele?.DESC_MODELE
                                 ? utilisateur[0].modele.DESC_MODELE
                                 : ""}
                           </div>

                           <div className="ml-2 mt-3" style={{ position: "absolute" }}>
                              <i className="pi pi-ticket mt-2"></i>{" "}
                              {utilisateur && utilisateur[0]?.PLAQUE ? utilisateur[0].PLAQUE : "N/A"}
                           </div>
                           <div>
                              <i className="pi pi-barcode"></i>
                              {popupData?.imei}
                           </div>
                        </div>
                     </div>
                     <hr />
                     <div className="container mt-2 mb-2" style={{ minWidth: "200px", borderRadius: 14 }}>
                        <div className="d-flex">
                           <i className="pi pi-map-marker"></i>
                           <div style={{ fontSize: 13, marginBottom: "6px" }}>{popupData.address}</div>
                        </div>
                        {/* <div style={{ fontSize: 12, color: '#666' }}>
                  <i className="pi pi-clock"></i> {new Date(popupData.timestamp).toLocaleString()}
                </div> */}
                     </div>
                     <div style={{ width: "100%", height: 1, background: "#ddd" }}>.</div>
                     <div className="d-flex flex-wrap ml-3 mt-2 mb-2">
                        <div className="mr-3 mb-2">
                           <div>
                              <img src={speed} style={{ width: 16, height: 16 }} /> Vitesse
                           </div>
                           <div>{popupData.speed || 0} km/h</div>
                        </div>

                        <div className="mr-3 mb-2">
                           <div>
                              <i className="pi pi-power-off"></i> Allumage
                           </div>
                           <div>{popupData.ignitionStatus}</div>
                        </div>

                        <div className="mr-3 mb-2">
                           <div>
                              <i className="pi pi-car"></i> Mouvement
                           </div>
                           <div>{popupData.movementStatus}</div>
                        </div>

                        {/* <div className="mr-3 mb-2">
                  <div>
                    <i className="pi pi-satellite"></i> GNSS
                  </div>
                  <div>{popupData.gnssStatus}</div>
                </div> */}

                        {/* <div className="mr-3 mb-2">
                  <div>
                    <i className="pi pi-arrow-up-right"></i> Altitude
                  </div>
                  <div>{popupData.altitude || 0} m</div>
                </div> */}

                        {/* <div className="mr-3 mb-2">
                  <div>
                    <i className="pi pi-compass"></i> Angle
                  </div>
                  <div>{popupData.angle || 0}°</div>
                </div> */}
                     </div>
                     <div className="mb-3" style={{ width: "100%", height: 1, background: "#ddd" }}>
                        .
                     </div>
                  </Popup>
               )}
               <Legende />
            </Map>
         </div>
      </div>
   )
}
