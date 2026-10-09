import { useState, useEffect, useMemo } from "react"
import { useParams } from "react-router-dom"
import moment from "moment"
import { Card } from "primereact/card"
import { Image } from "primereact/image"
import { TabView, TabPanel } from "primereact/tabview"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Tag } from "primereact/tag"
import { InputText } from "primereact/inputtext"
import { Button } from "primereact/button"
import { Divider } from "primereact/divider"
import { Badge } from "primereact/badge"
import { Avatar } from "primereact/avatar"
import { Skeleton } from "primereact/skeleton"
import { ProgressSpinner } from "primereact/progressspinner"
import fetchApi from "../../../helpers/fetchApi"
import HistoriqueChauffeur from "./HistoriqueChauffeur"
import "./ChauffeurDetail.css"
import Axios from "axios"
import { Car } from "lucide-react"
import CarDetailsModal from "../../sig/centresituation/components/CarDetailsModal"

// Token Mapbox (remplacez par votre token)
const MAPBOX_TOKEN = "pk.eyJ1Ijoid2FiZW5nYSIsImEiOiJjbHYyZDZycWMwODZzMmtudWVvdXFxY2xyIn0.cysmLEbhoPU_7w9YZP7b6w"

export default function ChauffeurDetail() {
   const { CHAUFFEUR_ID } = useParams()
   const [loading, setLoading] = useState(true)
   const [chauffeur, setChauffeur] = useState(null)
   const [zones, setZones] = useState([])
   const [activeIndex, setActiveIndex] = useState(0)
   const [searchTerm, setSearchTerm] = useState("")
   const [filterStatus, setFilterStatus] = useState("all")
   const [truckingData, setTruckingData] = useState([])
   const [performance, setPerformance] = useState(null)
   const [addresses, setAddresses] = useState({})
   const [geocodingInProgress, setGeocodingInProgress] = useState(false)

   // Géocodage inverse Mapbox
   const reverseGeocode = async (lng, lat) => {
      if (!lng || !lat) return "Coordonnées non disponibles"
      try {
         const response = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}`,
         )
         const data = await response.json()
         if (data.features && data.features.length > 0) {
            return data.features[0].place_name
         }
      } catch (error) {
         console.error("Geocoding error:", error)
      }
      return "Adresse inconnue"
   }

   // Calcul des performances, récupère adresses et statistiques
   const calculatePerformance = async (trips) => {
      if (!trips || trips.length === 0) return null

      const totalTrips = trips.length
      let totalDuration = 0
      let completedTrips = 0

      const addressPromises = []
      const recentTrips = trips.sort((a, b) => new Date(b.TRIP_START) - new Date(a.TRIP_START)).slice(0, 5)

      setGeocodingInProgress(true)

      for (const trip of recentTrips) {
         const tripId = trip.ID || trip.ID_TRIP || `trip-${Math.random().toString(36).substr(2, 9)}`
         const lngStart = trip.LONGITUDE
         const latStart = trip.LATITUDE
         // Si tes données contiennent longitude/latitude d'arrivée, adapte
         const lngEnd = trip.END_LNG || null
         const latEnd = trip.END_LAT || null

         if (lngStart && latStart) {
            addressPromises.push(
               reverseGeocode(lngStart, latStart).then((address) => ({ tripId, type: "start", address })),
            )
         } else {
            addressPromises.push(
               Promise.resolve({ tripId, type: "start", address: "Coordonnées de départ non disponibles" }),
            )
         }

         if (lngEnd && latEnd) {
            addressPromises.push(reverseGeocode(lngEnd, latEnd).then((address) => ({ tripId, type: "end", address })))
         } else {
            addressPromises.push(
               Promise.resolve({ tripId, type: "end", address: "Coordonnées d'arrivée non disponibles" }),
            )
         }
      }

      try {
         const addressResults = await Promise.allSettled(addressPromises)
         const newAddresses = {}
         addressResults.forEach((result) => {
            if (result.status === "fulfilled") {
               const { tripId, type, address } = result.value
               if (!newAddresses[tripId]) newAddresses[tripId] = {}
               newAddresses[tripId][type] = address
            }
         })
         setAddresses((prev) => ({ ...prev, ...newAddresses }))
      } catch (error) {
         console.error("Erreur lors du géocodage:", error)
      } finally {
         setGeocodingInProgress(false)
      }

      trips.forEach((trip) => {
         const start = new Date(trip.TRIP_START)
         const end = new Date(trip.TRIP_END)

         if (!isNaN(start) && !isNaN(end) && end > start) {
            const duration = (end - start) / 1000 / 60
            totalDuration += duration
            completedTrips++
         }
      })

      return {
         totalTrips,
         completedTrips,
         completionRate: Math.round((completedTrips / totalTrips) * 100),
         totalDuration: Math.round(totalDuration),
         avgTripDuration: Math.round(completedTrips ? totalDuration / completedTrips : 0),
         recentTrips,
      }
   }

   const formatDuration = (minutes) => {
      if (!minutes || minutes === 0) return "0 min"
      const hours = Math.floor(minutes / 60)
      const mins = Math.round(minutes % 60)
      return hours > 0 ? `${hours}h ${mins}min` : `${mins} min`
   }

   useEffect(() => {
      const fetchData = async () => {
         try {
            setLoading(true)
            const [resChauffeur, resZones] = await Promise.all([
               fetchApi(`/admin/chauffeur/byid/${CHAUFFEUR_ID}`),
               fetchApi(`/admin/zonedelimitation/findvehiculebychauffeur/${CHAUFFEUR_ID}`),
            ])
            setChauffeur(resChauffeur.result?.data?.[0] || null)
            setZones(resZones.result?.data || [])
         } catch (error) {
            console.error("Erreur chargement données", error)
         } finally {
            setLoading(false)
         }
      }
      if (CHAUFFEUR_ID) fetchData()
   }, [CHAUFFEUR_ID])

   useEffect(() => {
      const fetchTruckingData = async () => {
         try {
            const currentVehicle = zones.find((z) => z.STATUS === 1)?.vehicule || zones[zones.length - 1]?.vehicule
            if (currentVehicle?.CODE) {
               const baseUrl = `https://metebusiness.com:8443/api/get_historiques_trajets/?device_uid=${currentVehicle.CODE}`
               const res = await Axios.get(baseUrl)
               setTruckingData(res.data)
            }
         } catch (error) {
            console.error("Erreur chargement trajectoires", error)
         }
      }
      if (zones.length > 0) fetchTruckingData()
   }, [zones])

   useEffect(() => {
      const updatePerformance = async () => {
         if (truckingData.length > 0) {
            const perf = await calculatePerformance(truckingData)
            setPerformance(perf)
         }
      }
      updatePerformance()
   }, [truckingData])

   // const formatDuration = (minutes) => {
   //    if (!minutes || minutes === 0) return "0 min"

   //    const hours = Math.floor(minutes / 60)
   //    const mins = Math.round(minutes % 60)

   //    if (hours > 0) {
   //       return `${hours}h ${mins}min`
   //    } else {
   //       return `${mins} min`
   //    }
   // }

   // Calcul des performances lorsque les données de trajets changent
   useEffect(() => {
      const calculatePerf = async () => {
         if (truckingData.length > 0) {
            const perf = await calculatePerformance(truckingData)
            setPerformance(perf)
         }
      }

      calculatePerf()
   }, [truckingData])

   // Récupération des données de trajets
   useEffect(() => {
      const fetchTruckingData = async () => {
         try {
            // Trouver le device_uid du véhicule assigné
            const currentVehicle =
               zones.find((zone) => zone.STATUS === 1)?.vehicule || zones[zones.length - 1]?.vehicule

            if (currentVehicle?.CODE) {
               const baseurl = `https://metebusiness.com:8443/api/get_historiques_trajets/?device_uid=${currentVehicle.CODE}`
               const historiqueRes = await Axios.get(baseurl)
               setTruckingData(historiqueRes.data)
            }
         } catch (error) {
            console.error("Erreur lors du chargement des données de trajets:", error)
         }
      }

      if (zones.length > 0) {
         fetchTruckingData()
      }
   }, [zones])

   // Filtrer les zones basé sur la recherche et le statut
   const filteredZones = useMemo(() => {
      return zones.filter((zone) => {
         const zoneName = zone.affectation?.DESCR_ZONE_AFFECTATION || ""
         const matchesSearch = zoneName.toLowerCase().includes(searchTerm.toLowerCase())

         const matchesFilter =
            filterStatus === "all" ||
            (filterStatus === "active" && zone.STATUS === 1) ||
            (filterStatus === "inactive" && zone.STATUS === 0)

         return matchesSearch && matchesFilter
      })
   }, [zones, searchTerm, filterStatus])

   // Calcul ancienneté
   const anciennete = useMemo(() => {
      if (!chauffeur?.DATE_INSERTION) return "Aujourd'hui"

      const days = moment().diff(moment(chauffeur.DATE_INSERTION), "days")
      return days <= 0 ? "Aujourd'hui" : `${days} Jour${days > 1 ? "s" : ""}`
   }, [chauffeur])

   // Vérification de la validité du permis
   const permisStatus = useMemo(() => {
      if (!chauffeur?.DATE_EXPIRATION_PERMIS) return { status: "Inconnu", severity: "warning" }

      const expirationDate = moment(chauffeur.DATE_EXPIRATION_PERMIS)
      const today = moment().startOf("day")

      if (expirationDate.isBefore(today)) {
         return { status: "Expiré", severity: "danger" }
      } else if (expirationDate.diff(today, "days") <= 30) {
         return { status: "Expire bientôt", severity: "warning" }
      } else {
         return { status: "Valide", severity: "success" }
      }
   }, [chauffeur])

   useEffect(() => {
      const fetchData = async () => {
         try {
            setLoading(true)
            const [resChauffeur, resZones] = await Promise.all([
               fetchApi(`/admin/chauffeur/byid/${CHAUFFEUR_ID}`),
               fetchApi(`/admin/zonedelimitation/findvehiculebychauffeur/${CHAUFFEUR_ID}`),
            ])

            setChauffeur(resChauffeur.result?.data?.[0])
            setZones(resZones.result?.data || [])
         } catch (error) {
            console.error("Erreur chargement données", error)
         } finally {
            setLoading(false)
         }
      }

      fetchData()
   }, [CHAUFFEUR_ID])

   // Formatage de la date
   const formatDate = (dateString) => {
      if (!dateString) return "Non spécifié"
      return moment(dateString).format("DD/MM/YYYY HH:mm")
   }

   const [selectedTrip, setSelectedTrip] = useState(null);
const [isModalOpen, setIsModalOpen] = useState(false);

const prepareCarData = (trip) => ({
  device_uid: trip.DEVICE_UID || trip.id || trip.ID || "",
  driver: `Driver ${trip.DEVICE_UID || trip.id || trip.ID || ""}`,
  fuel: trip.fuel || 0,
  gnss_status: trip.gnss_status || null,
  id: trip.id || trip.ID || trip.DEVICE_UID || "",
  ignition: trip.ignition || 0,
  lastUpdate: trip.lastUpdate || moment(trip.TRIP_END).format("dddd D MMMM YYYY [à] HH:mm") || "",
  latitude: trip.LATITUDE || trip.latitude || 0,
  longitude: trip.LONGITUDE || trip.longitude || 0,
  name: trip.name || `Vehicle ${trip.DEVICE_UID || trip.id || trip.ID || ""}`,
  speed: trip.speed || 0,
  status: trip.status || "offline",
});

const onTripRowClick = (trip) => {
  const carData = prepareCarData(trip);
  setSelectedTrip(carData);
  setIsModalOpen(true);
};


   // Templates pour les zones d'affectation
   const renderZone = (zone) => {
      const affectation = zone.affectation || {}
      const vehicule = zone.vehicule || {}
      return (
         <div className="zone-card p-3 border-round-xl border-1 surface-border mb-3 surface-10">
            <div className="flex justify-content-between align-items-start mb-2">
               <div className="flex align-items-center">
                  <i className="pi pi-map-marker text-primary mr-2" />
                  <span className="font-bold text-900">{affectation.DESCR_ZONE_AFFECTATION || "Zone sans nom"}</span>
               </div>
               <Tag
                  value={zone.STATUS === 1 ? "Active" : "Inactive"}
                  severity={zone.STATUS === 1 ? "success" : "danger"}
               />
            </div>

            <Divider className="my-2" />

            <div className="grid text-sm">
               <div className="col-6 font-medium text-600">Date affectation:</div>
               <div className="col-6 text-900">{formatDate(zone.DATE_AFFECTATION)}</div>

               <div className="col-6 font-medium text-600">Début:</div>
               <div className="col-6 text-900">{zone.DATE_DEBUT || "Non spécifié"}</div>

               <div className="col-6 font-medium text-600">Fin:</div>
               <div className="col-6 text-900">{zone.DATE_FIN || "Non spécifié"}</div>

               {vehicule.marques && vehicule.modele && (
                  <>
                     <div className="col-6 font-medium text-600">
                        <Image
                           src={vehicule?.PHOTO}
                           className="rounded-5"
                           imageClassName="rounded-5 object-fit-cover"
                           imageStyle={{ width: "40px", height: "40px" }}
                           style={{ width: "40px", height: "40px" }}
                           preview
                        />
                     </div>
                     <div className="col-6 text-900">
                        {vehicule?.marques?.DESC_MARQUE} {vehicule?.modele?.DESC_MODELE}
                        <div
                           style={{
                              background: "yellow",
                              border: "1px solid black",
                              width: "fit-content",
                              padding: "2px",
                              borderRadius: "5px",
                           }}
                        >
                           <div className="">{vehicule.PLAQUE}</div>
                        </div>
                     </div>
                  </>
               )}
            </div>

            <Divider className="my-3" />

            <div className="flex justify-content-between align-items-center">
               <div>{/* <small className="text-500">ID: {zone.ID_ZONE_VEH_CHAUFFEUR}</small> */}</div>
               <Button
                  icon="pi pi-eye"
                  className="p-button-text p-button-sm"
                  tooltip="Voir les détails"
                  tooltipOptions={{ position: "top" }}
               />
            </div>
         </div>
      )
   }

   const renderDocument = (label, url) => (
      <div className="flex justify-content-between align-items-center p-3 border-round-md border-1 surface-border mb-2 surface-20">
         <div className="flex align-items-center">
            <i className="pi pi-file-pdf text-red-500 mr-2" />
            <span>{label}</span>
         </div>
         <Button
            icon="pi pi-download"
            className="p-button-rounded p-button-outlined p-button-sm"
            onClick={() => window.open(url, "_blank")}
         />
      </div>
   )

   const headerTemplate = (options) => {
      return (
         <div
            className="flex align-items-center px-3 py-2"
            style={{
               background: "linear-gradient(90deg, var(--primary-color) 0%, var(--primary-600) 100%)",
               borderRadius: "12px 12px 0 0",
            }}
         >
            <i className={options.iconClassName} />
            <span className="ml-2 text-white font-semibold">{options.titleElement}</span>
         </div>
      )
   }

   if (loading)
      return (
         <div className="container grid p-fluid main_content">
            <div className="mt-3 col-12 md:col-4">
               <Card className="shadow-3 border-round-xl">
                  <Skeleton width="100%" height="2rem" className="mb-3" />
                  <Skeleton width="100%" height="2.5rem" className="mb-3" />
                  <div className="flex mb-4">
                     <Skeleton width="4rem" height="2rem" className="mr-2" />
                     <Skeleton width="6rem" height="2rem" className="mr-2" />
                     <Skeleton width="5rem" height="2rem" />
                  </div>
                  {[1, 2, 3].map((i) => (
                     <div key={i} className="p-3 border-round-md border-1 surface-border mb-3">
                        <Skeleton width="60%" height="1.5rem" className="mb-2" />
                        <Skeleton width="100%" height="0.5rem" className="mb-2" />
                        <Skeleton width="30%" height="1rem" />
                     </div>
                  ))}
               </Card>
            </div>
            <div className="mt-3 col-12 md:col-8">
               <Card className="shadow-3 border-round-xl">
                  <div className="flex align-items-center mb-5">
                     <Skeleton shape="circle" size="4rem" className="mr-3" />
                     <div>
                        <Skeleton width="12rem" height="2rem" className="mb-2" />
                        <Skeleton width="15rem" height="1.5rem" />
                     </div>
                  </div>
                  <Skeleton width="100%" height="20rem" />
               </Card>
            </div>
         </div>
      )

   if (!chauffeur)
      return (
         <div className="container text-center p-5">
            <i className="pi pi-exclamation-circle text-500 mr-2" />
            Aucune donnée disponible
         </div>
      )

   return (
      <>
         <div className="container grid p-fluid main_content">
            {/* Colonne gauche - Zones d'affectation */}
            <div className="mt-3 col-12 md:col-4">
               <Card
                  title={`Zones d'affectation (${filteredZones.length})`}
                  className="shadow-3 border-round-xl"
                  header={headerTemplate}
               >
                  <div className="mb-3">
                     <span className="p-input-icon-left w-full">
                        <i className="pi pi-search" />
                        <InputText
                           placeholder="Rechercher zone..."
                           className="w-full"
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                        />
                     </span>
                  </div>

                  <div className="flex mb-4 justify-content-between">
                     <Button
                        label="Tous"
                        className={`p-button-sm flex-1 ${filterStatus === "all" ? "" : "p-button-outlined"}`}
                        onClick={() => setFilterStatus("all")}
                     />
                     <Button
                        label="Actives"
                        className={`p-button-sm flex-1 mx-2 ${filterStatus === "active" ? "" : "p-button-outlined"}`}
                        onClick={() => setFilterStatus("active")}
                     />
                     <Button
                        label="Inactives"
                        className={`p-button-sm flex-1 ${filterStatus === "inactive" ? "" : "p-button-outlined"}`}
                        onClick={() => setFilterStatus("inactive")}
                     />
                  </div>

                  {filteredZones.length > 0 ? (
                     filteredZones.map(renderZone)
                  ) : (
                     <div className="text-center p-4 text-500">
                        <i className="pi pi-inbox text-3xl mb-2" />
                        <p>Aucune zone d'affectation</p>
                        {(searchTerm || filterStatus !== "all") && (
                           <Button
                              label="Réinitialiser les filtres"
                              className="p-button-text p-button-sm mt-2"
                              onClick={() => {
                                 setSearchTerm("")
                                 setFilterStatus("all")
                              }}
                           />
                        )}
                     </div>
                  )}
               </Card>
            </div>

            {/* Colonne droite - Détails chauffeur */}
            <div className="mt-3 col-12 md:col-8">
               <Card className="shadow-3 border-round-xl">
                  <div className="flex align-items-center mb-5">
                     <div className="relative">
                        <Avatar
                           image={chauffeur.PHOTO_PASSPORT}
                           size="xlarge"
                           shape="circle"
                           className="mr-4 border-2 border-primary"
                        />
                        <Badge
                           value={chauffeur.GENRE_ID === 1 ? "M" : "F"}
                           className="absolute"
                           style={{ bottom: "0", right: "20px" }}
                           severity={chauffeur.GENRE_ID === 1 ? "info" : "help"}
                        />
                     </div>
                     <div>
                        <h2 className="m-0 text-900">
                           {chauffeur.NOM} {chauffeur.PRENOM}
                        </h2>
                        <div className="flex align-items-center mt-2 flex-wrap">
                           <div className="flex align-items-center mr-3 mb-1">
                              <i className="pi pi-id-card mr-1 text-600" />
                              <span className="text-600 font-medium">{chauffeur.NUMERO_PERMIS}</span>
                           </div>
                           <div className="flex align-items-center mr-3 mb-1">
                              <i className="pi pi-calendar mr-1 text-600" />
                              <span className="text-600">
                                 Exp: {moment(chauffeur.DATE_EXPIRATION_PERMIS).format("DD/MM/YYYY")}
                              </span>
                           </div>
                           <Tag
                              value={permisStatus.status}
                              severity={permisStatus.severity}
                              className="mb-1"
                              icon={
                                 permisStatus.severity === "success"
                                    ? "pi pi-check"
                                    : permisStatus.severity === "warning"
                                      ? "pi pi-exclamation-triangle"
                                      : "pi pi-times"
                              }
                           />
                        </div>
                     </div>
                  </div>

                  <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                     {/* Tab 1: Informations générales */}
                     <TabPanel header="Informations" headerClassName="font-semibold">
                        <div className="grid">
                           <div className="col-12 md:col-6">
                              <div className="surface-50 p-3 border-round-md mb-4">
                                 <h5 className="mt-0 mb-3 flex align-items-center">
                                    <i className="pi pi-user mr-2 text-primary"></i>
                                    Informations personnelles
                                 </h5>
                                 <Divider className="my-2" />
                                 <div className="grid text-sm">
                                    <div className="col-4 font-medium text-600">Genre</div>
                                    <div className="col-8 text-900">{chauffeur.GENRE_ID === 1 ? "Homme" : "Femme"}</div>
                                    <div className="col-4 font-medium text-600">Naissance</div>
                                    <div className="col-8 text-900">
                                       {moment(chauffeur.DATE_NAISSANCE).format("DD/MM/YYYY")}
                                    </div>
                                    <div className="col-4 font-medium text-600">Téléphone</div>
                                    <div className="col-8 text-900">
                                       <a
                                          href={`tel:${chauffeur.NUMERO_TELEPHONE}`}
                                          className="text-primary hover:underline"
                                       >
                                          {chauffeur.NUMERO_TELEPHONE}
                                       </a>
                                    </div>
                                    <div className="col-4 font-medium text-600">Email</div>
                                    <div className="col-8 text-900">
                                       <a
                                          href={`mailto:${chauffeur.ADRESSE_MAIL}`}
                                          className="text-primary hover:underline"
                                       >
                                          {chauffeur.ADRESSE_MAIL}
                                       </a>
                                    </div>
                                    <div className="col-4 font-medium text-600">Localité</div>
                                    <div className="col-8 text-900">
                                       {chauffeur?.provinceproprio?.PROVINCE_NAME} /{" "}
                                       {chauffeur?.communeproprio?.COMMUNE_NAME} /{chauffeur?.zoneeproprio?.ZONE_NAME} /{" "}
                                       {chauffeur?.collineproprio?.COLLINE_NAME}
                                    </div>
                                 </div>
                              </div>
                           </div>

                           <div className="col-12 md:col-6">
                              <div className="surface-50 p-3 border-round-md mb-4">
                                 <h3 className="mt-0 mb-3 flex align-items-center">
                                    <i className="pi pi-car mr-2 text-primary"></i>
                                    Véhicule assigné
                                 </h3>
                                 <Divider className="my-2" />
                                 <div className="flex bg-blue-50 p-3 border-round-md">
                                    <i className="pi pi-car text-3xl text-blue-600 mr-3" />
                                    <div>
                                       <h4 className="m-0 text-900">Toyota Corolla</h4>
                                       <p className="m-0 text-sm text-600">KC 2393 AG</p>
                                       <div className="mt-2">
                                          <Tag value="Agico" className="mr-2" />
                                          <Tag value="Disponible" severity="success" />
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </TabPanel>

                     <TabPanel header="Performances" headerClassName="font-semibold">
                        <Divider className="my-2" />
                        {performance ? (
                           <>
                              <div className="grid mb-4">
                                 <div className="col-6 md:col-3 text-center">
                                    <div className="p-3 border-round-md surface-100">
                                       <div className="text-2xl font-bold text-900">{performance.totalTrips}</div>
                                       <div className="text-600">Total trajets</div>
                                    </div>
                                 </div>
                                 <div className="col-6 md:col-3 text-center">
                                    <div className="p-3 border-round-md surface-100">
                                       <div className="text-2xl font-bold text-900">{performance.completedTrips}</div>
                                       <div className="text-600">Trajets complétés</div>
                                    </div>
                                 </div>
                                 <div className="col-6 md:col-3 text-center mt-2 md:mt-0">
                                    <div className="p-3 border-round-md surface-100">
                                       <div className="text-2xl font-bold text-900">{performance.completionRate}%</div>
                                       <div className="text-600">Taux de complétion</div>
                                    </div>
                                 </div>
                                 <div className="col-6 md:col-3 text-center mt-2 md:mt-0">
                                    <div className="p-3 border-round-md surface-100">
                                       <div className="text-2xl font-bold text-900">
                                          {formatDuration(performance.avgTripDuration)}
                                       </div>
                                       <div className="text-600">Durée moyenne</div>
                                    </div>
                                 </div>
                              </div>

                              <Divider className="my-4" />

                              <h4 className="mb-3">Derniers trajets</h4>
                              <DataTable
                                 value={performance.recentTrips}
                                 className="p-datatable-sm"
                                 showGridlines
                                 stripedRows
                                 paginator
                                 rows={5}
                                 emptyMessage="Aucun trajet récent"
                                 onRowClick={(e) => onTripRowClick(e.data)}
                              >
                                 <Column header="Début" body={(row) => new Date(row.TRIP_START).toLocaleDateString()} />
                                 <Column
                                    header="Heure début"
                                    body={(row) => new Date(row.TRIP_START).toLocaleTimeString()}
                                 />
                                 <Column
                                    header="Heure fin"
                                    body={(row) => new Date(row.TRIP_END).toLocaleTimeString()}
                                 />
                                 <Column
                                    header="Adresse début"
                                    body={(row) => {
                                       const tripId = row.ID || row.ID_TRIP
                                       if (geocodingInProgress && !addresses[tripId]?.start) {
                                          return <ProgressSpinner style={{ width: 20, height: 20 }} />
                                       }
                                       return addresses[tripId]?.start || "Non disponible"
                                    }}
                                 />
                                 <Column
                                    header="Adresse fin"
                                    body={(row) => {
                                       const tripId = row.ID || row.ID_TRIP
                                       if (geocodingInProgress && !addresses[tripId]?.end) {
                                          return <ProgressSpinner style={{ width: 20, height: 20 }} />
                                       }
                                       return addresses[tripId]?.end || "Non disponible"
                                    }}
                                 />
                                 <Column
                                    header="Durée (min)"
                                    body={(row) => {
                                       const start = new Date(row.TRIP_START)
                                       const end = new Date(row.TRIP_END)
                                       return Math.round((end - start) / 1000 / 60)
                                    }}
                                 />
                                 <Column
                                    header="Type"
                                    body={(row) => (
                                       <Tag
                                          value={row.event_type}
                                          severity={row.event_type === "trip" ? "success" : "info"}
                                       />
                                    )}
                                 />
                              </DataTable>
                           </>
                        ) : (
                           <div className="text-center p-4">
                              <i className="pi pi-info-circle text-2xl mb-2" />
                              <p>Aucune donnée de performance disponible</p>
                           </div>
                        )}
                     </TabPanel>

                     {/* Tab 3: Documents */}
                     <TabPanel header="Documents" headerClassName="font-semibold">
                        <div className="surface-50 p-3 border-round-md">
                           <h3 className="mt-0 mb-3 flex align-items-center">
                              <i className="pi pi-folder mr-2 text-primary"></i>
                              Documents du chauffeur
                           </h3>
                           <Divider className="my-2" />
                           <div className="grid">
                              <div className="col-12 md:col-6">
                                 {renderDocument("Carte d'identité", chauffeur.FILE_CARTE_IDENTITE)}
                                 {renderDocument("Casier judiciaire", chauffeur.FILE_CASIER_JUDICIAIRE)}
                              </div>
                              <div className="col-12 md:col-6">
                                 {renderDocument("Permis de conduire", chauffeur.FILE_PERMIS)}
                                 {renderDocument("Identité complète", chauffeur.FILE_IDENTITE_COMPLETE)}
                              </div>
                           </div>

                           <h4 className="mt-4 mb-3">Aperçu des documents</h4>
                           <div className="flex flex-wrap justify-content-start gap-3">
                              {[
                                 { src: chauffeur.FILE_CARTE_IDENTITE, title: "Carte d'identité" },
                                 { src: chauffeur.FILE_CASIER_JUDICIAIRE, title: "Casier judiciaire" },
                                 { src: chauffeur.FILE_PERMIS, title: "Permis de conduire" },
                                 { src: chauffeur.FILE_IDENTITE_COMPLETE, title: "Identité complète" },
                              ].map((doc, index) => (
                                 <div key={index} className="document-preview">
                                    <Image
                                       src={doc.src}
                                       alt={doc.title}
                                       width="150"
                                       preview
                                       className="border-round-md shadow-1"
                                    />
                                    <div className="text-sm text-center mt-2 text-600">{doc.title}</div>
                                 </div>
                              ))}
                           </div>
                        </div>
                     </TabPanel>
                  </TabView>
               </Card>

               {/* Section historique */}
               <div className="mt-4">
                  <Card title="Historique des courses" className="shadow-3 border-round-xl" header={headerTemplate}>
                     <HistoriqueChauffeur chauffeur={chauffeur?.CHAUFFEUR_ID} />
                  </Card>
               </div>
            </div>
         </div>
          <CarDetailsModal
           car={selectedTrip}
           isOpen={isModalOpen}
            onClose={setIsModalOpen}
    />
      </>
   )
}
