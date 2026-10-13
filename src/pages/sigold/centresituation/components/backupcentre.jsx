import {
   Map,
   Marker,
   NavigationControl,
   FullscreenControl,
   GeolocateControl,
   AttributionControl,
   ScaleControl,
   Popup,
} from "react-map-gl/mapbox"
import "mapbox-gl/dist/mapbox-gl.css"
import { useEffect, useRef, useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import car from "../../../../public/images/transport2.png"
import { Image } from "primereact/image"
import fuel from "../../../../public/images/gas-pump.png"
import speed from "../../../../public/images/speed.png"
import distance from "../../../../public/images/distance.png"
import SideCentreSituation from "./components/SideCentresituation"
import DetailTrajetVoiture from "./components/DetailTrajetvoiture"
import { useCallback } from "react"
export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

export default function TrackingCourseCorrige() {
   const mapRef = useRef(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v12",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })
   const [latestPositions, setLatestPositions] = useState(() => {
      const stored = localStorage.getItem("latestPositions")
      return stored ? JSON.parse(stored) : {}
   })
   console.log(latestPositions, "les donneeee")
   const [popupData, setPopupData] = useState(null)
   const [vehicleImages, setVehicleImages] = useState({})
   
   const isValidCoordinate = (value) => !isNaN(value) && value !== 0 && Math.abs(value) <= 180
   const reverseGeocode = async (longitude, latitude) => {
      try {
         const res = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}`,
         )
         const data = await res.json()
         return data.features?.[0]?.place_name || "Adresse non trouvée"
      } catch {
         return "Erreur de géocodage"
      }
   }
   const [showDetail, setShowDetail] = useState(false)
   const showPopup = async (record) => {
      const address = await reverseGeocode(record.longitude, record.latitude)
      setPopupData({ ...record, address })
   }
   const [newdata, setNewdata] = useState()
   useEffect(() => {
      const socket = new WebSocket("wss://apps.livraison.bi:2355")
      socket.onopen = () => console.log("✅ WebSocket connecté")
      socket.onclose = () => console.log("❌ WebSocket déconnecté")
      socket.onerror = (e) => console.error("🚨 WebSocket error:", e)

      socket.onmessage = async (event) => {
         try {
            const data = JSON.parse(event.data)
            const { imei, gps, ioElements } = data
            const ignition = ioElements?.[0]?.value
            setNewdata(gps)
            if (!isValidCoordinate(gps.latitude) || !isValidCoordinate(gps.longitude)) return

            setLatestPositions((prev) => {
               const allData = { ...prev }
               // Stockage du trajet dans vehiculeTrajets
               const trajets = JSON.parse(localStorage.getItem("vehiculeTrajets") || "{}")
               if (!trajets[imei]) trajets[imei] = []
               trajets[imei].push({ ...gps, timestamp: Date.now(), ignition })

               // Détection ignition 1 → 0
               const prevIgnition = allData[imei]?.ioElements?.[0]?.value
               if (prevIgnition === 1 && ignition === 0) {
                  console.log(`🛑 Ignition OFF détectée pour ${imei}`)

                  const trajet = trajets[imei] || []

                  if (trajet.length > 0) {
                     fetchApi("/admin/tracking/create", {
                        method: "POST",
                        body: JSON.stringify({
                           imei,
                           route: trajet,
                        }),
                        headers: {
                           'Content-Type': 'application/json', // Assurez-vous d'ajouter cet en-tête
                       }
                     })
                        .then(() => {
                           console.log(`✅ Trajet de ${imei} enregistré`)
                           delete trajets[imei]
                           localStorage.setItem("vehiculeTrajets", JSON.stringify(trajets))
                        })
                        .catch((err) => {
                           console.error("❌ Erreur d'insertion:", err.message)
                        })
                  }
               }

               // Mise à jour
               allData[imei] = data
               localStorage.setItem("latestPositions", JSON.stringify(allData))
               localStorage.setItem("vehiculeTrajets", JSON.stringify(trajets))
               return allData
            })
            // Récupérer l'image du véhicule
            // if (!vehicleImages[imei]) {
            //    const vehicleData = await fetchApi(`/admin/vehicule/bycode/${imei}`) // Remplacer par l'API appropriée
            //    const vehicleImage = vehicleData.result.data[0]?.PHOTO // Assurez-vous que l'image est dans la réponse
            //    // setVehicleImages((prev) => ({ ...prev, [imei]: vehicleImage }))
            //    if (vehicleImage) {
            //       const response = await fetch(vehicleImage); // Récupérer l'image
            //       const blob = await response.blob(); // Convertir en blob
            //       const reader = new FileReader();
         
            //       reader.onloadend = () => {
            //          const base64Image = reader.result; // Image en Base64
            //          localStorage.setItem(`vehicleImage_${imei}`, base64Image); // Stockage dans le local storage
            //          setVehicleImages((prev) => ({ ...prev, [imei]: base64Image })); // Mettre à jour l'état avec l'image en Base64
            //       };
         
            //       reader.readAsDataURL(blob); // Lire le blob en tant qu'URL de données
            //    }
            // }
         } catch (err) {
            console.error("Erreur parsing WebSocket:", err)
         }
      }

      return () => socket.close()
   }, [])
   const [utilisateur, setUtilisateur] = useState([])
   const [chauffeur, setChauffeur] = useState([])
   const [routeData, setRouteData] = useState([])
   const [loading, setLoading] = useState(false)

   const fetchmarque = useCallback(async (id) => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule/bycode/${id}`
         let url = baseurl

         const res = await fetchApi(url)
         setUtilisateur(res.result.data)
         setChauffeur(res.result.chauffeurs.rows)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])
   // const loadRouteDataFromLocalStorage = (imei) => {
   //    const vehicleData = await fetchApi(`/admin/t/gethisto`) 

   //    if (storedData) {
   //       const allRoutes = JSON.parse(storedData)
   //       const vehicleRoutes = allRoutes[imei] || [] // Récupérer les données pour cet IMEI
   //       setRouteData(vehicleRoutes)
   //    }
   // }
   const loadRouteDataByIMEI = async (imei) => {
      try {
          const response = await fetchApi(`/admin/tracking/gethisto?imei=${imei}`); // Envoyer uniquement l'IMEI
  
          if (response.statusCode === 200) {
              const allRoutes = response.result.data;
              const filteredRoutes = allRoutes.map(route => JSON.parse(route.data_json).route).flat(); // Extraire les trajets à partir du JSON
  
              setRouteData(filteredRoutes); // Mettre à jour l'état avec les données filtrées
              console.log("Données de suivi récupérées :", filteredRoutes);
          } else {
              console.error("Erreur lors de la récupération des données :", response.message);
          }
      } catch (error) {
          console.error("Erreur lors de l'appel de l'API :", error);
      }
  };
  
   return (
      <div className="main_content d-flex" style={{ height: "100vh" }}>
         <div className="d-flex w-full flex-column" style={{ height: "100%" }}>
            {showDetail ? (
               <DetailTrajetVoiture utilisateur={utilisateur} chauffeur={chauffeur} data={routeData} />
            ) : (
               <SideCentreSituation />
            )}
            <Map
               ref={mapRef}
               mapboxAccessToken={MAPBOX_TOKEN}
               initialViewState={{
                  longitude: 29.3801993,
                  latitude: -3.3870279,
                  zoom: 12,
               }}
               mapStyle={mapStyle.style}
               style={{ width: "100%", height: "100%" }}
            >
               <AttributionControl />
               <GeolocateControl />
               <NavigationControl />
               <FullscreenControl />
               <ScaleControl />
               
                  {Object.values(latestPositions).map((vehicle) => {
                     const record = vehicle // Ici, vehicle est déjà l'objet de données
                     const { gps, imei } = record // Déstructuration pour obtenir les données GPS
   
                     // Vérifiez si les coordonnées sont valides
                     if (!isValidCoordinate(gps.latitude) || !isValidCoordinate(gps.longitude)) return null
   
                     const borderColor = record.ioElements[0].value === 1 ? "green" : "red" // Exemple d'utilisation d'un état d'allumage
   
                     return (
                        <Marker
                           key={imei}
                           longitude={gps.longitude}
                           latitude={gps.latitude}
                           style={{ cursor: "pointer" }}
                           onClick={() => {
                              showPopup(gps) // Afficher le popup avec les données GPS
                              setShowDetail(true)
                              fetchmarque(imei) // Appeler la fonction pour obtenir les détails
                              loadRouteDataByIMEI(imei);
                           }}
                        >
                           <div
                              style={{
                                 width: 40,
                                 height: 40,
                                 borderRadius: "50%",
                                 border: `4px solid ${borderColor}`,
                                 display: "flex",
                                 alignItems: "center",
                                 justifyContent: "center",
                                 boxShadow: `0 0 10px ${borderColor}`,
                                 transform: "rotate(12deg)",
                                 transition: "transform 0.53s ease, border 0.3s ease",
                              }}
                           >
                           
                        <img
                           // src={vehicleImages[imei] || car} // Utiliser l'image du véhicule ou une image par défaut
                           src={localStorage.getItem(`vehicleImage_${imei}`) || car}
                           alt="car"
                           style={{
                              width: 30,
                              height: 30,
                              borderRadius: "50%",
                              border: "2px solid green",
                           }}
                        />
                    
                           </div>
                        </Marker>
                     )
                  })}
               {/* {newdata && vehicleImages
                  ? Object.values(latestPositions).map((vehicle) => {
                       const record = vehicle // Ici, vehicle est déjà l'objet de données
                       const { gps, imei } = record // Déstructuration pour obtenir les données GPS

                       // Vérifiez si les coordonnées sont valides
                       if (!isValidCoordinate(gps.latitude) || !isValidCoordinate(gps.longitude)) return null

                       const borderColor = record.ioElements[0].value === 1 ? "green" : "red" // Exemple d'utilisation d'un état d'allumage

                       return (
                          <Marker
                             key={imei}
                             longitude={gps.longitude}
                             latitude={gps.latitude}
                             style={{ cursor: "pointer" }}
                             onClick={() => {
                                showPopup(gps) // Afficher le popup avec les données GPS
                                setShowDetail(true)
                                fetchmarque(imei) // Appeler la fonction pour obtenir les détails
                                loadRouteDataFromLocalStorage(imei)
                             }}
                          >
                             <div
                                style={{
                                   width: 40,
                                   height: 40,
                                   borderRadius: "50%",
                                   border: `4px solid ${borderColor}`,
                                   display: "flex",
                                   alignItems: "center",
                                   justifyContent: "center",
                                   boxShadow: `0 0 10px ${borderColor}`,
                                   transform: "rotate(12deg)",
                                   transition: "transform 0.53s ease, border 0.3s ease",
                                }}
                             >
                                <img
                                   src={vehicleImages[imei] || car} // Utiliser l'image du véhicule ou une image par défaut
                                   alt="car"
                                   style={{
                                      width: 30,
                                      height: 30,
                                      borderRadius: "50%",
                                      border: "2px solid green",
                                   }}
                                />
                             </div>
                          </Marker>
                       )
                    })
                  : null} */}
               {popupData && (
                  <Popup
                     longitude={popupData.longitude}
                     latitude={popupData.latitude}
                     onClose={() => {
                        setPopupData(null)
                        setShowDetail(false)
                     }}
                     anchor="top"
                     style={{ borderRadius: 14, width: 300 }}
                  >
                     <div className="ml-1  d-flex " style={{ border: "1px solid white", height: 23, marginBottom: 50 }}>
                        <Image
                           src={utilisateur ? utilisateur[0]?.PHOTO : ""}
                           alt="Image"
                           className="mt-1 mb-4  "
                           imageClassName=" rounded-5 object-fit-cover"
                           imageStyle={{ width: "50px", height: "50px" }}
                           style={{ width: "50px", height: "50px" }}
                           preview
                        />
                        <div className="mb-5">
                           <div className="ml-2" style={{ fontSize: 14, fontWeight: "bold" }}>
                              {utilisateur ? utilisateur[0]?.marques?.DESC_MARQUE : ""}-{" "}
                              {utilisateur ? utilisateur[0]?.modele?.DESC_MODELE : ""}
                           </div>
                           <div className="ml-1">
                              <i className="pi pi-ticket"></i> {utilisateur ? utilisateur[0]?.PLAQUE : ""}
                           </div>
                        </div>
                     </div>{" "}
                     <hr />
                     {/* <div className=" mb-3" style={{ width: '100%', height: 1, background: '#ddd',marginTop:9 }}>.</div> */}
                     <div
                        className="container mt-2 mb-2"
                        style={{ minWidth: "200px", borderRadius: 14, marginTop: 220 }}
                     >
                        <div className="d-flex">
                           <i className="pi pi-map-marker"></i>
                           <div style={{ fontSize: 13, marginBottom: "6px" }}>{popupData.address}</div>
                        </div>
                     </div>
                     <div style={{ width: "100%", height: 1, background: "#ddd" }}>.</div>
                     <div className="d-flex ml-3  mt-2 mb-2">
                        <div>
                           <div>
                              <img src={speed} style={{ width: 16, height: 16, fontWeight: "bold" }} /> Vitesse
                           </div>
                           <div>{popupData.speed} km/h</div>
                        </div>

                        <div className="ml-4">
                           <div>
                              <img src={fuel} style={{ width: 16, height: 16, fontWeight: "bold" }} /> Carburant
                           </div>
                           <div> 10 Littres </div>
                        </div>
                        <div className="ml-4">
                           <div>
                              <img src={distance} style={{ width: 16, height: 16, fontWeight: "bold" }} /> Distance
                           </div>
                           <div>{popupData.speed} km</div>
                        </div>
                     </div>
                     <div className="mb-3" style={{ width: "100%", height: 1, background: "#ddd" }}>
                        .
                     </div>
                  </Popup>
               )}
            </Map>
         </div>
      </div>
   )
}
