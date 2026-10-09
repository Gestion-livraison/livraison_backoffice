import React, { useState, useEffect, useCallback } from "react"
import CountUp from "react-countup"
import {
   LineChart,
   Line,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   PieChart,
   Pie,
   Cell,
   Legend,
} from "recharts"
import { useSpring, animated, config } from "react-spring"
import { useSelector } from "react-redux"
import { Image } from "primereact/image"
import { Badge } from "primereact/badge"
import { Skeleton } from "primereact/skeleton"
import fetchApi from "../../helpers/fetchApi"
import DocumentChauffeur from "./components/DocumentChauffeur"
import ChauffeurAffectation from "./components/ChauffeurAffectation"
import SignalerAnomalie from "./components/SignalerAnomalie"
import Axios from "axios"

// Styles modernisés avec design système cohérent
const styles = {
   appContainer: {
      display: "flex",
      minHeight: "100vh",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      backgroundColor: "#f8fafc",
      color: "#1e293b",
   },
   sidebar: {
      background: "linear-gradient(180deg, #1e40af 0%, #0f2a69 100%)",
      color: "white",
      padding: "1.5rem",
      boxShadow: "0 4px 30px rgba(0,0,0,0.1)",
      transition: "all 0.3s ease",
   },
   mainContent: {
      flex: 1,
      padding: "2rem",
      overflowX: "hidden",
   },
   header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "2rem",
      paddingBottom: "1.5rem",
      borderBottom: "1px solid #e2e8f0",
   },
   profileSection: {
      background: "white",
      borderRadius: "1.5rem",
      padding: "2rem",
      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)",
      marginBottom: "2rem",
   },
   card: {
      background: "white",
      borderRadius: "1.5rem",
      padding: "2rem",
      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)",
      marginBottom: "2rem",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
      "&:hover": {
         transform: "translateY(-5px)",
         boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
      },
   },
   statBox: {
      textAlign: "center",
      padding: "1.5rem",
      borderRadius: "1rem",
      background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
      transition: "all 0.3s ease",
      cursor: "default",
      border: "1px solid #e0f2fe",
   },
   affectationItem: {
      background: "#f0f9ff",
      padding: "1.25rem",
      borderRadius: "1rem",
      marginBottom: "1rem",
      borderLeft: "4px solid #0ea5e9",
      display: "flex",
      flexDirection: "column",
      gap: "0.5rem",
   },
   table: {
      width: "100%",
      borderCollapse: "separate",
      borderSpacing: "0 0.75rem",
      "& th": {
         textAlign: "left",
         padding: "0.75rem 1rem",
         color: "#64748b",
         fontWeight: 600,
         fontSize: "0.875rem",
      },
      "& td": {
         padding: "1rem",
         background: "white",
         borderBottom: "1px solid #f1f5f9",
         "&:first-child": {
            borderTopLeftRadius: "0.75rem",
            borderBottomLeftRadius: "0.75rem",
         },
         "&:last-child": {
            borderTopRightRadius: "0.75rem",
            borderBottomRightRadius: "0.75rem",
         },
      },
   },
   badge: {
      fontSize: "0.75rem",
      padding: "0.25rem 0.75rem",
      borderRadius: "999px",
   },
}

const StatusBadge = ({ status }) => {
   const statusConfig = {
      "En cours": { color: "#0ea5e9", text: "En cours" },
      Prévu: { color: "#f59e0b", text: "Attente" },
      Accepté: { color: "#10b981", text: "Accepté" },
      Annulé: { color: "#ef4444", text: "Annulé" },
   }
   const config = status == 0 ? statusConfig["Prévu"] : statusConfig["Accepté"]
   return (
      <span
         style={{
            backgroundColor: `${config.color}20`,
            color: config.color,
            ...styles.badge,
         }}
      >
         {config.text}
      </span>
   )
}

function StatBox({ label, value, suffix = "", icon, description }) {
   const props = useSpring({
      to: { opacity: 1, transform: "translateY(0)" },
      from: { opacity: 0, transform: "translateY(18px)" },
      config: config.molasses,
   })

   return (
      <animated.div
         aria-label={`${label}: ${value}${suffix}`}
         style={{ ...styles.statBox, ...props }}
         className="stat-box"
      >
         <div style={{ fontSize: "2rem", marginBottom: "0.5rem", color: "#0ea5e9" }}>{icon}</div>
         <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#0f172a" }}>
            <CountUp end={value} duration={2} decimals={suffix === "%" ? 0 : 1} />
            {suffix}
         </div>
         <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "#334155", margin: "0.5rem 0" }}>{label}</div>
         {description && <div style={{ fontSize: "0.875rem", color: "#64748b" }}>{description}</div>}
      </animated.div>
   )
}

const MAPBOX_TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

export default function ChauffeurDashboardResponsive() {
   const [affectations, setAffectations] = useState([])
   const [historique, setHistorique] = useState([])
   const [stats, setStats] = useState(null)
   const [loading, setLoading] = useState({ affectations: true, history: true, stats: true })
   const user = useSelector((state) => state.user)
   const [windowWidth, setWindowWidth] = useState(window.innerWidth)

   const isMobile = windowWidth < 768

   // Données pour les graphiques
   const punctualityData = [
      { name: "Ponctualité", value: 95, color: "#0ea5e9" },
      { name: "Retards", value: 5, color: "#e0f2fe" },
   ]

   const safetyData = [
      { name: "Sécurité", value: 98, color: "#10b981" },
      { name: "Incidents", value: 2, color: "#dcfce7" },
   ]

   const dataPerformance = [
      { month: "Jan", rides: 30, rating: 4.7 },
      { month: "Fév", rides: 45, rating: 4.8 },
      { month: "Mar", rides: 50, rating: 4.85 },
      { month: "Avr", rides: 60, rating: 4.9 },
      { month: "Mai", rides: 55, rating: 4.88 },
      { month: "Juin", rides: 70, rating: 4.95 },
   ]

   const [gloabalLoading, setGloabalLoading] = useState(false)
   const [trucking, setTrucking] = useState([])
   const [addresses, setAddresses] = useState({})
   const [showdoc, setShowDoc] = useState(false)
   const [showdocdata, setShowDocdata] = useState()
   const [showAffectation, setShowAffectation] = useState(false)
   const [affectationDetails, setAffectationDetails] = useState(null)
   const [signalevisible, setSignaleVisible] = useState(false)
   const [signalevisibledata, setSignaleVisibledata] = useState()

   // Fonction de géocodage inverse
   const reverseGeocode = async (lng, lat) => {
      try {
         const response = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}`,
         )
         const data = await response.json()
         if (data?.features && data?.features?.length > 0) {
            return data.features[0].place_name
         }
      } catch (error) {
         console.error("Geocoding error:", error)
      }
      return "Adresse inconnue"
   }

   const change_status = async (ID_ZONE_VEH_CHAUFFEUR) => {
      try {
         setGloabalLoading(true)
         await fetchApi(`/admin/zonedelimitation/change_status/${ID_ZONE_VEH_CHAUFFEUR}`, {
            method: "PUT",
         })
         fetchData()
      } catch (error) {
         console.log(error)
      } finally {
         setGloabalLoading(false)
      }
   }

   const validation_affectation = async (ID_ZONE_VEH_CHAUFFEUR) => {
      try {
         setGloabalLoading(true)
         await fetchApi(`/admin/affectation_itineraire/validation/${ID_ZONE_VEH_CHAUFFEUR}`, {
            method: "PUT",
         })
         fetchData()
      } catch (error) {
         console.log(error)
      } finally {
         setGloabalLoading(false)
      }
   }

   const terminerCoursse = async (ID_ZONE_VEH_CHAUFFEUR) => {
      try {
         setGloabalLoading(true)
         await fetchApi(`/admin/affectation_itineraire/terminer_course/${ID_ZONE_VEH_CHAUFFEUR}`, {
            method: "PUT",
         })
         fetchData()
      } catch (error) {
         console.log(error)
      } finally {
         setGloabalLoading(false)
      }
   }

   const fetchData = useCallback(async () => {
      try {
         setLoading({ affectations: true, history: true, stats: true })
         const affectationsRes = await fetchApi(`/admin/zonedelimitation/findvehiculebychauffeur/${user?.CHAUFFEUR_ID}`)
         setAffectations(affectationsRes?.result?.data)

         const statsRes = await fetchApi(`/chauffeur/stats/${user.id}`)
         setStats(statsRes.data)
      } catch (error) {
         console.error("Erreur de chargement des données:", error)
      } finally {
         setLoading({ affectations: false, history: false, stats: false })
      }
   }, [user])

   const fetchdataitineraire = useCallback(async () => {
      try {
         const historyRes = await fetchApi(`/admin/affectation_itineraire/getchauffeur/${user?.CHAUFFEUR_ID}`)
         setHistorique(historyRes?.result?.data)
      } catch (error) {
         console.log(error)
      }
   }, [user])

   useEffect(() => {
      fetchdataitineraire()
   }, [fetchdataitineraire])

   useEffect(() => {
      const fetchTruckingData = async () => {
         try {
            setLoading(true)
            const deviceCode = historique?.[0]?.vehicule?.CODE
            if (deviceCode) {
               const baseurl = `https://metebusiness.com:8443/api/get_historiques_trajets/?device_uid=${deviceCode}`
               const historiqueRes = await Axios.get(baseurl)
               setTrucking(historiqueRes.data)
               
               // Récupérer les adresses pour tous les trajets
               const addressPromises = historiqueRes.data.map(async (trajet) => {
                  const startAddress = await reverseGeocode(trajet.START_LNG, trajet.START_LAT)
                  const endAddress = await reverseGeocode(trajet.END_LNG, trajet.END_LAT)
                  
                  return {
                     id: trajet.ID,
                     startAddress,
                     endAddress
                  }
               })
               
               const addressResults = await Promise.all(addressPromises)
               const newAddresses = {}
               addressResults.forEach(result => {
                  newAddresses[result.id] = {
                     start: result.startAddress,
                     end: result.endAddress
                  }
               })
               
               setAddresses(newAddresses)
            }
         } catch (error) {
            console.error("Erreur lors du chargement des données:", error)
         } finally {
            setLoading(false)
         }
      }

      if (historique.length > 0) {
         fetchTruckingData()
      }
   }, [historique])

   useEffect(() => {
      fetchData()
      const handleResize = () => setWindowWidth(window.innerWidth)
      window.addEventListener("resize", handleResize)
      return () => window.removeEventListener("resize", handleResize)
   }, [fetchData])

   const chauffeurInfo = {
      name: `${user?.chauffeur?.NOM || "Jean"} ${user?.chauffeur?.PRENOM || "Dupont"}`,
      licenseNumber: user?.chauffeur?.NUMERO_PERMIS || "AB-123-CD",
      contact: user?.chauffeur?.NUMERO_TELEPHONE || "+33 6 12 34 56 78",
      email: user?.chauffeur?.ADRESSE_MAIL || "jean.dupont@example.com",
   }

   const defaultStats = {
      completedRides: 124,
      rating: 4.8,
      punctuality: 95,
      safety: 98,
   }

   const currentStats = stats || defaultStats

   const showDocumentsModal = (id) => {
      setShowDoc(true)
      setShowDocdata(id)
   }

   const showAffectationDetails = (affectation) => {
      setAffectationDetails(affectation)
      setShowAffectation(true)
   }

   const showSignalerAnomalie = (data) => {
      setSignaleVisible(true)
      setSignaleVisibledata(data)
   }

   if (!user) {
      return (
         <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
            Chargement des informations utilisateur...
         </div>
      )
   }

   return (
      <>
         <div style={styles.appContainer} className="main_content">
            <main style={styles.mainContent}>
               <header style={styles.header}>
                  <div>
                     <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#0f172a" }}>Espace personnel</h1>
                     <p style={{ color: "#64748b", marginTop: "0.25rem" }}>Bon retour, {chauffeurInfo.name} 👋</p>
                  </div>

                  <div style={{ display: "flex", gap: "1rem" }}>
                     <button
                        style={{
                           padding: "0.75rem 1.25rem",
                           background: "#5882acff",
                           border: "none",
                           borderRadius: "0.75rem",
                           fontWeight: 600,
                           cursor: "pointer",
                           display: "flex",
                           alignItems: "center",
                           gap: "0.5rem",
                        }}
                        aria-label="Notifications"
                     >
                        <span>🔔</span>
                        {!isMobile && <span>Notifications</span>}
                     </button>

                     <button
                        style={{
                           padding: "0.75rem 1.25rem",
                           background: "#eff6ff",
                           border: "none",
                           borderRadius: "0.75rem",
                           fontWeight: 600,
                           color: "#0ea5e9",
                           cursor: "pointer",
                           display: "flex",
                           alignItems: "center",
                           gap: "0.5rem",
                        }}
                        aria-label="Profil"
                     >
                        <span>👤</span>
                        {!isMobile && <span>Mon profil</span>}
                     </button>
                  </div>
               </header>

               <section style={styles.profileSection}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", marginBottom: "1.5rem" }}>
                     <Image
                        src={user?.chauffeur?.PHOTO_PASSPORT || "/default-avatar.png"}
                        alt="Photo du chauffeur"
                        width={isMobile ? "64px" : "80px"}
                        height={isMobile ? "64px" : "80px"}
                        imageStyle={{ borderRadius: "50%", objectFit: "cover" }}
                     />

                     <div>
                        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem" }}>
                           {chauffeurInfo.name}
                        </h2>
                        <p style={{ color: "#64748b", marginBottom: "0.5rem" }}>
                           Permis: {chauffeurInfo.licenseNumber}
                        </p>

                        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                           <a
                              href={`tel:${chauffeurInfo.contact}`}
                              style={{
                                 display: "flex",
                                 alignItems: "center",
                                 gap: "0.5rem",
                                 color: "#0ea5e9",
                                 textDecoration: "none",
                              }}
                           >
                              <span>📱</span>
                              {chauffeurInfo.contact}
                           </a>

                           <a
                              href={`mailto:${chauffeurInfo.email}`}
                              style={{
                                 display: "flex",
                                 alignItems: "center",
                                 gap: "0.5rem",
                                 color: "#0ea5e9",
                                 textDecoration: "none",
                              }}
                           >
                              <span>✉️</span>
                              {chauffeurInfo.email}
                           </a>
                        </div>
                     </div>
                  </div>

                  <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                     <button
                        style={{
                           padding: "0.75rem 1.5rem",
                           background: "#0ea5e9",
                           color: "white",
                           border: "none",
                           borderRadius: "0.75rem",
                           fontWeight: 600,
                           cursor: "pointer",
                           display: "flex",
                           alignItems: "center",
                           gap: "0.5rem",
                        }}
                     >
                        <span>✏️</span>
                        Anomalie declaré
                     </button>

                     <button
                        onClick={() => {
                           showDocumentsModal(user)
                        }}
                        style={{
                           padding: "0.75rem 1.5rem",
                           background: "white",
                           color: "#0ea5e9",
                           border: "1px solid #0ea5e9",
                           borderRadius: "0.75rem",
                           fontWeight: 600,
                           cursor: "pointer",
                           display: "flex",
                           alignItems: "center",
                           gap: "0.5rem",
                        }}
                     >
                        <span>📄</span>
                        Voir mes documents
                     </button>
                  </div>
               </section>

               <div
                  style={{
                     display: "grid",
                     gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)",
                     gap: "1.5rem",
                     marginBottom: "2rem",
                  }}
               >
                  <StatBox
                     label="Courses effectuées"
                     value={currentStats.completedRides}
                     icon="🚗"
                     description="+12% ce mois-ci"
                  />

                  <StatBox
                     label="Note moyenne"
                     value={currentStats.rating}
                     suffix=" ⭐"
                     icon="⭐"
                     description="4.9 sur 30 derniers jours"
                  />

                  <StatBox
                     label="Ponctualité"
                     value={currentStats.punctuality}
                     suffix="%"
                     icon="⏱️"
                     description="Toujours à l'heure"
                  />

                  <StatBox
                     label="Sécurité"
                     value={currentStats.safety}
                     suffix="%"
                     icon="🛡️"
                     description="Conduite exemplaire"
                  />
               </div>

               <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "2fr 1fr", gap: "1.5rem" }}>
                  {/* Section des affectations */}
                  <div style={styles.card}>
                     <div
                        style={{
                           display: "flex",
                           justifyContent: "space-between",
                           alignItems: "center",
                           marginBottom: "1.5rem",
                        }}
                     >
                        <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Mes affectations en cours</h3>
                        <button style={{ background: "none", border: "none", color: "#0ea5e9", cursor: "pointer" }}>
                           Voir tout
                        </button>
                     </div>

                     {loading.affectations ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                           {[1, 2].map((i) => (
                              <div key={i} style={styles.affectationItem}>
                                 <Skeleton width="70%" height="1.5rem" />
                                 <Skeleton width="50%" height="1rem" />
                                 <Skeleton width="30%" height="1rem" />
                              </div>
                           ))}
                        </div>
                     ) : affectations.length > 0 ? (
                        <div>
                           {affectations.slice(0, 3).map((affectation) => (
                              <div key={affectation.id} style={styles.affectationItem}>
                                 <div style={{ display: "flex", justifyContent: "space-between" }}>
                                    <h4 style={{ fontWeight: 600, fontSize: "1.1rem" }} className="d-flex">
                                       <div>{affectation?.affectation?.DESCR_ZONE_AFFECTATION}</div>/
                                       <div>
                                          <div className="ml-2">
                                             {affectation?.vehicule?.marques?.DESC_MARQUE}-
                                             {affectation?.vehicule?.modele?.DESC_MODELE} /{" "}
                                             {affectation?.vehicule?.PLAQUE}
                                          </div>
                                       </div>
                                    </h4>
                                    <StatusBadge status={affectation.STATUS} />
                                 </div>

                                 <div style={{ display: "flex", gap: "1.5rem", color: "#64748b" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                       <span>🕒</span>
                                       Départ: {affectation.DATE_DEBUT} au {affectation.DATE_FIN}
                                    </div>
                                 </div>

                                 <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem" }}>
                                    {affectation.STATUS == 0 ? (
                                       <button
                                          onClick={(e) => {
                                             change_status(affectation.ID_ZONE_VEH_CHAUFFEUR)
                                             e.preventDefault()
                                             e.stopPropagation()
                                          }}
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "#e4cb95ff",
                                             color: "white",
                                             border: "none",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          En attente
                                       </button>
                                    ) : (
                                       <button
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "#0ea5e9",
                                             color: "white",
                                             border: "none",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          En cours
                                       </button>
                                    )}
                                    <div>
                                       <button
                                          onClick={() => {
                                             showAffectationDetails(affectation)
                                          }}
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "white",
                                             color: "#0ea5e9",
                                             border: "1px solid #0ea5e9",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          Détails
                                       </button>
                                       <button
                                          onClick={() => {
                                             showSignalerAnomalie(affectation)
                                          }}
                                          className="ml-2"
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "white",
                                             color: "#0ea5e9",
                                             border: "1px solid #0ea5e9",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          Signaler Anomalie
                                       </button>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     ) : historique?.length > 0 ? (
                        <div>
                           {historique?.map((affectation) => (
                              <div key={affectation.id} style={styles.affectationItem}>
                                 <div style={{ display: "flex", justifyContent: "space-between" }}>
                                    <h4 style={{ fontWeight: 600, fontSize: "1.1rem" }} className="d-flex">
                                       <div>{affectation?.itineraires?.DESCRIPTION}</div>/
                                       <div>
                                          <div className="ml-2">
                                             {affectation?.vehicule?.marques?.DESC_MARQUE}-
                                             {affectation?.vehicule?.modele?.DESC_MODELE} /{" "}
                                             {affectation?.vehicule?.PLAQUE}
                                          </div>
                                       </div>
                                    </h4>
                                    <StatusBadge status={affectation.STATUS_AFFECTATION} />
                                 </div>

                                 <div style={{ display: "flex", gap: "1.5rem", color: "#64748b" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                       <span>🕒</span>
                                       Départ: {affectation.HEURE_DEPART} au {affectation.HEURE_ARRIVE}
                                    </div>
                                 </div>

                                 <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem" }}>
                                    {affectation.STATUS_AFFECTATION == 0 ? (
                                       <button
                                          onClick={(e) => {
                                             validation_affectation(affectation.ID_AFFECTATION)
                                             e.preventDefault()
                                             e.stopPropagation()
                                          }}
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "#e4cb95ff",
                                             color: "white",
                                             border: "none",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          En attente
                                       </button>
                                    ) : affectation.STATUS_AFFECTATION == 1 ? (
                                       <button
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "#0ea5e9",
                                             color: "white",
                                             border: "none",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          En cours
                                       </button>
                                    ) : (
                                       <button
                                          style={{
                                             padding: "0.5rem 1rem",
                                             background: "#0ee93dff",
                                             color: "white",
                                             border: "none",
                                             borderRadius: "0.75rem",
                                             fontWeight: 500,
                                             cursor: "pointer",
                                          }}
                                       >
                                          Terminer
                                       </button>
                                    )}
                                    <div>
                                       {affectation?.STATUS_AFFECTATION == 1 ? (
                                          <button
                                             onClick={() => {
                                                terminerCoursse(affectation?.ID_AFFECTATION)
                                             }}
                                             style={{
                                                padding: "0.5rem 1rem",
                                                background: "white",
                                                color: "#0ea5e9",
                                                border: "1px solid #0ea5e9",
                                                borderRadius: "0.75rem",
                                                fontWeight: 500,
                                                cursor: "pointer",
                                             }}
                                          >
                                             Terminer la course
                                          </button>
                                       ) : null}
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     ) : (
                        <div
                           style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              padding: "2rem",
                              textAlign: "center",
                              color: "#64748b",
                           }}
                        >
                           <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📭</div>
                           <h4 style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Aucune affectation en cours</h4>
                           <p>Vous serez notifié dès qu'une nouvelle course vous sera attribuée</p>
                        </div>
                     )}
                  </div>

                  {/* Graphiques de performance */}
                  <div style={styles.card}>
                     <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.5rem" }}>Mes performances</h3>

                     <div
                        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}
                     >
                        <div style={{ textAlign: "center" }}>
                           <PieChart width={120} height={120}>
                              <Pie
                                 data={punctualityData}
                                 dataKey="value"
                                 cx="50%"
                                 cy="50%"
                                 innerRadius={40}
                                 outerRadius={55}
                                 paddingAngle={2}
                              >
                                 {punctualityData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                 ))}
                              </Pie>
                              <text
                                 x="50%"
                                 y="50%"
                                 textAnchor="middle"
                                 dominantBaseline="middle"
                                 style={{ fontWeight: 700, fontSize: "1.25rem" }}
                              >
                                 {currentStats.punctuality}%
                              </text>
                           </PieChart>
                           <p style={{ fontWeight: 600, marginTop: "0.5rem" }}>Ponctualité</p>
                        </div>

                        <div style={{ textAlign: "center" }}>
                           <PieChart width={120} height={120}>
                              <Pie
                                 data={safetyData}
                                 dataKey="value"
                                 cx="50%"
                                 cy="50%"
                                 innerRadius={40}
                                 outerRadius={55}
                                 paddingAngle={2}
                              >
                                 {safetyData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                 ))}
                              </Pie>
                              <text
                                 x="50%"
                                 y="50%"
                                 textAnchor="middle"
                                 dominantBaseline="middle"
                                 style={{ fontWeight: 700, fontSize: "1.25rem" }}
                              >
                                 {currentStats.safety}%
                              </text>
                           </PieChart>
                           <p style={{ fontWeight: 600, marginTop: "0.5rem" }}>Sécurité</p>
                        </div>
                     </div>

                     <div>
                        <h4 style={{ fontWeight: 600, marginBottom: "1rem" }}>Évolution mensuelle</h4>
                        <div style={{ height: "200px" }}>
                           <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={dataPerformance}>
                                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                 <XAxis dataKey="month" />
                                 <YAxis yAxisId="left" orientation="left" domain={[0, 100]} />
                                 <YAxis yAxisId="right" orientation="right" domain={[4.5, 5]} />
                                 <Tooltip />
                                 <Legend />
                                 <Line
                                    yAxisId="left"
                                    type="monotone"
                                    dataKey="rides"
                                    stroke="#0ea5e9"
                                    strokeWidth={2}
                                    name="Courses"
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                 />
                                 <Line
                                    yAxisId="right"
                                    type="monotone"
                                    dataKey="rating"
                                    stroke="#10b981"
                                    strokeWidth={2}
                                    name="Note moyenne"
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                 />
                              </LineChart>
                           </ResponsiveContainer>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Historique des courses */}
               <div style={styles.card}>
                  <div
                     style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "1.5rem",
                     }}
                  >
                     <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Historique des trajets</h3>
                     <button style={{ background: "none", border: "none", color: "#0ea5e9", cursor: "pointer" }}>
                        Voir tout
                     </button>
                  </div>

                  <div style={{ overflowX: "auto" }}>
                     <table className="table table-striped" style={styles.table}>
                        <thead>
                           <tr>
                              <th>Début</th>
                              <th>Fin</th>
                              <th>Durée</th>
                              <th>Adresse Début</th>
                              <th>Adresse Fin</th>
                              <th>Type</th>
                           </tr>
                        </thead>
                        <tbody>
                           {loading ? (
                              <tr>
                                 <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>
                                    Chargement de l'historique...
                                 </td>
                              </tr>
                           ) : trucking.length > 0 ? (
                              trucking.slice(0, 5).map((trajet) => {
                                 const start = new Date(trajet.TRIP_START)
                                 const end = new Date(trajet.TRIP_END)
                                 const durationMs = end - start
                                 const minutes = Math.floor(durationMs / (1000 * 60))
                                 const hours = Math.floor(minutes / 60)
                                 const remainingMinutes = minutes % 60
                                 const duration = hours > 0 ? `${hours}h ${remainingMinutes}min` : `${minutes}min`

                                 const startDate = start.toLocaleDateString()
                                 const startTime = start.toLocaleTimeString()
                                 const endTime = end.toLocaleTimeString()

                                 return (
                                    <tr key={trajet.ID}>
                                       <td>
                                          <div style={{ fontWeight: 600 }}>{startDate}</div>
                                          <div style={{ fontSize: "0.875rem", color: "#64748b" }}>{startTime}</div>
                                       </td>
                                       <td>
                                          <div style={{ fontWeight: 600 }}>{endTime}</div>
                                       </td>
                                       <td>{duration}</td>
                                       <td>
                                          {addresses[trajet.ID]?.start || "Chargement..."}
                                       </td>
                                       <td>
                                          {addresses[trajet.ID]?.end || "Chargement..."}
                                       </td>
                                       <td>
                                          <span
                                             style={{
                                                padding: "0.25rem 0.5rem",
                                                borderRadius: "4px",
                                                backgroundColor: "#e0f2fe",
                                                color: "#0369a1",
                                                fontSize: "0.75rem",
                                                fontWeight: 600,
                                             }}
                                          >
                                             {trajet.event_type}
                                          </span>
                                       </td>
                                    </tr>
                                 )
                              })
                           ) : (
                              <tr>
                                 <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>
                                    Aucun trajet dans l'historique
                                 </td>
                              </tr>
                           )}
                        </tbody>
                     </table>
                  </div>
               </div>
            </main>
         </div>
         <DocumentChauffeur donnee={showdocdata} visible={showdoc} setVisible={setShowDoc} />
         <ChauffeurAffectation donnee={affectationDetails} visible={showAffectation} setVisible={setShowAffectation} />
         <SignalerAnomalie visible={signalevisible} setVisible={setSignaleVisible} datadone={signalevisibledata} />
      </>
   )
}