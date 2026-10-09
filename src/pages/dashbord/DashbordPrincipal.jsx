import { useState, useEffect, useRef } from "react"
import HighchartsReact from "highcharts-react-official"
import * as Highcharts from "highcharts"
import _ from "lodash"
import moment from "moment"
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
import { Card } from "primereact/card"

export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

export default function DashboardPrincipal({ truckingcar }) {
   const [dailyData, setDailyData] = useState([])
   const [lastPosition, setLastPosition] = useState(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v8",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })
   const mapRef = useRef(null)

   // Mettre à jour la dernière position quand truckingcar change
   useEffect(() => {
      if (!truckingcar || truckingcar.length === 0) {
         console.log("Aucune donnée truckingcar disponible")
         return
      }

      // Prendre le dernier élément du tableau (les données les plus récentes)
      const latestData = truckingcar[truckingcar.length - 1]

      if (latestData.latitude && latestData.longitude) {
         console.log("Nouvelles coordonnées reçues:", latestData)
         setLastPosition({
            longitude: latestData.longitude,
            latitude: latestData.latitude,
            speed: latestData.speed || 0,
            timestamp: latestData.timestamp || new Date().toISOString(),
         })

         // Filtrer les courses d'aujourd'hui
         const today = moment().format("YYYY-MM-DD")
         const todayCourses = truckingcar.filter((item) => {
            const courseDate = item.TRIP_START
               ? moment(item.TRIP_START).format("YYYY-MM-DD")
               : item.fileData?.features?.[0]?.properties?.timestamp
                 ? moment(item.fileData.features[0].properties.timestamp).format("YYYY-MM-DD")
                 : null
            return courseDate === today
         })

         // Grouper par heure
         const byHour = _.groupBy(todayCourses, (item) => {
            const timestamp = item.TRIP_START ? item.TRIP_START : item.fileData?.features?.[0]?.properties?.timestamp
            return timestamp ? moment(timestamp).format("HH") + "h" : "Inconnu"
         })

         // Créer un tableau pour toutes les heures de la journée (00h à 23h)
         const hoursData = Array.from({ length: 24 }, (_, i) => {
            const hour = i.toString().padStart(2, "0") + "h"
            return {
               hour,
               count: byHour[hour]?.length || 0,
            }
         })

         setDailyData(hoursData)
      }
   }, [truckingcar])

   const dailyChartOptions = {
      chart: {
         type: "column",
         marginTop: 50,
         height: 300,
      },
      title: {
         text: "Courses aujourd'hui par heure",
         align: "left",
      },
      xAxis: {
         categories: dailyData.map((d) => d.hour),
         title: {
            text: "Heure",
         },
      },
      yAxis: {
         title: {
            text: "Nombre de courses",
         },
         min: 0,
         allowDecimals: false,
      },
      tooltip: {
         formatter: function () {
            return `<b>${this.x}</b><br/>${this.y} ${this.y === 1 ? "course" : "courses"}`
         },
      },
      plotOptions: {
         column: {
            pointPadding: 0.2,
            borderWidth: 0,
            color: "#1e88e5",
         },
      },
      series: [
         {
            name: "Courses",
            data: dailyData.map((d) => d.count),
            showInLegend: false,
         },
      ],
      credits: {
         enabled: false,
      },
   }

   return (
      <div className="dashboard-container">
         <div className="bg-white mb-5 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4"></h2>

            <div className="row">
               <div className="col-md-9" style={{ height: "400px", position: "relative" }}>
                  <Map
                     initialViewState={{
                        longitude: lastPosition ? lastPosition.longitude : 29.3801993,
                        latitude: lastPosition ? lastPosition.latitude : -3.3870279,
                        zoom: 12,
                        pitch: 45,
                     }}
                     projection={"globe"}
                     mapStyle={mapStyle.style}
                     mapboxAccessToken={MAPBOX_TOKEN}
                     ref={mapRef}
                     style={{ width: "100%", height: "100%", borderRadius: "8px" }}
                  >
                     {/* Afficher le marker si on a une position */}
                     {lastPosition && (
                        <Marker longitude={lastPosition.longitude} latitude={lastPosition.latitude} anchor="bottom">
                           <div className="vehicle-marker">
                              <div className="vehicle-icon">
                                 <i className="pi pi-car" style={{ fontSize: "1.5rem", color: "#2E86DE" }}></i>
                              </div>
                              <div className="vehicle-speed">{lastPosition.speed} km/h</div>
                           </div>
                        </Marker>
                     )}

                     <AttributionControl compact={true} />
                     <GeolocateControl position="top-left" />
                     <NavigationControl position="top-left" />
                     <FullscreenControl position="top-left" />
                     <ScaleControl position="bottom-right" />
                  </Map>
               </div>

               {/* <div className="col-md-3">
            <Card className="shadow-none border" style={{
              background: 'linear-gradient(135deg, #f9fafaff, #ffffffff)',
              borderRadius: 10
            }}>
              <div className="p-3">
                <h3 className="text-lg font-semibold mb-2">Position actuelle</h3>
                {lastPosition ? (
                  <div>
                    <p><strong>Latitude:</strong> {lastPosition.latitude.toFixed(6)}</p>
                    <p><strong>Longitude:</strong> {lastPosition.longitude.toFixed(6)}</p>
                    <p><strong>Vitesse:</strong> {lastPosition.speed} km/h</p>
                    <p><strong>Dernière mise à jour:</strong> {moment(lastPosition.timestamp).format('HH:mm:ss')}</p>
                  </div>
                ) : (
                  <p>Aucune position disponible</p>
                )}
              </div>
            </Card>
            
           
          </div> */}
               <div className="col-md-3">
                  <h6>Activité aujourd'hui</h6>
                  <Card
                     className="shadow-none border"
                     style={{
                        background: "linear-gradient(135deg, #f9fafaff, #ffffffff)",
                        borderRadius: 10,
                     }}
                  ></Card>
               </div>
            </div>
         </div>

         <style jsx>{`
            .vehicle-marker {
               display: flex;
               flex-direction: column;
               align-items: center;
            }

            .vehicle-icon {
               background: white;
               border-radius: 50%;
               width: 40px;
               height: 40px;
               display: flex;
               justify-content: center;
               align-items: center;
               box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
               border: 2px solid #2e86de;
            }

            .vehicle-speed {
               background: #2e86de;
               color: white;
               padding: 2px 6px;
               border-radius: 10px;
               font-size: 0.7rem;
               margin-top: 4px;
               font-weight: bold;
            }

            .row {
               display: flex;
               margin: 0 -15px;
            }

            .col-md-9 {
               flex: 0 0 75%;
               max-width: 75%;
               padding: 0 15px;
            }

            .col-md-3 {
               flex: 0 0 25%;
               max-width: 25%;
               padding: 0 15px;
            }

            @media (max-width: 768px) {
               .row {
                  flex-direction: column;
               }

               .col-md-9,
               .col-md-3 {
                  flex: 0 0 100%;
                  max-width: 100%;
               }

               .col-md-9 {
                  height: 300px !important;
                  margin-bottom: 15px;
               }
            }
         `}</style>
      </div>
   )
}
