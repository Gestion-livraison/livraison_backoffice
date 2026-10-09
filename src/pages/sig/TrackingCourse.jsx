import {
   Source,
   Layer,
   Marker,
   AttributionControl,
   FullscreenControl,
   GeolocateControl,
   NavigationControl,
   Popup,
   ScaleControl,
   Map,
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import { useCallback, useEffect, useRef, useState } from "react"
import HeaderMap from "./components/HeaderMap"
import SideMap from "./components/SideMap"
import fetchApi from "../../helpers/fetchApi"
import { Badge } from "primereact/badge"
import { Dialog } from "primereact/dialog"
import Programmcomponent from "./components/Programmcomponent"
import DrawControl from "./components/DrawControl"
import AjoutZone from "./components/AjoutZone"
import { Card } from "primereact/card"
import { Image } from "primereact/image"
import { Tooltip } from "primereact/tooltip"
import cars from "../../../public/images/icons_wasili-01.webp"
import "../../styles/app/style.css"

export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

export default function TrackingCourse() {
   const mapRef = useRef(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v8",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })
   const [loading, setLoading] = useState(false)
   const [province, setProvince] = useState()
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })
   const fetchtypetrajet = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/collectdata/?`
         let url = baseurl
         for (let key in lazyState) {
            const value = lazyState[key]
            if (value) {
               if (typeof value == "object") {
                  url += `${key}=${JSON.stringify(value)}&`
               } else {
                  url += `${key}=${value}&`
               }
            }
         }
         const res = await fetchApi(url)
         setProvince(res.result.data)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])
   useEffect(() => {
      fetchtypetrajet()
   }, [])

   const focusMarker = (latitude, longitude) => {
      if (mapRef.current) {
         const map = mapRef.current.getMap()
         map.flyTo({
            center: [longitude, latitude],
            essential: true,
            duration: 2000,
            zoom: 12,
         })
      } else {
         console.error("La référence de la carte n'est pas disponible.")
      }
   }

   const [polygonData, setPolygonData] = useState()
   const [selectedZone, setSelectedZone] = useState(null)
   
   const [showVehiclesPopup, setShowVehiclesPopup] = useState(false)
   const [selectedVehicle, setSelectedVehicle] = useState(null)
   const [vehicleMarkers, setVehicleMarkers] = useState([])
   const fetchpolygone = (data) => {
console.log(data,'les donneeee')

      const coords = data?.COORD.split(",").map(Number)
      const coordinates = []
      for (let i = 0; i < coords.length; i += 2) {
         coordinates.push([coords[i + 1], coords[i]])
      }
      // Calculer le centre de la zone pour positionner les véhicules
      const center = coordinates.reduce(
         (acc, [lng, lat], i, arr) => {
            acc[0] += lng
            acc[1] += lat
            if (i === arr.length - 1) {
               acc[0] /= arr.length
               acc[1] /= arr.length
            }
            return acc
         },
         [0, 0],
      )

      // Créer des positions aléatoires autour du centre pour les véhicules
      const vehiclePositions =
         data.vehiculnombre?.map((vehicle, index) => {
            const angle = (index / data.vehiculnombre.length) * Math.PI * 2
            const distance = 0.002 * (Math.random() * 0.5 + 0.5)
            return {
               lng: center[0] + Math.cos(angle) * distance,
               lat: center[1] + Math.sin(angle) * distance,
               vehicle: vehicle,
            }
         }) || []

      setVehicleMarkers(vehiclePositions)

      const polygon = {
         type: "Feature",
         geometry: {
            type: "Polygon",
            coordinates: [coordinates],
         },
         properties: {
            color: `#${data?.COULEUR}`,
            description: data?.DESCR_ZONE_AFFECTATION,
            zoneData: data,
         },
      }

      setSelectedZone(data)
      setPolygonData(polygon)

      if (coordinates.length > 0) {
         focusMarker(coordinates[0][1], coordinates[0][0])
      }
   }

   const handlePolygonClick = useCallback((e) => {
      if (e.features && e.features.length > 0) {
         const zoneData = e.features[0].properties.zoneData
         setSelectedZone(zoneData)
         setShowVehiclesPopup(true)
      }
   }, [])

   const [chaufeurdata, setChaufeurdData] = useState()
   const handleVehicleClick = (vehicle, chau) => {
      setSelectedVehicle(vehicle)
      setChaufeurdData(chau)
   }

   const [features, setFeatures] = useState({})
   const [visible, setVisible] = useState(false)
   const onUpdate = useCallback((e) => {
      setFeatures((currFeatures) => {
         const newFeatures = { ...currFeatures }
         for (const f of e.features) {
            newFeatures[f.id] = f
         }
         setVisible(true)
         return newFeatures
      })
   }, [])

   const onDelete = useCallback((e) => {
      setFeatures((currFeatures) => {
         const newFeatures = { ...currFeatures }
         for (const f of e.features) {
            delete newFeatures[f.id]
         }
         return newFeatures
      })
   }, [])

   const [affectation, setAffectation] = useState()
   const [chauffeurs, setchauffeurs] = useState()
   const [vehicule, setvehicule] = useState()
   const fetchaffectation = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/zonedelimitation/?`
         let url = baseurl
         const res = await fetchApi(url)
         setAffectation(res.result.data.rows)
        
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])
   useEffect(() => {
      fetchaffectation()
   }, [])

   return (
      <>
         <div className="main_content d-flex">
            <div className="d-flex w-full">
               <Map
                  initialViewState={{
                     longitude: 29.3801993,
                     latitude: -3.3870279,
                     zoom: 12,
                     pitch: 45,
                  }}
                  projection={"globe"}
                  mapStyle={mapStyle.style}
                  mapboxAccessToken={MAPBOX_TOKEN}
                  ref={mapRef}
                  style={{
                     width: "100%",
                  }}
                  onClick={handlePolygonClick}
               >
                  <AttributionControl />
                  <GeolocateControl />
                  <NavigationControl />
                  <FullscreenControl />

                  <DrawControl
                     position="top-right"
                     displayControlsDefault={false}
                     controls={{
                        polygon: true,
                        trash: true,
                     }}
                     defaultMode="draw_polygon"
                     onCreate={onUpdate}
                     onUpdate={onUpdate}
                     onDelete={onDelete}
                  />

                  {polygonData && (
                     <Source
                        id="polygon-source"
                        type="geojson"
                        data={{
                           type: "FeatureCollection",
                           features: [polygonData],
                        }}
                     >
                        <Layer
                           id="polygon-layer"
                           type="fill"
                           paint={{
                              "fill-color": polygonData.properties.color,
                              "fill-opacity": 0.5,
                           }}
                        />
                        <Layer
                           id="polygon-outline"
                           type="line"
                           paint={{
                              "line-color": polygonData.properties.color,
                              "line-width": 2,
                           }}
                        />
                     </Source>
                  )}

                  {/* Marqueurs pour les véhicules */}
                  {vehicleMarkers.map((marker, index) => (
                     <Marker
                        key={index}
                        longitude={marker.lng}
                        latitude={marker.lat}
                        anchor="bottom"
                        onClick={(e) => {
                           e.originalEvent.stopPropagation()
                           handleVehicleClick(marker.vehicle, marker)
                        }}
                     >
                        <Tooltip target={`.vehicle-marker-${index}`} position="top">
                           {marker.vehicle.PLAQUE} - {marker.vehicle.marques?.DESC_MARQUE}
                           {/* {marker} */}
                        </Tooltip>
                        <div
                           className={`vehicle-marker-${index}`}
                           style={{
                              cursor: "pointer",
                              backgroundColor: "#3b82f6",
                              borderRadius: "50%",
                              border: "2px solid white",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontWeight: "bold",
                           }}
                        >
                           {/* {index + 1} */}
                           <img src={cars} alt="" style={{ width: "30px", height: "30px" }} />
                        </div>
                     </Marker>
                  ))}

                  {/* Popup pour la zone */}
                  {showVehiclesPopup && selectedZone && (
                     <Popup
                        latitude={polygonData.geometry.coordinates[0][0][1]}
                        longitude={polygonData.geometry.coordinates[0][0][0]}
                        onClose={() => setShowVehiclesPopup(false)}
                        closeButton={true}
                        closeOnClick={false}
                        style={{
                           maxWidth: "none", // Désactive la maxWidth par défaut
                           width: 300,
                           padding: "0",
                        }}
                        // className="vehicle-popup"
                     >
                        <div>
                           <h3>{selectedZone.DESCR_ZONE_AFFECTATION}</h3>
                           <p>Véhicules dans cette zone:</p>
                           {selectedZone.vehiculnombre && selectedZone.vehiculnombre.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                 {selectedZone.vehiculnombre.map((vehicle, index) => (
                                    <Badge
                                       key={vehicle.VEHICULE_ID}
                                       value={vehicle.PLAQUE}
                                       severity="info"
                                       className="cursor-pointer"
                                       onClick={() => {
                                          focusMarker(vehicleMarkers[index]?.lat, vehicleMarkers[index]?.lng)
                                          handleVehicleClick(vehicle)
                                       }}
                                    />
                                 ))}
                              </div>
                           ) : (
                              <p>Aucun véhicule dans cette zone</p>
                           )}
                        </div>
                     </Popup>
                  )}

                  {/* Popup pour les détails du véhicule */}
                  {selectedVehicle && (
                     <Popup
                        latitude={
                           vehicleMarkers.find((m) => m.vehicle.VEHICULE_ID === selectedVehicle.VEHICULE_ID)?.lat ||
                           polygonData.geometry.coordinates[0][0][1]
                        }
                        longitude={
                           vehicleMarkers.find((m) => m.vehicle.VEHICULE_ID === selectedVehicle.VEHICULE_ID)?.lng ||
                           polygonData.geometry.coordinates[0][0][0]
                        }
                        onClose={() => setSelectedVehicle(null)}
                        closeButton={true}
                        closeOnClick={false}
                        className="vehicle-details-popup"
                        offset={10}
                        style={{
                           width: "400px", // Largeur fixe de 400px
                           borderRadius: "12px",
                           padding: "0",
                        }}
                     >
                        <div className="d-flex">
                           <div
                              className="ml-2 mt-2"
                              style={{ width: 40, height: 40, borderRadius: 50, border: "1px solid #ddd" }}
                           >
                              <Image
                                 src={selectedVehicle?.PHOTO}
                                 alt="Vehicle"
                                 width={40}
                                 preview
                                 className="rounded-5"
                                 imageClassName="rounded-5 object-fit-cover"
                                 imageStyle={{ width: "50px", height: "50px" }}
                                 style={{ width: "50px", height: "50px" }}
                              />
                           </div>
                           <div>
                              <div className="mt-2 ml-3">
                                 <div className="text-muted" style={{ fontSize: 14 }}>
                                    {" "}
                                    {selectedVehicle.marques?.DESC_MARQUE}/ {selectedVehicle?.modele?.DESC_MODELE}
                                 </div>
                                 <div className="text-primary">#{selectedVehicle?.CODE}</div>
                              </div>
                           </div>
                        </div>
                        <div
                           className="ml-3 mt-4 row mb-3"
                           style={{ width: 265, height: 40, border: "1px solid #ddd", borderRadius: 12 }}
                        >
                           <div className="col-md-6">
                              <div className="mt-2">
                                 <i className="pi pi-ticket "></i>
                                 <span style={{ fontSize: 14 }}> {selectedVehicle?.PLAQUE} </span>
                              </div>
                           </div>
                           <div className="col-md-6 d-flex">
                              <span className="mt-2">
                                 {" "}
                                 <svg
                                    width={24}
                                    height={24}
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke={"#000"}
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                 >
                                    <path d="M3 12a9 9 0 0 1 18 0" />
                                    <path d="M12 12l3-3" />
                                    <line x1="12" y1="12" x2="12" y2="12" />
                                    <line x1="12" y1="12" x2="12" y2="12" />
                                 </svg>
                              </span>
                              <div className="mt-2 ml-2"> {selectedVehicle?.KILOMETRAGE} km/h </div>
                           </div>
                        </div>
                        <div className="mb-1 ml-3">
                           <div className="d-flex">
                              <i className="pi pi-home"></i>
                              <div className="ml-2">
                                 {selectedVehicle?.proprietaire?.NOM_PROPRIETAIRE}{" "}
                                 {selectedVehicle?.proprietaire?.PRENOM_PROPRIETAIRE}(
                                 <span className="text-primary ml-1">
                                    {selectedVehicle?.proprietaire?.type_proprio?.DESC_TYPE_PROPRIETAIRE}
                                 </span>
                                 )
                              </div>
                           </div>
                        </div>
                        <div className="mb-1 ml-3">
                           <div className="d-flex">
                              <i className="pi pi-user "></i>
                              <div>
                                 <div className="ml-2">
                                    {" "}
                                    {selectedZone?.chaufnombre?.[0]?.NOM} {selectedZone?.chaufnombre?.[0]?.PRENOM} (
                                    <span className="text-primary">
                                       {selectedZone?.chaufnombre?.[0]?.NUMERO_TELEPHONE}
                                    </span>
                                    )
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div className="mb-4 ml-3">
                           <div className="d-flex">
                              <i className="pi pi-map-marker"></i>
                              <div>
                                 <div className="ml-2"> {selectedZone?.DESCR_ZONE_AFFECTATION}</div>
                              </div>
                           </div>
                        </div>
                     </Popup>
                  )}
               </Map>

               <SideMap affectation={affectation} fetchpolygone={fetchpolygone} fetchaffectation={fetchaffectation} />
            </div>
         </div>

         <AjoutZone
            visible={visible}
            setVisible={setVisible}
            features={features}
            fetchaffectation={fetchaffectation}
            setFeatures={setFeatures}
         />
      </>
   )
}
