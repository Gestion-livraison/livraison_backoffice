import { useParams } from "react-router-dom"
import DashbordPrincipal from "../dashbord/DashbordPrincipal"
import fetchApi from "../../helpers/fetchApi"
import { useEffect, useRef, useState } from "react"
import { Image } from "primereact/image"
import { ProgressBar } from "primereact/progressbar"
//import cars from "../../../public/images/icons_wasili-01.webp"
import tracking from "../../../public/images/tracking.png"
import performance from "../../../public/images/performance.png"
import progressreport from "../../../public/images/progress-report.png"
import "../../../src/App.css"
import HistoriqueVehicule from "./components/HistoriqueVehicule"
import Axios from "axios"
import plaque from "../../../public/images/plaque.png"
import io from "socket.io-client"

const calculateDistance = (lat1, lon1, lat2, lon2) => {
   const R = 6371 // Rayon de la Terre en km
   const dLat = ((lat2 - lat1) * Math.PI) / 180
   const dLon = ((lon2 - lon1) * Math.PI) / 180
   const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
   return R * c
}

const calculateTripDistance = (features) => {
   if (!features || features.length < 2) return 0
   let total = 0
   for (let i = 0; i < features.length - 1; i++) {
      const [lon1, lat1] = features[i].geometry.coordinates
      const [lon2, lat2] = features[i + 1].geometry.coordinates
      total += calculateDistance(lat1, lon1, lat2, lon2)
   }
   return total
}

export default function Detail_voiture() {
   const { VEHICULE_ID } = useParams()
   const [loading, setLoading] = useState(true)
   const [data, setData] = useState(null)
   const [truckingcar, setTrucking] = useState([])
   // console.log(truckingcar,'les donnees du vehicule');
   const [metrics, setMetrics] = useState({ total: 0, daily: 0, weekly: 0 })
   const [cars, setCars] = useState([])
   const [connected, setConnected] = useState(false)
   const socketRef = useRef(null)
   // const { io } = require("socket.io-client");
   const [chauffeur, setChauffeur] = useState()
   console.log(chauffeur, "le chauffeur du vehicule")
   const transformDataToCar = (data) => {
      console.log(socketRef, "le id du vehicule")
      return {
         device_uid: data.device_uid,
         latitude: data.latitude,
         longitude: data.longitude,
         speed: data.speed,
         fuel_level: data.fuel_level,
         engine_status: data.engine_status,
         timestamp: data.timestamp,
      }
   }

   useEffect(() => {
      socketRef.current = io("https://metebusiness.com:8443", {
         transports: ["websocket"],
      })

      socketRef.current.on("connect", () => {
         setConnected(true)
         console.log("Connected to WebSocket server")
         setLoading(false)
      })

      socketRef.current.on("disconnect", () => {
         setConnected(false)
         setLoading(true)
      })

      socketRef.current.on("tracking_data", (data) => {
         const transformedCar = transformDataToCar(data)

         setCars((prevCars) => {
            const existingIndex = prevCars.findIndex((car) => car.device_uid === transformedCar.device_uid)

            if (existingIndex >= 0) {
               const updatedCars = [...prevCars]
               updatedCars[existingIndex] = transformedCar
               return updatedCars
            } else {
               return [...prevCars, transformedCar]
            }
         })
      })

      return () => socketRef.current?.disconnect()
   }, [])

   useEffect(() => {
      ;(async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/vehicule/byid/${VEHICULE_ID}`)

            const uti = res.result?.data

            if (uti && uti.length > 0) {
               setData(uti)

               const baseurl = `https://metebusiness.com:8443/api/get_historiques_trajets/?device_uid=${uti[0]?.CODE}`
               const historiqueRes = await Axios.get(baseurl)

               if (historiqueRes.data) {
                  setTrucking(historiqueRes.data)
               }
            } else {
               console.error("Aucune donnée trouvée pour le véhicule.")
            }
            const chauffeur = await fetchApi(`/admin/zonedelimitation/finddriver/${VEHICULE_ID}`)
            setChauffeur(chauffeur?.result?.data)
         } catch (error) {
            console.error("Erreur lors du chargement des données:", error)
         } finally {
            setLoading(false)
         }
      })()
   }, [VEHICULE_ID])

   useEffect(() => {
      if (!truckingcar.length) return

      const calculateMetrics = () => {
         let total = 0
         const daily = {}
         const weekly = {}

         truckingcar.forEach((trip) => {
            const features = trip.fileData?.features || []
            const distance = calculateTripDistance(features)
            total += distance

            if (features.length > 0) {
               const firstPoint = features[0]
               const date = new Date(firstPoint.properties.timestamp)
               const dayKey = date.toISOString().split("T")[0]
               daily[dayKey] = (daily[dayKey] || 0) + distance
               const weekNumber = getWeekNumber(date)
               weekly[weekNumber] = (weekly[weekNumber] || 0) + distance
            }
         })

         const days = Object.keys(daily).length || 1
         const weeks = Object.keys(weekly).length || 1

         setMetrics({
            total: total.toFixed(1),
            daily: (total / days).toFixed(1),
            weekly: (total / weeks).toFixed(1),
         })
      }

      calculateMetrics()
   }, [truckingcar])

   const getWeekNumber = (d) => {
      d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
      d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
      return Math.ceil(((d - yearStart) / 86400000 + 1) / 7)
   }

   const formatNumber = (num) => {
      return num?.toString()?.replace(/\B(?=(\d{3})+(?!\d))/g, " ")
   }
   //  console.log(chauffeur.NOM,'le nom')
   return (
      <div className="detail-voiture-container main_content">
         {/* {loading ? (
            <div className="loading-container">
               <div className="loading-content">
                  <ProgressBar mode="indeterminate" style={{ height: "6px" }} />
                  <div className="loading-text">Chargement des données...</div>
               </div>
            </div>
         ) : ( */}
            <>
               <div className="header-section">
                  <div className="vehicle-header">
                     <div className="vehicle-info">
                        <div className="vehicle-image">
                           <Image
                              src={data ? data?.[0]?.PHOTO : ""}
                              alt="Véhicule"
                              className="vehicle-photo"
                              imageClassName="rounded-lg object-cover"
                              imageStyle={{ width: "100%", height: "100%" }}
                              style={{ width: "100%", height: "100%" }}
                              preview
                           />
                        </div>
                        <div className="vehicle-details">
                           <h1 className="vehicle-model">
                              {data ? data?.[0]?.marques?.DESC_MARQUE : ""}/{data ? data?.[0]?.modele?.DESC_MODELE : ""}
                           </h1>
                           <div
                              className="text-sm  text-color-secondary mt-1 flex align-items-center"
                              style={{ width: 100, border: "1px solid black", background: "yellow" }}
                           >
                              {/* <i className="pi pi-tag mr-1 text-primary" /> */}
                              <span className="ml-4 text-muted" style={{ fontWeight: "bold" }}>
                                 {data ? data?.[0]?.PLAQUE : ""}
                              </span>
                           </div>
                        </div>
                     </div>
                     <div className="vehicle-actions">
                        <button className="action-btn">
                           <i className="pi pi-filter"></i>
                           <span>Filtrer</span>
                        </button>
                        <button className="action-btn">
                           <i className="pi pi-bars"></i>
                           <span>Options</span>
                        </button>
                     </div>
                  </div>
               </div>

               <div className="metrics-section">
                  <div className="metrics-grid">
                     <div
                        className="metric-card  text-white"
                        style={{
                           background: "linear-gradient(135deg, #455c81, #121210)",
                        }}
                     >
                        <div className="metric-icon">
                           <img src={cars} alt="Courses" />
                        </div>
                        <div className="metric-content">
                           <div className="metric-title">Total Courses</div>
                           <div className="metric-value">{truckingcar ? formatNumber(truckingcar.length) : 0}</div>
                           <div className="metric-description">Trajets effectués</div>
                        </div>
                     </div>

                     <div
                        className="metric-card  text-white"
                        style={{
                           background: "linear-gradient(135deg, #455c81, #121210)",
                        }}
                     >
                        <div className="metric-icon">
                           <img src={tracking} alt="Kilométrage" />
                        </div>
                        <div className="metric-content">
                           <div className="metric-title">Total Km</div>
                           <div className="metric-value">{formatNumber(metrics.total)}</div>
                           <div className="metric-description">Distance parcourue</div>
                        </div>
                     </div>

                     <div
                        className="metric-card  text-white"
                        style={{
                           background: "linear-gradient(135deg, #455c81, #121210)",
                        }}
                     >
                        <div className="metric-icon">
                           <img src={performance} alt="Performance" />
                        </div>
                        <div className="metric-content">
                           <div className="metric-title">Moyenne Km/jour</div>
                           <div className="metric-value">{formatNumber(metrics.daily)}</div>
                           <div className="metric-description">Moyenne quotidienne</div>
                        </div>
                     </div>

                     <div
                        className="metric-card  text-white"
                        style={{
                           background: "linear-gradient(135deg, #455c81, #121210)",
                        }}
                     >
                        <div className="metric-icon">
                           <img src={progressreport} alt="Rapport" />
                        </div>
                        <div className="metric-content">
                           <div className="metric-title">Moyenne Km/semaine</div>
                           <div className="metric-value">{formatNumber(metrics.weekly)}</div>
                           <div className="metric-description">Moyenne hebdomadaire</div>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="content-section">
                  <div className="owner-section">
                     <div className="owner-card">
                        <div className="owner-header">
                           <div className="owner-avatar">
                              <Image
                                 src={data?.[0]?.proprietaire?.PHOTO_PASSPORT || data?.[0]?.proprietaire?.LOGO}
                                 alt="Propriétaire"
                                 className="rounded-full"
                                 imageClassName="rounded-full object-cover"
                                 imageStyle={{ width: "100%", height: "100%" }}
                                 style={{ width: "100%", height: "100%" }}
                                 preview
                              />
                           </div>
                           <div className="owner-info">
                              <h2 className="owner-name">
                                 {`${data ? data?.[0]?.proprietaire?.NOM_PROPRIETAIRE : ""} ${data ? data?.[0]?.proprietaire?.PRENOM_PROPRIETAIRE : ""}`}
                              </h2>
                              <div className="owner-contact">
                                 <i className="pi pi-phone"></i>
                                 <span>{`${data ? data?.[0]?.proprietaire?.TELEPHONE : ""}`}</span>
                              </div>
                           </div>
                        </div>

                        <div className="owner-details">
                           <div className="detail-item">
                              <i className="pi pi-envelope"></i>
                              <span>{data ? data?.[0]?.proprietaire?.EMAIL : ""}</span>
                           </div>
                           <div className="detail-item">
                              <i className="pi pi-user"></i>
                              <span>{data ? data?.[0]?.proprietaire?.type_proprio?.DESC_TYPE_PROPRIETAIRE : ""}</span>
                           </div>
                           <div className="detail-item">
                              <i className="pi pi-map-marker"></i>
                              <span>
                                 {data ? data?.[0]?.proprietaire?.provinceproprio?.PROVINCE_NAME : ""} -
                                 {data ? data?.[0]?.proprietaire?.communeproprio?.COMMUNE_NAME : ""} -
                                 {data ? data?.[0]?.proprietaire?.collineproprio?.COLLINE_NAME : ""} -
                                 {data ? data?.[0]?.proprietaire?.zoneeproprio?.ZONE_NAME : ""}
                              </span>
                           </div>
                           <div>
                              <hr />

                              <h6>Information du chauffeur</h6>
                              <div className="mt-4">
                                 {chauffeur?<div className="owner-header">
                                    <div className="owner-avatar" style={{ width: "50px", height: "50px" }}>
                                       <Image
                                          src={chauffeur?.[0]?.PHOTO_PASSPORT || ""}
                                          alt="chauffeur"
                                          className="rounded-full"
                                          imageClassName="rounded-5 object-cover"
                                          imageStyle={{ width: "100%", height: "100%" }}
                                          style={{ width: "100%", height: "100%" }}
                                          preview
                                       />
                                    </div>
                                    <div className="owner-info">
                                       <h2 className="owner-name">
                                          {`${chauffeur ? chauffeur?.[0]?.NOM : ""} ${chauffeur ? chauffeur?.[0]?.PRENOM : ""}`}
                                       </h2>
                                       <div className="owner-contact">
                                          <i className="pi pi-phone"></i>
                                          <span>{`${chauffeur ? chauffeur?.[0]?.NUMERO_TELEPHONE : ""}`}</span>
                                       </div>
                                    </div>
                                 </div>:<>
                                <div className="text-center py-6">
                                  <i className="pi pi-inbox text-5xl text-400 mb-3" />
                                  <h5>Pas de chauffeur</h5>
                                  <p className="text-sm text-600">Aucune activité récente</p>
                                </div>
                                 </>}
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="dashboard-section">
                     <DashbordPrincipal truckingcar={cars} />
                  </div>
               </div>

               <div className="historique-section">
                  <HistoriqueVehicule truckingcar={truckingcar} data={data} />
               </div>
            </>
         
      </div>
   )
}
