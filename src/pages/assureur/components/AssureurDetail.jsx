import React, { useEffect, useState } from "react"
import { Card } from "primereact/card"
import { Tag } from "primereact/tag"
import { TabMenu } from "primereact/tabmenu"
import { Button } from "primereact/button"
import { Avatar } from "primereact/avatar"
import { Badge } from "primereact/badge"
import { Divider } from "primereact/divider"
import fetchApi from "../../../helpers/fetchApi"
import { useNavigate, useParams } from "react-router-dom"
import DashbordAssureur from "./DashorbdAssureur"

export default function AssureurDetail() {
   const [activeTab, setActiveTab] = useState(0)
   const [loading, setLoading] = useState(false)
   const [data, setData] = useState()
   const [datacar, setDatacar] = useState()
   const { ID_ASSUREUR } = useParams()

   useEffect(() => {
      ;(async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/assureur/byid/${ID_ASSUREUR}`)
            setData(res.result?.data.rows)
            setDatacar(res.result?.vehicule)
         } catch (error) {
            console.error(error)
         } finally {
            setLoading(false)
         }
      })()
   }, [ID_ASSUREUR])

   // Données mockées
   const assureurData = {
      id: "ASS001",
      nom: "SONARWA Assurance",
      logo: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop&crop=center",
      nif: "4000123456",
      email: "contact@sonarwa.rw",
      telephone: "+250 788 123 456",
      adresse: "KN 3 Ave, Kigali, Rwanda",
      dateCreation: "2018-03-15",
      statut: "Actif",
      note: 4.8,
      nombreVehicules: 1247,
      nombreClients: 3456,
      chiffreAffaires: "2.4M USD",
      description:
         "SONARWA est une compagnie d'assurance leader au Rwanda, offrant une gamme complète de produits d'assurance automobile, habitation et vie.",
      services: ["Assurance Auto", "Assurance Habitation", "Assurance Vie", "Assurance Santé"],
      stats: {
         policesActives: 1247,
         sinistresTraites: 89,
         tauxSatisfaction: 96,
         croissanceAnnuelle: 12.5,
      },
   }

   const vehiculesRecents = [
      { plaque: "RAB 123A", proprietaire: "Jean Mukamana", dateAjout: "2024-06-10", statut: "Actif" },
      { plaque: "RAC 456B", proprietaire: "Marie Uwimana", dateAjout: "2024-06-09", statut: "Actif" },
      { plaque: "RAD 789C", proprietaire: "Paul Nsengimana", dateAjout: "2024-06-08", statut: "Suspendu" },
   ]

   const tabs = [
      { label: "Vue d'ensemble", icon: "pi pi-building" },
      { label: "Véhicules", icon: "pi pi-car" },
      { label: "Statistiques", icon: "pi pi-chart-line" },
      { label: "Documents", icon: "pi pi-file" },
   ]

   const renderStars = () => {
      const stars = []
      for (let i = 1; i <= 5; i++) {
         stars.push(
            <i
               key={i}
               className={`pi ${i <= Math.floor(assureurData.note) ? "pi-star-fill text-yellow-500" : "pi-star text-gray-300"}`}
            />,
         )
      }
      return stars
   }

   const header = (
      <div className="p-4 relative" style={{ background: "linear-gradient(to right, #3b82f6, #8b5cf6)", opacity: 0.1 }}>
         <div className="absolute inset-0"></div>
      </div>
   )

   const navigate=useNavigate()
   return (
      <div className="main_content">
         <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
               {/* Header principal */}
               <Card header={header} className="relative overflow-hidden mb-6 shadow-none">
                  <div className="flex flex-column md:flex-row justify-content-between">
                     <div className="flex flex-column md:flex-row align-items-start gap-5">
                        <div className="relative">
                           <Avatar
                              image={data?.[0]?.ICON_LOGO}
                              size="xlarge"
                              shape="circle"
                              className="border-2 border-white shadow-4"
                           />
                           <Badge
                              value=" "
                              className="bg-green-500 border-2 border-white"
                              style={{ bottom: "0", right: "0" }}
                           />
                        </div>

                        <div className="flex flex-column gap-3">
                           <div className="flex align-items-center gap-3">
                              <h1 className="text-3xl font-bold text-gray-900 m-0">{data?.[0]?.ASSURANCE}</h1>
                              <Tag value={assureurData.statut} severity="success" className="text-base" />
                           </div>

                           <div className="flex align-items-center gap-2">
                              {renderStars()}
                              <span className="text-sm text-gray-600">{assureurData.note}/5</span>
                           </div>

                           <p className="text-gray-600 max-w-2xl mt-0">
                              {data?.[0]?.ASSURANCE} est une compagnie d'assurance leader au Burundi, offrant une gamme
                              complète de produits d'assurance automobile, habitation et vie
                           </p>
                        </div>
                     </div>

                     <div className="flex gap-2 mt-4 md:mt-0">
                        <Button icon="pi pi-pencil" className="p-button-text p-button-secondary" />
                        <Button icon="pi pi-share-alt" className="p-button-text p-button-secondary" />
                        <Button icon="pi pi-download" className="p-button-text p-button-secondary" />
                        <Button icon="pi pi-ellipsis-h" className="p-button-text p-button-secondary" />
                     </div>
                  </div>
               </Card>

               {/* Statistiques */}
               <div className="grid">
                  <div className="col-12 md:col-3">
                     <Card className="mb-0 hover:shadow-5 shadow-none transition-shadow transition-duration-300 bg-blue-100 text-blue-600">
                        <div className="flex justify-content-between align-items-center">
                           <div>
                              <p className="text-sm font-medium text-gray-600 mb-1">Véhicules Assurés</p>
                              <p className="text-3xl font-bold text-blue-600 m-0">{datacar?.length}</p>
                           </div>
                           <i className="pi pi-car text-2xl bg-blue-100 text-blue-600 p-3 border-circle"></i>
                        </div>
                        <div className="flex align-items-center text-sm mt-3">
                           <i className="pi pi-arrow-up text-green-500 mr-1"></i>
                           <span className="text-green-600 font-medium">+{assureurData.stats.croissanceAnnuelle}%</span>
                           <span className="text-gray-500 ml-1">ce mois</span>
                        </div>
                     </Card>
                  </div>

                  <div className="col-12 md:col-3">
                     <Card className="mb-0 hover:shadow-5 shadow-none transition-shadow transition-duration-300 bg-green-100 text-green-600 ">
                        <div className="flex justify-content-between align-items-center">
                           <div>
                              <p className="text-sm font-medium text-gray-600 mb-1">Clients Actifs</p>
                              <p className="text-3xl font-bold text-green-600 m-0">
                                 {assureurData.nombreClients.toLocaleString()}
                              </p>
                           </div>
                           <i className="pi pi-users text-2xl bg-green-100 text-green-600 p-3 border-circle"></i>
                        </div>
                        <div className="text-sm mt-3">
                           <span className="text-gray-500">Satisfaction: </span>
                           <span className="text-green-600 font-medium">{assureurData.stats.tauxSatisfaction}%</span>
                        </div>
                     </Card>
                  </div>

                  <div className="col-12 md:col-3">
                     <Card className="mb-0 hover:shadow-5 shadow-none transition-shadow transition-duration-300 bg-orange-100 text-orange-600">
                        <div className="flex justify-content-between align-items-center">
                           <div>
                              <p className="text-sm font-medium text-gray-600 mb-1">Sinistres Traités</p>
                              <p className="text-3xl font-bold text-orange-600 m-0">
                                 {assureurData.stats.sinistresTraites}
                              </p>
                           </div>
                           <i className="pi pi-shield text-2xl bg-orange-100 text-orange-600 p-3 border-circle"></i>
                        </div>
                        <div className="text-sm mt-3">
                           <span className="text-gray-500">Ce mois</span>
                        </div>
                     </Card>
                  </div>

                  <div className="col-12 md:col-3">
                     <Card className="mb-0 hover:shadow-5 transition-shadow shadow-none transition-duration-300 bg-purple-100 text-purple-600">
                        <div className="flex justify-content-between align-items-center">
                           <div>
                              <p className="text-sm font-medium text-gray-600 mb-1">Chiffre d'Affaires</p>
                              <p className="text-3xl font-bold text-purple-600 m-0">{assureurData.chiffreAffaires}</p>
                           </div>
                           <i className="pi pi-chart-line text-2xl bg-purple-100 text-purple-600 p-3 border-circle"></i>
                        </div>
                        <div className="text-sm mt-3">
                           <span className="text-gray-500">Annuel</span>
                        </div>
                     </Card>
                  </div>
               </div>

               {/* Navigation par onglets */}
               <TabMenu
                  model={tabs}
                  activeIndex={activeTab}
                  onTabChange={(e) => setActiveTab(e.index)}
                  className="mt-5 mb-4 bg-white border-round-top"
               />

               {/* Contenu principal */}
               <div className="grid">
                  <div className="col-12 lg:col-8">
                     {activeTab === 0 && (
                        <>
                           <Card title="Informations Générales " className="mb-4 shadow-none">
                              <div className="grid">
                                 <div className="col-12 md:col-6">
                                    <div className="flex align-items-center gap-3 p-3 bg-gray-50 border-round mb-3">
                                       <i className="pi pi-id-card text-gray-600"></i>
                                       <div>
                                          <p className="text-sm text-gray-600 mb-1">NIF</p>
                                          <p className="font-semibold m-0">{data?.[0]?.NIF}</p>
                                       </div>
                                    </div>

                                    <div className="flex align-items-center gap-3 p-3 bg-gray-50 border-round">
                                       <i className="pi pi-phone text-gray-600"></i>
                                       <div>
                                          <p className="text-sm text-gray-600 mb-1">Téléphone</p>
                                          <p className="font-semibold m-0">{data?.[0]?.TELEPHONE}</p>
                                       </div>
                                    </div>
                                 </div>

                                 <div className="col-12 md:col-6">
                                    <div className="flex align-items-center gap-3 p-3 bg-gray-50 border-round mb-3">
                                       <i className="pi pi-envelope text-gray-600"></i>
                                       <div>
                                          <p className="text-sm text-gray-600 mb-1">Email</p>
                                          <p className="font-semibold m-0">{data?.[0]?.EMAIL}</p>
                                       </div>
                                    </div>

                                    <div className="flex align-items-center gap-3 p-3 bg-gray-50 border-round">
                                       <i className="pi pi-calendar text-gray-600"></i>
                                       <div>
                                          <p className="text-sm text-gray-600 mb-1">Date de création</p>
                                          <p className="font-semibold m-0">
                                             {new Date(data?.[0]?.DATE_INS).toLocaleDateString("fr-FR")}
                                          </p>
                                       </div>
                                    </div>
                                 </div>

                                 <div className="col-12">
                                    <div className="flex align-items-start gap-3 p-3 bg-gray-50 border-round mt-3">
                                       <i className="pi pi-map-marker text-gray-600 mt-1"></i>
                                       <div>
                                          <p className="text-sm text-gray-600 mb-1">Adresse</p>
                                          <p className="font-semibold m-0">{data?.[0]?.ADRESSE}</p>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           </Card>

                           <Card title="Services Proposés" className="shadow-none">
                              <div className="flex flex-wrap gap-2">
                                 {assureurData.services.map((service, index) => (
                                    <Tag key={index} value={service} className="mr-2 mb-2" />
                                 ))}
                              </div>
                           </Card>
                        </>
                     )}

                     {activeTab === 1 && (
                        <Card
                           title={
                              <div className="flex align-items-center justify-content-between">
                                 <span>Véhicules Récents</span>
                                 <Tag value={`${datacar?.length} récents`} severity="info" />
                              </div>
                           }
                           className="shadow-none"
                        >
                           <div className="flex flex-column gap-3">
                              {datacar.map((vehicule, index) => (
                                 <div
                                 onClick={() => {
                                    navigate(`/verifications/detail/${vehicule?.VEHICULE_ID}`)
                                   }}
                                    key={index}
                                    className="flex align-items-center justify-content-between p-3 bg-gray-50 border-round cursor-pointer hover:bg-gray-100"
                                 >
                                    <div className="flex align-items-center gap-3">
                                       <div className="bg-blue-100 p-3 border-round">
                                          <i className="pi pi-car text-blue-600"></i>
                                       </div>
                                       <div>
                                          <div>
                                             <p className="font-semibold m-0">
                                                {vehicule?.marques?.DESC_MARQUE} {vehicule?.modele?.DESC_MODELE}
                                             </p>
                                             <p className="font-semibold m-0">{vehicule?.PLAQUE}</p>
                                          </div>
                                          {/* Correction: Accéder aux propriétés spécifiques du propriétaire */}
                                          <p className="text-sm text-gray-600 m-0">
                                             {vehicule?.proprietaire?.NOM_PROPRIETAIRE}{" "}
                                             {vehicule?.proprietaire?.PRENOM_PROPRIETAIRE}
                                          </p>
                                       </div>
                                    </div>
                                    <div className="text-right">
                                       <Tag
                                          value={vehicule?.IS_ACTIVE === 1 ? "Actif" : "Inactif"}
                                          severity={vehicule?.IS_ACTIVE === 1 ? "success" : "warning"}
                                       />
                                       <p className="text-sm text-gray-500 mt-1 m-0">
                                          {new Date(vehicule?.DATE_SAVE).toLocaleDateString("fr-FR")}
                                       </p>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        </Card>
                     )}
                     {activeTab === 2 && (
                        <Card className="shadow-none">
                           <div className="flex flex-column gap-3">
                              <DashbordAssureur data={datacar} />
                           </div>
                        </Card>
                     )}
                  </div>

                  {/* Sidebar */}
                  <div className="col-12 lg:col-4">
                     <Card title="Actions Rapides" className="mb-4 shadow-none">
                        <div className="flex flex-column gap-3">
                           <Button
                              label="Modifier les informations"
                              icon="pi pi-pencil"
                              className="p-button-text p-button-secondary text-left justify-content-start p-3"
                           />
                           <Button
                              label="Voir tous les véhicules"
                              icon="pi pi-car"
                              className="p-button-text p-button-success text-left justify-content-start p-3"
                           />
                           <Button
                              label="Générer un rapport"
                              icon="pi pi-file"
                              className="p-button-text p-button-help text-left justify-content-start p-3"
                           />
                        </div>
                     </Card>

                     <Card title="Activité Récente" className="shadow-none">
                        <div className="flex flex-column gap-4">
                           <div className="flex align-items-start gap-3">
                              <div className="bg-blue-500 border-circle w-2 h-2 mt-2"></div>
                              <div>
                                 <p className="font-medium m-0">Nouveau véhicule ajouté</p>
                                 <p className="text-xs text-gray-500 m-0">Il y a 2 heures</p>
                              </div>
                           </div>
                           <Divider className="m-0" />
                           <div className="flex align-items-start gap-3">
                              <div className="bg-green-500 border-circle w-2 h-2 mt-2"></div>
                              <div>
                                 <p className="font-medium m-0">Police d'assurance renouvelée</p>
                                 <p className="text-xs text-gray-500 m-0">Il y a 1 jour</p>
                              </div>
                           </div>
                           <Divider className="m-0" />
                           <div className="flex align-items-start gap-3">
                              <div className="bg-orange-500 border-circle w-2 h-2 mt-2"></div>
                              <div>
                                 <p className="font-medium m-0">Sinistre déclaré</p>
                                 <p className="text-xs text-gray-500 m-0">Il y a 3 jours</p>
                              </div>
                           </div>
                        </div>
                     </Card>
                  </div>
               </div>
            </div>
         </div>
      </div>
   )
}
