import { useParams } from "react-router-dom"
import { Card } from "primereact/card"
import fetchApi from "../../../helpers/fetchApi"
import { useEffect, useState } from "react"
import moment from "moment"
import { Image } from "primereact/image"
import { Skeleton } from "primereact/skeleton"
import Lottie from 'lottie-react';
 import animationData from '../../../../public/lotties/animation.json'; // Adjust the path to your Lottie animation file
export default function AnomalieDetail() {
   const { ID_ANOMALIE_VEHICULE } = useParams()
   const [data, setData] = useState([])
   const [loaading, setLoading] = useState(false)

   useEffect(() => {
      ;(async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/anomalie/detail/${ID_ANOMALIE_VEHICULE}`)
            setData(res.result?.data.rows)
            // setDatacar(res.result?.vehicule)
         } catch (error) {
            console.error(error)
         } finally {
            setLoading(false)
         }
      })()
   }, [ID_ANOMALIE_VEHICULE])

   const [folderimange, showFolderimange] = useState(true)
   const showFolder = () => {
      showFolderimange(!folderimange)
   }

   return (
      <>
         <div className="main_content" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
           {loaading?(
            <>
             <Lottie
              animationData={animationData}
              loop={true}
              autoplay={true}
              style={{
                width: 1200,
                 height: 600,
                 marginTop:0
                 }} 
            />
            </>
           ):(<>
           <div style={{ margin: "10px", flex: "1 1 700px" }}>
               <Card
                  className=" shadow-none"
                  title={
                     <div>
                        {data[0]?.vehicule?.marques?.DESC_MARQUE} {data[0]?.vehicule?.modele?.DESC_MODELE}
                     </div>
                  }
                  style={{borderRadius:'10px'}}

               >
                  <div className="row">
                     <div className="col-md-4">
                        <Image
                           src={data[0]?.vehicule?.PHOTO}
                           className="rounded-5"
                           imageClassName="object-fit-cover"
                           imageStyle={{ width: "240px", height: "180px", borderRadius: "5px" }}
                           style={{ width: "240px", height: "180px" }}
                           preview
                        />
                     </div>

                     <div className="col-md-8">
                        <div className="row">
                           <div className="col-md-4 mb-5">
                                 <i className="pi pi-ticket text-primary"></i>
                              <label htmlFor="" className="text-muted mb-1 ml-2">
                                 Plaque
                              </label>
                              <div>
                                 <span className="ml-1"> {data[0]?.vehicule?.PLAQUE} </span>
                              </div>
                           </div>
                           <div className="col-md-4">
                                 <i className="pi pi-calendar text-primary"></i>

                              <label htmlFor="" className="text-muted mb-1 ">
                                   Date de fabrication
                              </label>
                              <div>
                                 <span className="ml-1"> {data[0]?.vehicule?.ANNEE_FABRICATION} </span>
                              </div>
                           </div>
                           <div className="col-md-4">
                            <i className="pi pi-gauge"></i>
                              <label htmlFor="" className="text-muted mb-1">
                                 Kilométrage
                              </label>
                              <div>
                                 <i className="pi pi-gauge"></i>
                                 <span className="ml-1"> {data[0]?.vehicule?.KILOMETRAGE} </span>
                              </div>
                           </div>
                           <div className="col-md-4">
                              <label htmlFor="" className="text-muted mb-1">
                                 Numéro Châssis
                              </label>
                              <div>
                                 {/* <i className="pi pi-calendar"></i> */}
                                 <span className="ml-1"> {data[0]?.vehicule?.NUMERO_CHASSIS} </span>
                              </div>
                           </div>
                           <div className="col-md-4">
                              <label htmlFor="" className="text-muted mb-1">
                                <i className="pi pi-palette  text-primary"></i>
                               <span className="ml-2">Couleur</span>  
                              </label>
                              <div>
                                 <i className="pi pi-gauge"></i>
                                 <span
                                    className="ml-1"
                                    style={{
                                       backgroundColor: `#${data[0]?.vehicule?.COULEUR}`,
                                       width: 200,
                                       height: 200,
                                       borderRadius: 50,
                                       padding: "5px",
                                    }}
                                 >
                                    {" "}
                                    .{" "}
                                 </span>
                              </div>
                           </div>

                           <div className="col-md-4">
                              <label htmlFor="" className="text-muted mb-2">
                                <i className="pi pi-user text-primary"></i>
                                <span className="ml-2">Propriétaire</span> 
                              </label>
                              <div>
                                 <div className="d-flex round-indicator">
                                    <Image
                                       src={`${data[0]?.vehicule?.proprietaire?.PHOTO_PASSPORT || data[0]?.vehicule?.proprietaire?.LOGO}`}
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="text-muted" style={{ fontSize: 14 }}>
                                          {`${data[0]?.vehicule?.proprietaire?.NOM_PROPRIETAIRE}  `}
                                          {`${data[0]?.vehicule?.proprietaire?.PRENOM_PROPRIETAIRE}  `}
                                       </div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-phone text-primary" style={{ fontSize: "0.7rem" }}></i>
                                          </span>{" "}
                                          <span
                                             style={{ fontSize: 12 }}
                                          >{`${data[0]?.vehicule?.proprietaire?.TELEPHONE}  `}</span>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </Card>
               <Card
                  className="mt-3 shadow-none"
                  title={
                     <div>
                        <div className="d-flex round-indicator">
                           <Image
                              src={`${data[0]?.chauffeur?.PHOTO_PASSPORT || data[0]?.chauffeur?.LOGO}`}
                              alt="Image"
                              className="rounded-5"
                              imageClassName="rounded-5 object-fit-cover"
                              imageStyle={{ width: "50px", height: "50px" }}
                              style={{ width: "50px", height: "50px" }}
                              preview
                           />
                           <div className="ml-2">
                              <div className="text-muted" style={{ fontSize: 14 }}>
                                 {`${data[0]?.chauffeur?.NOM}  `}
                                 {`${data[0]?.chauffeur?.PRENOM}  `}
                              </div>
                              <div className="font-muted">
                                 <span>
                                    <i className="pi pi-phone text-primary" style={{ fontSize: "0.7rem" }}></i>
                                 </span>{" "}
                                 <span style={{ fontSize: 15 }}>{`${data[0]?.chauffeur?.NUMERO_TELEPHONE}  `}</span>
                              </div>
                           </div>
                        </div>
                     </div>
                  }

                  style={{borderRadius:'10px'}}
               > 
                  <div className="row">
                     <div className="col-md-4">
                        <label htmlFor="" className="mb-2">
                           {" "}
                           <i className="pi pi-map-marker text-primary"></i> Adresse physique
                        </label>
                        <div>{data[0]?.chauffeur?.ADRESSE_PHYSIQUE}</div>
                     </div>
                     <div className="col-md-4">
                        <label htmlFor="" className="mb-2">
                           {" "}
                           <i className="pi pi-envelope text-primary"></i> Email
                        </label>
                        <div>{data[0]?.chauffeur?.ADRESSE_MAIL}</div>
                     </div>
                     <div className="col-md-4">
                        <label htmlFor="" className="mb-2">
                           {" "}
                           <i className="pi pi-credit-card text-primary"></i> Carte d indentité
                        </label>
                        <div>{data[0]?.chauffeur?.NUMERO_CARTE_IDENTITE}</div>
                     </div>
                     <div className="col-md-4 mt-4">
                        <label htmlFor="" className="mb-3">
                            <i className="pi pi-id-card text-primary"></i>
                          <span className="ml-1">Permis de conduire</span> 
                        </label>
                        <div className="d-flex round-indicator">
                           <Image
                              src={`${data[0]?.chauffeur?.FILE_PERMIS || ""}`}
                              alt="Image"
                              className="rounded-5"
                              imageClassName="rounded-5 object-fit-cover"
                              imageStyle={{ width: "50px", height: "50px" }}
                              style={{ width: "50px", height: "50px" }}
                              preview
                           />
                           <div className="ml-2">
                              <div className="text-muted" style={{ fontSize: 14 }}>
                                 {`${data[0]?.chauffeur?.NUMERO_PERMIS}  `}
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="col-md-4 mt-4">
                        <label htmlFor="" className="mb-2">
                           {" "}
                           <i className="pi pi-user text-primary"></i> Personne de référence
                        </label>
                        <div>{data[0]?.chauffeur?.PERSONNE_CONTACT_TELEPHONE}</div>
                     </div>
                  </div>
               </Card>
            </div>
            <div style={{ margin: "10px", flex: "1 1 300px" }}>
               <Card className=" shadow-none" title="Anomalie" 
                  style={{borderRadius:'10px'}}

               >
                  <div>
                     <i className="pi pi-cog text-primary"></i>
                     <span className="ml-2">{data[0]?.typeanomalie?.DESC_ANOMALIE}</span>
                  </div>
                  <div className="mt-3">
                     <i className="pi pi-map-marker text-primary"></i>
                     <span className="ml-2">{data[0]?.LIEU_ANOMALIE}</span>
                  </div>
                  <div className="mt-3">
                     <i className="pi pi-calendar text-primary"></i>
                     <span className="ml-2"> Le {moment(data[0]?.DATE_ANOMALIE).format("DD/MM/YYYY")}</span>
                  </div>

                  <div className="mt-3">
                     <i className="pi pi-envelope text-primary"></i>
                     <span className="ml-2">{data[0]?.COMMENTAIRE_PANNE}</span>
                  </div>
               </Card>
               <Card className="mt-5 shadow-none" title="Images">
                  <ul style={{ listStyle: "none", padding: 0 }}>
                     <li
                        onClick={() => {
                           showFolder()
                        }}
                     >
                        {folderimange ? (
                           <i className="pi pi-folder text-warning" style={{ fontSize: "3rem" }}></i>
                        ) : (
                           <>
                              <i className="pi pi-folder-open text-warning" style={{ fontSize: "3rem" }}></i>
                                <hr />
                              <div className="row">
                                 <div className="col-md-4 mt-2">
                                    <div className="text-muted mb-2">Avant</div>
                                    <Image
                                       src={data[0]?.IMAGE_AVANT}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>
                                 <div className="col-md-4 mt-2">
                                    <div className="text-muted mb-2">Arriere</div>
                                    <Image
                                       src={data[0]?.IMAGE_ARRIERE}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>
                                 <div className="col-md-4 mt-2">
                                    <div className="text-muted mb-2">Laterale gauche</div>
                                    <Image
                                       src={data[0]?.IMAGE_LATERALE_GAUCHE}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>
                                 <div className="col-md-4 mt-2">
                                    <div className="text-muted mb-2">Laterale droit</div>
                                    <Image
                                       src={data[0]?.IMAGE_LATERALE_DROITE}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>

                                 <div className="col-md-4 mt-2">
                                    <div className="text-muted mb-2">Siege avant </div>
                                    <Image
                                       src={data[0]?.IMAGE_SIEGE_AVANT}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>
                                 <div className="col-md-4 mt-2">
                                    <div className="text-muted mb-2">Siege arriere </div>
                                    <Image
                                       src={data[0]?.IMAGE_SIEGE_ARRIERE}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>
                                 <div className="col-md-6 mt-2">
                                    <div className="text-muted mb-2 col-md-12">Tableau de bord </div>
                                    <Image
                                       src={data[0]?.IMAGE_TABLEAU_DE_BORD}
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                 </div>
                              </div>
                           </>
                        )}
                     </li>
                  </ul>
               </Card>
            </div>
            </>
            )}
         </div>
      </>
   )
}
