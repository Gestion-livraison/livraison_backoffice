import cars12 from "../../../../../public/images/icons_wasili-04.webp"
import distance from "../../../../../public/images/distance.png"
import { Skeleton } from "primereact/skeleton"
import { InputText } from "primereact/inputtext"
import { Menu } from "primereact/menu"
import { useCallback, useEffect, useRef, useState } from "react"
import { Dropdown } from "primereact/dropdown"
import fetchApi from "../../../../helpers/fetchApi"
import DetailProprietaire from "./DetailProprietaire"
import DetailCarmap from "./DetailCarmap"
import DetailChauffeur from "./DetailChauffeur"
import DetailPartrajet from "./DetailPartrajet"
import { Image } from "primereact/image"
export default function SideCentreSituation() {
   const menuFiltre = useRef(null)
   const [provinces, setProvince] = useState([])
   const [chauffeur, setChauffeur] = useState([])
   const [typeproprio, setTypeproprio] = useState([])
   const [loading, setLoading] = useState(false)
   const [selectedProvince, setSelectedProvince] = useState(null)
   const [selectedChauffeur, setSelectedChauffeur] = useState(null)
   const [selectedTypeProprio, setSelectedTypeProprio] = useState(null)
   const [proprietaire, setProprietaire] = useState()
   const [chauffeurs, setChauffeurs] = useState()
   const [vehivcule, setVehicule] = useState()

   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/proprietaire?`
         let url = baseurl

         const res = await fetchApi(url)
         setProprietaire(res.result.data)
         setProvince(
            res.result.data.map((st) => {
               return {
                  name: st.NOM_PROPRIETAIRE + " " + st.PRENOM_PROPRIETAIRE,
                  code: st.PROPRIETAIRE_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fetchchauffeur = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/chauffeur?`
         let url = baseurl

         const res = await fetchApi(url)
         setChauffeurs(res.result.data)
         setChauffeur(
            res.result.data.map((st) => {
               return {
                  name: st.NOM + " " + st.PRENOM,
                  code: st.CHAUFFEUR_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fetchtypeproprio = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/type_proprio?`
         let url = baseurl
         const res = await fetchApi(url)
         setTypeproprio(
            res.result.data.map((st) => {
               return {
                  name: st.DESC_TYPE_PROPRIETAIRE,
                  code: st.TYPE_PROPRIETAIRE_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fetchvehicule = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule?`
         let url = baseurl
         const res = await fetchApi(url)
         setVehicule(res.result.data)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const [truckingcar, setTrucking] = useState()
   // console.log(truckingcar, "tous")
   const [truckingcarvh, setTruckingveh] = useState()
   const [truckingchauff, setTruckingchauff] = useState()
   const fetchalltrucking = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/tracking/alltruck?`
         let url = baseurl
         const res = await fetchApi(url)
         setTrucking(res.result)
         setTruckingveh(res.result.chauff.rows)
         setTruckingchauff(res?.result?.vehiculesCorrespondants)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchalltrucking()
      fetchproprietaire()
      fetchchauffeur()
      fetchtypeproprio()
      fetchvehicule()
   }, [])

   async function handleselectedProvince(e) {
      e.stopPropagation()
      if (e.value) {
         setSelectedProvince(e.value)
         setlazyState((state) => ({
            ...state,
            proprietaire: e.value.code, // Assurez-vous que c'est le bon champ
         }))
      } else {
         setSelectedProvince(null)
         setlazyState((state) => ({
            ...state,
            province: "",
            chauffeurs: "",
            typeproprio: "",
         }))
      }
   }

   async function handleselectedchauffeur(e) {
      e.stopPropagation()
      if (e.value) {
         setSelectedChauffeur(e.value)
         setlazyState((state) => ({
            ...state,
            chauffeurs: e.value.code, // Ajoutez ceci si nécessaire
         }))
      } else {
         setSelectedProvince(null)
         setlazyState((state) => ({
            ...state,
            province: "",
            chauffeurs: "",
            typeproprio: "",
         }))
      }
   }

   async function handleselectedtyproprio(e) {
      e.stopPropagation()
      setSelectedTypeProprio(e.value)
      if (e.value) {
         setlazyState((state) => ({
            ...state,
            typeproprio: e.value.code, // Ajoutez ceci si nécessaire
         }))
      } else {
         setSelectedTypeProprio(null)
         setlazyState({
            search: "",
            proprietaire: "",
            chauffeurs: "",
         })
      }
   }
   const [lazyState, setlazyState] = useState({
      search: "",
      proprietaire: "",
      chauffeurs: "",
   })
   useEffect(() => {
      const fetchData = async () => {
         try {
            setLoading(true)
            const params = new URLSearchParams(lazyState).toString()
            const proprio = await fetchApi("/admin/proprietaire?" + params)
            const chauffeurs = await fetchApi("/admin/chauffeur?" + params)
            const typeproprio = await fetchApi("/admin/type_proprio?" + params)
            const vehicless = await fetchApi("/admin/vehicule?" + params)
            setVehicule(vehicless.result.data)
            setProprietaire(proprio.result.data)
            setChauffeurs(chauffeurs.result.data)
            setTypeproprio(typeproprio.result.data)
         } catch (error) {
            console.log(error)
         } finally {
            setLoading(false)
         }
      }

      fetchData()
   }, [lazyState])

   const items = [
      {
         template: () => (
            <div className="row mx-1 px-1">
               <div className="  col-md-12 mt-2">
                  <Dropdown
                     value={selectedProvince}
                     onChange={(e) => {
                        handleselectedProvince(e)
                     }}
                     options={provinces}
                     filter
                     filterBy="name"
                     optionLabel="name"
                     placeholder="Proprietaire"
                     // style={{ minWidth: "10rem", borderRadius: "10px" }}
                     className="w-full"
                     showClear
                  />
               </div>
               <div className="mt-2 col-md-12">
                  <Dropdown
                     value={selectedChauffeur}
                     onChange={(e) => {
                        handleselectedchauffeur(e)
                     }}
                     options={chauffeur}
                     filter
                     filterBy="name"
                     optionLabel="name"
                     placeholder="Chauffeur"
                     // style={{ minWidth: "10rem", borderRadius: "10px" }}
                     className="w-100"
                     //   disabled={!selectedProvince}
                     showClear
                  />
               </div>
               <div className="mt-2 col-md-12 mb-2">
                  <Dropdown
                     value={selectedTypeProprio}
                     onChange={(e) => {
                        handleselectedtyproprio(e)
                     }}
                     options={typeproprio}
                     filter
                     filterBy="name"
                     optionLabel="name"
                     placeholder="Type propriétaire"
                     // style={{ minWidth: "10rem", borderRadius: "10px" }}
                     className="w-100"
                     showClear
                  />
               </div>
            </div>
         ),
      },
   ]

   const toggleMenu = (event) => {
      menuFiltre.current.toggle(event)
      event.preventDefault()
      event.stopPropagation()
   }
   const [proprietaires, setProprietaires] = useState(false)
   const [proprietairesdata, setProprietairesdata] = useState()
   const [cars, setCars] = useState(false)
   const [carsdata, setCarsdata] = useState()
   const [drivers, setDrivers] = useState(false)
   const [driversdata, setDriversdata] = useState()

   const showmodalproprietaire = (id) => {
      setProprietairesdata(id)
      setProprietaires(true)
   }
   const showmodalpcars = (id) => {
      setCarsdata(id)
      setCars(true)
   }
   const showmodaldrivers = (id) => {
      setDriversdata(id)
      setDrivers(true)
   }
   const [showDetail, setShowDetail] = useState(false)
   // console.log(showDetail,'le datataaa')
   const [showDetaildata, setShowDetaildata] = useState()
   const showdetailtrajetdata = (data) => {
      setShowDetaildata(data)
   }
   const showmodaltrajep = () => {
      setShowDetail(true)
   }
   const [restTimes, setRestTimes] = useState([])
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
   // Fonction pour calculer la distance entre deux points GPS en utilisant la formule Haversine
   const calculateDistance = (lat1, lon1, lat2, lon2) => {
      // Rayon de la Terre en kilomètres
      const R = 6371

      // Conversion des degrés en radians
      const dLat = ((lat2 - lat1) * Math.PI) / 180
      const dLon = ((lon2 - lon1) * Math.PI) / 180

      // Formule Haversine
      const a =
         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
         Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const distance = R * c

      return distance
   }

   const calculateTotalDistance = (features) => {
      if (!features || features.length < 2) return 0

      let totalDistance = 0
      for (let i = 0; i < features.length - 1; i++) {
         const currentPoint = features[i].geometry.coordinates
         const nextPoint = features[i + 1].geometry.coordinates

         // Inversion des coordonnées (lon, lat -> lat, lon)
         const lat1 = currentPoint[1]
         const lon1 = currentPoint[0]
         const lat2 = nextPoint[1]
         const lon2 = nextPoint[0]

         totalDistance += calculateDistance(lat1, lon1, lat2, lon2)
      }
      return totalDistance.toFixed(1)
   }
   // Nouvel état pour les trajets filtrés
   const [filteredTrips, setFilteredTrips] = useState([])
// console.log(filteredTrips,'yes ccc')
   // Filtrage des trajets et calcul des distances
   useEffect(() => {
      if (truckingcar) {
         const filtered = truckingcar
            .map((trip) => ({
               ...trip,
               distance: calculateTotalDistance(trip.fileData?.features || []),
            }))
            .filter((trip) => trip.distance > 0)

         setFilteredTrips(filtered)
      }
   }, [truckingcar])

   // Calcul des temps de repos basé sur les trajets filtrés
   useEffect(() => {
      if (filteredTrips.length > 1) {
         const calculatedRestTimes = []

         for (let i = 0; i < filteredTrips.length - 1; i++) {
            const currentFeatures = filteredTrips[i].fileData?.features || []
            const nextFeatures = filteredTrips[i + 1].fileData?.features || []

            if (currentFeatures.length > 0 && nextFeatures.length > 0) {
               const currentEnd = currentFeatures[currentFeatures.length - 1]
               const nextStart = nextFeatures[0]
               const currentEndTime = new Date(currentEnd.properties.timestamp)
               const nextStartTime = new Date(nextStart.properties.timestamp)

               calculatedRestTimes[i] = nextStartTime - currentEndTime
            }
         }

         setRestTimes(calculatedRestTimes)
      }
   }, [filteredTrips])

   // Fonction pour formater la distance en texte lisible
   const formatDistance = (distance) => {
      if (distance < 1) {
         return `${(distance * 1000).toFixed(0)} m`
      }
      return `${distance} km`
   }
   const [showsSide, setShowSide] = useState(true)
   const formatTime = (timestamp) => {
      if (!timestamp) return "N/A"
      const date = new Date(timestamp)
      return date.toLocaleTimeString("en-US", {
         hour: "numeric",
         minute: "2-digit",
         hour12: true,
      })
   }

   const formatDuration = (milliseconds) => {
      if (!milliseconds || milliseconds < 0) return "N/A"
      const seconds = Math.floor(milliseconds / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)
      const remainingMinutes = minutes % 60
      return `${hours}h ${remainingMinutes}m`
   }
   // Skeleton Loader Component
   const TripSkeleton = () => (
      <div
         className="mb-2"
         style={{
            border: "1px solid #ddd",
            borderRadius: 6,
            backgroundColor: "#f9f9f9",
            padding: "10px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
         }}
      >
         <div className="d-flex align-items-center mb-2">
            <Skeleton shape="circle" size="3rem" className="mr-2" />
            <div>
               <Skeleton width="10rem" height="1rem" className="mb-2" />
               <Skeleton width="8rem" height="0.75rem" />
            </div>
         </div>
         <div className="d-flex align-items-center">
            <Skeleton width="5rem" height="1rem" className="mr-3" />
            <Skeleton width="5rem" height="1rem" className="mr-3" />
            <Skeleton width="5rem" height="1rem" />
         </div>
      </div>
   )
   return (
      <>
         {showsSide ? (
            <div
               className="ml-2 bg-white mt-2"
               style={{
                  width: "25%",
                  position: "absolute",
                  zIndex: 1,
                  height: "100%",
                  borderRadius: 12,
               }}
            >
               <div className="mt-3 d-flex">
                  <InputText className="ml-2" style={{ width: "75%", height: "5vh" }} />
                  <i
                     className="pi pi-filter ml-3 mt-2"
                     onClick={(e) => {
                        toggleMenu(e)
                     }}
                     aria-controls="popup_menu_left"
                     aria-haspopup="true"
                     style={{
                        fontSize: "1.3rem",
                        cursor: "pointer",
                        color: "#777",
                     }}
                  ></i>
                  <div
                     className="bg-white text-center"
                     onClick={() => {
                        setShowSide(false)
                     }}
                  >
                     <i
                        className="pi pi-arrow-left ml-3 mt-2"
                        style={{
                           fontSize: "1.3rem",
                           cursor: "pointer",
                           color: "#777",
                        }}
                     ></i>
                  </div>
               </div>

               <div
                  className="mt-3 mb-3 ml-1 d-flex flex-wrap justify-content-between"
                  style={{
                     border: "1px solid #ddd",
                     width: "98%",
                     borderRadius: 8,
                     padding: "15px",
                     gap: "10px", // Espace entre les éléments
                  }}
               >
                  <div
                     style={{
                        flex: "1 0 30%", // Flex-grow, flex-shrink, flex-basis
                        background: "rgb(176, 220, 30)", // Vert doux
                        borderRadius: 10,
                        padding: "10px",
                        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                        opacity: "0.8",
                     }}
                     className="d-flex"
                  >
                     <div className="mb-3">
                        <i className="pi pi-car mt-2" style={{ fontSize: "24px", color: "#fff" }}></i>
                     </div>
                     <div>
                        <div className="ml-1 mt-1" style={{ fontWeight: "bold", color: "#fff", fontSize: 13 }}>
                           <span>En</span>
                           <span className="ml-2">course</span>
                        </div>
                        {loading ? (
                           <>
                              <i className="text-center text-white ml-5 pi pi-spin pi-spinner"></i>
                           </>
                        ) : (
                           <div
                              className="text-center"
                              style={{ fontWeight: "bold", cursor: "pointer", fontSize: 12, color: "white" }}
                           >
                              20
                           </div>
                        )}
                     </div>
                  </div>

                  <div
                     style={{
                        flex: "1 0 30%", // Flex-grow, flex-shrink, flex-basis
                        background: "rgb(118, 84, 85)", // Rouge doux
                        borderRadius: 10,
                        padding: "10px",
                        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                        opacity: "0.8",
                     }}
                     className="d-flex"
                  >
                     <div className="mb-3 ml-2">
                        <i className="pi pi-car ml-2 mt-2" style={{ fontSize: "24px", color: "#fff" }}></i>
                     </div>
                     <div>
                        <div className="ml-3 mt-1" style={{ fontWeight: "bold", color: "#fff", fontSize: 13 }}>
                           Parking
                        </div>
                        {loading ? (
                           <>
                              <i className="text-center text-white ml-5 pi pi-spin pi-spinner"></i>
                           </>
                        ) : (
                           <div
                              className="text-center"
                              style={{ fontWeight: "bold", cursor: "pointer", fontSize: 12, color: "white" }}
                           >
                              20
                           </div>
                        )}
                     </div>
                  </div>

                  <div
                     style={{
                        flex: "1 0 30%", // Flex-grow, flex-shrink, flex-basis
                        background: "rgb(12, 40, 67)", // Bleu doux
                        borderRadius: 10,
                        padding: "10px",
                        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                        opacity: "0.8",
                     }}
                     className="d-flex"
                  >
                     <div className="mb-3">
                        <img src={cars12} alt="" style={{ width: "40px", height: "35px" }} />
                     </div>
                     <div>
                        <div
                           className="ml-1 mt-1 text-white"
                           style={{ fontWeight: "bold", color: "#333", fontSize: 13 }}
                        >
                           Chauffeurs
                        </div>
                        {loading ? (
                           <>
                              <i className="text-center text-white ml-5 pi pi-spin pi-spinner"></i>
                           </>
                        ) : (
                           <div
                              onClick={() => showmodaldrivers(chauffeurs)}
                              className="text-center"
                              style={{ fontWeight: "bold", cursor: "pointer", fontSize: 12, color: "white" }}
                           >
                              {chauffeurs ? chauffeurs.length : null}
                           </div>
                        )}
                     </div>
                  </div>

                  <div
                     style={{
                        flex: "1 0 30%", // Flex-grow, flex-shrink, flex-basis
                        background: "rgb(96, 80, 112)", // Violet doux
                        borderRadius: 10,
                        padding: "10px",
                        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                        opacity: "0.8",
                     }}
                     className="d-flex"
                  >
                     <div className="mb-3">
                        <i className="pi pi-user mt-1" style={{ fontSize: "24px", color: "#fff" }}></i>
                     </div>
                     <div>
                        <div className="ml-2" style={{ fontWeight: "bold", color: "#fff", fontSize: 13 }}>
                           Propriétaires
                        </div>
                        {loading ? (
                           <>
                              <i className="text-center text-white ml-5 pi pi-spin pi-spinner"></i>
                           </>
                        ) : (
                           <div
                              onClick={() => showmodalproprietaire(proprietaire)}
                              className="text-center"
                              style={{
                                 fontWeight: "bold",
                                 cursor: "pointer",
                                 fontWeight: "bold",
                                 fontSize: 12,
                                 color: "white",
                              }}
                           >
                              {proprietaire ? proprietaire.length : null}
                           </div>
                        )}
                     </div>
                  </div>

                  <div
                     style={{
                        flex: "1 0 30%", // Flex-grow, flex-shrink, flex-basis
                        background: "rgb(58, 74, 100)", // Jaurgb(91, 108, 135)
                        borderRadius: 10,
                        padding: "10px",
                        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                        opacity: "0.8",
                     }}
                     className="d-flex"
                  >
                     <div className="mb-2">
                        <i className="pi pi-car mt-1" style={{ fontSize: "24px", color: "#fff" }}></i>
                     </div>
                     <div>
                        <div className="ml-2 " style={{ fontWeight: "bold", color: "#fff", fontSize: 13 }}>
                           Enregistrés
                        </div>
                        {loading ? (
                           <>
                              <i className="text-center text-white ml-5 pi pi-spin pi-spinner"></i>
                           </>
                        ) : (
                           <div
                              onClick={() => showmodalpcars(vehivcule)}
                              className="text-center"
                              style={{
                                 fontWeight: "bold",
                                 cursor: "pointer",
                                 fontWeight: "bold",
                                 fontSize: 12,
                                 color: "white",
                              }}
                           >
                              {vehivcule ? vehivcule.length : null}
                           </div>
                        )}
                     </div>
                  </div>
               </div>
               <div
                  className="container mt-3 mb-5"
                  style={{
                     border: "1px solid #ddd",
                     width: "100%",
                     borderRadius: 8,
                     padding: "15px",
                     maxHeight: "400px", // Hauteur maximale pour le défilement
                     overflowY: "auto", // Ajoute le défilement vertical
                  }}
                  onClick={() => {
                     showmodaltrajep()
                  }}
               >
                  {loading? (
                     // Render 3-4 skeleton loaders when content is loading
                     <>
                        <TripSkeleton />
                        <TripSkeleton />
                        <TripSkeleton />
                     </>
                  ) : filteredTrips?.length >= 0 ? (
                     filteredTrips?.map((chauf, item) => {
                        const features = chauf.fileData?.features || []
                        const totalDistance = calculateTotalDistance(features)
                        const startFeature = features[0]
                        const endFeature = features[features.length - 1]
                        const startTime = startFeature?.properties?.timestamp
                        const endTime = endFeature?.properties?.timestamp
                        const duration = new Date(endTime) - new Date(startTime)
                        return (
                           <>
                              <div
                                 key={item}
                                 className="mb-2"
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
                                 onClick={() => showdetailtrajetdata(features)}
                              >
                                 <div></div>
                                 <div className="d-flex align-items-center">
                                    <Image
                                       src={chauf?.chauffeurs?.rows[0]?.chauffeur?.PHOTO_PASSPORT}
                                       imageStyle={{ width: 30, height: 30, borderRadius: "50%" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div style={{ fontSize: "15px", color: "#333" }}>
                                          {chauf?.chauffeurs?.rows[0]?.chauffeur?.NOM}{" "}
                                          {chauf?.chauffeurs?.rows[0]?.chauffeur?.PRENOM}
                                       </div>
                                       <div className="text-muted" style={{ fontSize: "12px" }}>
                                          {formatTime(startTime)} - {formatTime(endTime)}
                                       </div>
                                    </div>
                                    <div className="ml-auto d-flex align-items-center">
                                       <i className="pi pi-phone " style={{ fontSize: "1rem" }}></i>
                                       <i className="pi pi-compass ml-3" style={{ fontSize: "1rem" }}></i>
                                    </div>
                                 </div>
                                 <div className="d-flex align-items-center mt-2">
                                    <i className="pi pi-car mt-2 ml-2" style={{ fontSize: "0.8rem" }}></i>
                                    <div className="ml-2 ">
                                       <span style={{ fontSize: "12px" }}>
                                          {chauf?.vehicule?.marques?.DESC_MARQUE}-{chauf?.vehicule?.modele?.DESC_MODELE}
                                       </span>
                                       <div></div>
                                    </div>
                                    <div>
                                       <div className=" ml-5 d-flex text-muted" style={{ fontSize: "12px" }}>
                                          <img
                                             src={distance}
                                             className="mt-2"
                                             style={{ width: 16, height: 16, fontWeight: "bold" }}
                                          />
                                          <div className="mt-1 ml-2">{formatDistance(totalDistance)}</div>
                                       </div>
                                    </div>

                                    <div>
                                       <div className=" ml-5 text-muted" style={{ fontSize: "12px" }}>
                                          <i
                                             className=" pi pi-clock text-primary mt-2"
                                             style={{ fontSize: "0.8rem" }}
                                          ></i>{" "}
                                          {formatDuration(duration)}
                                       </div>
                                    </div>
                                 </div>
                              </div>
                              {item > 0 && (
                                 <div
                                    className="mt-3 p-2  mb-3"
                                    // style={{ backgroundColor: "#e8f4fc", borderRadius: "4px" }}
                                    style={{
                                       border: "1px solid #ddd",
                                       borderRadius: 6,
                                       backgroundColor: "#e8f4fc",
                                       padding: "10px",
                                       boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                                       display: "flex",
                                       flexDirection: "column",
                                       cursor: "pointer",
                                       // width: "%",
                                    }}
                                 >
                                    <div className="d-flex align-items-center">
                                       <i className="pi pi-clock text-primary mr-2" style={{ fontSize: "1rem" }}></i>
                                       <div style={{ fontSize: "13px", fontWeight: "500" }}>Temps de repos </div>
                                       <div
                                          className="ml-2"
                                          style={{
                                             fontSize: "13px",
                                             fontWeight: "600",
                                             color:
                                                restTimes[item - 1] && restTimes[item - 1] > 0 ? "#28a745" : "#6c757d",
                                          }}
                                       >
                                          {" "}
                                          {formatRestTime(restTimes[item - 1])}
                                          {/* {restTimes[item - 1] ? formatRestTime(restTimes[item - 1]) : "Pas de données"} */}
                                       </div>
                                    </div>
                                 </div>
                              )}
                           </>
                        
                        )
                     })
                  ) : (
                     <>
                     <div className="text-center text-muted p-3">Aucun trajet disponible</div>
                        {/* <TripSkeleton />
                        <TripSkeleton />
                        <TripSkeleton /> */}
                     </>
                  )}
               </div>
            </div>
         ) : (
            <div
               className="bg-white text-center"
               style={{
                  zIndex: 1,
                  width: "3%",
                  position: "absolute",
                  marginBottom: "10%",
                  marginLeft: "1%",
                  marginTop: "1%",
                  height: "80vh",
                  borderRadius: 8,
                  cursor: "pointer",
               }}
               onClick={() => {
                  setShowSide(true)
               }}
            >
               <button text aria-label="Notifications" size="small" class="btn   position-relative">
                  <i className=" pi pi-car text-success" style={{ fontSize: "1rem" }}></i>
                  <span
                     style={{ background: "linear-gradient(to right, #6ab04c,rgb(176, 220, 30))" }}
                     class="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                  >
                     20
                  </span>
               </button>
               <button text aria-label="Notifications" size="small" class="btn mt-2   position-relative">
                  <i className="pi pi-car text-danger" style={{ fontSize: "1rem" }}></i>
                  <span
                     style={{ background: "linear-gradient(to right,rgb(81, 29, 29), #f7c6c7)" }}
                     class="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                  >
                     20
                  </span>
               </button>
               <button text aria-label="Notifications" size="small" class="btn mt-2   position-relative">
                  <i className="pi pi-user" style={{ fontSize: "1rem" }}></i>
                  <span
                     style={{ background: "linear-gradient(to right,rgb(12, 40, 67), #add8e6)" }}
                     class="position-absolute top-0 start-100 translate-middle badge rounded-pill "
                  >
                     {chauffeurs ? chauffeurs.length : null}
                  </span>
               </button>
               <button text aria-label="Notifications" size="small" class="btn mt-2   position-relative">
                  <i className="pi pi-user" style={{ fontSize: "1rem" }}></i>
                  <span
                     style={{ background: "linear-gradient(to right,rgb(82, 49, 113), #dfe6e9)" }}
                     class="position-absolute top-0 start-100 translate-middle badge rounded-pill "
                  >
                     {proprietaire ? proprietaire.length : null}
                  </span>
               </button>
               <button text aria-label="Notifications" size="small" class="btn mt-2   position-relative">
                  <i className="pi pi-car" style={{ fontSize: "1rem" }}></i>
                  <span
                     style={{ background: "linear-gradient(to right,rgb(58, 74, 100),rgb(198, 196, 187))" }}
                     class="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                  >
                     {vehivcule ? vehivcule.length : null}
                  </span>
               </button>
            </div>
         )}
         <Menu model={items} popup ref={menuFiltre} id="popup_menu_left" style={{ width: "20%" }} />
         <DetailProprietaire visible={proprietaires} setVisible={setProprietaires} data={proprietairesdata} />
         <DetailCarmap visible={cars} setVisible={setCars} data={carsdata} />
         <DetailChauffeur visible={drivers} setVisible={setDrivers} data={driversdata} />
         {showDetail ? (
            <DetailPartrajet routeData={showDetaildata} setShowDetail={setShowDetail} showDetail={showDetail} />
         ) : null}
      </>
   )
}
