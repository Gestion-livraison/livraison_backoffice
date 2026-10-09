import { useState, useEffect } from "react"
import DetailPartrajet from "./DetailPartrajet"
import user from "../../../../../public/images/user.webp"
import React from "react"
export default function Alltrajetcomponent({ truckingcar }) {
   console.log(truckingcar, "les donneeessss")
   const [showDetaildata, setShowDetaildata] = useState()
   const [showDetail, setShowDetail] = useState(false)
   const [detaibyimei, setDetailbyimei] = useState(false)
   const [restTimes, setRestTimes] = useState([])

   const showdetailtrajetdata = (data) => {
      setShowDetaildata(data)
   }

   const showmodaltrajep = () => {
      setShowDetail(true)
      setDetailbyimei(true)
   }

   // Fonction pour calculer les temps de repos entre les trajets
   useEffect(() => {
      if (truckingcar && truckingcar.length > 1) {
         const calculatedRestTimes = []

         for (let i = 0; i < truckingcar.length - 1; i++) {
            const currentRoute = truckingcar[i]?.fileData?.route || []
            const nextRoute = truckingcar[i + 1]?.fileData?.route || []

            if (currentRoute.length > 0 && nextRoute.length > 0) {
               // On suppose que le temps est disponible dans la propriété "time" ou "timestamp"
               // Si ce n'est pas le cas, ajustez ces lignes en fonction de votre structure de données
               const currentRouteEndTime = new Date(
                  currentRoute[currentRoute.length - 1].time ||
                     currentRoute[currentRoute.length - 1].timestamp ||
                     currentRoute[currentRoute.length - 1].dateTime,
               )

               const nextRouteStartTime = new Date(nextRoute[0].time || nextRoute[0].timestamp || nextRoute[0].dateTime)

               // Calculer la différence en millisecondes
               if (currentRouteEndTime && nextRouteStartTime) {
                  const restTime = nextRouteStartTime - currentRouteEndTime
                  calculatedRestTimes[i] = restTime > 0 ? restTime : null
               } else {
                  calculatedRestTimes[i] = null
               }
            } else {
               calculatedRestTimes[i] = null
            }
         }

         setRestTimes(calculatedRestTimes)
      }
   }, [truckingcar])

   // Format du temps de repos en heures, minutes et secondes
   const formatRestTime = (milliseconds) => {
      if (!milliseconds) return "Pas de données"

      const seconds = Math.floor(milliseconds / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)

      const remainingMinutes = minutes % 60
      const remainingSeconds = seconds % 60

      const formattedHours = hours > 0 ? `${hours}h ` : ""
      const formattedMinutes = remainingMinutes > 0 ? `${remainingMinutes}m ` : ""
      const formattedSeconds = `${remainingSeconds}s`

      return `${formattedHours}${formattedMinutes}${formattedSeconds}`
   }

   return (
      <>
         <div
            className="container mt-3"
            style={{
               border: "1px solid #ddd",
               width: "100%",
               borderRadius: 8,
               padding: "15px",
               maxHeight: "400px",
               overflowY: "auto",
            }}
            onClick={() => {
               showmodaltrajep()
            }}
         >
            {truckingcar?.map((chauf, item) => {
               // Obtenir les points de départ et d'arrivée pour les coordonnées
               const routePoints = chauf?.fileData?.route || []
               const startPoint = routePoints.length > 0 ? routePoints[0] : null
               const endPoint = routePoints.length > 0 ? routePoints[routePoints.length - 1] : null

               return (
                  <React.Fragment key={item}>
                     <div
                        className="ml-3 mb-3"
                        style={{
                           border: "1px solid #ddd",
                           borderRadius: 6,
                           backgroundColor: "#f9f9f9",
                           padding: "10px",
                           boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                           display: "flex",
                           flexDirection: "column",
                           cursor: "pointer",
                        }}
                     >
                        <div className="d-flex align-items-center">
                           <img
                              src={user}
                              className="rounded-circle"
                              style={{ width: "40px", height: "40px" }}
                              alt="User"
                           />
                           <div
                              className="ml-2"
                              onClick={(e) => {
                                 e.stopPropagation()
                                 showdetailtrajetdata(chauf?.fileData?.route)
                              }}
                           >
                              <div style={{ fontSize: "15px", color: "#333" }}>
                                 {chauf?.chauffeurs?.rows[0]?.chauffeur?.NOM}{" "}
                                 {chauf?.chauffeurs?.rows[0]?.chauffeur?.PRENOM}
                              </div>
                              <div className="text-muted" style={{ fontSize: "12px" }}>
                                 {/* 9:00 AM - 12:30 PM */}
                              </div>
                           </div>
                           <div className="ml-auto d-flex align-items-center">
                              <i className="pi pi-phone mt-2" style={{ fontSize: "1rem" }}></i>
                              <i className="pi pi-compass ml-3" style={{ fontSize: "1rem" }}></i>
                           </div>
                        </div>

                        <div className="d-flex align-items-center mt-2">
                           <i className="pi pi-car ml-5"></i>
                           <div className="ml-2">
                              <span style={{ fontSize: "14px" }}>
                                 {chauf?.vehicule?.marques?.DESC_MARQUE}-{chauf?.vehicule?.modele?.DESC_MODELE}
                              </span>
                              <div className="text-muted" style={{ fontSize: "12px" }}>
                                 {chauf?.vehicule?.KILOMETRAGE} km
                              </div>
                           </div>
                        </div>
                     </div>

                     {item > 0 && (
                        <div
                           className="mt-3 p-2 container mb-3"
                           style={{ backgroundColor: "#e8f4fc", borderRadius: "4px" }}
                        >
                           <div className="d-flex align-items-center">
                              <i className="pi pi-clock text-primary mr-2" style={{ fontSize: "1rem" }}></i>
                              <div style={{ fontSize: "13px", fontWeight: "500" }}>Temps de repos </div>
                              <div
                                 className="ml-2"
                                 style={{
                                    fontSize: "13px",
                                    fontWeight: "600",
                                    color: restTimes[item - 1] && restTimes[item - 1] > 0 ? "#28a745" : "#6c757d",
                                 }}
                              >
                                 {restTimes[item - 1] ? formatRestTime(restTimes[item - 1]) : "Pas de données"}
                              </div>
                           </div>
                        </div>
                     )}
                  </React.Fragment>
               )
            })}
         </div>

         {showDetail && (
            <DetailPartrajet
               routeData={showDetaildata}
               setShowDetail={setShowDetail}
               showDetail={showDetail}
               detaibyimei={detaibyimei}
            />
         )}
      </>
   )
}
