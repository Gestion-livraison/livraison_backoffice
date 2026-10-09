/**
 * Composant ProprietaireDetail
 * Design professionnel sans ombrages ni bordures
 */

import { Image } from "primereact/image";
import { TabView, TabPanel } from "primereact/tabview";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import fetchApi from "../../../helpers/fetchApi";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import ProprietaireDocument from "./ProprietaireDocument";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { Tag } from "primereact/tag";
import { Badge } from "primereact/badge";
import { Skeleton } from "primereact/skeleton";
import { Button } from "primereact/button";
import ProprietaireChauffeur from "./ProprietaireChauffeur";
import ProprietaireItineraire from "./ProprietaireItineraire";

export default function ProprietaireDetail() {
   const { PROPRIETAIRE_ID } = useParams();
   const [loading, setLoading] = useState(true);
   const [data, setData] = useState();
   const [datacar, setDatacar] = useState();
   const navigate = useNavigate();

   useEffect(() => {
      (async () => {
         try {
            setLoading(true);
            const res = await fetchApi(`/admin/proprietaire/byid/${PROPRIETAIRE_ID}`);
            setData(res.result?.data.rows);
            setDatacar(res.result?.car);
         } catch (error) {
            console.error(error);
         } finally {
            setLoading(false);
         }
      })();
   }, [PROPRIETAIRE_ID]);

   const getTypeBadge = (type) => {
      const types = {
         "Personne physique": "success",
         "Personne morale": "warning",
         Entreprise: "info",
      };
      return types[type] || "primary";
   };

   const vehiculeBodyTemplate = (item) => (
      <div className="flex align-items-center gap-3">
         <div className="p-1 border-circle" style={{ background: "linear-gradient(to bottom right, #f0f0f0, #e0e0e0)" }}>
            <Image
               src={item?.PHOTO}
               alt="Véhicule"
               className="rounded-5"
               imageClassName="rounded-5 object-fit-cover"
               imageStyle={{ width: "30px", height: "30px" }}
              style={{ width: "30px", height: "30px" }}
              preview
            />
         </div>
         <div>
            <div className="font-bold text-md text-primary-900">
               {item.marques?.DESC_MARQUE} {item?.modele?.DESC_MODELE}
            </div>
            <div className="text-sm  text-color-secondary mt-1 flex align-items-center" style={{border:'1px solid black',background:'yellow'}}>
               {/* <i className="pi pi-tag mr-1 text-primary" /> */}
               <span className="ml-5 text-muted" style={{fontWeight:'bold'}}>{item?.PLAQUE}</span> 
            </div>
         </div>
      </div>
   );

   const colorBodyTemplate = (item) => (
      <div className="flex align-items-center gap-2">
         <div
            className="w-2rem h-2rem border-circle border-1 border-300"
            style={{ backgroundColor: `#${item.COULEUR}` }}
         />
         <span className="text-sm font-medium">#{item.COULEUR}</span>
      </div>
   );

   if (loading) {
      return (
         <div className="p-5 flex flex-column gap-4 bg-gradient-to-br from-surface-0 to-surface-200 border-round-xl">
            <div className="flex gap-4 align-items-center">
               <Skeleton shape="circle" size="180px" className="mr-4" />
               <div className="flex flex-column gap-2">
                  <Skeleton width="15rem" height="1.5rem" />
                  <Skeleton width="10rem" height="1rem" />
                  <Skeleton width="12rem" height="1rem" />
               </div>
            </div>
            <Divider />
            <Skeleton height="300px" className="w-full border-round-xl" />
         </div>
      );
   }

   return (
      <div className="px-5 py-6 main_content" style={{ background: "radial-gradient(circle at top left, #f8f9fa, #e9ecef)" }}>
         <div className="grid">
            {/* Profil utilisateur */}
            <div className="col-12 md:col-4">
               <Card className="border-none shadow-none  h-full  bg-blue-100 text-blue-600">
                  <div className="flex flex-column align-items-center text-center rounded-5">
                     <div className="relative">
                        <Image
                           src={data?.[0]?.PHOTO_PASSPORT || data?.[0]?.LOGO}
                           width="190"
                           height="190"
                           className="border-circle"
                           preview
                        />
                        {data?.[0]?.type_proprio && (
                           <>
                           <Badge
                              value={data[0].type_proprio?.DESC_TYPE_PROPRIETAIRE}
                              severity={getTypeBadge(data[0].type_proprio?.DESC_TYPE_PROPRIETAIRE)}
                              className="absolute top-0 right-0 mt-2 mr-2 border-round-xl"
                           />
                           </>
                        )}
                     </div>
                     <div className="mt-4">
                        <h5 className="m-0 text-1xl font-bold text-primary-800">
                           {data?.[0]?.NOM_PROPRIETAIRE} {data?.[0]?.PRENOM_PROPRIETAIRE}
                        </h5>
                       
                     </div>
                     <Divider className="w-full" />
                     <div className="w-full text-left px-4 text-sm text-800">

                         <div className="mb-3 flex align-items-center">
                           <i className="pi pi-id-card mr-2 text-primary" />
                           {data?.[0]?.CNI_OU_NIF}
                        </div>
                        <div className="mb-3 flex align-items-center">
                           <i className="pi pi-envelope mr-2 text-primary" />
                           {data?.[0]?.EMAIL}
                        </div>
                        <div className="mb-3 flex align-items-center">
                           <i className="pi pi-phone mr-2 text-primary" />
                           {data?.[0]?.TELEPHONE}
                        </div>
                        <div className="flex align-items-center">
                           <i className="pi pi-map-marker mr-2 text-primary" />
                           {data?.[0]?.ADRESSE}
                        </div>
                     </div>
                  </div>
               </Card>
            </div>

            {/* Détails et onglets */}
            <div className="col-12 md:col-8">
               <Card className="border-none shadow-none bg-white h-full">
                  <div className="grid">
                     <div className="col-12 md:col-4">
                        <h4 className="mb-2 text-900">Localisation</h4>
                        <div className="flex flex-wrap gap-2">
                           <Tag value={data?.[0]?.provinceproprio?.PROVINCE_NAME} />
                           <Tag value={data?.[0]?.communeproprio?.COMMUNE_NAME} />
                           <Tag value={data?.[0]?.zoneeproprio?.ZONE_NAME} />
                           <Tag value={data?.[0]?.collineproprio?.COLLINE_NAME} />
                        </div>
                     </div>

                     <div className="col-12 md:col-4">
                        <h4 className="mb-2 text-900">Catégorie</h4>
                        <div>
                           <Tag value={data?.[0]?.type_propriomorale? data?.[0]?.type_propriomorale?.DESC_TYPE_PROPRIO_MORALE:'N/A'} severity="info" />
                        </div>
                     </div>
                     <div className="col-12 md:col-4">
                        <h4 className="mb-2 text-900">Références</h4>
                        <div className="text-sm">
                           <div className="mb-2">
                              <span className="font-semibold">Personne de référence:</span>
                              <span className="ml-2">{data?.[0]?.PERSONNE_REFERENCE}</span>
                           </div>
                           <div>
                              <span className="font-semibold">RC:</span>
                              <Tag value={data?.[0]?.RC || "Non spécifié"} className="ml-2" severity="info" />
                           </div>
                        </div>
                     </div>
                  </div>

                  <Divider className="my-3" />

                  <TabView className="border-round-2xl bg-surface-100">
                    <TabPanel 
                        header={
                           <>
                              <i className="pi pi-car mr-2" />
                              Véhicules  <Badge 
                                 value={datacar?.length || 0} 
                                 severity="danger" 
                              />
                             
                           </>
                        }
                        >
                        <DataTable
                           value={datacar}
                           stripedRows
                           paginator
                           rows={5}
                           size="small"
                           className="p-datatable-sm border-round-xl"
                           emptyMessage="Aucun véhicule trouvé"
                           onRowClick={(e) => navigate(`/verifications/detail/${e.data?.VEHICULE_ID}`)}
                        >
                           <Column header="Véhicule" body={vehiculeBodyTemplate} style={{ minWidth: "250px" }} />
                           <Column header="Couleur" body={colorBodyTemplate} style={{ minWidth: "120px" }} />
                           <Column
                              header="Kilométrage"
                              body={(item) => `${item?.KILOMETRAGE} km`}
                              style={{ minWidth: "120px" }}
                           />
                           <Column header="Châssis" field="NUMERO_CHASSIS" style={{ minWidth: "200px" }} />
                        </DataTable>
                     </TabPanel>

                     <TabPanel header="Documents" leftIcon="pi pi-folder mr-2">
                        <ProprietaireDocument document={data} />
                     </TabPanel>

                     <TabPanel header="Historique" leftIcon="pi pi-history mr-2">
                        <div className="text-center py-6">
                           <i className="pi pi-inbox text-5xl text-400 mb-3" />
                           <h5>Historique vide</h5>
                           <p className="text-sm text-600">Aucune activité récente</p>
                        </div>
                     </TabPanel>
                     <TabPanel header="Chauffeur" leftIcon="pi pi-user mr-2">
                        <ProprietaireChauffeur datas={PROPRIETAIRE_ID}/>
                     </TabPanel>
                     {data?.[0]?.type_propriomorale?.ID_TYPE_PROPRIO_MORALE == 3? <TabPanel header="Itineraire" leftIcon="pi pi-map-marker mr-2">
                        {/* <ProprietaireChauffeur datas={PROPRIETAIRE_ID}/> */}
                        <ProprietaireItineraire datas={PROPRIETAIRE_ID}/>
                     </TabPanel>:null}
                  </TabView>
               </Card>
            </div>
         </div>
      </div>
   );
}
