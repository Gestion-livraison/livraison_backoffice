import { useState, useEffect, useCallback, useRef } from "react"
import {
   MapPin,
   Clock,
   Calendar,
   Route,
   Phone,
   Mail,
   Star,
   Truck,
   User,
   Navigation,
   AlertCircle,
   CheckCircle,
   ArrowLeft,
   MessageCircle,
   Zap,
   Shield,
   Award,
   TrendingUp,
   Eye,
   Download,
   Share2,
   Timer,
   Activity,
} from "lucide-react"
import { Button } from "primereact/button"
import { Card } from "primereact/card"
import { Tag } from "primereact/tag"
import { Message } from "primereact/message"
import { ProgressBar } from "primereact/progressbar"
import { Skeleton } from "primereact/skeleton"
import { Divider } from "primereact/divider"
import { Avatar } from "primereact/avatar"
import { Badge } from "primereact/badge"
import { Chip } from "primereact/chip"
import fetchApi from "../../../helpers/fetchApi"
import { useParams } from "react-router-dom"
import { use } from "react"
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
export const MAPBOX_TOKEN = "pk.eyJ1IjoiZHVraXp3ZSIsImEiOiJja3pvYmg1cnMzNmswMnVueTU4YnEyczgzIn0.qEoChU3ktP0_WUusXi9ZCg"

export default function DetailItineraire() {
   const [itineraire, setItineraire] = useState(null)
   const [loading, setLoading] = useState(true)
   const [activeTab, setActiveTab] = useState(0)
   const [utilisateur, setUtilisateur] = useState()
   const mapRef = useRef(null)
   const [mapStyle, setMapStyle] = useState({
      style: "mapbox://styles/mapbox/streets-v8",
      name: "Default",
      imageSrc: "/images/type-street.png",
   })

   const [totalRecords, setTotalRecords] = useState(0)
   const { ID_ITINERAIRE } = useParams()
   const fetchInforItineraire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/itineraire/byid/${ID_ITINERAIRE}`
         let url = baseurl
         const res = await fetchApi(url)
         setUtilisateur(res.result.data)
         setTotalRecords(res.result.totalRecords)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchInforItineraire()
   }, [fetchInforItineraire])

   const tabMenuItems = [
      { label: "Vue d'ensemble", icon: "pi pi-eye" },
      { label: "Détail du trajet", icon: "pi pi-map" },
      { label: "Dashbord du trajet", icon: "pi pi-chart-line" },
   ]
   const statuts = utilisateur?.[0]?.affectations?.[0]?.STATUS_AFFECTATION
   const getStatutSeverity = (statuts) => {
   switch (statuts) {
      case 0:
         return "info";
      case 1:
         return "success"; // Pour En cours
      case 2:
         return "secondary"; // Pour Terminé
      case 3:
         return "danger";   // Pour Annulé
      default:
         return "secondary";
   }
   }
   const getPrioriteSeverity = (priorite) => {
      switch (priorite) {
         case "Haute":
            return "danger"
         case "Moyenne":
            return "warning"
         case "Basse":
            return "success"
         default:
            return "secondary"
      }
   }

   if (loading) {
      return (
         <div className="min-h-screen bg-gray-50 flex align-items-center justify-content-center p-4">
            <Card className="text-center shadow-none max-w-md">
               <div className="inline-flex align-items-center justify-content-center w-4rem h-4rem bg-primary-100 border-circle mb-3">
                  <i className="pi pi-spin pi-spinner text-primary text-2xl"></i>
               </div>
               <h3 className="text-900 font-semibold text-xl mb-2">Chargement de l'itinéraire</h3>
               <p className="text-600 mb-0">Récupération des données en temps réel...</p>
            </Card>
         </div>
      )
   }

   if (!utilisateur) {
      return (
         <div className="min-h-screen bg-gray-50 flex align-items-center justify-content-center p-4">
            <Card className="text-center max-w-md shadow-none">
               <div className="inline-flex align-items-center justify-content-center w-4rem h-4rem bg-red-100 border-circle mb-3">
                  <AlertCircle className="text-red-500" size={24} />
               </div>
               <h3 className="text-900 font-semibold text-xl mb-2">Itinéraire introuvable</h3>
               <p className="text-600 mb-4">L'itinéraire demandé n'existe pas ou a été supprimé</p>
               <Button icon="pi pi-arrow-left" label="Retour à la liste" className="p-button-primary" />
            </Card>
         </div>
      )
   }

   const header = (
      <div className="flex align-items-center justify-content-between">
         <div className="flex align-items-center">
            <Button icon="pi pi-arrow-left" text className="mr-3" />
            <div>
               <div className="flex align-items-center gap-3 mb-2">
                  <h1 className="text-900 font-bold text-3xl m-0">Itinéraire </h1>
                  {/* <Tag value={itineraire.priorite} severity={getPrioriteSeverity(itineraire.priorite)} rounded /> */}
               </div>
               <div className="flex align-items-center text-600">
                  <MapPin size={16} className="mr-2" />
                  <span className="font-medium">{utilisateur?.[0]?.DESCRIPTION}</span>
               </div>
            </div>
         </div>

         <div className="flex align-items-center gap-4">
            <div className="flex align-items-center gap-4">
               <Tag
               value={
                  statuts === 0 ? "En attente de validaton" :
                  statuts === 1 ? "En cours" : statuts===2?
                  "Terminé":"Pas d affectation disponible"
               }
               severity={getStatutSeverity(statuts)}
               className="font-bold"
               />
            </div>
         </div>
      </div>
   )

   return (
      <div className="min-h-screen bg-gray-100 main_content">
         {/* Header */}
         <Card className="sticky top-0 z-5  mt-2 shadow-none border-bottom-1 surface-border" header={header} />
         <div className="p-4">
            <div className="grid mb-4">
               <div className="col-12 md:col-3">
                  <Card
                     style={{
                        borderRadius: "8px",
                     }}
                     className="shadow-none bg-yellow-100"
                  >
                     <div className="flex align-items-center justify-content-between mb-3">
                        <div>
                           <span className="block text-500 font-medium mb-1">Vitesse moyenne</span>
                           <div className="text-dark  text-xl "> 0 km/h</div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-yellow-100 border-round w-3rem h-3rem">
                           <Zap className="text-yellow-500" size={24} />
                        </div>
                     </div>
                  </Card>
               </div>
               <div className="col-12 md:col-3">
                  <Card
                     style={{
                        borderRadius: "8px",
                     }}
                     className="shadow-none bg-green-100"
                  >
                     <div className="flex align-items-center justify-content-between mb-3">
                        <div>
                           <span className="block text-500 font-medium mb-1">Consommation</span>
                           <div className="text-dark  text-xl">0 L/100 km</div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-green-100 border-round w-3rem h-3rem">
                           <Truck className="text-green-500" size={24} />
                        </div>
                     </div>
                  </Card>
               </div>
               <div className="col-12 md:col-3">
                  <Card
                     style={{
                        borderRadius: "8px",
                     }}
                     className="shadow-none bg-blue-100"
                  >
                     <div className="flex align-items-center justify-content-between mb-3">
                        <div>
                           <span className="block text-500 font-medium mb-1">Durée Total du trajet</span>
                           <div className="text-dark text-xl"> 00 h 00 min</div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-blue-100 border-round w-3rem h-3rem">
                           <Shield className="text-blue-500" size={24} />
                        </div>
                     </div>
                  </Card>
               </div>
               <div className="col-12 md:col-3">
                  <Card
                     style={{
                        borderRadius: "8px",
                     }}
                     className="shadow-none bg-purple-100"
                  >
                     <div className="flex align-items-center justify-content-between mb-3">
                        <div>
                           <span className="block text-500 font-medium mb-1">Satisfaction</span>
                           <div className="text-dark  text-xl">0 %</div>
                        </div>
                        <div className="flex align-items-center justify-content-center bg-purple-100 border-round w-3rem h-3rem">
                           <Award className="text-purple-500" size={24} />
                        </div>
                     </div>
                  </Card>
               </div>
            </div>

            {/* Navigation par onglets */}
            <Card
               className="shadow-none mb-4"
               style={{
                  borderRadius: "8px",
               }}
            >
               <div className="flex border-bottom-1 surface-border">
                  {tabMenuItems.map((item, index) => (
                     <Button
                        key={index}
                        onClick={() => setActiveTab(index)}
                        className={`flex-1 p-3 border-none bg-transparent cursor-pointer transition-colors transition-duration-150 ${
                           activeTab === index
                              ? "text-primary border-bottom-3 border-primary"
                              : "text-700 hover:text-900 hover:bg-gray-50"
                        }`}
                        icon={item.icon}
                        label={item.label}
                        text
                     />
                  ))}
               </div>
            </Card>

            <div className="grid">
               {/* Contenu principal */}
               <div className="col-12 lg:col-8">
                  {activeTab === 0 && (
                     <div className="flex flex-column gap-4">
                        {/* Informations principales */}
                        <Card
                           title="Détails de l'itinéraire"
                           className="shadow-none"
                           titleTemplate={
                              <>
                                 <Route className="mr-2 text-primary" size={24} />
                                 Détails de l'itinéraire
                              </>
                           }
                        >
                           <div className="grid">
                              <div className="col-12 md:col-6">
                                 <div className="surface-100 p-3 border-round mb-3">
                                    <div className="flex align-items-center">
                                       <Calendar className="text-primary mr-3" size={20} />
                                       <div>
                                          <div className="text-500 text-sm">Date de départ</div>
                                          <div className="text-900 font-semibold">
                                             {moment(utilisateur?.[0]?.affectations?.[0]?.DATE_AFFECTATION).format(
                                                "DD/MM/YYYY",
                                             )}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                              <div className="col-12 md:col-6">
                                 <div className="surface-100 p-3 border-round mb-3">
                                    <div className="flex align-items-center">
                                       <Clock className="text-primary mr-3" size={20} />
                                       <div>
                                          <div className="text-500 text-sm">Heure de départ</div>
                                          <div className="text-900 font-semibold">
                                             {utilisateur?.[0]?.affectations?.[0]?.HEURE_DEPART}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                              <div className="col-12 md:col-6">
                                 <div className="surface-100 p-3 border-round mb-3">
                                    <div className="flex align-items-center">
                                       <MapPin className="text-primary mr-3" size={20} />
                                       <div>
                                          <div className="text-500 text-sm">Distance totale</div>
                                          <div className="text-900 font-semibold">20</div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                              <div className="col-12 md:col-6">
                                 <div className="surface-100 p-3 border-round mb-3">
                                    <div className="flex align-items-center">
                                       <Timer className="text-primary mr-3" size={20} />
                                       <div>
                                          <div className="text-500 text-sm">Durée de repos</div>
                                          <div className="text-900 font-semibold">
                                             {utilisateur?.[0]?.TEMPS_REPOS} min
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </Card>

                        {/* Visualisation du trajet */}
                        <Card
                           className="shadow-none"
                           title="Temps reel"
                           titleTemplate={
                              <>
                                 <MapPin className="mr-2 text-primary" size={24} />
                              </>
                           }
                        >
                           <div style={{ height: "400px", borderRadius: "8px", overflow: "hidden" }}>
                              <Map
                                 initialViewState={{
                                    longitude: 29.3801993,
                                    latitude: -3.3870279,
                                    zoom: 12,
                                    pitch: 45,
                                 }}
                                 projection={"globe"}
                                 mapStyle={mapStyle.style}
                                 mapboxAccessToken={MAPBOX_TOKEN}
                                 ref={mapRef}
                                 style={{
                                    width: "100%",
                                 }}
                              ></Map>
                           </div>
                        </Card>
                     </div>
                  )}

                  {activeTab === 1 && (
                     <Card
                        // title="Détail du trajet"
                        titleTemplate={
                           <>
                              <Navigation className="mr-2 text-primary" size={24} />
                           </>
                        }
                        className="shadow-none"
                     >
                        <div className="text-center py-6">
                           <i className="pi pi-inbox text-5xl text-400 mb-3" />

                           <p className="text-sm text-600">Aucune activité récente</p>
                        </div>
                     </Card>
                  )}

                  {activeTab === 2 && (
                     <Card
                        // title="Dashbord du trajet"
                        titleTemplate={
                           <>
                              <TrendingUp className="mr-2 text-primary" size={24} />
                           </>
                        }
                     >
                        <div className="text-center py-6">
                           <i className="pi pi-inbox text-5xl text-400 mb-3" />

                           <p className="text-sm text-600">Aucune activité récente</p>
                        </div>
                     </Card>
                  )}
               </div>

               {/* Sidebar droite */}
               <div className="col-12 lg:col-4">
                  <div className="flex flex-column gap-4">
                     {/* Carte du chauffeur */}
                     <Card
                        title="Chauffeur assigné"
                        className="shadow-none"
                        style={{
                           borderRadius: "8px",
                        }}
                     >
                        <div className="text-center mb-4">
                           <Avatar
                              image={utilisateur?.[0].affectations?.[0]?.chauffeur.PHOTO_PASSPORT}
                              size="xlarge"
                              shape="circle"
                              className="mb-2"
                           />
                           {/* {itineraire.chauffeur.statut_en_ligne && (
                              <Badge
                                 value=""
                                 severity="success"
                                 className="absolute"
                                 style={{ bottom: "0.5rem", right: "0" }}
                              />
                           )} */}
                           <div className="text-900 font-bold text-lg">
                              {utilisateur?.[0].affectations?.[0]?.chauffeur.NOM}{" "}
                              {utilisateur?.[0].affectations?.[0]?.chauffeur.PRENOM}
                           </div>

                           <div className="flex align-items-center justify-content-center mt-2">
                              {/* <div className="flex text-yellow-500">
                                 {[...Array(5)].map((_, i) => (
                                    <Star
                                       key={i}
                                       className={`w-1rem h-1rem ${i < Math.floor(itineraire.chauffeur.note) ? "fill-current" : ""}`}
                                    />
                                 ))}

                              </div> */}
                              <span className="ml-2 text-600 font-medium">3/5</span>
                           </div>

                           <div className="text-600 mt-1">12 ans d'expérience</div>
                        </div>

                        <div className="flex flex-column gap-2 mb-4">
                           <Button icon="pi pi-phone" label="Appeler" className="p-button-primary p-button-raised" />
                           <Button icon="pi pi-comment" label="Message" className="p-button-success p-button-raised" />
                        </div>

                        {/* Badges du chauffeur */}
                        <div className="mb-3">
                           <div className="text-600 text-sm font-medium mb-2">Autre informations</div>
                           <div className="flex flex-wrap gap-1">
                              <div>
                                 <i className="pi pi-id-card text-primary"></i>{" "}
                                 {utilisateur?.[0]?.affectations?.[0]?.chauffeur?.NUMERO_PERMIS}
                              </div>
                              <div className="ml-2">
                                 <i className="pi pi-phone text-primary"></i>{" "}
                                 {utilisateur?.[0]?.affectations?.[0]?.chauffeur?.NUMERO_TELEPHONE}
                              </div>
                           </div>
                        </div>
                     </Card>

                     {/* Carte du véhicule */}
                     <Card title="Véhicule assigné">
                        <div className="text-center mb-4">
                           <img
                              src={utilisateur?.[0].affectations?.[0]?.vehicule.PHOTO}
                              alt={`${utilisateur?.[0].affectations?.[0]?.vehicule?.marques?.DESC_MARQUE} ${utilisateur?.[0].affectations?.[0]?.vehicule?.modele?.DESC_MODELE}`}
                              className="w-full h-8rem object-fit-cover border-round mb-3"
                           />
                           <div className="text-900 font-bold text-lg">
                              {utilisateur?.[0].affectations?.[0]?.vehicule?.marques?.DESC_MARQUE}{" "}
                              {utilisateur?.[0].affectations?.[0]?.vehicule?.modele?.DESC_MODELE}
                           </div>
                           <div className="text-600 font-mono text-sm">
                              {utilisateur?.[0].affectations?.[0]?.vehicule?.PLAQUE}
                           </div>
                        </div>

                        <div className="grid">
                           <div className="col-6">
                              <div className="surface-100 p-2 border-round text-center mb-2">
                                 <div className="text-xs text-500 uppercase">Année</div>
                                 <div className="font-bold text-900">
                                    {utilisateur?.[0].affectations?.[0]?.vehicule?.ANNEE_FABRICATION}
                                 </div>
                              </div>
                           </div>
                           <div className="col-6">
                              <div className="surface-100 p-2 border-round text-center mb-2">
                                 <div className="text-xs text-500 uppercase">Proprietaire</div>
                                 <div className="font-bold text-900 text-sm">
                                    {utilisateur?.[0].affectations?.[0]?.vehicule?.proprietaire?.NOM_PROPRIETAIRE}
                                 </div>
                              </div>
                           </div>
                           <div className="col-6">
                              <div className="surface-100 p-2 border-round text-center mb-2">
                                 <div className="text-xs text-500 uppercase">Kilometrage</div>
                                 <div className="font-bold text-900">
                                    {utilisateur?.[0].affectations?.[0]?.vehicule?.KILOMETRAGE}
                                 </div>
                              </div>
                           </div>
                           <div className="col-6">
                              <div className="surface-100 p-2 border-round text-center mb-2">
                                 <div className="text-xs text-500 uppercase">État</div>
                                 <div className="font-bold text-green-600">
                                    {utilisateur?.[0].affectations?.[0]?.vehicule?.etat_vehicule?.DESCRIPTION}
                                 </div>
                              </div>
                           </div>
                        </div>

                        <div className="surface-100 p-3 border-round mt-3">
                           <div className="flex justify-content-between text-sm mb-1">
                              <span className="text-600">Assurance:</span>
                              <span className="font-medium">
                                 {utilisateur?.[0].affectations?.[0]?.vehicule?.DATE_FIN_ASSURANCE}
                              </span>
                           </div>
                           <div className="flex justify-content-between text-sm mb-1">
                              <span className="text-600">Contrôle Technique</span>
                              <span className="font-medium">
                                 {utilisateur?.[0].affectations?.[0]?.vehicule?.DATE_FIN_CONTROTECHNIK}
                              </span>
                           </div>
                           <div className="flex justify-content-between text-sm">
                              <span className="text-600">Code IMEI:</span>
                              <span className="font-medium">{utilisateur?.[0].affectations?.[0]?.vehicule?.CODE}</span>
                           </div>
                        </div>
                        <Button
                           icon="pi pi-truck"
                           label="Détails du véhicule"
                           className="p-button-outlined p-button-secondary w-full mt-3"
                        />
                     </Card>
                  </div>
               </div>
            </div>
         </div>
      </div>
   )
}
