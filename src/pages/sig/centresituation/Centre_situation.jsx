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
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import CarMarker from "./components/CarMarker"
import CarDetailsModal from "./components/CarDetailsModal"
import Legend from "./components/Legend"
import CarPopup from "./components/CarPopup"
import avatarUrl from "../../../../public/images/user.png"
import fetchApi from "../../../helpers/fetchApi"
import MapStyles from "./Styles"

const TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

// ─── Endpoints API ──────────────────────────────────────────────
const ENDPOINTS = {
   COMMANDES: "/admin/commande",
   STOCK: "/admin/stock",
   PROPRIETAIRES: "/admin/proprietaire",
}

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

// ─── Helpers commandes ───────────────────────────────────────────
const formatBIF = (n) => `${Number(n || 0).toLocaleString("fr-FR")} BIF`

// ─── Helpers stock ───────────────────────────────────────────────
const getStockName = (item) => {
   if (item?.produit?.DESCRIPTION) return item.produit.DESCRIPTION
   if (item?.DESCRIPTION) return item.DESCRIPTION
   return item?.ID_PRODUIT ? `Produit #${item.ID_PRODUIT}` : "Produit sans nom"
}
const getStockValue = (item) => parseFloat(item?.QUANTITE ?? item?.quantite ?? 0) || 0
const getStockTotalValue = (item) => Number(item?.PRIX_TOTALE ?? 0)
const SEUIL_FAIBLE = 100

// ─── Données statiques ─────────────────────────────────────────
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

// ─── Highcharts base config ─────────────────────────────────────
const HC_BASE = {
   chart: {
      backgroundColor: "transparent",
      style: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
      animation: { duration: 500 },
   },
   title: { text: null },
   credits: { enabled: false },
   legend: { enabled: false },
}

// ─── Composant : Line chart (livraisons) ────────────────────────
const LineChartHC = () => {
   const options = useMemo(() => ({
      ...HC_BASE,
      chart: { ...HC_BASE.chart, type: "spline", height: 240 },
      xAxis: {
         categories: X_LABELS,
         lineColor: "#e2e8f0",
         tickColor: "#e2e8f0",
         labels: { style: { color: "#94a3b8", fontSize: "10px" } },
      },
      yAxis: {
         title: { text: null },
         min: 0,
         max: 600,
         tickInterval: 100,
         gridLineColor: "#f1f5f9",
         labels: { style: { color: "#94a3b8", fontSize: "10px" } },
      },
      tooltip: {
         shared: true,
         backgroundColor: "#0f172a",
         borderWidth: 0,
         borderRadius: 8,
         style: { color: "#fff", fontSize: "11px" },
      },
      plotOptions: {
         spline: {
            lineWidth: 2.5,
            marker: { enabled: true, radius: 4, lineWidth: 2, lineColor: "#fff", symbol: "circle" },
            states: { hover: { lineWidthPlus: 0.5 } },
         },
      },
      series: [
         { name: "Delivered", data: CHART_DELIVERED, color: "#0d9488", marker: { fillColor: "#0d9488" } },
         { name: "Delayed", data: CHART_DELAYED, color: "#67e8f9", marker: { fillColor: "#67e8f9" } },
      ],
   }), [])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

// ─── Composant : Donut chart (statut commandes) ────────────────
const DonutChartHC = ({ data, total }) => {
   const options = useMemo(() => ({
      ...HC_BASE,
      chart: { ...HC_BASE.chart, type: "pie", height: 200 },
      title: {
         text: `<div style="text-align:center">
            <div style="font-size:22px;font-weight:800;color:#0f172a;line-height:1">${total.toLocaleString("fr-FR")}</div>
            <div style="font-size:10px;color:#64748b;margin-top:2px">Total</div>
         </div>`,
         verticalAlign: "middle",
         y: 0,
         useHTML: true,
      },
      tooltip: {
         backgroundColor: "#0f172a",
         borderWidth: 0,
         borderRadius: 8,
         style: { color: "#fff", fontSize: "11px" },
         pointFormat: "<b>{point.y}</b> ({point.percentage:.1f}%)",
      },
      plotOptions: {
         pie: {
            innerSize: "70%",
            borderWidth: 0,
            dataLabels: { enabled: false },
            showInLegend: false,
            states: { hover: { halo: { size: 4, opacity: 0.15 } } },
         },
      },
      series: [{ name: "Commandes", data }],
   }), [data, total])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

// ─── Composant : Sparkline (mini bars) ─────────────────────────
const MiniSparklineHC = ({ data, color = "#14b8a6" }) => {
   const options = useMemo(() => ({
      ...HC_BASE,
      chart: {
         ...HC_BASE.chart,
         type: "column",
         height: 40,
         width: 100,
         margin: [2, 2, 2, 2],
         spacing: [0, 0, 0, 0],
         animation: false,
      },
      xAxis: { visible: false },
      yAxis: { visible: false },
      tooltip: { enabled: false },
      plotOptions: {
         column: { borderWidth: 0, borderRadius: 2, pointPadding: 0.15, groupPadding: 0.15 },
      },
      series: [{ data, color }],
   }), [data, color])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

// ─── Composant : Bar chart commandes par statut ────────────────
const CommandesChartHC = ({ stats }) => {
   const options = useMemo(() => ({
      ...HC_BASE,
      chart: { ...HC_BASE.chart, type: "column", height: 260 }, // Augmenté
      xAxis: {
         categories: ["En attente", "Confirmée", "En cours", "Livrée", "Annulée"],
         lineColor: "#e2e8f0",
         tickColor: "transparent",
         labels: { style: { color: "#64748b", fontSize: "11px" } },
      },
      yAxis: { visible: false, min: 0, allowDecimals: false },
      tooltip: {
         backgroundColor: "#0f172a",
         borderWidth: 0,
         borderRadius: 8,
         style: { color: "#fff", fontSize: "11px" },
         pointFormat: "<b>{point.y}</b> commande(s)",
      },
      plotOptions: {
         column: { borderWidth: 0, borderRadius: 4, pointPadding: 0.2, groupPadding: 0.2 },
      },
      series: [{
         name: "Commandes",
         data: [
            { y: stats.enAttente, color: "#f59e0b" },
            { y: stats.confirmee, color: "#3b82f6" },
            { y: stats.enCours, color: "#8b5cf6" },
            { y: stats.livrees, color: "#10b981" },
            { y: stats.annulee, color: "#ef4444" },
         ],
      }],
   }), [stats])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

// ─── Composant : Bar chart top stock ──────────────────────────
const StockChartHC = ({ stocks }) => {
   const options = useMemo(() => {
      const sorted = [...stocks].sort((a, b) => getStockValue(b) - getStockValue(a)).slice(0, 6)
      return {
         ...HC_BASE,
         chart: { ...HC_BASE.chart, type: "bar", height: 260 }, // Augmenté
         xAxis: {
            categories: sorted.map(getStockName),
            lineColor: "transparent",
            tickColor: "transparent",
            labels: { 
               style: { color: "#64748b", fontSize: "10px" },
               align: 'right'
            },
         },
         yAxis: { visible: false },
         tooltip: {
            backgroundColor: "#0f172a",
            borderWidth: 0,
            borderRadius: 8,
            style: { color: "#fff", fontSize: "11px" },
            pointFormat: "<b>{point.y}</b> unités",
         },
         plotOptions: {
            bar: { borderWidth: 0, borderRadius: 4, pointPadding: 0.15, groupPadding: 0.15 },
         },
         series: [{
            name: "Quantité",
            data: sorted.map((p) => {
               const v = getStockValue(p)
               return { y: v, color: v < SEUIL_FAIBLE ? "#f59e0b" : "#10b981" }
            }),
         }],
      }
   }, [stocks])
   return <HighchartsReact highcharts={Highcharts} options={options} />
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

   const [commandes, setCommandes] = useState([])
   const [loadingCommandes, setLoadingCommandes] = useState(false)
   const [errorCommandes, setErrorCommandes] = useState(null)

   const [stocks, setStocks] = useState([])
   const [loadingStocks, setLoadingStocks] = useState(false)
   const [errorStocks, setErrorStocks] = useState(null)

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
         const res = await fetchApi(ENDPOINTS.PROPRIETAIRES)
         setProprietaire(res.result.data)
         if (res.result.data?.length) handleProprietaireClick(res.result.data[0])
      } catch (e) { console.log(e) } finally { setLoading(false) }
   }, [])

   useEffect(() => { fetchproprietaire() }, [fetchproprietaire])

   const fetchCommandes = useCallback(async () => {
      setLoadingCommandes(true)
      setErrorCommandes(null)
      try {
         const res = await fetchApi(ENDPOINTS.COMMANDES)
         const data = res?.result?.data ?? res?.result ?? res?.data ?? res ?? []
         setCommandes(Array.isArray(data) ? data : [])
      } catch (e) {
         console.error("🔴 [CMD]", e)
         setErrorCommandes(e?.response?.data?.message || e?.message || "Erreur de chargement")
         setCommandes([])
      } finally {
         setLoadingCommandes(false)
      }
   }, [])

   const fetchStocks = useCallback(async () => {
      setLoadingStocks(true)
      setErrorStocks(null)
      try {
         const res = await fetchApi(ENDPOINTS.STOCK)
         const data = res?.result?.data ?? res?.result ?? res?.data ?? res ?? []
         setStocks(Array.isArray(data) ? data : [])
      } catch (e) {
         console.error("🔴 [STOCK]", e)
         setErrorStocks(e?.response?.data?.message || e?.message || "Erreur de chargement")
         setStocks([])
      } finally {
         setLoadingStocks(false)
      }
   }, [])

   useEffect(() => {
      const t = setTimeout(() => {
         fetchCommandes()
         fetchStocks()
      }, 300)
      return () => clearTimeout(t)
   }, [fetchCommandes, fetchStocks])

   const commandesStats = useMemo(() => {
      const total = commandes.length
      const chiffreAffaires = commandes.reduce((sum, c) => sum + (Number(c.PRIX_TOTALE) || 0), 0)
      const enAttente = commandes.filter((c) => Number(c.ID_STATUT) === 1).length
      const confirmee = commandes.filter((c) => Number(c.ID_STATUT) === 2).length
      const enCours = commandes.filter((c) => Number(c.ID_STATUT) === 3).length
      const livrees = commandes.filter((c) => Number(c.ID_STATUT) === 4).length
      const annulee = commandes.filter((c) => Number(c.ID_STATUT) === 5).length
      return { total, chiffreAffaires, enAttente, confirmee, enCours, livrees, annulee }
   }, [commandes])

   const stockStats = useMemo(() => {
      const totalProduits = stocks.length
      const quantiteTotale = stocks.reduce((s, p) => s + getStockValue(p), 0)
      const valeurTotale = stocks.reduce((s, p) => s + getStockTotalValue(p), 0)
      const rupture = stocks.filter((p) => getStockValue(p) === 0).length
      const faible = stocks.filter((p) => { const v = getStockValue(p); return v > 0 && v < SEUIL_FAIBLE }).length
      const maxQty = Math.max(...stocks.map(getStockValue), 1)
      return { totalProduits, quantiteTotale, valeurTotale, rupture, faible, maxQty }
   }, [stocks])

   const donutData = useMemo(() => {
      if (commandes.length === 0) {
         return ORDER_STATUS.map((s) => ({ name: s.label, y: s.count, color: s.color }))
      }
      const arr = [
         { name: "En attente", y: commandesStats.enAttente, color: "#f59e0b" },
         { name: "Confirmée", y: commandesStats.confirmee, color: "#3b82f6" },
         { name: "En cours", y: commandesStats.enCours, color: "#8b5cf6" },
         { name: "Livrée", y: commandesStats.livrees, color: "#10b981" },
         { name: "Annulée", y: commandesStats.annulee, color: "#ef4444" },
      ].filter((s) => s.y > 0)
      return arr.length > 0 ? arr : ORDER_STATUS.map((s) => ({ name: s.label, y: s.count, color: s.color }))
   }, [commandes, commandesStats])

   const donutTotal = commandes.length > 0 ? commandes.length : 1284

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
         {/* ═══════════════ ROW 1 ═══════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 0.75fr) minmax(0, 1.6fr)", gap: 16, marginBottom: 16 }}>

            {/* ─── Delivery performance (Highcharts spline) ─── */}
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
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0d9488" }} />
                     Delivered
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#67e8f9" }} />
                     Delayed
                  </div>
               </div>
               <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                  <div style={{ width: "100%" }}>
                     <LineChartHC />
                  </div>
               </div>
            </div>

            {/* ─── Carte Mapbox ───────────────────────────────── */}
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

         {/* ═══════════════ ROW 2 ═══════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.15fr)", gap: 16, marginBottom: 16 }}>

            {/* Active fleet */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Active fleet</h3>
                  <i className="pi pi-ellipsis-v" style={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
               </div>
               {FLEET.map((truck, idx) => {
                  const s = STATUS_COLORS[truck.status]
                  return (
                     <div key={truck.id} style={{ border: "1px solid #eef0f3", borderRadius: 10, padding: "12px 14px", marginBottom: idx < FLEET.length - 1 ? 10 : 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                           <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700 }}>
                              <span>{truck.id}</span>
                              <span style={{ color: "#94a3b8", fontWeight: 400 }}>•</span>
                              <span style={{ color: "#64748b", fontWeight: 500 }}>ETA {truck.eta}</span>
                           </div>
                           <span style={{ background: s.bg, color: s.color, fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>{truck.status}</span>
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

            {/* Loading status (Highcharts sparklines) */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Current loading status</h3>
                  <i className="pi pi-ellipsis-v" style={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
               </div>
               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {LOADING_STATS.map((stat) => (
                     <div key={stat.label}>
                        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", color: "#0f172a" }}>{stat.value}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2, marginBottom: 6 }}>{stat.label}</div>
                        <MiniSparklineHC data={stat.bars} color="#14b8a6" />
                     </div>
                  ))}
               </div>
            </div>

            {/* Order status (Highcharts donut) */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Order status</h3>
                  <i className="pi pi-ellipsis-v" style={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
               </div>
               <div style={{ display: "flex", justifyContent: "center", margin: "0 0 8px" }}>
                  <DonutChartHC data={donutData} total={donutTotal} />
               </div>
               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 18px", fontSize: 11 }}>
                  {donutData.map((s) => (
                     <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                        <span style={{ color: "#334155", fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
                        <span style={{ color: "#0f172a", fontWeight: 700 }}>• {s.y}</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>

         {/* ═══════════════ ROW 3 ═══════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)", gap: 16 }}>

            {/* Commandes (Chart only) */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px", display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                     <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Aperçu des commandes</h3>
                     <p style={{ margin: "2px 0 0 0", fontSize: 11, color: errorCommandes ? "#dc2626" : "#94a3b8" }}>
                        {errorCommandes ? `❌ ${errorCommandes}` : `${commandesStats.total} commande${commandesStats.total > 1 ? "s" : ""} · ${formatBIF(commandesStats.chiffreAffaires)}`}
                     </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                     <span style={{ background: "#fef3c7", color: "#92400e", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>
                        {commandesStats.enAttente} en attente
                     </span>
                     <span style={{ background: "#dcfce7", color: "#166534", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>
                        {commandesStats.livrees} livrées
                     </span>
                     <button onClick={() => fetchCommandes()} disabled={loadingCommandes} title="Rafraîchir"
                        style={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 8, padding: "6px 9px", fontSize: 11, color: "#475569", cursor: loadingCommandes ? "wait" : "pointer" }}>
                        <i className={`pi ${loadingCommandes ? "pi-spin pi-spinner" : "pi-refresh"}`} style={{ fontSize: 11 }} />
                     </button>
                  </div>
               </div>

               <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {loadingCommandes ? (
                     <div style={{ textAlign: "center", color: "#94a3b8", fontSize: 12 }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: 18, marginBottom: 8, display: "block" }} />
                        Chargement des commandes…
                     </div>
                  ) : errorCommandes ? (
                     <div style={{ textAlign: "center", color: "#dc2626", fontSize: 12 }}>
                        <i className="pi pi-exclamation-triangle" style={{ fontSize: 22, marginBottom: 8, display: "block" }} />
                        Impossible de charger les commandes
                        <div style={{ marginTop: 8 }}>
                           <button onClick={() => fetchCommandes()} style={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer" }}>Réessayer</button>
                        </div>
                     </div>
                  ) : commandes.length === 0 ? (
                     <div style={{ textAlign: "center", color: "#94a3b8", fontSize: 12 }}>
                        <i className="pi pi-inbox" style={{ fontSize: 22, marginBottom: 8, display: "block" }} />
                        Aucune commande enregistrée
                     </div>
                  ) : (
                     <div style={{ width: "100%" }}>
                        <CommandesChartHC stats={commandesStats} />
                     </div>
                  )}
               </div>
            </div>

            {/* Stock (Chart only) */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #eef0f3", padding: "16px 18px", display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                     <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Aperçu du Stock</h3>
                     <p style={{ margin: "2px 0 0 0", fontSize: 11, color: errorStocks ? "#dc2626" : "#94a3b8" }}>
                        {errorStocks ? `❌ ${errorStocks}` : `${stockStats.totalProduits} produits · ${formatBIF(stockStats.valeurTotale)}`}
                     </p>
                  </div>
                  <button onClick={() => fetchStocks()} disabled={loadingStocks} title="Rafraîchir"
                     style={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 8, padding: "6px 9px", fontSize: 11, color: "#475569", cursor: loadingStocks ? "wait" : "pointer" }}>
                     <i className={`pi ${loadingStocks ? "pi-spin pi-spinner" : "pi-refresh"}`} style={{ fontSize: 11 }} />
                  </button>
               </div>

               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
                  <div style={{ background: "#eff6ff", borderRadius: 8, padding: "8px 10px" }}>
                     <div style={{ fontSize: 16, fontWeight: 800, color: "#1e40af" }}>{stockStats.quantiteTotale.toLocaleString("fr-FR")}</div>
                     <div style={{ fontSize: 10, color: "#1d4ed8", fontWeight: 600 }}>Unités</div>
                  </div>
                  <div style={{ background: "#fef3c7", borderRadius: 8, padding: "8px 10px" }}>
                     <div style={{ fontSize: 16, fontWeight: 800, color: "#92400e" }}>{stockStats.faible}</div>
                     <div style={{ fontSize: 10, color: "#b45309", fontWeight: 600 }}>Stock faible</div>
                  </div>
                  <div style={{ background: "#fee2e2", borderRadius: 8, padding: "8px 10px" }}>
                     <div style={{ fontSize: 16, fontWeight: 800, color: "#991b1b" }}>{stockStats.rupture}</div>
                     <div style={{ fontSize: 10, color: "#b91c1c", fontWeight: 600 }}>Rupture</div>
                  </div>
               </div>

               <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {loadingStocks ? (
                     <div style={{ textAlign: "center", color: "#94a3b8", fontSize: 12 }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: 18, marginBottom: 8, display: "block" }} />
                        Chargement du stock…
                     </div>
                  ) : errorStocks ? (
                     <div style={{ textAlign: "center", color: "#dc2626", fontSize: 12 }}>
                        <i className="pi pi-exclamation-triangle" style={{ fontSize: 22, marginBottom: 8, display: "block" }} />
                        Impossible de charger le stock
                        <div style={{ marginTop: 8 }}>
                           <button onClick={() => fetchStocks()} style={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer" }}>Réessayer</button>
                        </div>
                     </div>
                  ) : stocks.length === 0 ? (
                     <div style={{ textAlign: "center", color: "#94a3b8", fontSize: 12 }}>
                        <i className="pi pi-box" style={{ fontSize: 22, marginBottom: 8, display: "block" }} />
                        Aucun produit en stock
                     </div>
                  ) : (
                     <div style={{ width: "100%" }}>
                        <StockChartHC stocks={stocks} />
                     </div>
                  )}
               </div>
            </div>
         </div>
      </div>
   )
}