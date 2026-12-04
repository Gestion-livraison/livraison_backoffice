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
import Supercluster from "supercluster"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import fetchApi from "../../../helpers/fetchApi"

const TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

// ─── Configuration du Thème Premium ───────────────────────────────
const THEME = {
   primary: "#0d9488",
   primaryDark: "#0f766e",
   primaryGradient: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
   bg: "#f4f7f6",
   cardBg: "#ffffff",
   border: "#f1f5f9",
   textMain: "#0f172a",
   textMuted: "#64748b",
   shadow: "0 8px 30px rgba(0, 0, 0, 0.04)",
   shadowHover: "0 12px 40px rgba(13, 148, 136, 0.12)",
}

const ENDPOINTS = {
   COMMANDES: "/admin/commande",
   STOCK: "/admin/stock",
   VEHICULES: "/admin/vehicule",
   CLIENTS: "/admin/client",
}

// ─── Highcharts base config ─────────────────────────────────────
const HC_BASE = {
   chart: {
      backgroundColor: "transparent",
      style: { fontFamily: "'Inter', sans-serif" },
      animation: { duration: 800 },
   },
   title: { text: null },
   credits: { enabled: false },
   legend: { enabled: false },
}

// ─── Helpers ─────────────────────────────────────────────────────
const formatBIF = (n) => `${Number(n || 0).toLocaleString("fr-FR")} BIF`

// ─── Composants Graphiques ───────────────────────────────────────
const AreaChartHC = ({ data }) => {
   const options = useMemo(() => ({
      ...HC_BASE,
      chart: { ...HC_BASE.chart, type: "areaspline", height: 280 },
      xAxis: {
         categories: ["Jan", "Fev", "Mar", "Avr", "Mai", "Jun", "Jul", "Aou", "Sep", "Oct", "Nov", "Dec"],
         lineColor: "transparent",
         tickColor: "transparent",
         labels: { style: { color: THEME.textMuted, fontSize: "11px", fontWeight: 600 } },
      },
      yAxis: {
         title: { text: null },
         gridLineColor: "#f1f5f9",
         gridLineDashStyle: "Dash",
         labels: { style: { color: THEME.textMuted, fontSize: "11px", fontWeight: 600 } },
      },
      tooltip: {
         shared: true, backgroundColor: THEME.textMain, borderWidth: 0, borderRadius: 8,
         style: { color: "#fff", fontSize: "12px" },
      },
      plotOptions: {
         areaspline: {
            lineWidth: 3,
            marker: { enabled: false, symbol: "circle", radius: 4 },
            fillOpacity: 0.15,
         },
      },
      series: [
         { name: "Commandes", data: data, color: THEME.primary, fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, THEME.primary], [1, 'rgba(13, 148, 136, 0)']] } },
      ],
   }), [data])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

const DonutChartHC = ({ data, total }) => {
   const options = useMemo(() => ({
      ...HC_BASE,
      chart: { ...HC_BASE.chart, type: "pie", height: 220 },
      title: {
         text: `<div style="text-align:center">
            <div style="font-size:28px;font-weight:800;color:${THEME.textMain};line-height:1">${total.toLocaleString("fr-FR")}</div>
            <div style="font-size:11px;color:${THEME.textMuted};margin-top:6px;font-weight:600;letter-spacing:1px">TOTAL</div>
         </div>`,
         verticalAlign: "middle", y: 0, useHTML: true,
      },
      tooltip: { backgroundColor: THEME.textMain, borderWidth: 0, borderRadius: 8, style: { color: "#fff" }, pointFormat: "<b>{point.y}</b> ({point.percentage:.1f}%)" },
      plotOptions: {
         pie: { innerSize: "80%", borderWidth: 0, dataLabels: { enabled: false }, showInLegend: false, states: { hover: { halo: { size: 6, opacity: 0.2 } } } },
      },
      series: [{ name: "Commandes", data, borderWidth: 4, borderColor: "#fff" }],
   }), [data, total])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

const StockChartHC = ({ stocks }) => {
   const options = useMemo(() => {
      // Trier les stocks par quantité décroissante et prendre les 5 premiers
      const sorted = [...stocks]
         .filter(s => s.QUANTITE > 0)
         .sort((a, b) => b.QUANTITE - a.QUANTITE)
         .slice(0, 5)

      return {
         ...HC_BASE,
         chart: { ...HC_BASE.chart, type: "bar", height: 260 },
         xAxis: {
            categories: sorted.map(s => s.produit?.DESCRIPTION || `Produit #${s.ID_PRODUIT}`),
            lineColor: "transparent",
            tickColor: "transparent",
            labels: { style: { color: THEME.textMuted, fontSize: "11px", fontWeight: 600 } },
         },
         yAxis: { visible: false },
         tooltip: {
            backgroundColor: THEME.textMain, borderWidth: 0, borderRadius: 8,
            style: { color: "#fff", fontSize: "12px" }, pointFormat: "<b>{point.y}</b> unités",
         },
         plotOptions: { bar: { borderWidth: 0, borderRadius: 6, pointPadding: 0.15, groupPadding: 0.15 } },
         series: [{
            name: "Quantité",
            data: sorted.map((s) => ({
               y: s.QUANTITE,
               color: s.QUANTITE < 100 ? "#f59e0b" : THEME.primary
            })),
         }],
      }
   }, [stocks])
   return <HighchartsReact highcharts={Highcharts} options={options} />
}

// ─── Composant Principal ────────────────────────────────────────
export default function CentreSituation() {
   const mapRef = useRef(null)
   const [currentMapStyle] = useState("mapbox://styles/mapbox/streets-v12")
   const [loading, setLoading] = useState(true)

   // États pour les données API
   const [commandes, setCommandes] = useState([])
   const [stocks, setStocks] = useState([])
   const [vehicules, setVehicules] = useState([])
   const [clients, setClients] = useState([])

   const [viewState, setViewState] = useState({ longitude: 29.9189, latitude: -3.3731, zoom: 9, pitch: 0, bearing: 0 })

   // ─── Fetch Toutes les Données ──────────────────────────────────
   const fetchData = useCallback(async () => {
      setLoading(true)
      try {
         const [cmdRes, stockRes, vehRes, clientRes] = await Promise.all([
            fetchApi(ENDPOINTS.COMMANDES),
            fetchApi(ENDPOINTS.STOCK),
            fetchApi(ENDPOINTS.VEHICULES),
            fetchApi(ENDPOINTS.CLIENTS)
         ])

         setCommandes(cmdRes?.result?.data || [])
         setStocks(stockRes?.result?.data || [])
         setVehicules(vehRes?.result?.data || [])
         setClients(clientRes?.result?.data || [])
      } catch (error) {
         console.error("Erreur de chargement des données :", error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchData()
   }, [fetchData])

   // ─── Calcul des Statistiques ───────────────────────────────────
   const commandesStats = useMemo(() => {
      let ca = 0, enAttente = 0, enCours = 0, livrees = 0, annulee = 0;
      commandes.forEach(c => {
         ca += Number(c.PRIX_TOTALE) || 0;
         if (c.ID_STATUT === 1) enAttente++;
         else if (c.ID_STATUT === 2) enCours++; // Supposons 2 pour confirmée
         else if (c.ID_STATUT === 3) enCours++;
         else if (c.ID_STATUT === 4) livrees++;
         else if (c.ID_STATUT === 5) annulee++;
      })
      return { total: commandes.length, ca, enAttente, enCours, livrees, annulee }
   }, [commandes])

   const stockStats = useMemo(() => {
      let totalValeur = 0, faible = 0, rupture = 0;
      stocks.forEach(s => {
         totalValeur += Number(s.PRIX_TOTALE) || 0;
         const qte = Number(s.QUANTITE) || 0;
         if (qte === 0) rupture++;
         else if (qte < 100) faible++;
      })
      return { total: stocks.length, totalValeur, faible, rupture }
   }, [stocks])

   const vehiculesActifs = useMemo(() => vehicules.filter(v => v.IS_ACTIVE === 1).length, [vehicules])

   // Données pour le graphique Donut
   const donutData = useMemo(() => {
      return [
         { name: "En attente", y: commandesStats.enAttente, color: "#f59e0b" },
         { name: "En cours", y: commandesStats.enCours, color: "#8b5cf6" },
         { name: "Livrée", y: commandesStats.livrees, color: "#10b981" },
         { name: "Annulée", y: commandesStats.annulee, color: "#ef4444" },
      ].filter(d => d.y > 0)
   }, [commandesStats])

   // Top KPIs
   const topKpis = [
      { title: "Total Commandes", value: commandesStats.total, desc: "Enregistrées", icon: "pi-shopping-cart", color: "#3b82f6", bg: "#eff6ff" },
      { title: "Chiffre d'Affaires", value: formatBIF(commandesStats.ca), desc: "Généré", icon: "pi-wallet", color: THEME.primary, bg: THEME.primaryLight },
      { title: "Véhicules Actifs", value: vehiculesActifs, desc: "Sur la route", icon: "pi-truck", color: "#8b5cf6", bg: "#ede9fe" },
      { title: "Clients", value: clients.length, desc: "Enregistrés", icon: "pi-users", color: "#f59e0b", bg: "#fef3c7" },
   ]

   // Graphique de performance (Simulation basée sur les mois - ou on pourrait agréger par date)
   const performanceData = [10, 25, 18, 40, 35, 50, 60, 45, 70, 85, 90, commandesStats.total];

   if (loading) {
      return (
         <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: THEME.bg }}>
            <i className="pi pi-spin pi-spinner" style={{ fontSize: 40, color: THEME.primary }} />
         </div>
      )
   }

   return (
      <div className="main_content">
      <div style={{ minHeight: "calc(100vh - 3.3rem)", backgroundColor: THEME.bg, padding: "32px", fontFamily: "'Inter', sans-serif", color: THEME.textMain }}>
         
         {/* ═══════════════ HEADER PREMIUM ═══════════════ */}
         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
            <div>
            
               <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, letterSpacing: "-1px" }}>Centre de Situation</h1>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
               <button onClick={fetchData} style={{ background: "#fff", color: THEME.textMain, border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                  <i className="pi pi-refresh" /> Actualiser
               </button>
               <button style={{ background: THEME.primaryGradient, color: "#fff", border: "none", borderRadius: 12, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 20px rgba(13, 148, 136, 0.3)" }}>
                  <i className="pi pi-download" style={{ marginRight: 8 }} /> Exporter
               </button>
            </div>
         </div>

         {/* ═══════════════ KPI CARDS ═══════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, marginBottom: 32 }}>
            {topKpis.map((kpi, i) => (
               <div key={i} style={{ 
                  background: "#fff", borderRadius: 20, padding: "24px", 
                  boxShadow: THEME.shadow, border: "1px solid #fff", position: "relative", overflow: "hidden",
                  transition: "all 0.3s ease"
               }}
               onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = THEME.shadowHover }}
               onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = THEME.shadow }}
               >
                  <div style={{ position: "absolute", top: -30, right: -30, width: 100, height: 100, background: kpi.bg, borderRadius: "50%", opacity: 0.5, filter: "blur(20px)" }} />
                  
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                     <div style={{ width: 48, height: 48, borderRadius: 14, background: kpi.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className={`pi ${kpi.icon}`} style={{ fontSize: 22, color: kpi.color }} />
                     </div>
                  </div>
                  <div style={{ fontSize: 13, color: THEME.textMuted, fontWeight: 600, marginBottom: 8 }}>{kpi.title}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>{kpi.value}</div>
                  <div style={{ fontSize: 12, color: kpi.color, fontWeight: 700, marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}>
                     {kpi.desc}
                  </div>
               </div>
            ))}
         </div>

         {/* ═══════════════ ROW 1: GRAPHIQUE + CARTE ═══════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 2fr)", gap: 24, marginBottom: 32 }}>
            
            {/* Graphique de performance */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "24px", boxShadow: THEME.shadow, display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                  <div>
                     <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Ventes Globales</h3>
                     <p style={{ margin: "4px 0 0", fontSize: 13, color: THEME.textMuted }}>Évolution des commandes</p>
                  </div>
               </div>
               <div style={{ flex: 1, marginTop: -10 }}>
                  <AreaChartHC data={performanceData} />
               </div>
            </div>

            {/* Carte Mapbox Premium */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "24px", boxShadow: THEME.shadow, display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                     <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Flotte en direct</h3>
                     <p style={{ margin: "4px 0 0", fontSize: 13, color: THEME.textMuted }}>Suivi GPS temps réel</p>
                  </div>
               </div>

               <div style={{ position: "relative", flex: 1, minHeight: 380, borderRadius: 16, overflow: "hidden", border: "1px solid #f1f5f9" }}>
                  <Map
                     ref={mapRef}
                     initialViewState={viewState}
                     style={{ width: "100%", height: "100%" }}
                     mapStyle={currentMapStyle}
                     mapboxAccessToken={TOKEN}
                     attributionControl={false}
                  >
                     <div style={{ position: "absolute", top: 16, right: 16, display: "flex", flexDirection: "column", gap: 8, zIndex: 2 }}>
                        <NavigationControl position="top-right" showCompass={false} />
                        <FullscreenControl position="top-right" />
                     </div>

                     {/* Hubs Statiques */}
                     <Marker longitude={-74.05} latitude={40.70} anchor="center">
                        <div style={{ display: "flex", alignItems: "center", gap: 6, background: THEME.textMain, color: "#fff", padding: "8px 14px", borderRadius: 20, fontSize: 12, fontWeight: 800, boxShadow: "0 8px 16px rgba(0,0,0,0.2)" }}>
                           <i className="pi pi-map-marker" /> Hub Central
                        </div>
                     </Marker>
                     <Marker longitude={-73.99} latitude={40.68} anchor="center">
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#10b981", border: "3px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px rgba(16, 185, 129, 0.4)" }}>
                           <i className="pi pi-check" style={{ color: "#fff", fontWeight: "bold" }} />
                        </div>
                     </Marker>
                  </Map>
               </div>
            </div>
         </div>

         {/* ═══════════════ ROW 2: FLOTTE + STOCK + DONUT ═══════════════ */}
         <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)", gap: 24 }}>
            
            {/* Flotte Active (Véhicules réels) */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "24px", boxShadow: THEME.shadow }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Véhicules</h3>
                  <span style={{ fontSize: 12, fontWeight: 700, color: THEME.primary, background: THEME.primaryLight, padding: "4px 10px", borderRadius: 12 }}>{vehicules.length} au total</span>
               </div>
               
               <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {vehicules.slice(0, 4).map((v, idx) => (
                     <div key={v.VEHICULE_ID} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 16, borderBottom: idx < 3 ? "1px solid #f1f5f9" : "none" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                           <div style={{ width: 44, height: 44, borderRadius: 12, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <i className="pi pi-car" style={{ fontSize: 18, color: THEME.textMuted }} />
                           </div>
                           <div>
                              <div style={{ fontSize: 14, fontWeight: 800 }}>{v.PLAQUE}</div>
                              <div style={{ fontSize: 12, color: THEME.textMuted, marginTop: 2 }}>{v.marques?.DESC_MARQUE} {v.modele?.DESC_MODELE}</div>
                           </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                           <div style={{ fontSize: 11, fontWeight: 800, color: v.IS_ACTIVE === 1 ? "#166534" : "#92400e", background: v.IS_ACTIVE === 1 ? "#dcfce7" : "#fef3c7", padding: "4px 10px", borderRadius: 20 }}>
                              {v.IS_ACTIVE === 1 ? "Actif" : "Inactif"}
                           </div>
                        </div>
                     </div>
                  ))}
                  {vehicules.length === 0 && (
                     <div style={{ textAlign: "center", color: THEME.textMuted, fontSize: 13, padding: "20px 0" }}>Aucun véhicule</div>
                  )}
               </div>
            </div>

            {/* Statut des commandes (Donut) */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "24px", boxShadow: THEME.shadow, display: "flex", flexDirection: "column" }}>
               <h3 style={{ margin: "0 0 16px 0", fontSize: 18, fontWeight: 800 }}>Statut Commandes</h3>
               <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  {commandesStats.total > 0 ? (
                     <DonutChartHC data={donutData} total={commandesStats.total} />
                  ) : (
                     <div style={{ color: THEME.textMuted, fontSize: 13 }}>Aucune commande</div>
                  )}
               </div>
               <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {donutData.slice(0, 3).map((s) => (
                     <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 4, background: s.color }} />
                        <span style={{ color: THEME.textMuted, fontWeight: 600, flex: 1 }}>{s.name}</span>
                        <span style={{ fontWeight: 800 }}>{s.y}</span>
                     </div>
                  ))}
               </div>
            </div>

            {/* Top Stock (Bar Chart) */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "24px", boxShadow: THEME.shadow, display: "flex", flexDirection: "column" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Top Produits</h3>
                  <div style={{ fontSize: 12, fontWeight: 700, color: THEME.primary, background: THEME.primaryLight, padding: "4px 10px", borderRadius: 12 }}>{stockStats.total} produits</div>
               </div>
               <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {stocks.length > 0 ? (
                     <div style={{ width: "100%" }}><StockChartHC stocks={stocks} /></div>
                  ) : (
                     <div style={{ color: THEME.textMuted, fontSize: 13 }}>Aucun stock</div>
                  )}
               </div>
            </div>
         </div>
      </div>
      </div>
   )
}