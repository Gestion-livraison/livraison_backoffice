import React, { useEffect, useState } from "react"
import { TabMenu } from "primereact/tabmenu"
import fetchApi from "../../../helpers/fetchApi"
import { useNavigate, useParams } from "react-router-dom"
import DashbordAssureur from "./DashorbdAssureur"

export default function AssureurDetail() {
   const [activeTab, setActiveTab] = useState(0)
   const [loading, setLoading] = useState(false)
   const [data, setData] = useState()
   const [datacar, setDatacar] = useState([])
   const { ID_ASSUREUR } = useParams()
   const navigate = useNavigate()

   useEffect(() => {
      ;(async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/assureur/byid/${ID_ASSUREUR}`)
            setData(res.result?.data.rows)
            setDatacar(res.result?.vehicule || [])
         } catch (error) {
            console.error(error)
         } finally {
            setLoading(false)
         }
      })()
   }, [ID_ASSUREUR])

   const tabs = [
      { label: "Vue d'ensemble", icon: "pi pi-building" },
      { label: "Véhicules", icon: "pi pi-car" },
      { label: "Statistiques", icon: "pi pi-chart-line" },
      { label: "Documents", icon: "pi pi-file" },
   ]

   // Couleurs du thème (Vert / Teal)
   const theme = {
      primary: "#0d9488",
      primaryDark: "#0f766e",
      primaryLight: "#ccfbf1",
      primaryText: "#134e4a",
      gradient: "linear-gradient(135deg, #0d9488, #0f766e)",
      shadow: "rgba(13, 148, 136, 0.3)",
   }

   // KPIs
   const kpis = [
      {
         title: "Véhicules Assurés",
         value: datacar?.length || 0,
         desc: "Enregistrés",
         icon: "pi pi-car",
         gradient: theme.gradient,
         shadow: theme.shadow,
      },
      {
         title: "Clients Actifs",
         value: "0",
         desc: "Satisfaction: 96%",
         icon: "pi pi-users",
         gradient: "linear-gradient(135deg, #10b981, #059669)",
         shadow: "rgba(5, 150, 105, 0.3)",
      },
      {
         title: "Sinistres Traités",
         value: "0",
         desc: "Ce mois",
         icon: "pi pi-shield",
         gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
         shadow: "rgba(217, 119, 6, 0.3)",
      },
      {
         title: "Chiffre d'Affaires",
         value: "0",
         desc: "BIF (Annuel)",
         icon: "pi pi-chart-line",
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
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            color: "#0f172a",
         }}
         className="main_content"
      >
         {/* ═══════════════ HEADER PREMIUM ═══════════════ */}
         <div
            style={{
               background: "#fff",
               borderRadius: 16,
               boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
               marginBottom: 24,
               display: "flex",
               flexDirection: "column",
               position: "relative",
            }}
         >
            {/* Bannière de fond dégradée (Teal) */}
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
                     {/* Logo avec taille fixe pour éviter qu'il soit coupé */}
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
                        <img
                           src={data?.[0]?.ICON_LOGO || "https://via.placeholder.com/150"}
                           alt="Logo"
                           style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        {/* Point de statut vert */}
                        <span
                           style={{
                              position: "absolute",
                              bottom: 8,
                              right: 8,
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              background: "#10b981",
                              border: "3px solid #fff",
                           }}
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
                           ASSUREUR PARTENAIRE
                        </div>
                        <h1
                           style={{
                              margin: 0,
                              fontSize: 28,
                              fontWeight: 800,
                              letterSpacing: "-0.5px",
                              color: "#0f172a",
                           }}
                        >
                           {data?.[0]?.ASSURANCE || "Nom de l'assureur"}
                        </h1>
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
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
                     >
                        <i className="pi pi-pencil" style={{ fontSize: 12 }} /> Modifier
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
                        <i className="pi pi-download" style={{ fontSize: 12 }} /> Exporter
                     </button>
                  </div>
               </div>
            </div>
         </div>

         {/* ═══════════════ KPI CARDS ═══════════════ */}
         <div
            style={{
               display: "grid",
               gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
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
                     padding: "20px",
                     display: "flex",
                     alignItems: "center",
                     gap: 16,
                     boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                     border: "1px solid #eef0f3",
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
                  <div>
                     <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        {kpi.title}
                     </div>
                     <div style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginTop: 2, lineHeight: 1.2 }}>
                        {kpi.value}
                     </div>
                     <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2, fontWeight: 500 }}>
                        {kpi.desc}
                     </div>
                  </div>
               </div>
            ))}
         </div>

         {/* ═══════════════ TABS MODERNES ═══════════════ */}
         <div
            style={{
               background: "#fff",
               borderRadius: 16,
               padding: "8px",
               marginBottom: 24,
               boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
               border: "1px solid #eef0f3",
               display: "inline-block",
            }}
         >
            <TabMenu
               model={tabs}
               activeIndex={activeTab}
               onTabChange={(e) => setActiveTab(e.index)}
               style={{ border: "none", background: "transparent" }}
               pt={{
                  menu: { style: { background: "transparent", border: "none", gap: "4px" } },
                  menuitem: { style: { borderRadius: "10px", transition: "all 0.2s" } },
                  action: { style: { padding: "10px 20px", borderRadius: "10px", fontWeight: 600, fontSize: 13 } },
               }}
            />
         </div>

         {/* ═══════════════ CONTENU PRINCIPAL ═══════════════ */}
         <div
            style={{
               display: "grid",
               gridTemplateColumns: "minmax(0, 1.8fr) minmax(0, 1fr)",
               gap: 24,
               alignItems: "start",
            }}
         >
            {/* ─── Colonne de Gauche ─── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
               {activeTab === 0 && (
                  <>
                     <div
                        style={{
                           background: "#fff",
                           borderRadius: 16,
                           padding: "24px",
                           boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                           border: "1px solid #eef0f3",
                        }}
                     >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                           <div style={{ width: 4, height: 20, background: theme.primary, borderRadius: 4 }} />
                           <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Informations Générales</h3>
                        </div>
                        
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                           {[
                              { label: "NIF", value: data?.[0]?.NIF, icon: "pi-id-card" },
                              { label: "Téléphone", value: data?.[0]?.TELEPHONE, icon: "pi-phone" },
                              { label: "Email", value: data?.[0]?.EMAIL, icon: "pi-envelope" },
                              { label: "Date de création", value: data?.[0]?.DATE_INS ? new Date(data[0].DATE_INS).toLocaleDateString("fr-FR") : "—", icon: "pi-calendar" },
                           ].map((item, i) => (
                              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px", background: "#f8fafc", borderRadius: 12 }}>
                                 <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                                    <i className={`pi ${item.icon}`} style={{ color: theme.primary, fontSize: 16 }} />
                                 </div>
                                 <div>
                                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{item.label}</div>
                                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{item.value || "—"}</div>
                                 </div>
                              </div>
                           ))}
                           
                           <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px", background: "#f8fafc", borderRadius: 12, gridColumn: "1 / -1" }}>
                              <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", flexShrink: 0 }}>
                                 <i className="pi pi-map-marker" style={{ color: theme.primary, fontSize: 16 }} />
                              </div>
                              <div>
                                 <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>Adresse</div>
                                 <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{data?.[0]?.ADRESSE || "—"}</div>
                              </div>
                           </div>
                        </div>
                     </div>

                     <div
                        style={{
                           background: "#fff",
                           borderRadius: 16,
                           padding: "24px",
                           boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                           border: "1px solid #eef0f3",
                        }}
                     >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                           <div style={{ width: 4, height: 20, background: theme.primary, borderRadius: 4 }} />
                           <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Services Proposés</h3>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                           {["Assurance Auto", "Assurance Habitation", "Assurance Vie", "Assurance Santé"].map((service, index) => (
                              <div
                                 key={index}
                                 style={{
                                    background: theme.primaryLight,
                                    color: theme.primaryText,
                                    padding: "8px 16px",
                                    borderRadius: 20,
                                    fontSize: 13,
                                    fontWeight: 600,
                                    border: `1px solid ${theme.primary}40`,
                                 }}
                              >
                                 <i className="pi pi-check-circle" style={{ fontSize: 12, marginRight: 6 }} />
                                 {service}
                              </div>
                           ))}
                        </div>
                     </div>
                  </>
               )}

               {activeTab === 1 && (
                  <div
                     style={{
                        background: "#fff",
                        borderRadius: 16,
                        padding: "24px",
                        boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                        border: "1px solid #eef0f3",
                     }}
                  >
                     <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                           <div style={{ width: 4, height: 20, background: theme.primary, borderRadius: 4 }} />
                           <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Véhicules Récents</h3>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: theme.primaryText, background: theme.primaryLight, padding: "4px 12px", borderRadius: 20 }}>
                           {datacar?.length} véhicules
                        </span>
                     </div>

                     <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {datacar?.map((vehicule, index) => (
                           <div
                              key={index}
                              onClick={() => navigate(`/verifications/detail/${vehicule?.VEHICULE_ID}`)}
                              style={{
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "space-between",
                                 padding: "16px",
                                 background: "#fff",
                                 borderRadius: 12,
                                 border: "1px solid #eef0f3",
                                 cursor: "pointer",
                                 transition: "all 0.2s ease",
                                 boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                              }}
                              onMouseEnter={(e) => {
                                 e.currentTarget.style.transform = "scale(1.01)"
                                 e.currentTarget.style.borderColor = theme.primary
                                 e.currentTarget.style.boxShadow = `0 8px 20px ${theme.primary}20`
                              }}
                              onMouseLeave={(e) => {
                                 e.currentTarget.style.transform = "scale(1)"
                                 e.currentTarget.style.borderColor = "#eef0f3"
                                 e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.02)"
                              }}
                           >
                              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                 <div style={{ width: 48, height: 48, borderRadius: 12, background: theme.primaryLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <i className="pi pi-car" style={{ color: theme.primary, fontSize: 20 }} />
                                 </div>
                                 <div>
                                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                                       {vehicule?.marques?.DESC_MARQUE} {vehicule?.modele?.DESC_MODELE}
                                    </div>
                                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, display: "flex", alignItems: "center", gap: 8 }}>
                                       <span style={{ background: "#fef9c3", color: "#713f12", padding: "2px 8px", borderRadius: 4, fontWeight: 700, fontSize: 11 }}>
                                          {vehicule?.PLAQUE}
                                       </span>
                                       <span>•</span>
                                       <span>{vehicule?.proprietaire?.NOM_PROPRIETAIRE} {vehicule?.proprietaire?.PRENOM_PROPRIETAIRE}</span>
                                    </div>
                                 </div>
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                                 <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20, background: vehicule?.IS_ACTIVE === 1 ? "#dcfce7" : "#fef3c7", color: vehicule?.IS_ACTIVE === 1 ? "#166534" : "#92400e" }}>
                                    {vehicule?.IS_ACTIVE === 1 ? "Actif" : "Inactif"}
                                 </span>
                                 <span style={{ fontSize: 11, color: "#94a3b8" }}>
                                    {vehicule?.DATE_SAVE ? new Date(vehicule.DATE_SAVE).toLocaleDateString("fr-FR") : "—"}
                                 </span>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               )}

               {activeTab === 2 && (
                  <div
                     style={{
                        background: "#fff",
                        borderRadius: 16,
                        padding: "24px",
                        boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                        border: "1px solid #eef0f3",
                     }}
                  >
                     <DashbordAssureur data={datacar} />
                  </div>
               )}
            </div>

            {/* ─── Colonne de Droite (Sidebar Enrichie) ─── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
               
               {/* Actions Rapides */}
               <div
                  style={{
                     background: "#fff",
                     borderRadius: 16,
                     padding: "24px",
                     boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                     border: "1px solid #eef0f3",
                  }}
               >
                  <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Actions Rapides</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                     {[
                        { label: "Modifier les informations", icon: "pi-pencil", color: theme.primary, bg: theme.primaryLight },
                        { label: "Voir tous les véhicules", icon: "pi-car", color: "#10b981", bg: "#dcfce7" },
                        { label: "Générer un rapport PDF", icon: "pi-file-pdf", color: "#f59e0b", bg: "#fef3c7" },
                     ].map((action, i) => (
                        <div
                           key={i}
                           style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                              padding: "12px 16px",
                              borderRadius: 12,
                              cursor: "pointer",
                              transition: "all 0.2s",
                              border: "1px solid transparent",
                           }}
                           onMouseEnter={(e) => {
                              e.currentTarget.style.background = action.bg
                              e.currentTarget.style.borderColor = action.color + "40"
                           }}
                           onMouseLeave={(e) => {
                              e.currentTarget.style.background = "transparent"
                              e.currentTarget.style.borderColor = "transparent"
                           }}
                        >
                           <div style={{ width: 32, height: 32, borderRadius: 8, background: action.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <i className={`pi ${action.icon}`} style={{ color: action.color, fontSize: 14 }} />
                           </div>
                           <span style={{ fontSize: 13, fontWeight: 600, color: "#334155" }}>{action.label}</span>
                           <i className="pi pi-chevron-right" style={{ marginLeft: "auto", fontSize: 10, color: "#cbd5e1" }} />
                        </div>
                     ))}
                  </div>
               </div>

               {/* NOUVEAU : Détails du compte */}
               <div
                  style={{
                     background: "#fff",
                     borderRadius: 16,
                     padding: "24px",
                     boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                     border: "1px solid #eef0f3",
                  }}
               >
                  <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Détails du compte</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                     <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, color: "#64748b" }}>Statut</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#166534", background: "#dcfce7", padding: "4px 10px", borderRadius: 20 }}>Actif</span>
                     </div>
                     <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, color: "#64748b" }}>Type de compte</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>Premium</span>
                     </div>
                     <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, color: "#64748b" }}>Dernière connexion</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>Aujourd'hui, 08:45</span>
                     </div>
                  </div>
               </div>

               {/* Activité Récente (Timeline) */}
               <div
                  style={{
                     background: "#fff",
                     borderRadius: 16,
                     padding: "24px",
                     boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
                     border: "1px solid #eef0f3",
                  }}
               >
                  <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700 }}>Activité Récente</h3>
                  <div style={{ position: "relative", paddingLeft: 8 }}>
                     {/* Ligne verticale */}
                     <div style={{ position: "absolute", left: 15, top: 10, bottom: 10, width: 2, background: "#f1f5f9" }} />
                     
                     <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        {[
                           { title: "Nouveau véhicule ajouté", desc: "RAB 123A - Toyota RAV4", time: "Il y a 2 heures", color: theme.primary },
                           { title: "Police d'assurance renouvelée", desc: "Client: Jean Mukamana", time: "Il y a 1 jour", color: "#10b981" },
                           { title: "Sinistre déclaré", desc: "En attente de traitement", time: "Il y a 3 jours", color: "#f59e0b" },
                        ].map((item, i) => (
                           <div key={i} style={{ display: "flex", gap: 16, position: "relative" }}>
                              <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", border: `4px solid ${item.color}`, zIndex: 1, marginTop: 2, flexShrink: 0 }} />
                              <div>
                                 <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{item.title}</div>
                                 <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{item.desc}</div>
                                 <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{item.time}</div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

            </div>
         </div>
      </div>
   )
}