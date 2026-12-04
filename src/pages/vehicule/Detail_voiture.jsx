import { useParams } from "react-router-dom"
import DashbordPrincipal from "../dashbord/DashbordPrincipal"
import fetchApi from "../../helpers/fetchApi"
import { useEffect, useMemo, useRef, useState } from "react"
import { Image } from "primereact/image"
import Axios from "axios"
import io from "socket.io-client"
import Map, {
   Marker,
   Source,
   Layer,
   NavigationControl,
   FullscreenControl,
   GeolocateControl,
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import HistoriqueVehicule from "./components/HistoriqueVehicule"

const TOKEN =
   "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

// ─── Thème global (Vert / Teal) - Identique à AssureurDetail ─────
const theme = {
   primary: "#0d9488",
   primaryDark: "#0f766e", // Le vert de la bannière
   primaryLight: "#ccfbf1",
   primaryText: "#134e4a",
   gradient: "linear-gradient(135deg, #0d9488, #0f766e)",
   shadow: "rgba(13, 148, 136, 0.3)",
}

// ─── Utilitaires ─────────────────────────────────────────────────
const calculateDistance = (lat1, lon1, lat2, lon2) => {
   const R = 6371
   const dLat = ((lat2 - lat1) * Math.PI) / 180
   const dLon = ((lon2 - lon1) * Math.PI) / 180
   const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
         Math.cos((lat2 * Math.PI) / 180) *
         Math.sin(dLon / 2) *
         Math.sin(dLon / 2)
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

const getWeekNumber = (d) => {
   d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
   d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
   const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
   return Math.ceil(((d - yearStart) / 86400000 + 1) / 7)
}

const formatNumber = (num) =>
   num?.toString()?.replace(/\B(?=(\d{3})+(?!\d))/g, " ")

export default function Detail_voiture() {
   const { VEHICULE_ID } = useParams()

   const [loading, setLoading] = useState(true)
   const [data, setData] = useState(null)
   const [truckingcar, setTrucking] = useState([])
   const [metrics, setMetrics] = useState({ total: 0, daily: 0, weekly: 0 })
   const [cars, setCars] = useState([])
   const [connected, setConnected] = useState(false)
   const [chauffeur, setChauffeur] = useState(null)

   const socketRef = useRef(null)
   const mapRef = useRef(null)
   const flownRef = useRef(false)

   const [viewState, setViewState] = useState({
      longitude: 29.9189,
      latitude: -3.3731,
      zoom: 11,
      pitch: 0,
      bearing: 0,
   })

   // ─── WebSocket ────────────────────────────────────────────
   useEffect(() => {
      socketRef.current = io("https://metebusiness.com:8443", {
         transports: ["websocket"],
      })

      socketRef.current.on("connect", () => {
         setConnected(true)
         setLoading(false)
      })
      socketRef.current.on("disconnect", () => setConnected(false))

      socketRef.current.on("tracking_data", (payload) => {
         const transformedCar = {
            device_uid: payload.device_uid,
            latitude: payload.latitude,
            longitude: payload.longitude,
            speed: payload.speed,
            fuel_level: payload.fuel_level,
            engine_status: payload.engine_status,
            timestamp: payload.timestamp,
         }

         setCars((prev) => {
            const idx = prev.findIndex((c) => c.device_uid === transformedCar.device_uid)
            if (idx >= 0) {
               const copy = [...prev]
               copy[idx] = transformedCar
               return copy
            }
            return [...prev, transformedCar]
         })
      })

      return () => socketRef.current?.disconnect()
   }, [])

   // ─── Chargement API ───────────────────────────────────────
   useEffect(() => {
      ;(async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/vehicule/byid/${VEHICULE_ID}`)
            const uti = res.result?.data

            if (uti && uti.length > 0) {
               setData(uti)
               const url = `https://metebusiness.com:8443/api/get_historiques_trajets/?device_uid=${uti[0]?.CODE}`
               const hist = await Axios.get(url)
               if (hist.data) setTrucking(hist.data)
            }

            const ch = await fetchApi(`/admin/zonedelimitation/finddriver/${VEHICULE_ID}`)
            setChauffeur(ch?.result?.data)
         } catch (err) {
            console.error("Erreur lors du chargement :", err)
         } finally {
            setLoading(false)
         }
      })()
   }, [VEHICULE_ID])

   // ─── Calcul des métriques ─────────────────────────────────
   useEffect(() => {
      if (!truckingcar.length) return

      let total = 0
      const daily = {}
      const weekly = {}

      truckingcar.forEach((trip) => {
         const features = trip.fileData?.features || []
         const distance = calculateTripDistance(features)
         total += distance

         if (features.length > 0) {
            const date = new Date(features[0].properties.timestamp)
            const dayKey = date.toISOString().split("T")[0]
            daily[dayKey] = (daily[dayKey] || 0) + distance
            const wk = getWeekNumber(date)
            weekly[wk] = (weekly[wk] || 0) + distance
         }
      })

      const days = Object.keys(daily).length || 1
      const weeks = Object.keys(weekly).length || 1

      setMetrics({
         total: total.toFixed(1),
         daily: (total / days).toFixed(1),
         weekly: (total / weeks).toFixed(1),
      })
   }, [truckingcar])

   // ─── Position live du véhicule ────────────────────────────
   const vehiclePosition = useMemo(() => {
      if (!data?.[0]?.CODE || !cars?.length) return null
      return (
         cars.find((c) => String(c.device_uid) === String(data[0].CODE)) || null
      )
   }, [cars, data])

   // ─── Suivi automatique de la 1ère position reçue ─────────
   useEffect(() => {
      if (vehiclePosition && !flownRef.current && mapRef.current) {
         mapRef.current.getMap()?.flyTo({
            center: [vehiclePosition.longitude, vehiclePosition.latitude],
            zoom: 14,
            duration: 1200,
         })
         flownRef.current = true
      }
   }, [vehiclePosition])

   const handleMapMove = () => {
      if (!mapRef.current) return
      const m = mapRef.current.getMap()
      setViewState({
         longitude: m.getCenter().lng,
         latitude: m.getCenter().lat,
         zoom: m.getZoom(),
         pitch: m.getPitch(),
         bearing: m.getBearing(),
      })
   }

   // ─── KPI cards ────────────────────────────────────────────
   const kpis = [
      {
         title: "Total Courses",
         value: formatNumber(truckingcar?.length || 0),
         desc: "Trajets effectués",
         icon: "pi pi-car",
         gradient: theme.gradient,
         shadow: theme.shadow,
      },
      {
         title: "Total Km",
         value: formatNumber(metrics.total),
         desc: "Distance parcourue",
         icon: "pi pi-map",
         gradient: "linear-gradient(135deg, #3b82f6, #2563eb)",
         shadow: "rgba(37, 99, 235, 0.3)",
      },
      {
         title: "Km / jour",
         value: formatNumber(metrics.daily),
         desc: "Moyenne quotidienne",
         icon: "pi pi-chart-line",
         gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
         shadow: "rgba(217, 119, 6, 0.3)",
      },
      {
         title: "Km / semaine",
         value: formatNumber(metrics.weekly),
         desc: "Moyenne hebdomadaire",
         icon: "pi pi-calendar",
         gradient: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
         shadow: "rgba(109, 40, 217, 0.3)",
      },
   ]

   return (
      <div
         style={{
            minHeight: "calc(100vh - 3.3rem)",
            backgroundColor: "#f5f6f8",
            padding: "20px",
            fontFamily:
               "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            color: "#0f172a",
         }}
         className="main_content"
      >
         {/* ═══════════════ HEADER VÉHICULE (Avec Bannière) ═══════════════ */}
         <div
            style={{
               background: "#fff",
               borderRadius: 16,
               boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
               marginBottom: 24,
               display: "flex",
               flexDirection: "column",
               position: "relative",
               border: "1px solid #eef0f3",
            }}
         >
            {/* Bannière de fond dégradée (Vert) */}
            <div
               style={{
                  height: "140px",
                  background: `linear-gradient(135deg, ${theme.primaryText}, ${theme.primaryDark})`,
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  position: "relative",
                  overflow: "hidden",
               }}
            >
               <div
                  style={{
                     position: "absolute",
                     top: 0,
                     left: 0,
                     right: 0,
                     bottom: 0,
                     backgroundImage: `radial-gradient(circle at 20% 50%, ${theme.primary}40 0%, transparent 60%)`,
                  }}
               />
            </div>

            <div style={{ padding: "0 32px 24px", position: "relative" }}>
               <div
                  style={{
                     display: "flex",
                     justifyContent: "space-between",
                     alignItems: "flex-end",
                     marginTop: "-50px", // Remonte le contenu sur la bannière
                     flexWrap: "wrap",
                     gap: 16,
                  }}
               >
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 20 }}>
                     {/* Image du véhicule avec taille fixe */}
                     <div
                        style={{
                           width: 110,
                           height: 110,
                           borderRadius: "50%",
                           border: "5px solid #fff",
                           boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                           background: "#f1f5f9",
                           overflow: "hidden",
                           position: "relative",
                           flexShrink: 0,
                        }}
                     >
                        <Image
                           src={data?.[0]?.PHOTO || ""}
                           alt="Véhicule"
                           imageStyle={{ width: "100%", height: "100%", objectFit: "cover" }}
                           style={{ width: "100%", height: "100%" }}
                           preview
                        />
                     </div>

                     <div style={{ paddingBottom: 8 }}>
                        <div
                           style={{
                              display: "inline-block",
                              background: theme.primaryLight,
                              color: theme.primaryText,
                              fontSize: 11,
                              fontWeight: 700,
                              padding: "4px 12px",
                              borderRadius: 6,
                              marginBottom: 8,
                              letterSpacing: "0.5px",
                           }}
                        >
                           FICHE VÉHICULE
                        </div>
                        <h1
                           style={{
                              margin: 14,
                              fontSize: 22,
                              fontWeight: 800,
                              letterSpacing: "-0.5px",
                              color: "#1b1c1c",
                           }}
                        >
                           {data?.[0]?.marques?.DESC_MARQUE || "—"} /{" "}
                           {data?.[0]?.modele?.DESC_MODELE || "—"}
                        </h1>
                        <div style={{ marginTop: 8 }}>
                           <span
                              style={{
                                 display: "inline-flex",
                                 alignItems: "center",
                                 background: "#fef9c3",
                                 color: "#713f12",
                                 border: "1px solid #fde047",
                                 fontSize: 13,
                                 fontWeight: 800,
                                 padding: "4px 12px",
                                 borderRadius: 6,
                                 letterSpacing: "1px",
                              }}
                           >
                              <i className="pi pi-tag" style={{ fontSize: 12, marginRight: 8 }} />
                              {data?.[0]?.PLAQUE || "—"}
                           </span>
                        </div>
                     </div>
                  </div>

                  <div style={{ display: "flex", gap: 10, paddingBottom: 8 }}>
                     <button
                        style={{
                           display: "inline-flex",
                           alignItems: "center",
                           gap: 8,
                           border: "1px solid #e2e8f0",
                           background: "#fff",
                           borderRadius: 10,
                           padding: "10px 18px",
                           fontSize: 13,
                           color: "#475569",
                           cursor: "pointer",
                           fontWeight: 600,
                           transition: "all 0.2s",
                        }}
                     >
                        <i className="pi pi-filter" style={{ fontSize: 12 }} /> Filtrer
                     </button>
                     <button
                        style={{
                           display: "inline-flex",
                           alignItems: "center",
                           gap: 8,
                           border: "none",
                           background: theme.gradient,
                           borderRadius: 10,
                           padding: "10px 18px",
                           fontSize: 13,
                           color: "#fff",
                           cursor: "pointer",
                           fontWeight: 600,
                           boxShadow: `0 4px 12px ${theme.shadow}`,
                           transition: "all 0.2s",
                        }}
                     >
                        <i className="pi pi-bars" style={{ fontSize: 12 }} /> Options
                     </button>
                  </div>
               </div>
            </div>
         </div>

         {/* ═══════════════ KPI CARDS ═══════════════ */}
         <div
            style={{
               display: "grid",
               gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
               gap: 20,
               marginBottom: 24,
            }}
         >
            {kpis.map((kpi) => (
               <div
                  key={kpi.title}
                  style={{
                     background: "#fff",
                     borderRadius: 16,
                     border: "1px solid #eef0f3",
                     padding: "20px",
                     display: "flex",
                     alignItems: "center",
                     gap: 16,
                     boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                     transition: "transform 0.2s, box-shadow 0.2s",
                  }}
                  onMouseEnter={(e) => {
                     e.currentTarget.style.transform = "translateY(-4px)"
                     e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.06)"
                  }}
                  onMouseLeave={(e) => {
                     e.currentTarget.style.transform = "translateY(0)"
                     e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.02)"
                  }}
               >
                  <div
                     style={{
                        width: 52,
                        height: 52,
                        borderRadius: 14,
                        background: kpi.gradient,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        boxShadow: `0 8px 16px ${kpi.shadow}`,
                     }}
                  >
                     <i className={kpi.icon} style={{ fontSize: 22, color: "#fff" }} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                     <div
                        style={{
                           fontSize: 12,
                           color: "#64748b",
                           fontWeight: 600,
                           textTransform: "uppercase",
                           letterSpacing: "0.5px",
                        }}
                     >
                        {kpi.title}
                     </div>
                     <div
                        style={{
                           fontSize: 24,
                           fontWeight: 800,
                           color: "#0f172a",
                           marginTop: 2,
                           lineHeight: 1.2,
                        }}
                     >
                        {kpi.value}
                     </div>
                     <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2, fontWeight: 500 }}>
                        {kpi.desc}
                     </div>
                  </div>
               </div>
            ))}
         </div>

         {/* ═══════════════ CHAUFFEUR + CARTE ═══════════════ */}
         <div
            style={{
               display: "grid",
               gridTemplateColumns: "minmax(0, 0.8fr) minmax(0, 2fr)",
               gap: 24,
               marginBottom: 24,
               alignItems: "start",
            }}
         >
            {/* ─── Card Chauffeur ─── */}
            <div
               style={{
                  background: "#fff",
                  borderRadius: 16,
                  border: "1px solid #eef0f3",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  height: "fit-content",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
               }}
            >
               <h3
                  style={{
                     margin: "0 0 20px",
                     fontSize: 16,
                     fontWeight: 700,
                     color: "#0f172a",
                  }}
               >
                  Chauffeur assigné
               </h3>

               {chauffeur?.[0] ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                     <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <div
                           style={{
                              width: 56,
                              height: 56,
                              borderRadius: 16,
                              overflow: "hidden",
                              background: "#f1f5f9",
                              flexShrink: 0,
                              border: "2px solid #e2e8f0",
                           }}
                        >
                           <Image
                              src={chauffeur[0]?.PHOTO_PASSPORT || ""}
                              alt="Chauffeur"
                              imageStyle={{ width: "100%", height: "100%", objectFit: "cover" }}
                              style={{ width: "100%", height: "100%" }}
                              preview
                           />
                        </div>
                        <div style={{ minWidth: 0 }}>
                           <div style={{ fontSize: 16, fontWeight: 800, color: "#0f172a" }}>
                              {`${chauffeur[0]?.NOM || ""} ${chauffeur[0]?.PRENOM || ""}`.trim()}
                           </div>
                           <div
                              style={{
                                 fontSize: 12,
                                 color: theme.primary,
                                 fontWeight: 600,
                                 marginTop: 4,
                              }}
                           >
                              Chauffeur Principal
                           </div>
                        </div>
                     </div>

                     <div
                        style={{
                           display: "flex",
                           alignItems: "center",
                           justifyContent: "space-between",
                           padding: "12px 16px",
                           background: "#f8fafc",
                           borderRadius: 12,
                        }}
                     >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#475569" }}>
                           <i className="pi pi-phone" style={{ color: theme.primary }} />
                           {chauffeur[0]?.NUMERO_TELEPHONE || "—"}
                        </div>
                        <a
                           href={`tel:${chauffeur[0]?.NUMERO_TELEPHONE}`}
                           style={{
                              width: 32,
                              height: 32,
                              borderRadius: "50%",
                              background: theme.primaryLight,
                              color: theme.primary,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              textDecoration: "none",
                           }}
                        >
                           <i className="pi pi-phone" style={{ fontSize: 12 }} />
                        </a>
                     </div>
                  </div>
               ) : (
                  <div
                     style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "32px 16px",
                        background: "#f8fafc",
                        borderRadius: 12,
                        border: "2px dashed #e2e8f0",
                     }}
                  >
                     <div
                        style={{
                           width: 48,
                           height: 48,
                           borderRadius: "50%",
                           background: "#fff",
                           display: "flex",
                           alignItems: "center",
                           justifyContent: "center",
                           marginBottom: 12,
                           boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                        }}
                     >
                        <i className="pi pi-user-minus" style={{ fontSize: 20, color: "#94a3b8" }} />
                     </div>
                     <div style={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>
                        Aucun chauffeur
                     </div>
                     <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, textAlign: "center" }}>
                        Aucun chauffeur n'est actuellement assigné à ce véhicule.
                     </div>
                  </div>
               )}
            </div>

            {/* ─── Card CARTE ─── */}
            <div
               style={{
                  background: "#fff",
                  borderRadius: 16,
                  border: "1px solid #eef0f3",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
               }}
            >
               <div
                  style={{
                     display: "flex",
                     justifyContent: "space-between",
                     alignItems: "flex-start",
                     marginBottom: 20,
                  }}
               >
                  <div>
                     <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                        Suivi en temps réel
                     </h3>
                     <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>
                        {vehiclePosition
                           ? `Dernière position · ${
                                vehiclePosition.timestamp
                                   ? new Date(vehiclePosition.timestamp).toLocaleString("fr-FR")
                                   : "—"
                             }`
                           : "En attente de données GPS…"}
                     </p>
                  </div>
                  <span
                     style={{
                        background: connected ? "#dcfce7" : "#fee2e2",
                        color: connected ? "#166534" : "#991b1b",
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "6px 12px",
                        borderRadius: 999,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                     }}
                  >
                     <span
                        style={{
                           width: 8,
                           height: 8,
                           borderRadius: "50%",
                           background: connected ? "#10b981" : "#ef4444",
                        }}
                     />
                     {connected ? "Connecté" : "Déconnecté"}
                  </span>
               </div>

               {/* Indicateurs live */}
               {vehiclePosition && (
                  <div
                     style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: 12,
                        marginBottom: 20,
                     }}
                  >
                     <div style={{ background: "#eff6ff", borderRadius: 10, padding: "12px 16px" }}>
                        <div style={{ fontSize: 11, color: "#1d4ed8", fontWeight: 600, marginBottom: 4 }}>
                           <i className="pi pi-bolt" style={{ marginRight: 4 }} /> Vitesse
                        </div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#1e40af" }}>
                           {vehiclePosition.speed ?? 0} <span style={{ fontSize: 12, fontWeight: 600 }}>km/h</span>
                        </div>
                     </div>
                     <div style={{ background: "#fef3c7", borderRadius: 10, padding: "12px 16px" }}>
                        <div style={{ fontSize: 11, color: "#b45309", fontWeight: 600, marginBottom: 4 }}>
                           <i className="pi pi-chart-pie" style={{ marginRight: 4 }} /> Carburant
                        </div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#92400e" }}>
                           {vehiclePosition.fuel_level ?? 0}%
                        </div>
                     </div>
                     <div
                        style={{
                           background: vehiclePosition.engine_status ? "#dcfce7" : "#fee2e2",
                           borderRadius: 10,
                           padding: "12px 16px",
                        }}
                     >
                        <div
                           style={{
                              fontSize: 11,
                              fontWeight: 600,
                              color: vehiclePosition.engine_status ? "#166534" : "#991b1b",
                              marginBottom: 4,
                           }}
                        >
                           <i className="pi pi-cog" style={{ marginRight: 4 }} /> Moteur
                        </div>
                        <div
                           style={{
                              fontSize: 20,
                              fontWeight: 800,
                              color: vehiclePosition.engine_status ? "#166534" : "#991b1b",
                           }}
                        >
                           {vehiclePosition.engine_status ? "ON" : "OFF"}
                        </div>
                     </div>
                  </div>
               )}

               {/* CARTE MAPBOX */}
               <div
                  style={{
                     position: "relative",
                     width: "100%",
                     height: 420,
                     borderRadius: 12,
                     overflow: "hidden",
                     border: "1px solid #e2e8f0",
                  }}
               >
                  <Map
                     ref={mapRef}
                     initialViewState={viewState}
                     onMove={handleMapMove}
                     onMoveEnd={handleMapMove}
                     style={{ width: "100%", height: "100%" }}
                     mapStyle="mapbox://styles/mapbox/streets-v12"
                     mapboxAccessToken={TOKEN}
                     attributionControl={false}
                  >
                     <div
                        style={{
                           position: "absolute",
                           top: 10,
                           right: 10,
                           display: "flex",
                           flexDirection: "column",
                           gap: 8,
                           zIndex: 1,
                        }}
                     >
                        <NavigationControl position="top-right" visualizePitch />
                        <GeolocateControl position="top-right" />
                        <FullscreenControl position="top-right" />
                     </div>

                     {/* Tracé de chaque trajet historique */}
                     {truckingcar?.map((trip, idx) => {
                        const features = trip.fileData?.features || []
                        const coords = features
                           .map((f) => f.geometry?.coordinates)
                           .filter(Boolean)
                        if (coords.length < 2) return null
                        return (
                           <Source
                              key={`trip-${idx}`}
                              id={`trip-${idx}`}
                              type="geojson"
                              data={{
                                 type: "Feature",
                                 geometry: { type: "LineString", coordinates: coords },
                                 properties: {},
                              }}
                           >
                              <Layer
                                 id={`trip-line-${idx}`}
                                 type="line"
                                 paint={{
                                    "line-color": theme.primary,
                                    "line-width": 3,
                                    "line-opacity": 0.65,
                                 }}
                              />
                           </Source>
                        )
                     })}

                     {/* Marqueur position live */}
                     {vehiclePosition && (
                        <Marker
                           longitude={vehiclePosition.longitude}
                           latitude={vehiclePosition.latitude}
                           anchor="center"
                        >
                           <div
                              style={{
                                 width: 36,
                                 height: 36,
                                 borderRadius: "50%",
                                 background: theme.gradient,
                                 border: "3px solid #fff",
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "center",
                                 boxShadow: `0 4px 12px ${theme.shadow}`,
                              }}
                           >
                              <i className="pi pi-car" style={{ fontSize: 16, color: "#fff" }} />
                           </div>
                        </Marker>
                     )}
                  </Map>

                  {/* Légende */}
                  <div
                     style={{
                        position: "absolute",
                        bottom: 12,
                        left: 12,
                        background: "rgba(255,255,255,0.95)",
                        borderRadius: 8,
                        padding: "8px 12px",
                        fontSize: 11,
                        color: "#475569",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                        fontWeight: 600,
                     }}
                  >
                     <span
                        style={{
                           width: 10,
                           height: 10,
                           borderRadius: 2,
                           background: theme.primary,
                        }}
                     />{" "}
                     Trajet historique
                     <span
                        style={{
                           width: 10,
                           height: 10,
                           borderRadius: "50%",
                           background: theme.primaryDark,
                           marginLeft: 8,
                           border: "1px solid #fff",
                           boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                        }}
                     />{" "}
                     Position live
                  </div>
               </div>
            </div>
         </div>

         {/* ═══════════════ HISTORIQUE ═══════════════ */}
         <div>
            <HistoriqueVehicule truckingcar={truckingcar} data={data} />
         </div>
      </div>
   )
}