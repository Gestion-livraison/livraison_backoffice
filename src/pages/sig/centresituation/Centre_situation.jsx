import { Key, useCallback, useEffect, useRef, useState } from "react"
import Map, {
   FullscreenControl,
   GeolocateControl,
   Layer,
   Marker,
   NavigationControl,
   Popup,
   Source,
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions.css"
import { ProgressBar } from "primereact/progressbar"
import Supercluster from "supercluster"
import io from "socket.io-client"
import CarMarker from "./components/CarMarker"
import ControlPanel from "./components/ControlPanel"
import CarDetailsModal from "./components/CarDetailsModal"
import Legend from "./components/Legend"
import axios from "axios"
import { formatDateTime } from "../../../lib/dates"
import CarPopup from "./components/CarPopup"
import { Card } from "primereact/card"
import { InputText } from "primereact/inputtext"
import avatarUrl from "../../../../public/images/user.png"
import fetchApi from "../../../helpers/fetchApi"
import { Badge } from "primereact/badge"
import MapStyles from "./Styles"

const TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

// Parse coordinates from string to array
const parseCoordinates = (coordString) => {
   if (!coordString) return null
   try {
      // Remove extra brackets and parse
      const cleanString = coordString.replace(/^\[\[|\]\]$/g, "")
      const coordPairs = cleanString.split("],[")

      return coordPairs.map((pair) => {
         const [lng, lat] = pair.split(",").map((coord) => parseFloat(coord.trim()))
         return [lng, lat]
      })
   } catch (error) {
      console.error("Error parsing coordinates:", error)
      return null
   }
}

// Calculate center of polygon
const getPolygonCenter = (coordinates) => {
   if (!coordinates || coordinates.length === 0) return null

   let sumLat = 0
   let sumLng = 0
   let count = 0

   coordinates.forEach((coord) => {
      sumLng += coord[0]
      sumLat += coord[1]
      count++
   })

   return {
      longitude: sumLng / count,
      latitude: sumLat / count,
   }
}

// Calculate bounds for a polygon to fit the view
const getPolygonBounds = (coordinates) => {
   if (!coordinates || coordinates.length === 0) return null

   let minLng = coordinates[0][0]
   let maxLng = coordinates[0][0]
   let minLat = coordinates[0][1]
   let maxLat = coordinates[0][1]

   coordinates.forEach((coord) => {
      minLng = Math.min(minLng, coord[0])
      maxLng = Math.max(maxLng, coord[0])
      minLat = Math.min(minLat, coord[1])
      maxLat = Math.max(maxLat, coord[1])
   })

   return [
      [minLng, minLat],
      [maxLng, maxLat],
   ]
}

// Fonction pour calculer les statistiques depuis les données des propriétaires
const calculateStatistics = (proprietaires) => {
   if (!proprietaires || proprietaires.length === 0) {
      return {
         totalAgriculteurs: 0,
         totalSuperficie: 0,
         moyenneSuperficie: 0,
         typesCulture: 0,
      }
   }

   // Calcul du nombre total d'agriculteurs
   const totalAgriculteurs = proprietaires.length

   // Calcul de la superficie totale des PLANTATIONS uniquement
   let totalSuperficie = 0

   // Calcul de la superficie par agriculteur
   let superficieParAgriculteur = []

   proprietaires.forEach((proprietaire) => {
      let superficieAgriculteur = 0

      proprietaire.plantations?.forEach((plantation) => {
         // Superficie des plantations uniquement
         if (plantation.SUPERFICIE) {
            const superficie = parseFloat(plantation.SUPERFICIE) || 0
            totalSuperficie += superficie
            superficieAgriculteur += superficie
         }
      })

      // Stocker la superficie de cet agriculteur
      superficieParAgriculteur.push(superficieAgriculteur)
   })

   // Filtrer les agriculteurs qui ont au moins une plantation
   const agriculteursAvecPlantations = superficieParAgriculteur.filter((superficie) => superficie > 0)

   // Calcul de la moyenne par agriculteur (seulement ceux qui ont des plantations)
   const moyenneSuperficie =
      agriculteursAvecPlantations.length > 0
         ? agriculteursAvecPlantations.reduce((sum, superficie) => sum + superficie, 0) /
           agriculteursAvecPlantations.length
         : 0

   // Calcul des types de culture différents (basé sur les descriptions des plantations)
   const typesCulture = new Set()
   proprietaires.forEach((proprietaire) => {
      proprietaire.plantations?.forEach((plantation) => {
         if (plantation.DESCRIPTION) {
            // Extraire le type de culture de la description
            const description = plantation.DESCRIPTION.toLowerCase()
            if (description.includes("maïs") || description.includes("mais")) {
               typesCulture.add("Maïs")
            } else if (description.includes("riz")) {
               typesCulture.add("Riz")
            } else if (description.includes("arachide")) {
               typesCulture.add("Arachide")
            } else if (description.includes("banane")) {
               typesCulture.add("Banane")
            } else if (description.includes("café") || description.includes("cafe")) {
               typesCulture.add("Café")
            } else if (description.includes("thé") || description.includes("the")) {
               typesCulture.add("Thé")
            } else if (plantation.DESCRIPTION.trim() !== "") {
               typesCulture.add("Autre")
            }
         }
      })
   })

   return {
      totalAgriculteurs,
      totalSuperficie: Math.round(totalSuperficie * 10) / 10, // Arrondi à 1 décimale
      moyenneSuperficie: Math.round(moyenneSuperficie * 10) / 10, // Moyenne par agriculteur (avec plantations)
      typesCulture: typesCulture.size > 0 ? typesCulture.size : 1, // Minimum 1 type
      agriculteursAvecPlantations: agriculteursAvecPlantations.length,
   }
}

export default function CentreSituation() {
   const mapRef = useRef(null)
   const socketRef = useRef(null)
   const clusterRef = useRef(null)
   const [connected, setConnected] = useState(false)

   const [currentMapStyle, setCurrentMapStyle] = useState("mapbox://styles/mapbox/streets-v8")
   const [loading, setLoading] = useState(false)
   const [cars, setCars] = useState([])
   const [clusters, setClusters] = useState([])
   const [selectedCar, setSelectedCar] = useState(null)
   const [isModalOpen, setIsModalOpen] = useState(false)
   const [selectedMapCar, setSelectedMapCar] = useState(null)

   //  ZOOM RÉDUIT POUR MIEUX VOIR LA CARTE
   const [viewState, setViewState] = useState({
      longitude: 29.924598,
      latitude: -3.427271,
      zoom: 6, // Zoom réduit de 8 à 6 pour voir plus de territoire
      pitch: 0,
      bearing: 0,
   })

   // Nouveaux états pour les champs et plantations
   const [selectedProprietaire, setSelectedProprietaire] = useState(null)
   const [champsData, setChampsData] = useState([])
   const [selectedChamp, setSelectedChamp] = useState(null)
   const [selectedPlantation, setSelectedPlantation] = useState(null)
   const [showPlantations, setShowPlantations] = useState(true)
   const [showChamps, setShowChamps] = useState(false)
   const [statistics, setStatistics] = useState({
      totalAgriculteurs: 0,
      totalSuperficie: 0,
      moyenneSuperficie: 0,
      typesCulture: 0,
      agriculteursAvecPlantations: 0,
   })

   const skyLayer = {
      id: "sky",
      type: "sky",
      paint: {
         "sky-type": "atmosphere",
         "sky-atmosphere-sun": [0.0, 0.0],
         "sky-atmosphere-sun-intensity": 15,
      },
   }

   // Initialize supercluster
   useEffect(() => {
      clusterRef.current = new Supercluster({
         radius: 40,
         maxZoom: 16,
         minZoom: 0,
         minPoints: 2,
      })
   }, [])

   const handleCarClick = (car) => {
      if (car.type === "cluster") {
         // Zoom into cluster
         const expansionZoom = Math.min(clusterRef.current.getClusterExpansionZoom(car.id), 20)

         const map = mapRef.current?.getMap()
         map?.flyTo({
            center: [car.longitude, car.latitude],
            zoom: expansionZoom,
            duration: 1000,
         })
      } else {
         setSelectedMapCar(car)
      }
   }

   const handleCarDetailsClick = (car) => {
      setSelectedCar(car)
      setIsModalOpen(true)
   }

   const closeModal = () => {
      setIsModalOpen(false)
      setSelectedCar(null)
   }

   // Fonction pour zoomer sur un champ spécifique
   const zoomToChamp = (champ) => {
      const coordinates = parseCoordinates(champ.COORD)
      if (!coordinates || coordinates.length === 0) return

      const bounds = getPolygonBounds(coordinates)
      if (!bounds) return

      const map = mapRef?.current?.getMap()
      if (map) {
         map.fitBounds(bounds, {
            padding: 50, // padding en pixels
            duration: 1500,
            essential: true,
         })
      }
   }

   // Fonction pour zoomer sur une plantation avec un zoom adapté
   const zoomToPlantation = (plantation) => {
      if (plantation.champs && plantation.champs.length > 0 && plantation.champs[0].COORD) {
         const coordinates = parseCoordinates(plantation.champs[0].COORD)
         if (!coordinates) return

         const bounds = getPolygonBounds(coordinates)
         if (!bounds) return

         const map = mapRef?.current?.getMap()
         if (map) {
            map.fitBounds(bounds, {
               padding: 100, // Plus de padding pour mieux voir
               duration: 1500,
               essential: true,
               maxZoom: 12, // Zoom maximum limité
            })
         }
      }
   }

   // Fonction pour gérer le clic sur un propriétaire
   const handleProprietaireClick = (proprietaire) => {
      setSelectedProprietaire(proprietaire)
      setSelectedPlantation(null)
      setChampsData([])
      setSelectedChamp(null)
      setShowPlantations(true)
      setShowChamps(false)

      // Centrer la carte sur la première plantation si disponible
      if (proprietaire.plantations && proprietaire.plantations.length > 0) {
         setTimeout(() => {
            zoomToPlantation(proprietaire.plantations[0])
         }, 500)
      }
   }

   // Fonction pour gérer le clic sur une plantation
   const handlePlantationClick = (plantation, proprietaire) => {
      setSelectedPlantation(plantation)
      // Récupérer tous les champs de cette plantation
      const allChamps =
         plantation.champs?.map((champ) => ({
            ...champ,
            plantationName: plantation.DESCRIPTION,
            proprietaireName: `${proprietaire.NOM_PROPRIETAIRE} ${proprietaire.PRENOM_PROPRIETAIRE}`,
         })) || []
      setChampsData(allChamps)
      setSelectedChamp(null)
      setShowPlantations(false) // Masquer les marqueurs de plantations
      setShowChamps(true) // Afficher les champs
      // Centrer la carte sur le premier champ si disponible
      if (allChamps.length > 0 && allChamps[0].COORD) {
         setTimeout(() => {
            zoomToChamp(allChamps[0])
         }, 500)
      }
   }

   // Fonction pour gérer le clic sur un champ
   const handleChampClick = (champ) => {
      setSelectedChamp(champ)
      // Zoom sur le champ sélectionné
      setTimeout(() => {
         zoomToChamp(champ)
      }, 100)
   }

   // Cluster marker component
   const ClusterMarker = ({ cluster, onClick }) => {
      if (cluster.type === "cluster") {
         return (
            <Marker
               longitude={cluster.longitude}
               latitude={cluster.latitude}
               anchor="center"
               onClick={() => onClick(cluster)}
            >
               <div
                  className="cluster-marker"
                  style={{
                     width: 40,
                     height: 40,
                     backgroundColor: "#1f2937",
                     borderRadius: "50%",
                     border: "2px solid #ffffff",
                     display: "flex",
                     alignItems: "center",
                     justifyContent: "center",
                     color: "white",
                     fontSize: "12px",
                     fontWeight: "bold",
                     cursor: "pointer",
                     boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                  }}
               >
                  {cluster.pointCountAbbreviated}
               </div>
            </Marker>
         )
      }

      return <CarMarker car={cluster} onClick={onClick} />
   }

   // Handle map move events
   const handleMapMove = () => {
      if (!mapRef.current) return

      const map = mapRef.current.getMap()
      setViewState({
         longitude: map.getCenter().lng,
         latitude: map.getCenter().lat,
         zoom: map.getZoom(),
         pitch: map.getPitch(),
         bearing: map.getBearing(),
      })
   }

   // Définition des cartes avec les données dynamiques
   const CARDS = [
      {
         icon: "pi pi-users",
         title: "Demandes",
         value: statistics.totalAgriculteurs,
         sub: `Total enregistrés (${statistics.agriculteursAvecPlantations} )`,
         color: "#03C988",
      },
      {
         icon: "pi pi-ruler",
         title: "rendez-vous",
         value: `${statistics.totalSuperficie} 0`,
         sub: "totale",
         color: "#43A5FF",
      },
      
      {
         icon: "pi pi-chart-bar",
         title: "MOYENNE",
         value: `${statistics.moyenneSuperficie} %`,
         sub: `Type consultation (${statistics.agriculteursAvecPlantations})`,
         color: "#FF8A33",
      },
      {
         icon: "pi pi-list",
         title: "Type consultation",
         value: statistics.typesCulture,
         sub: "Type différents",
         color: "#A844EF",
      },
   ]

   const [proprietaire, setProprietaire] = useState()

   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/proprietaire/all`
         var url = baseurl
         const res = await fetchApi(url)
         const proprietairesData = res.result.data
         setProprietaire(proprietairesData)

         // Calculer les statistiques après avoir reçu les données
         const stats = calculateStatistics(proprietairesData)
         setStatistics(stats)

         //  SELECTION AUTOMATIQUE DU PREMIER PROPRIETAIRE PAR DEFAUT
         if (proprietairesData && proprietairesData.length > 0) {
            const premierProprietaire = proprietairesData[0]
            handleProprietaireClick(premierProprietaire)
         }
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchproprietaire()
   }, [fetchproprietaire])

   //EFFET POUR GARANTIR LA SELECTION DU PREMIER PROPRIETAIRE
   useEffect(() => {
      if (proprietaire && proprietaire.length > 0 && !selectedProprietaire) {
         handleProprietaireClick(proprietaire[0])
      }
   }, [proprietaire, selectedProprietaire])

   // Render plantation markers
   const renderPlantationMarkers = () => {
      if (!selectedProprietaire || !showPlantations) return null

      return selectedProprietaire.plantations?.map((plantation, index) => {
         // Trouver le centre de la première plantation pour positionner le marqueur
         let center = null
         if (plantation.champs && plantation.champs.length > 0) {
            const firstChamp = plantation.champs[0]
            const coordinates = parseCoordinates(firstChamp.COORD)
            if (coordinates) {
               center = getPolygonCenter(coordinates)
            }
         }

         if (!center) return null

         return (
            <div key={`plantation-${plantation.ID_PLANTATION || index}`}>
               <Marker longitude={center.longitude} latitude={center.latitude} anchor="center">
                  <div
                     style={{
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.3s ease",
                     }}
                     onClick={(e) => {
                        e.stopPropagation()
                        handlePlantationClick(plantation, selectedProprietaire)
                     }}
                     onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.2)"
                        e.currentTarget.style.filter = "drop-shadow(0 0 10px rgba(0,128,0,0.8))"
                     }}
                     onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)"
                        e.currentTarget.style.filter = "none"
                     }}
                  >
                     <i
                        className="pi pi-map-marker"
                        style={{
                           fontSize: "32px",
                           color: "#03C988",
                           textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
                        }}
                     />
                  </div>
               </Marker>

               {/* Popup affiché par défaut pour chaque plantation */}
               <Popup
                  longitude={center.longitude}
                  latitude={center.latitude}
                  closeButton={true}
                  closeOnClick={false}
                  anchor="bottom"
                  offset={15}
                  style={{
                     background: "white",
                     borderRadius: "12px",
                     boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                     border: "2px solid #03C988",
                     maxWidth: "280px",
                  }}
               >
                  <div
                     style={{
                        padding: "0",
                        background: "white",
                        color: "#333",
                        borderRadius: "10px",
                        overflow: "hidden",
                     }}
                  >
                     {/* En-tête avec nom de la plantation */}
                     <div
                        style={{
                           background: "linear-gradient(135deg, #03C988, #02a873)",
                           padding: "16px",
                           color: "white",
                           textAlign: "center",
                        }}
                     >
                        <h3
                           style={{
                              margin: "0 0 8px 0",
                              fontSize: "16px",
                              fontWeight: "700",
                              color: "white",
                           }}
                        >
                           {plantation.DESCRIPTION}
                        </h3>
                        <div
                           style={{
                              fontSize: "12px",
                              opacity: 0.9,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "4px",
                           }}
                        >
                           <i className="pi pi-user" style={{ fontSize: "12px" }} />
                           <span>
                              {selectedProprietaire?.NOM_PROPRIETAIRE} {selectedProprietaire?.PRENOM_PROPRIETAIRE}
                           </span>
                        </div>
                     </div>

                     {/* Informations de la plantation */}
                     <div style={{ padding: "12px" }}>
                        <div
                           style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: "10px",
                              padding: "8px 12px",
                              background: "#F8F9FA",
                              borderRadius: "8px",
                              border: "1px solid #E9ECEF",
                           }}
                        >
                           <div style={{ textAlign: "center" }}>
                              <div style={{ fontSize: "11px", color: "#666", fontWeight: "600" }}>SUPERFICIE</div>
                              <div style={{ fontSize: "14px", fontWeight: "700", color: "#03C988" }}>
                                 {plantation.SUPERFICIE} ha
                              </div>
                           </div>
                           <div style={{ width: "1px", height: "30px", background: "#E0E0E0" }} />
                           <div style={{ textAlign: "center" }}>
                              <div style={{ fontSize: "11px", color: "#666", fontWeight: "600" }}>CHAMPS</div>
                              <div style={{ fontSize: "14px", fontWeight: "700", color: "#03C988" }}>
                                 {plantation.champs?.length || 0}
                              </div>
                           </div>
                        </div>
                        {/* Bouton pour voir les champs */}
                        <button
                           onClick={() => handlePlantationClick(plantation, selectedProprietaire)}
                           style={{
                              width: "100%",
                              background: "linear-gradient(135deg, #03C988, #02a873)",
                              color: "white",
                              border: "none",
                              padding: "10px 16px",
                              borderRadius: "8px",
                              fontSize: "12px",
                              fontWeight: "600",
                              cursor: "pointer",
                              transition: "all 0.3s ease",
                              boxShadow: "0 2px 8px rgba(3, 201, 136, 0.3)",
                           }}
                           onMouseEnter={(e) => {
                              e.target.style.transform = "translateY(-1px)"
                              e.target.style.boxShadow = "0 4px 12px rgba(3, 201, 136, 0.4)"
                           }}
                           onMouseLeave={(e) => {
                              e.target.style.transform = "translateY(0)"
                              e.target.style.boxShadow = "0 2px 8px rgba(3, 201, 136, 0.3)"
                           }}
                        >
                           <i className="pi pi-eye" style={{ marginRight: "6px" }} />
                           Voir les champs
                        </button>
                     </div>

                     {/* Footer avec séparateur */}
                     <div
                        style={{
                           height: "4px",
                           background: "linear-gradient(90deg, #03C988, #02a873)",
                           margin: "0 12px 6px 12px",
                           borderRadius: "2px",
                        }}
                     />
                  </div>
               </Popup>
            </div>
         )
      })
   }

   // Render champ polygons
   const renderChampPolygons = () => {
      if (!showChamps) return null
      return champsData.map((champ, index) => {
         const coordinates = parseCoordinates(champ.COORD)
         if (!coordinates) return null
         const geoJson = {
            type: "Feature",
            geometry: {
               type: "Polygon",
               coordinates: [coordinates],
            },
            properties: {
               id: champ.ID_CHAMP,
               name: champ.DESCR_CHAMP,
            },
         }
         const center = getPolygonCenter(coordinates)
         if (!center) return null
         return (
            <div key={champ.ID_CHAMP || index}>
               <Source id={`champ-source-${champ.ID_CHAMP}`} type="geojson" data={geoJson}>
                  <Layer
                     id={`champ-fill-${champ.ID_CHAMP}`}
                     type="fill"
                     paint={{
                        "fill-color": selectedChamp?.ID_CHAMP === champ.ID_CHAMP ? "#ff6b35" : "#008000",
                        "fill-opacity": selectedChamp?.ID_CHAMP === champ.ID_CHAMP ? 0.4 : 0.2,
                     }}
                  />
                  <Layer
                     id={`champ-border-${champ.ID_CHAMP}`}
                     type="line"
                     paint={{
                        "line-color": selectedChamp?.ID_CHAMP === champ.ID_CHAMP ? "#ff6b35" : "#644d00ff",
                        "line-width": selectedChamp?.ID_CHAMP === champ.ID_CHAMP ? 3 : 2,
                     }}
                  />
               </Source>
               {/* Marker visible au centre du champ */}
               <Marker longitude={center.longitude} latitude={center.latitude} anchor="center">
                  <div
                     style={{
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.3s ease",
                        filter:
                           selectedChamp?.ID_CHAMP === champ.ID_CHAMP
                              ? "drop-shadow(0 0 8px rgba(255,0,0,0.6))"
                              : "none",
                     }}
                     onClick={(e) => {
                        e.stopPropagation()
                        handleChampClick(champ)
                     }}
                     onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.2)"
                        e.currentTarget.style.filter = "drop-shadow(0 0 10px rgba(255,0,0,0.8))"
                     }}
                     onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)"
                        e.currentTarget.style.filter =
                           selectedChamp?.ID_CHAMP === champ.ID_CHAMP
                              ? "drop-shadow(0 0 8px rgba(255,0,0,0.6))"
                              : "none"
                     }}
                  >
                     <i
                        className="pi pi-map-marker"
                        style={{
                           fontSize: "28px",
                           color: "#ff0000",
                           textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
                        }}
                     />
                  </div>
               </Marker>
            </div>
         )
      })
   }

   return (
      <div style={{ height: "calc(100vh - 3.3rem)" }}>
         <Card className="main_content">
            <div className="row mb-4">
               {CARDS.map((card, idx) => (
                  <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12 mb-3" key={card.title}>
                     <Card
                        style={{
                           borderRadius: 6,
                           border: "1.5px solid #C0EDDD",
                           boxShadow: "0 2px 10px #03C98818",
                           background: "#f6fcf9",
                           padding: "12px",
                           display: "flex",
                           alignItems: "center",
                           gap: 12,
                           height: "100%",
                        }}
                     >
                        <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
                           <div
                              style={{
                                 width: 50,
                                 height: 50,
                                 borderRadius: 12,
                                 background: card.color + "22",
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "center",
                                 flexShrink: 0,
                              }}
                           >
                              <i className={card.icon} style={{ color: card.color, fontSize: 24 }} />
                           </div>
                           <div style={{ flex: 1, marginLeft: 12 }}>
                              <div
                                 style={{
                                    fontSize: "12px",
                                    textTransform: "uppercase",
                                    color: "#888",
                                    fontWeight: 600,
                                 }}
                              >
                                 {card.title}
                              </div>
                              <div style={{ fontSize: "24px", fontWeight: 700, color: "#01a97d", margin: "6px 0 2px" }}>
                                 {card.value}
                              </div>
                              <div style={{ fontSize: "11px", color: "#999" }}>{card.sub}</div>
                           </div>
                        </div>
                     </Card>
                  </div>
               ))}
            </div>
            <div className="row">
               <div className="col-xl-9 col-lg-8 col-md-12 mb-3">
                  <Map
                     ref={mapRef}
                     initialViewState={viewState}
                     projection={"globe"}
                     style={{
                        width: "100%",
                        height: "calc(65vh - 3.3rem)",
                        borderRadius: 12,
                        minHeight: "400px",
                     }}
                     mapStyle={currentMapStyle}
                     mapboxAccessToken={TOKEN}
                     attributionControl={true}
                     terrain={{ source: "mapbox-dem", exaggeration: 1.5 }}
                     onMove={handleMapMove}
                     onMoveEnd={handleMapMove}
                     onZoomEnd={handleMapMove}
                     onClick={() => {
                        setSelectedChamp(null)
                        setSelectedPlantation(null)
                     }}
                  >
                     <Source
                        id="mapbox-dem"
                        type="raster-dem"
                        url="mapbox://mapbox.mapbox-terrain-dem-v1"
                        tileSize={512}
                        maxzoom={14}
                     />
                     <Layer {...skyLayer} />

                     {loading && <ProgressBar mode="indeterminate" className="absolute" style={{ height: "6px" }} />}

                     {/* ✅ CONTROLES DE CARTE GROUPÉS EN HAUT À DROITE */}
                     <div
                        style={{
                           position: "absolute",
                           top: "10px",
                           right: "10px",
                           display: "flex",
                           flexDirection: "column",
                           gap: "10px",
                           zIndex: 1,
                        }}
                     >
                        <NavigationControl position="top-right" visualizePitch />
                        <GeolocateControl position="top-right" />
                        <FullscreenControl position="top-right" />
                     </div>

                     <div
                        style={{
                           position: "absolute",
                           top: "180px",
                           right: "36px",
                           zIndex: 1,
                        }}
                     >
                        <MapStyles mapStyle={currentMapStyle} setMapStyle={setCurrentMapStyle} />
                     </div>
                     {/* Render clusters and individual markers */}
                     {clusters.map((cluster, index) => (
                        <div key={index}>
                           <ClusterMarker cluster={cluster} onClick={handleCarClick} />
                        </div>
                     ))}

                     {/* Render plantation markers */}
                     {renderPlantationMarkers()}

                     {/* Render champ polygons */}
                     {renderChampPolygons()}

                     {/* Popup for selected car */}
                     {selectedMapCar && selectedMapCar.type !== "cluster" && (
                        <Popup
                           longitude={selectedMapCar.longitude}
                           latitude={selectedMapCar.latitude}
                           onClose={() => setSelectedMapCar(null)}
                           anchor="bottom"
                           offset={15}
                           className="w-[18rem]"
                        >
                           <CarPopup selectedMapCar={selectedMapCar} handleCarDetailsClick={handleCarDetailsClick} />
                        </Popup>
                     )}

                     {/* Popup for selected champ */}
                     {selectedChamp && (
                        <Popup
                           longitude={getPolygonCenter(parseCoordinates(selectedChamp.COORD))?.longitude}
                           latitude={getPolygonCenter(parseCoordinates(selectedChamp.COORD))?.latitude}
                           onClose={() => setSelectedChamp(null)}
                           anchor="bottom"
                           offset={15}
                           style={{
                              background: "white",
                              borderRadius: "12px",
                              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                              border: "2px solid #008000",
                              maxWidth: "280px",
                           }}
                        >
                           <div
                              style={{
                                 padding: "0",
                                 background: "white",
                                 color: "#333",
                                 borderRadius: "10px",
                                 overflow: "hidden",
                              }}
                           >
                              {/* En-tête avec nom du CHAMP et PLANTATION */}
                              <div
                                 style={{
                                    background: "linear-gradient(135deg, #03C988, #02a873)",
                                    padding: "16px",
                                    color: "white",
                                    textAlign: "center",
                                 }}
                              >
                                 <h3
                                    style={{
                                       margin: "0 0 4px 0",
                                       fontSize: "18px",
                                       fontWeight: "700",
                                       color: "white",
                                    }}
                                 >
                                    {selectedChamp.DESCR_CHAMP}
                                 </h3>
                                 <div
                                    style={{
                                       fontSize: "14px",
                                       opacity: 0.9,
                                       fontWeight: "500",
                                       marginBottom: "4px",
                                    }}
                                 >
                                    {selectedChamp.plantationName}
                                 </div>
                                 <div
                                    style={{
                                       fontSize: "12px",
                                       opacity: 0.8,
                                       display: "flex",
                                       alignItems: "center",
                                       justifyContent: "center",
                                       gap: "4px",
                                    }}
                                 >
                                    <i className="pi pi-user" style={{ fontSize: "12px" }} />
                                    <span>{selectedChamp.proprietaireName}</span>
                                 </div>
                              </div>

                              {/* Section Cultures */}
                              <div style={{ padding: "16px" }}>
                                 <div
                                    style={{
                                       fontSize: "14px",
                                       fontWeight: "600",
                                       color: "#03C988",
                                       marginBottom: "12px",
                                       textTransform: "uppercase",
                                       letterSpacing: "0.5px",
                                    }}
                                 >
                                    Cultures
                                 </div>

                                 {/* Badges des cultures */}
                                 <div
                                    style={{
                                       display: "flex",
                                       gap: "8px",
                                       flexWrap: "wrap",
                                       marginBottom: "16px",
                                    }}
                                 >
                                    <div
                                       style={{
                                          background: "#E8F5E8",
                                          color: "#2E7D32",
                                          padding: "6px 12px",
                                          borderRadius: "20px",
                                          fontSize: "12px",
                                          fontWeight: "600",
                                          border: "1px solid #C8E6C9",
                                       }}
                                    >
                                       Riz
                                    </div>
                                    <div
                                       style={{
                                          background: "#FFF3E0",
                                          color: "#EF6C00",
                                          padding: "6px 12px",
                                          borderRadius: "20px",
                                          fontSize: "12px",
                                          fontWeight: "600",
                                          border: "1px solid #FFE0B2",
                                       }}
                                    >
                                       Mais
                                    </div>
                                    <div
                                       style={{
                                          background: "#F3E5F5",
                                          color: "#7B1FA2",
                                          padding: "6px 12px",
                                          borderRadius: "20px",
                                          fontSize: "12px",
                                          fontWeight: "600",
                                          border: "1px solid #E1BEE7",
                                       }}
                                    >
                                       Arachide
                                    </div>
                                 </div>

                                 {/* Informations détaillées */}
                                 <div
                                    style={{
                                       background: "#F8F9FA",
                                       borderRadius: "8px",
                                       padding: "12px",
                                       border: "1px solid #E9ECEF",
                                    }}
                                 >
                                    <div
                                       style={{
                                          display: "flex",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                          marginBottom: "8px",
                                       }}
                                    >
                                       <span style={{ fontSize: "13px", fontWeight: "600", color: "#495057" }}>
                                          Superficie:
                                       </span>
                                       <span style={{ fontSize: "13px", fontWeight: "700", color: "#03C988" }}>
                                          {selectedChamp.SUPERFICIE_CHAMP} ha
                                       </span>
                                    </div>

                                    <div
                                       style={{
                                          display: "flex",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                       }}
                                    >
                                       <span style={{ fontSize: "13px", fontWeight: "600", color: "#495057" }}>
                                          ID:
                                       </span>
                                       <span
                                          style={{
                                             fontSize: "12px",
                                             fontWeight: "700",
                                             color: "#6C757D",
                                             background: "#E9ECEF",
                                             padding: "4px 8px",
                                             borderRadius: "4px",
                                          }}
                                       >
                                          #{selectedChamp.ID_CHAMP?.toString().padStart(4, "0") || "0001"}
                                       </span>
                                    </div>
                                 </div>

                                 {/* Région info */}
                                 <div
                                    style={{
                                       marginTop: "12px",
                                       padding: "8px 12px",
                                       background: "#E7F3FF",
                                       borderRadius: "6px",
                                       border: "1px solid #B3D9FF",
                                    }}
                                 >
                                    <div style={{ fontSize: "12px", fontWeight: "600", color: "#0066CC" }}>Région</div>
                                    <div style={{ fontSize: "12px", color: "#004D99", marginTop: "2px" }}>Kindia</div>
                                 </div>
                              </div>

                              {/* Footer avec séparateur */}
                              <div
                                 style={{
                                    height: "4px",
                                    background: "linear-gradient(90deg, #03C988, #02a873)",
                                    margin: "0 16px 8px 16px",
                                    borderRadius: "2px",
                                 }}
                              />
                           </div>
                        </Popup>
                     )}

                     {/* Legend */}
                     <Legend />
                  </Map>
               </div>

               <div className="col-xl-3 col-lg-4 col-md-12">
                  <div className="mb-3">
                     <input
                        placeholder="Rechercher un propriétaire..."
                        style={{
                           width: "100%",
                           borderRadius: 6,
                           border: "1px solid #ddd",
                           height: "43px",
                           padding: "0 12px",
                           fontSize: "14px",
                        }}
                     />
                  </div>
                  <div
                     style={{
                        overflowY: "auto",
                        maxHeight: "60vh",
                        paddingRight: 8,
                     }}
                  >
                     {proprietaire?.map((data, index) => {
                        const totalChamps =
                           data?.plantations?.reduce(
                              (total, plantation) => total + (plantation.champs?.length || 0),
                              0,
                           ) || 0

                        return (
                           <Card
                              key={data.ID_PROPRIETAIRE}
                              className="mb-3"
                              style={{
                                 borderRadius: 12,
                                 background: "#fff",
                                 boxShadow: "0 2px 7px #00000014",
                                 padding: "16px",
                                 fontFamily: "Arial, sans-serif",
                                 cursor: "pointer",
                                 border:
                                    selectedProprietaire?.ID_PROPRIETAIRE === data.ID_PROPRIETAIRE
                                       ? "2px solid #03C988"
                                       : "1px solid #e0e0e0",
                              }}
                              onClick={() => handleProprietaireClick(data)}
                           >
                              <div
                                 style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: 12,
                                 }}
                              >
                                 <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <img
                                       src={avatarUrl}
                                       style={{ width: 32, height: 32, borderRadius: "50%" }}
                                       alt="Avatar"
                                    />
                                    <h4 style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: "#222" }}>
                                       {data?.NOM_PROPRIETAIRE} {data?.PRENOM_PROPRIETAIRE}
                                    </h4>
                                 </div>
                                 <div
                                    style={{
                                       fontSize: 12,
                                       fontWeight: 600,
                                       color: "#3EB489",
                                       backgroundColor: "#D7F0E7",
                                       borderRadius: 12,
                                       padding: "4px 8px",
                                       userSelect: "none",
                                    }}
                                 >
                                    {data?.TEL_PROPRIETAIRE}
                                 </div>
                              </div>

                              <div
                                 style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: 12,
                                 }}
                              >
                                 <div style={{ textAlign: "center" }}>
                                    <div style={{ fontSize: "11px", color: "#666", fontWeight: "600" }}>Champs</div>
                                    <Badge value={totalChamps} />
                                 </div>
                                 <div style={{ textAlign: "center" }}>
                                    <div style={{ fontSize: "11px", color: "#666", fontWeight: "600" }}>Plantation</div>
                                    <div style={{ fontSize: "12px", fontWeight: "600", color: "#03C988" }}>
                                       {`${data?.plantations?.[0]?.SUPERFICIE || 0} ha`}
                                    </div>
                                 </div>
                              </div>

                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                 <Badge value="Mais" size="small" />
                                 <Badge value="Riz" size="small" />
                                 <Badge value="Arachide" size="small" />
                              </div>
                           </Card>
                        )
                     })}
                  </div>
               </div>
            </div>
         </Card>
      </div>
   )
}
