import { Dialog } from "primereact/dialog"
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
import { useRef, useState, useEffect, useMemo } from "react"
import * as turf from "@turf/turf"

const TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

function Toast({ text }) {
   const [show, setShow] = useState(true)
   useEffect(() => {
      const t = setTimeout(() => setShow(false), 1200)
      return () => clearTimeout(t)
   }, [])
   if (!show) return null
   return (
      <div
         style={{
            position: "fixed",
            top: 25,
            right: 24,
            background: "rgba(44,123,229,0.98)",
            color: "#fff",
            padding: "9px 26px",
            borderRadius: 22,
            fontWeight: 800,
            fontSize: 15,
            boxShadow: "0 7px 24px rgba(44,123,229,.25)",
            zIndex: 13001,
            letterSpacing: 0.03,
            animation: "fadeInDown .46s cubic-bezier(.68,-0.55,.27,1.55)",
         }}
      >
         {text}
      </div>
   )
}

function CopyButton({ value, size = 20, accent = "#1976d2" }) {
   const [copied, setCopied] = useState(false)
   const copyText = (e) => {
      e.stopPropagation()
      navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
   }
   return (
      <>
         <button
            type="button"
            onClick={copyText}
            title="Copier"
            style={{
               background: "none",
               border: "1.5px solid #e4e9ff",
               outline: "none",
               borderRadius: "50%",
               width: size,
               height: size,
               display: "inline-flex",
               alignItems: "center",
               justifyContent: "center",
               marginLeft: 8,
               transition: "background 0.22s, border 0.17s",
               cursor: "pointer",
            }}
         >
            <i className="pi pi-copy" style={{ color: accent, fontSize: 12 }} />
         </button>
         {copied && <Toast text="Copié !" />}
      </>
   )
}

function BadgeInfo({ icon, children, color, border, bg }) {
   return (
      <span
         style={{
            display: "inline-flex",
            alignItems: "center",
            fontWeight: 700,
            borderRadius: 10,
            fontSize: 15,
            padding: "7px 14px",
            background: bg || "#f9fbfe",
            color: color || "#222",
            border: border || "2px solid #eaeffa",
            marginRight: 7,
            gap: 7,
            boxShadow: "0 2.5px 7px #abcdff18",
            userSelect: "none",
         }}
      >
         {icon && <i className={icon} style={{ fontSize: 16, marginRight: 2 }} />}
         {children}
      </span>
   )
}

const mainGlass = {
   background: "rgba(250,252,255,0.92)",
   borderRadius: "33px",
   boxShadow: "0 32px 72px 0 rgba(44,123,229,0.09),0 1.7px 11px 0 #b5c2e766",
   border: "2px solid #dee6fa",
   backdropFilter: "blur(12px)",
   padding: "40px 30px 17px 30px",
   marginTop: -22,
   marginBottom: 0,
}

export default function ChauffeurAffectation({ visible, setVisible, donnee }) {
   const mapRef = useRef(null)
   const [popupInfo, setPopupInfo] = useState(null)
   const [polygonData, setPolygonData] = useState(null)
   const [popupVehicleInfo, setPopupVehicleInfo] = useState(null)

   // Création GeoJSON polygone, fermeture stricte
   useEffect(() => {
      if (donnee?.affectation?.COORD) {
         try {
            const coordsArray = donnee.affectation.COORD.split(",").map(Number)
            const coordinates = []
            for (let i = 0; i < coordsArray.length; i += 2) {
               if (!isNaN(coordsArray[i]) && !isNaN(coordsArray[i + 1])) {
                  coordinates.push([coordsArray[i], coordsArray[i + 1]])
               }
            }
            if (coordinates.length) {
               const first = coordinates[0]
               const last = coordinates[coordinates.length - 1]
               // Comparaison valeur par valeur pour fermeture du polygone
               if (first !== last || first[1] !== last[1]) {
                  coordinates.push(first)
               }
            }
            // Vérifier que toutes les coordonnées sont valides (pas de NaN)
            const validCoordinates = coordinates.every(([lng, lat]) => !isNaN(lng) && !isNaN(lat))
            if (!validCoordinates) {
               setPolygonData(null)
               return
            }
            setPolygonData({
               type: "Feature",
               geometry: { type: "Polygon", coordinates: [coordinates] },
               properties: {
                  name: donnee.affectation.DESCR_ZONE_AFFECTATION,
                  code: donnee.affectation.CODE || "",
                  color: `#${donnee.affectation.COULEUR || "1869c7"}`,
                  raw: donnee.affectation.COORD,
               },
            })
         } catch {
            setPolygonData(null)
         }
      } else {
         setPolygonData(null)
      }
   }, [donnee])

   // Calcul superficie et périmètre (Km)
   const areaInfo = useMemo(() => {
      if (!polygonData) return null
      try {
         const area = turf.area(polygonData)
         const perim = turf.length(turf.polygonToLine(polygonData), {
            units: "kilometers",
         })
         return {
            squareMeters: area.toFixed(2),
            hectares: (area / 10000).toFixed(2),
            squareKm: (area / 1000000).toFixed(4),
            perimeterKm: perim.toFixed(3),
         }
      } catch {
         return null
      }
   }, [polygonData])

   const headerColor = polygonData?.properties?.color || "#164694"

   // Extraction sûre du centroïde (lon, lat) pour Marker et Popup véhicule
   let centroidCoords = null
   if (polygonData) {
      const centroid = turf.centroid(polygonData)
      if (
         centroid &&
         centroid.geometry &&
         Array.isArray(centroid.geometry.coordinates) &&
         centroid.geometry.coordinates.length === 2 &&
         !isNaN(centroid.geometry.coordinates[0]) &&
         !isNaN(centroid.geometry.coordinates[1])
      ) {
         centroidCoords = centroid.geometry.coordinates
      }
   }

   return (
      <Dialog
         visible={visible}
         contentStyle={{ background: "none", boxShadow: "none", border: "none", padding: 0 }}
         style={{
            width: "98vw",
            maxWidth: 960,
            minWidth: 320,
            border: "none",
            borderRadius: 36,
            background: "none",
            boxShadow: "none",
            overflow: "visible",
         }}
         draggable={false}
         resizable={false}
         onHide={() => setVisible(false)}
         headerStyle={{
            background: headerColor,
         }}
         header={() => (
            <div
               style={{
                  borderRadius: "33px 33px 0 0",
                  padding: "33px 36px 17px 36px",
                  display: "flex",
                  alignItems: "center",
                  boxShadow: "0 8px 32px 0 #26314b19",
                  color: "#fff",
                  userSelect: "none",
               }}
            >
               <i className="pi pi-compass" style={{ fontSize: 29, marginRight: 24, color: "#ffe082" }} />
               <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontSize: 22, letterSpacing: ".06em", filter: "brightness(1.13)" }}>Zone d’affectation</b>
                  <BadgeInfo
                     icon="pi pi-map"
                     color="#fff"
                     bg="#fff2"
                     border="2px solid #ffefc4"
                     style={{ marginTop: 4 }}
                     className="text-ellipsis ml-5"
                  >
                     {polygonData?.properties?.name}
                     <CopyButton value={polygonData?.properties?.name} accent="#ce980f" />
                  </BadgeInfo>
               </div>
            </div>
         )}
      >
         <div style={mainGlass}>
            <div
               style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "14px 22px",
                  marginBottom: 15,
                  userSelect: "none",
               }}
            >
               {areaInfo && (
                  <BadgeInfo icon="pi pi-ruler" color="#2c7be5" border="2px solid #b4d8ff">
                     Surface : {areaInfo.squareMeters} m² | {areaInfo.hectares} ha | {areaInfo.squareKm} km²
                  </BadgeInfo>
               )}
               {areaInfo && (
                  <BadgeInfo icon="pi pi-chart-line" color="#36814b" border="2px solid #cdf5e6">
                     Périmètre : {areaInfo.perimeterKm} km
                  </BadgeInfo>
               )}
               {polygonData?.properties?.code && (
                  <BadgeInfo icon="pi pi-cog" color="#b45cff" border="2px solid #edd7ff" bg="#f8f3ff">
                     Code : {polygonData.properties.code}
                     <CopyButton value={polygonData.properties.code} accent="#b45cff" size={18} />
                  </BadgeInfo>
               )}
               {polygonData?.properties?.raw && (
                  <BadgeInfo icon="pi pi-code" color="#ca3030" border="2px solid #fddbdb" bg="#fdf3f3">
                     Coordonnées <CopyButton value={polygonData.properties.raw} accent="#ca3030" size={16} />
                  </BadgeInfo>
               )}
               {polygonData?.properties?.color && (
                  <BadgeInfo
                     border="2px solid #e0e9ff"
                     color={polygonData.properties.color}
                     bg={polygonData.properties.color + "19"}
                  >
                     <span
                        style={{
                           width: 16,
                           height: 16,
                           display: "inline-block",
                           borderRadius: 4,
                           background: polygonData.properties.color,
                           border: "1px solid #dde",
                           marginRight: 7,
                        }}
                     />
                     Couleur zone
                     <CopyButton value={polygonData.properties.color} accent={polygonData.properties.color} size={16} />
                  </BadgeInfo>
               )}
            </div>

            <div
               style={{
                  borderRadius: "16px",
                  overflow: "hidden",
                  border: "2px solid #e3e9f0",
                  boxShadow: "0 12px 42px #16469418",
                  marginBottom: 18,
               }}
            >
               {polygonData ? (
                  <Map
                     initialViewState={{
                        longitude: 29.3801993,
                        latitude: -3.3870279,
                        zoom: 13,
                        pitch: 32,
                        bearing: 0,
                     }}
                     projection="globe"
                     mapStyle="mapbox://styles/mapbox/streets-v12"
                     mapboxAccessToken={TOKEN}
                     ref={mapRef}
                     style={{ width: "100%", height: "57vh", background: "#fafdff", outline: "none" }}
                     onClick={(e) =>
                        e.features?.length > 0 && setPopupInfo({ lngLat: e.lngLat, feature: e.features[0] })
                     }
                     interactiveLayerIds={["polygon-layer"]}
                  >
                     <AttributionControl compact={true} />
                     <GeolocateControl position="top-right" />
                     <NavigationControl position="top-right" />
                     <FullscreenControl position="top-right" />
                     <ScaleControl maxWidth={100} unit="metric" position="bottom-left" />
                     <Source
                        id="polygon-source"
                        type="geojson"
                        data={{ type: "FeatureCollection", features: [polygonData] }}
                     >
                        <Layer
                           id="polygon-layer"
                           type="fill"
                           paint={{
                              "fill-color": polygonData.properties.color || "#0084ff",
                              "fill-opacity": 0.55,
                           }}
                        />
                        <Layer
                           id="polygon-outline"
                           type="line"
                           paint={{
                              "line-color": polygonData.properties.color || "#0084ff",
                              "line-width": 3.2,
                           }}
                        />
                     </Source>

                     {centroidCoords && (
                        <Marker longitude={centroidCoords[0]} latitude={centroidCoords[1]} anchor="center">
                           <div
                              style={{
                                 cursor: "pointer",
                                 background: "white",
                                 borderRadius: "50%",
                                 padding: 8,
                                 boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "center",
                              }}
                              onClick={(e) => {
                                 e.stopPropagation()
                                 setPopupVehicleInfo({
                                    longitude: centroidCoords[0],
                                    latitude: centroidCoords[1],
                                    data: donnee, // données véhicule et chauffeur
                                 })
                              }}
                              title="Infos véhicule"
                           >
                              <i className="pi pi-car" style={{ fontSize: 24, color: "#2c7be5" }} />
                           </div>
                        </Marker>
                     )}
                     {popupVehicleInfo && (
                        <Popup
                           longitude={popupVehicleInfo.longitude}
                           latitude={popupVehicleInfo.latitude}
                           anchor="top"
                           onClose={() => setPopupVehicleInfo(null)}
                           closeButton
                           closeOnClick
                           style={{
                              maxWidth: 520,
                              background: "rgba(22,28,43,0.94)",
                              borderRadius: 28,
                              border: "none",
                              boxShadow: "0 24px 68px -8px #010a21c7,0 0px 12px #00e5ff11",
                              padding: 0,
                              fontFamily: "'Inter','Segoe UI',Arial,sans-serif",
                              color: "#edf2fa",
                              animation: "fadeInScale .33s cubic-bezier(.52,.15,.23,1.25)",
                              overflow: "hidden",
                              backdropFilter: "blur(20px) saturate(160%)",
                           }}
                        >
                           <div
                              style={{
                                 padding: "38px 38px 32px 38px",
                                 display: "flex",
                                 flexDirection: "column",
                                 gap: 34,
                                 background: "rgba(24,32,53,0.97)",
                              }}
                           >
                              {/* Header */}
                              <div
                                 style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 26,
                                    borderBottom: "1.5px solid #29334d",
                                    paddingBottom: 24,
                                 }}
                              >
                                 <div
                                    style={{
                                       width: 74,
                                       height: 74,
                                       borderRadius: "50%",
                                       background: "linear-gradient(140deg,#233246 65%,#283756 100%)",
                                       boxShadow: "0 7px 24px #14253958",
                                       display: "flex",
                                       alignItems: "center",
                                       justifyContent: "center",
                                       overflow: "hidden",
                                    }}
                                 >
                                    {popupVehicleInfo.data.chauffeur?.PHOTO_PASSPORT ? (
                                       <img
                                          src={popupVehicleInfo.data.chauffeur.PHOTO_PASSPORT}
                                          alt="Avatar"
                                          style={{
                                             width: "100%",
                                             height: "100%",
                                             objectFit: "cover",
                                             borderRadius: "50%",
                                          }}
                                       />
                                    ) : (
                                       <i className="pi pi-user" style={{ fontSize: 36, color: "#42b6fd" }} />
                                    )}
                                 </div>
                                 <div style={{ flex: 1, overflow: "hidden" }}>
                                    <div
                                       style={{
                                          fontWeight: 100,
                                          fontSize: 20,
                                          color: "#b2cafc",
                                          letterSpacing: ".04em",
                                          marginBottom: 4,
                                          textOverflow: "ellipsis",
                                          overflow: "hidden",
                                          whiteSpace: "nowrap",
                                       }}
                                    >
                                       {popupVehicleInfo.data.chauffeur?.NOM || "Nom"}{" "}
                                       {popupVehicleInfo.data.chauffeur?.PRENOM || ""}
                                    </div>
                                    <div style={{ fontSize: 15, fontWeight: 600, color: "#90baf8", marginBottom: 3 }}>
                                       <i
                                          className="pi pi-envelope"
                                          style={{ fontSize: 14, marginRight: 7, color: "#57d8ff" }}
                                       />
                                       {popupVehicleInfo.data.chauffeur?.ADRESSE_MAIL || "Email inconnu"}
                                    </div>
                                    <div style={{ fontSize: 15, fontWeight: 600, color: "#90baf8" }}>
                                       <i
                                          className="pi pi-phone"
                                          style={{ fontSize: 14, marginRight: 7, color: "#57d8ff" }}
                                       />
                                       {popupVehicleInfo.data.chauffeur?.NUMERO_TELEPHONE || "N/A"}
                                    </div>
                                 </div>
                              </div>
                              {/* Bloc voiture (cards, dashboard dark) */}
                              <div
                                 style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(auto-fit, minmax(142px,1fr))",
                                    gap: 18,
                                 }}
                              >
                                 {[
                                    {
                                       label: "Plaque",
                                       value: popupVehicleInfo.data.vehicule?.PLAQUE,
                                       icon: "pi pi-car",
                                    },
                                    {
                                       label: "Code",
                                       value: popupVehicleInfo.data.vehicule?.CODE,
                                       icon: "pi pi-key",
                                    },
                                    {
                                       label: "Marque",
                                       value: popupVehicleInfo.data.vehicule?.marques?.DESC_MARQUE,
                                       icon: "pi pi-tag",
                                    },
                                    {
                                       label: "Modèle",
                                       value: popupVehicleInfo.data.vehicule?.modele?.DESC_MODELE,
                                       icon: "pi pi-info-circle",
                                    },
                                 ].map((card) => (
                                    <div
                                       key={card.label}
                                       style={{
                                          background: "linear-gradient(120deg,#232b3e 80%,#2b375d 100%)",
                                          borderRadius: 19,
                                          boxShadow: "0 2px 13px #0a1834a2",
                                          padding: "17px 16px",
                                          display: "flex",
                                          flexDirection: "column",
                                          alignItems: "flex-start",
                                          gap: 7,
                                          minHeight: 80,
                                          transition: "all .17s",
                                       }}
                                    >
                                       <span
                                          style={{
                                             fontWeight: 700,
                                             fontSize: 16,
                                             color: "#6fc2fc",
                                             display: "flex",
                                             alignItems: "center",
                                             gap: 8,
                                          }}
                                       >
                                          <i className={card.icon} style={{ fontSize: 19, color: "#42bdfc" }} />{" "}
                                          {card.label}
                                       </span>
                                       <span
                                          style={{
                                             fontWeight: 800,
                                             fontSize: 18,
                                             color: "#e3f2fd",
                                             wordBreak: "break-all",
                                          }}
                                       >
                                          {card.value || "N/A"}
                                       </span>
                                    </div>
                                 ))}
                              </div>
                              {/* Séparateur glass/dark */}
                              <div
                                 style={{
                                    height: 2,
                                    borderRadius: 2,
                                    background: "linear-gradient(90deg,#24c4c7 0%,#232b3e 90%)",
                                    margin: "8px 0 15px 0",
                                 }}
                              />
                              {/* Bloc contact/dashboard */}
                              <div
                                 style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: 28,
                                    background: "linear-gradient(120deg,#232b3e 65%,#25304d 100%)",
                                    borderRadius: 13,
                                    boxShadow: "0 1.5px 9px #12345211",
                                    padding: "16px 13px",
                                 }}
                              >
                                 <div
                                    style={{
                                       display: "flex",
                                       alignItems: "center",
                                       gap: 7,
                                       color: "#4cd6ff",
                                       fontWeight: 700,
                                    }}
                                 >
                                    <i className="pi pi-phone" style={{ fontSize: 16 }} />{" "}
                                    {popupVehicleInfo.data.chauffeur?.NUMERO_TELEPHONE || "N/A"}
                                 </div>
                                 <div
                                    style={{
                                       display: "flex",
                                       alignItems: "center",
                                       gap: 7,
                                       color: "#4cd6ff",
                                       fontWeight: 700,
                                    }}
                                 >
                                    <i className="pi pi-home" style={{ fontSize: 16 }} />{" "}
                                    {popupVehicleInfo.data.chauffeur?.ADRESSE_PHYSIQUE || "N/A"}
                                 </div>
                              </div>
                           </div>
                        </Popup>
                     )}

                     {popupInfo && (
                        <Popup
                           longitude={popupInfo.lngLat.lng}
                           latitude={popupInfo.lngLat.lat}
                           anchor="bottom"
                           onClose={() => setPopupInfo(null)}
                           closeButton={true}
                           closeOnClick={true}
                           className="custom-popup"
                           style={{
                              padding: 0,
                              border: "none",
                              borderRadius: 24,
                              background: "rgba(255,255,255,0.86)",
                              backdropFilter: "blur(10px)",
                              minWidth: 260,
                              maxWidth: 340,
                              boxShadow: "0 12px 36px 0 #1869c72a, 0 2px 8px 0 #a3afd31a",
                              fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
                              animation: "fadeInPop 0.32s cubic-bezier(.57,.12,.23,1.44)",
                           }}
                        >
                           <div
                              style={{
                                 padding: "24px 26px",
                                 display: "flex",
                                 flexDirection: "column",
                                 alignItems: "stretch",
                                 gap: 10,
                                 minWidth: 0,
                              }}
                           >
                              <h3
                                 style={{
                                    margin: 0,
                                    fontWeight: 900,
                                    fontSize: 21,
                                    color: "#1869c7",
                                    letterSpacing: ".03em",
                                    marginBottom: 8,
                                    textShadow: "0 2px 8px #b7cefa25",
                                 }}
                              >
                                 <i
                                    className="pi pi-layer-group"
                                    style={{ color: "#3fc4ff", fontSize: 22, marginRight: 8 }}
                                 />
                                 {popupInfo.feature.properties.name}
                              </h3>

                              {areaInfo && (
                                 <>
                                    <div
                                       style={{
                                          display: "flex",
                                          alignItems: "center",
                                          borderRadius: 14,
                                          background: "#e3f3fc",
                                          color: "#1869c7",
                                          fontWeight: 700,
                                          padding: "7px 14px",
                                          fontSize: 15,
                                          marginBottom: 1,
                                       }}
                                    >
                                       <i
                                          className="pi pi-ruler"
                                          style={{ fontSize: 16, color: "#18a3db", marginRight: 8 }}
                                       />
                                       Surface
                                       <span style={{ marginLeft: "auto", fontWeight: 900 }}>
                                          {areaInfo.squareMeters} m²
                                       </span>
                                    </div>
                                    <div
                                       style={{
                                          display: "flex",
                                          alignItems: "center",
                                          borderRadius: 14,
                                          background: "#eafaf1",
                                          color: "#28a745",
                                          fontWeight: 700,
                                          padding: "7px 14px",
                                          fontSize: 15,
                                          marginBottom: 1,
                                       }}
                                    >
                                       <i
                                          className="pi pi-chart-line"
                                          style={{ fontSize: 16, color: "#20c185", marginRight: 8 }}
                                       />
                                       Périmètre
                                       <span style={{ marginLeft: "auto", fontWeight: 900 }}>
                                          {areaInfo.perimeterKm} km
                                       </span>
                                    </div>
                                    <div
                                       style={{
                                          display: "flex",
                                          alignItems: "center",
                                          borderRadius: 14,
                                          background: "#fdeeed",
                                          color: "#c43434",
                                          fontWeight: 700,
                                          padding: "7px 14px",
                                          fontSize: 15,
                                       }}
                                    >
                                       <i
                                          className="pi pi-map-marker"
                                          style={{ fontSize: 17, color: "#ff578b", marginRight: 8 }}
                                       />
                                       Coordonnées
                                       <span
                                          style={{
                                             marginLeft: 8,
                                             fontWeight: 800,
                                             fontSize: 15,
                                             letterSpacing: ".04em",
                                          }}
                                       >
                                          {popupInfo.lngLat.lng.toFixed(5)} / {popupInfo.lngLat.lat.toFixed(5)}
                                       </span>
                                       <CopyButton
                                          value={`${popupInfo.lngLat.lng},${popupInfo.lngLat.lat}`}
                                          accent="#c43434"
                                          size={18}
                                       />
                                    </div>
                                 </>
                              )}
                           </div>
                        </Popup>
                     )}
                  </Map>
               ) : (
                  <div
                     style={{
                        padding: 38,
                        textAlign: "center",
                        fontStyle: "italic",
                        color: "#1869c7",
                        opacity: 0.85,
                     }}
                  >
                     Chargement de la zone...
                  </div>
               )}
            </div>
         </div>
      </Dialog>
   )
}
