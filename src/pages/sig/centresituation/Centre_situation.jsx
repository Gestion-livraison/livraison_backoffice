import { useCallback, useEffect, useMemo, useRef, useState } from "react"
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
import CarMarker from "./components/CarMarker"
import CarDetailsModal from "./components/CarDetailsModal"
import Legend from "./components/Legend"
import CarPopup from "./components/CarPopup"
import avatarUrl from "../../../../public/images/user.png"
import fetchApi from "../../../helpers/fetchApi"
import MapStyles from "./Styles"

const TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

// ─── Utilitaires ─────────────────────────────────────────────────
const parseCoordinates = (coordString) => {
   if (!coordString) return null
   try {
      const cleanString = coordString.replace(/^\[\[|\]\]$/g, "")
      const coordPairs = cleanString.split("],[")
      return coordPairs.map((pair) => {
         const [lng, lat] = pair.split(",").map((c) => parseFloat(c.trim()))
         return [lng, lat]
      })
   } catch (e) { return null }
}

const getPolygonCenter = (coordinates) => {
   if (!coordinates || coordinates.length === 0) return null
   let sumLat = 0, sumLng = 0, count = 0
   coordinates.forEach((c) => { sumLng += c[0]; sumLat += c[1]; count++ })
   return { longitude: sumLng / count, latitude: sumLat / count }
}

const getPolygonBounds = (coordinates) => {
   if (!coordinates || coordinates.length === 0) return null
   let minLng = coordinates[0][0], maxLng = coordinates[0][0], minLat = coordinates[0][1], maxLat = coordinates[0][1]
   coordinates.forEach((c) => {
      minLng = Math.min(minLng, c[0]); maxLng = Math.max(maxLng, c[0])
      minLat = Math.min(minLat, c[1]); maxLat = Math.max(maxLat, c[1])
   })
   return [[minLng, minLat], [maxLng, maxLat]]
}

const calculateStatistics = (proprietaires) => {
   if (!proprietaires || proprietaires.length === 0) return { totalAgriculteurs: 0, totalSuperficie: 0, moyenneSuperficie: 0, typesCulture: 0, agriculteursAvecPlantations: 0 }
   const totalAgriculteurs = proprietaires.length
   let totalSuperficie = 0
   const superficieParAgriculteur = []
   proprietaires.forEach((p) => {
      let s = 0
      p.plantations?.forEach((pl) => { if (pl.SUPERFICIE) { const v = parseFloat(pl.SUPERFICIE) || 0; totalSuperficie += v; s += v } })
      superficieParAgriculteur.push(s)
   })
   const avec = superficieParAgriculteur.filter((s) => s > 0)
   const moyenne = avec.length > 0 ? avec.reduce((a, b) => a + b, 0) / avec.length : 0
   return {
      totalAgriculteurs,
      totalSuperficie: Math.round(totalSuperficie * 10) / 10,
      moyenneSuperficie: Math.round(moyenne * 10) / 10,
      typesCulture: 1,
      agriculteursAvecPlantations: avec.length,
   }
}

// ─── Données statiques pour le dashboard ─────────────────────────
const CHART_DELIVERED = [40, 80, 140, 210, 340, 420, 500, 570]
const CHART_DELAYED = [12, 22, 32, 42, 55, 62, 70, 78]
const X_LABELS = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"]

const FLEET = [
   { id: "TRC-001", eta: "14:30", status: "In transit", from: { city: "New York", code: "NY" }, to: { city: "New Jersey", code: "NJ" } },
   { id: "TRC-042", eta: "18:15", status: "Delayed", from: { city: "Los Angeles", code: "LA" }, to: { city: "San Francisco", code: "SF" } },
   { id: "TRC-108", eta: "10:00", status: "Stationary", from: { city: "Chicago", code: "CHI" }, to: { city: "Detroit", code: "DET" } },
]

const LOADING_STATS = [
   { value: "08", label: "Truck being loaded", bars: [40, 55, 45, 70, 60, 75] },
   { value: "72%", label: "Average load", bars: [30, 45, 40, 55, 65, 72] },
   { value: "18.2 m³", label: "Total volume today", bars: [50, 60, 70, 65, 80, 90] },
   { value: "4.1 tons", label: "Total weight load", bars: [45, 55, 50, 70, 75, 82] },
]

const ORDER_STATUS = [
   { label: "On the way", pct: 50, count: 642, color: "#10b981" },
   { label: "Delivered", pct: 20, count: 257, color: "#0d9488" },
   { label: "Delayed", pct: 15, count: 193, color: "#fbbf24" },
   { label: "Waiting", pct: 10, count: 128, color: "#38bdf8" },
   { label: "Canceled", pct: 5, count: 64, color: "#94a3b8" },
]

const STATUS_COLORS = {
   "In transit": { bg: "#dcfce7", color: "#166534", dot: "#10b981" },
   "Delayed": { bg: "#fef3c7", color: "#92400e", dot: "#f59e0b" },
   "Stationary": { bg: "#dbeafe", color: "#1e40af", dot: "#3b82f6" },
}

// ─── Composants graphiques ──────────────────────────────────────

const LineChart = () => {
   const W = 480, H = 220
   const PAD = { top: 20, right: 20, bottom: 30, left: 40 }
   const innerW = W - PAD.left - PAD.right
   const innerH = H - PAD.top - PAD.bottom
   const maxY = 600
   const n = CHART_DELIVERED.length

   const xAt = (i) => PAD.left + (innerW / (n - 1)) * i
   const yAt = (v) => PAD.top + innerH - (v / maxY) * innerH

   const pathDelivered = CHART_DELIVERED.map((v, i) => `${i === 0 ? "M" : "L"} ${xAt(i)} ${yAt(v)}`).join(" ")
   const pathDelayed = CHART_DELAYED.map((v, i) => `${i === 0 ? "M" : "L"} ${xAt(i)} ${yAt(v)}`).join(" ")

   const yTicks = [0, 100, 200, 300, 400, 500, 600]
   const tooltipX = xAt(4)
   const tooltipY = yAt(340)

   return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }}>
         {yTicks.map((t) => (
            <line key={t} x1={PAD.left} x2={W - PAD.right} y1={yAt(t)} y2={yAt(t)} stroke="#f1f5f9" strokeWidth="1" />
         ))}
         {yTicks.map((t) => (
            <text key={t} x={PAD.left - 8} y={yAt(t) + 4} fontSize="10" fill="#94a3b8" textAnchor="end">{t}</text>
         ))}
         <line x1={PAD.left} x2={W - PAD.right} y1={yAt(340)} y2={yAt(340)} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
         <rect x={PAD.left - 34} y={yAt(340) - 10} width="30" height="18" rx="4" fill="#0f172a" />
         <text x={PAD.left - 19} y={yAt(340) + 3} fontSize="10" fill="#fff" textAnchor="middle" fontWeight="600">340</text>

         <path d={pathDelivered} fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" />
         <path d={pathDelayed} fill="none" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />

         {CHART_DELIVERED.map((v, i) => (
            <circle key={`d-${i}`} cx={xAt(i)} cy={yAt(v)} r={i === 4 ? 5 : 3} fill="#fff" stroke="#0d9488" strokeWidth="2" />
         ))}
         {CHART_DELAYED.map((v, i) => (
            <circle key={`y-${i}`} cx={xAt(i)} cy={yAt(v)} r={3} fill="#fff" stroke="#67e8f9" strokeWidth="2" />
         ))}

         <line x1={tooltipX} x2={tooltipX} y1={tooltipY} y2={PAD.top + innerH} stroke="#0d9488" strokeWidth="1" strokeDasharray="3 3" />
         <g transform={`translate(${tooltipX - 90}, ${tooltipY - 60})`}>
            <rect width="180" height="55" rx="8" fill="#fff" stroke="#e2e8f0" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.05))" />
            <text x="12" y="20" fontSize="11" fontWeight="700" fill="#0f172a">Today • 14:00 PM</text>
            <circle cx="16" cy="36" r="3" fill="#10b981" />
            <text x="26" y="40" fontSize="10" fill="#334155">Delivered</text>
            <text x="160" y="40" fontSize="10" fill="#0f172a" fontWeight="700" textAnchor="end">340</text>
            <circle cx="16" cy="49" r="3" fill="#67e8f9" />
            <text x="26" y="53" fontSize="10" fill="#334155">Delayed</text>
            <text x="160" y="53" fontSize="10" fill="#0f172a" fontWeight="700" textAnchor="end">55</text>
         </g>

         {X_LABELS.map((label, i) => (
            <text key={label} x={PAD.left + (innerW / (X_LABELS.length - 1)) * i} y={H - 8} fontSize="10" fill="#94a3b8" textAnchor="middle">{label}</text>
         ))}
      </svg>
   )
}

const DonutChart = () => {
   const R = 48, STROKE = 12, C = 2 * Math.PI * R
   let offset = 0
   return (
      <svg viewBox="0 0 120 120" style={{ width: 160, height: 160 }}>
         <circle cx="60" cy="60" r={R} fill="none" stroke="#f1f5f9" strokeWidth={STROKE} />
         {ORDER_STATUS.map((s) => {
            const len = (s.pct / 100) * C
            const el = (
               <circle key={s.label} cx="60" cy="60" r={R} fill="none" stroke={s.color} strokeWidth={STROKE}
                  strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
                  transform="rotate(-90 60 60)" strokeLinecap="butt" />
            )
            offset += len
            return el
         })}
         <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">1,284</text>
         <text x="60" y="74" textAnchor="middle" fontSize="10" fill="#64748b">Total shipments</text>
      </svg>
   )
}

const MiniBars = ({ data, color = "#0d9488" }) => {
   const max = Math.max(...data)
   return (
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 32 }}>
         {data.map((v, i) => (
            <div key={i} style={{
               width: 8, height: `${(v / max) * 100}%`,
               background: `linear-gradient(180deg, ${color} 0%, ${color}aa 100%)`,
               borderRadius: 2, opacity: 0.5 + (i / data.length) * 0.5
            }} />
         ))}
      </div>
   )
}

// ─── Composant principal ────────────────────────────────────────

export default function CentreSituation() {
   const mapRef = useRef(null)
   const clusterRef = useRef(null)
   const [currentMapStyle, setCurrentMapStyle] = useState("mapbox://styles/mapbox/streets-v8")
   const [loading, setLoading] = useState(false)
   const [cars, setCars] = useState([])
   const [clusters, setClusters] = useState([])
   const [selectedCar, setSelectedCar] = useState(null)
   const [isModalOpen, setIsModalOpen] = useState(false)
   const [selectedMapCar, setSelectedMapCar] = useState(null)
   const [viewState, setViewState] = useState({
   longitude: 29.9189,
   latitude: -3.3731,
   zoom: 9,
   pitch: 0,
   bearing: 0,
})
   const [selectedProprietaire, setSelectedProprietaire] = useState(null)
   const [champsData, setChampsData] = useState([])
   const [selectedChamp, setSelectedChamp] = useState(null)
   const [selectedPlantation, setSelectedPlantation] = useState(null)
   const [showPlantations, setShowPlantations] = useState(true)
   const [showChamps, setShowChamps] = useState(false)

   const skyLayer = { id: "sky", type: "sky", paint: { "sky-type": "atmosphere", "sky-atmosphere-sun": [0.0, 0.0], "sky-atmosphere-sun-intensity": 15 } }

   useEffect(() => {
      clusterRef.current = new Supercluster({ radius: 40, maxZoom: 16, minZoom: 0, minPoints: 2 })
   }, [])

   const handleCarClick = (car) => {
      if (car.type === "cluster") {
         const z = Math.min(clusterRef.current.getClusterExpansionZoom(car.id), 20)
         mapRef.current?.getMap()?.flyTo({ center: [car.longitude, car.latitude], zoom: z, duration: 1000 })
      } else setSelectedMapCar(car)
   }

   const handleCarDetailsClick = (car) => { setSelectedCar(car); setIsModalOpen(true) }

   const zoomToChamp = (champ) => {
      const coords = parseCoordinates(champ.COORD)
      if (!coords) return
      const b = getPolygonBounds(coords)
      mapRef.current?.getMap()?.fitBounds(b, { padding: 50, duration: 1500 })
   }

   const zoomToPlantation = (p) => {
      if (p.champs?.[0]?.COORD) {
         const coords = parseCoordinates(p.champs[0].COORD)
         if (!coords) return
         const b = getPolygonBounds(coords)
         mapRef.current?.getMap()?.fitBounds(b, { padding: 100, duration: 1500, maxZoom: 12 })
      }
   }

   const handleProprietaireClick = (p) => {
      setSelectedProprietaire(p); setSelectedPlantation(null); setChampsData([]); setSelectedChamp(null); setShowPlantations(true); setShowChamps(false)
      if (p.plantations?.length) setTimeout(() => zoomToPlantation(p.plantations[0]), 500)
   }

   const handlePlantationClick = (pl, prop) => {
      setSelectedPlantation(pl)
      const allChamps = pl.champs?.map((c) => ({ ...c, plantationName: pl.DESCRIPTION, proprietaireName: `${prop.NOM_PROPRIETAIRE} ${prop.PRENOM_PROPRIETAIRE}` })) || []
      setChampsData(allChamps); setSelectedChamp(null); setShowPlantations(false); setShowChamps(true)
      if (allChamps[0]?.COORD) setTimeout(() => zoomToChamp(allChamps[0]), 500)
   }

   const handleChampClick = (c) => { setSelectedChamp(c); setTimeout(() => zoomToChamp(c), 100) }

   const handleMapMove = () => {
      if (!mapRef.current) return
      const m = mapRef.current.getMap()
      setViewState({ longitude: m.getCenter().lng, latitude: m.getCenter().lat, zoom: m.getZoom(), pitch: m.getPitch(), bearing: m.getBearing() })
   }

   const ClusterMarker = ({ cluster, onClick }) => {
      if (cluster.type === "cluster") {
         return (
            <Marker longitude={cluster.longitude} latitude={cluster.latitude} anchor="center" onClick={() => onClick(cluster)}>
               <div style={{ width: 40, height: 40, backgroundColor: "#1f2937", borderRadius: "50%", border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: "bold", cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>
                  {cluster.pointCountAbbreviated}
               </div>
            </Marker>
         )
      }
      return <CarMarker car={cluster} onClick={onClick} />
   }

   const [proprietaire, setProprietaire] = useState()

   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi(`/admin/proprietaire/all`)
         setProprietaire(res.result.data)
         if (res.result.data?.length) handleProprietaireClick(res.result.data[0])
      } catch (e) { console.log(e) } finally { setLoading(false) }
   }, [])

   useEffect(() => { fetchproprietaire() }, [fetchproprietaire])

   const renderPlantationMarkers = () => {
      if (!selectedProprietaire || !showPlantations) return null
      return selectedProprietaire.plantations?.map((pl, index) => {
         let center = null
         if (pl.champs?.[0]) {
            const coords = parseCoordinates(pl.champs[0].COORD)
            if (coords) center = getPolygonCenter(coords)
         }
         if (!center) return null
         return (
            <div key={`pl-${pl.ID_PLANTATION || index}`}>
               <Marker longitude={center.longitude} latitude={center.latitude} anchor="center">
                  <div style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); handlePlantationClick(pl, selectedProprietaire) }}>
                     <i className="pi pi-map-marker" style={{ fontSize: 28, color: "#03C988", textShadow: "2px 2px 4px rgba(0,0,0,0.5)" }} />
                  </div>
               </Marker>
            </div>
         )
      })
   }

   const renderChampPolygons = () => {
      if (!showChamps) return null
      return champsData.map((champ, index) => {
         const coords = parseCoordinates(champ.COORD)
         if (!coords) return null
         const geo = { type: "Feature", geometry: { type: "Polygon", coordinates: [coords] }, properties: { id: champ.ID_CHAMP } }
         const center = getPolygonCenter(coords)
         if (!center) return null
         return (
            <div key={champ.ID_CHAMP || index}>
               <Source id={`cs-${champ.ID_CHAMP}`} type="geojson" data={geo}>
                  <Layer id={`cf-${champ.ID_CHAMP}`} type="fill" paint={{ "fill-color": selectedChamp?.ID_CHAMP === champ.ID_CHAMP ? "#ff6b35" : "#008000", "fill-opacity": 0.3 }} />
                  <Layer id={`cb-${champ.ID_CHAMP}`} type="line" paint={{ "line-color": selectedChamp?.ID_CHAMP === champ.ID_CHAMP ? "#ff6b35" : "#644d00", "line-width": 2 }} />
               </Source>
            </div>
         )
      })
   }

   return (
      <div style={{
         minHeight: "calc(100vh - 3.3rem)",
         backgroundColor: "#f5f6f8",
         padding: "16px",
         fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
         color: "#0f172a"
      }} className="main_content">
         {/* ═══════════════════════════════════════════════════════
             ROW 1 : Chart (petit) + Carte AGRANDIE
             ═══════════════════════════════════════════════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 0.75fr) minmax(0, 1.6fr)", gap: 16, marginBottom: 16 }}>

            {/* ─── CHART CARD ─────────────────────────────────── */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px", minHeight: 560, display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Delivery performance</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 10px", fontSize: 12, color: "#475569" }}>
                     <i className="pi pi-calendar" style={{ fontSize: 11 }} />
                     <span>Weekly</span>
                     <i className="pi pi-chevron-down" style={{ fontSize: 10 }} />
                  </div>
               </div>
               <div style={{ display: "flex", gap: 20, marginBottom: 8, fontSize: 12, color: "#475569" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} />
                     Delivered
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#67e8f9" }} />
                     Delayed
                  </div>
               </div>
               <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                  <LineChart />
               </div>
            </div>

            {/* ─── MAP CARD (AGRANDIE) ────────────────────────── */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px", minHeight: 560, display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                     <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Delivery performance</h3>
                     <p style={{ margin: "2px 0 0 0", fontSize: 11, color: "#94a3b8" }}>Live fleet tracking</p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 10px", fontSize: 12, color: "#94a3b8", minWidth: 180 }}>
                     <i className="pi pi-search" style={{ fontSize: 11 }} />
                     <span>Search for fleet</span>
                  </div>
               </div>

               {/* Carte Mapbox AGRANDIE */}
               <div style={{ position: "relative", flex: 1, minHeight: 460, borderRadius: 10, overflow: "hidden" }}>
                  <Map
                     ref={mapRef}
                     initialViewState={viewState}
                     style={{ width: "100%", height: "100%" }}
                     mapStyle={currentMapStyle}
                     mapboxAccessToken={TOKEN}
                     attributionControl={false}
                     onMove={handleMapMove}
                     onMoveEnd={handleMapMove}
                     onClick={() => { setSelectedChamp(null); setSelectedPlantation(null) }}
                  >
                     <Source id="mapbox-dem" type="raster-dem" url="mapbox://mapbox.mapbox-terrain-dem-v1" tileSize={512} maxzoom={14} />
                     <Layer {...skyLayer} />

                     {loading && <ProgressBar mode="indeterminate" className="absolute" style={{ height: 4 }} />}

                     <div style={{ position: "absolute", top: 10, right: 10, display: "flex", flexDirection: "column", gap: 8, zIndex: 1 }}>
                        <NavigationControl position="top-right" visualizePitch />
                        <GeolocateControl position="top-right" />
                        <FullscreenControl position="top-right" />
                     </div>

                     {clusters.map((cluster, i) => (<div key={i}><ClusterMarker cluster={cluster} onClick={handleCarClick} /></div>))}
                     {renderPlantationMarkers()}
                     {renderChampPolygons()}

                     {selectedMapCar && selectedMapCar.type !== "cluster" && (
                        <Popup longitude={selectedMapCar.longitude} latitude={selectedMapCar.latitude} onClose={() => setSelectedMapCar(null)} anchor="bottom" offset={15} className="w-[18rem]">
                           <CarPopup selectedMapCar={selectedMapCar} handleCarDetailsClick={handleCarDetailsClick} />
                        </Popup>
                     )}

                     {/* Marqueurs de démo */}
                     <Marker longitude={-74.02} latitude={40.72} anchor="center">
                        <div style={{ background: "#fff", padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700, boxShadow: "0 2px 6px rgba(0,0,0,0.15)", border: "1px solid #e2e8f0" }}>TRC-042</div>
                     </Marker>
                     <Marker longitude={-73.98} latitude={40.75} anchor="center">
                        <div style={{ background: "#fff", padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700, boxShadow: "0 2px 6px rgba(0,0,0,0.15)", border: "1px solid #e2e8f0" }}>TRC-042</div>
                     </Marker>
                     <Marker longitude={-74.05} latitude={40.70} anchor="center">
                        <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#0f172a", color: "#fff", padding: "4px 10px", borderRadius: 999, fontSize: 10, fontWeight: 700 }}>
                           <i className="pi pi-map-marker" style={{ fontSize: 10 }} /> DC Hub
                        </div>
                     </Marker>
                     <Marker longitude={-73.94} latitude={40.71} anchor="center">
                        <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#0f172a", color: "#fff", padding: "4px 10px", borderRadius: 999, fontSize: 10, fontWeight: 700 }}>
                           <i className="pi pi-map-marker" style={{ fontSize: 10 }} /> NY Hub
                        </div>
                     </Marker>
                     <Marker longitude={-73.99} latitude={40.68} anchor="center">
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#10b981", border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.2)" }}>
                           <i className="pi pi-check" style={{ fontSize: 11, color: "#fff" }} />
                        </div>
                     </Marker>
                     <Marker longitude={-74.03} latitude={40.76} anchor="center">
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#f59e0b", border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.2)" }}>
                           <i className="pi pi-exclamation-triangle" style={{ fontSize: 11, color: "#fff" }} />
                        </div>
                     </Marker>
                  </Map>
               </div>

               {/* Légende bas de carte */}
               <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", paddingTop: 12, borderTop: "1px solid #f1f5f9", marginTop: 12, fontSize: 11, color: "#475569" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} /> In transit
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#06b6d4" }} /> Pick-up
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b" }} /> Stationary
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fbbf24" }} /> Delayed
                  </div>
               </div>
            </div>
         </div>

         {/* ═══════════════════════════════════════════════════════
             ROW 2 : Active fleet | Loading status | Order status
             ═══════════════════════════════════════════════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.15fr)", gap: 16 }}>

            {/* ─── ACTIVE FLEET ───────────────────────────────── */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Active fleet</h3>
                  <i className="pi pi-ellipsis-v" style={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
               </div>

               {FLEET.map((truck, idx) => {
                  const s = STATUS_COLORS[truck.status]
                  return (
                     <div key={truck.id} style={{
                        border: "1px solid #eef0f3", borderRadius: 10, padding: "12px 14px",
                        marginBottom: idx < FLEET.length - 1 ? 10 : 0
                     }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                           <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700 }}>
                              <span>{truck.id}</span>
                              <span style={{ color: "#94a3b8", fontWeight: 400 }}>•</span>
                              <span style={{ color: "#64748b", fontWeight: 500 }}>ETA {truck.eta}</span>
                           </div>
                           <span style={{ background: s.bg, color: s.color, fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>
                              {truck.status}
                           </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                           <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                              <i className="pi pi-truck" style={{ fontSize: 16, color: "#334155" }} />
                              <span style={{ fontSize: 11, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{truck.from.code}</span>
                              <span style={{ fontSize: 9, color: "#94a3b8" }}>{truck.from.city}</span>
                           </div>
                           <div style={{ flex: 1, display: "flex", alignItems: "center", position: "relative" }}>
                              <div style={{ flex: 1, height: 2, background: "repeating-linear-gradient(90deg, #cbd5e1 0 6px, transparent 6px 10px)" }} />
                              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#0f172a", border: "2px solid #fff", position: "absolute", left: "50%", transform: "translateX(-50%)", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                           </div>
                           <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                              <span style={{ fontSize: 11, fontWeight: 700, color: "#0f172a" }}>{truck.to.code}</span>
                              <span style={{ fontSize: 9, color: "#94a3b8" }}>{truck.to.city}</span>
                           </div>
                        </div>
                     </div>
                  )
               })}
            </div>

            {/* ─── CURRENT LOADING STATUS ─────────────────────── */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Current loading status</h3>
                  <i className="pi pi-ellipsis-v" style={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
               </div>

               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {LOADING_STATS.map((stat) => (
                     <div key={stat.label}>
                        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", color: "#0f172a" }}>{stat.value}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2, marginBottom: 10 }}>{stat.label}</div>
                        <MiniBars data={stat.bars} color="#14b8a6" />
                     </div>
                  ))}
               </div>
            </div>

            {/* ─── ORDER STATUS ───────────────────────────────── */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Order status</h3>
                  <i className="pi pi-ellipsis-v" style={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
               </div>
               <div style={{ display: "flex", justifyContent: "center", margin: "8px 0 16px" }}>
                  <DonutChart />
               </div>
               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 18px", fontSize: 11 }}>
                  {ORDER_STATUS.map((s) => (
                     <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                        <span style={{ color: "#334155", fontWeight: 500, flex: 1 }}>{s.label}</span>
                        <span style={{ color: "#94a3b8" }}>{s.pct}%</span>
                        <span style={{ color: "#0f172a", fontWeight: 700 }}>• {s.count}</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
   )
}