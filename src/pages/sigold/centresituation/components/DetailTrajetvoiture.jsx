import React from "react"
import PropTypes from "prop-types"
import { Image } from "primereact/image"
import DetailtrajetMap from "./DetailtrajetMap"
import speed from "../../../../../public/images/speed.png"
import moment from "moment"
import DetailPartrajet from "./DetailPartrajet"
import Alltrajetcomponent from "./Alltrajetcomponent"
import { Skeleton } from "primereact/skeleton"

export default function DetailTrajetVoiture({ truckingcar, utilisateur, chauffeur, data, setShowDetail, showDetail }) {
   const voiture = utilisateur[0]
   const proprio = voiture?.proprietaire
   const driver = chauffeur[0]?.chauffeur

   const styles = {
      wrapper: {
         width: "26%",
         position: "absolute",
         zIndex: 1,
         backgroundColor: "white",
         borderRadius: 12,
         padding: 12,
         marginLeft: 8,
         marginTop: "1.5%",
         height: "88%",
      },
      row: {
         display: "flex",
         gap: "8px",
         height: "30%",
      },
      card: {
         borderRadius: 12,
         padding: 10,
         flex: 1,
         color: "white",
         minWidth: "60%",
         display: "flex",
         flexDirection: "column",
         justifyContent: "space-between",
         cursor: "pointer",
      },
      gradientPurple: {
         background: "linear-gradient(to bottom, #ece5e2, #611774)",
      },
      gradientBlue: {
         background: "linear-gradient(to bottom, #ece5e2, #305383)",
      },
      gradientDarkBlue: {
         background: "linear-gradient(to bottom, #ece5e2, #070668)",
      },
      profile: {
         display: "flex",
         alignItems: "center",
         gap: 8,
      },
      avatar: {
         borderRadius: "50%",
         width: 30,
         height: 30,
         objectFit: "cover",
      },
      infoBlock: {
         fontSize: 12,
         fontWeight: "bold",
         marginTop: 3,
      },
      textWhite: {
         color: "white",
      },
      statsRow: {
         display: "flex",
         justifyContent: "space-between",
         flexWrap: "wrap",
         marginTop: 16,
         marginBottom: 8,
         padding: "0 8px",
      },
      statItem: {
         display: "flex",
         alignItems: "center",
         gap: 6,
         minWidth: "24%",
         marginBottom: 8,
      },
      mapContainer: {
         border: "1px solid #ddd",
         borderRadius: 12,
         height: "58vh",
         marginTop: 8,
         padding: 6,
      },
      label: {
         fontSize: 12,
         color: "#333",
      },
      value: {
         fontSize: 12,
         color: "#777",
      },
   }

   const StatItem = ({ icon, label, value }) => (
      <div style={styles.statItem}>
         <img src={icon} alt={label} style={{ width: 20, height: 20 }} />
         <div>
            <div style={styles.label}>{label}</div>
            <div style={styles.value}>{value}</div>
         </div>
      </div>
   )
   console.log(driver, "lesss donnees")
   return (
      <div style={styles.wrapper}>
         <div
            style={{
               overflowX: "auto",
               whiteSpace: "nowrap",
               width: "100%",
               scrollbarWidth: "none",
               msOverflowStyle: "none",
            }}
            className="custom-scroll"
         >
            <div style={styles.row}>
               {!driver || !driver.NOM ? (
                  <div style={{ ...styles.card, ...styles.gradientPurple }}>
                     <div style={styles.profile}>
                        <Skeleton shape="circle" size="40px" />
                        <div>
                           <Skeleton width="120px" height="12px" className="mb-1" />
                           <Skeleton width="100px" height="10px" />
                        </div>
                     </div>
                     <hr className="text-white" />
                     <div style={styles.infoBlock}>
                        <Skeleton width="160px" height="20px" className="mb-1" />
                     </div>
                     <div style={styles.infoBlock}>
                        <Skeleton width="180px" height="20px" className="mb-1" />
                     </div>
                     <div style={styles.infoBlock}>
                        <Skeleton width="140px" height="20px" />
                     </div>
                  </div>
               ) : (
                  <div style={{ ...styles.card, ...styles.gradientPurple }}>
                     <div style={styles.profile}>
                        <Image
                           src={driver?.PHOTO_PASSPORT}
                           alt="chauffeur"
                           imageStyle={{ width: 40, height: 40, borderRadius: "50%" }}
                           preview
                        />
                        <div>
                           <div style={{ ...styles.textWhite, fontSize: 12, fontWeight: "bold" }}>
                              {driver?.NOM} {driver?.PRENOM}
                           </div>
                           <div style={{ ...styles.textWhite, fontSize: 10 }}>{driver?.NUMERO_TELEPHONE}</div>
                        </div>
                     </div>
                     <hr className="text-white" />
                     <div style={styles.infoBlock}>
                        <i className="pi pi-envelope" style={{ fontSize: "0.7rem" }} /> {driver?.ADRESSE_MAIL}
                     </div>
                     <div style={styles.infoBlock}>
                        <i className="pi pi-map-marker" style={{ fontSize: "0.7rem" }} /> {driver?.ADRESSE_PHYSIQUE}
                     </div>
                     <div style={styles.infoBlock}>
                        <i className="pi pi-credit-card" style={{ fontSize: "0.7rem" }} /> {driver?.NUMERO_PERMIS}
                     </div>
                  </div>
               )}

               {/* Voiture */}
              {!voiture || !voiture.marques ? (
                  <div style={{ ...styles.card, ...styles.gradientPurple }}>
                     <div style={styles.profile}>
                        <Skeleton shape="circle" size="40px" />
                        <div>
                           <Skeleton width="120px" height="12px" className="mb-1" />
                           <Skeleton width="100px" height="10px" />
                        </div>
                     </div>
                     <hr className="text-white" />
                     <div style={styles.infoBlock}>
                        <Skeleton width="160px" height="20px" className="mb-1" />
                     </div>
                     <div style={styles.infoBlock}>
                        <Skeleton width="180px" height="20px" className="mb-1" />
                     </div>
                     <div style={styles.infoBlock}>
                        <Skeleton width="140px" height="20px" />
                     </div>
                  </div>):( <div style={{ ...styles.card, ...styles.gradientBlue }}>
                  <div style={styles.profile}>
                     <Image
                        src={voiture?.PHOTO}
                        alt="voiture"
                        imageStyle={{ width: 40, height: 40, borderRadius: "50%" }}
                        preview
                     />
                     <div>
                        <div style={{ ...styles.textWhite, fontWeight: "bold", fontSize: 13 }}>
                           {voiture?.marques?.DESC_MARQUE}-{voiture?.modele?.DESC_MODELE}
                        </div>
                        <div className={styles.textWhite} style={{ fontSize: 12 }}>
                           <i className="pi pi-ticket " style={{ fontSize: "0.7rem" }} /> {voiture?.PLAQUE}
                        </div>
                        <div style={styles.infoBlock}>
                           <img src={speed} alt="speed" style={{ width: 13, height: 13 }} /> {voiture?.KILOMETRAGE} Km/h
                        </div>
                     </div>
                  </div>
                  <hr />
                  <div style={styles.infoBlock}>
                     <div>Fabriqué</div>
                     <i className="pi pi-calendar" style={{ fontSize: "0.8rem" }} />{" "}
                     {moment(voiture?.ANNEE_FABRICATION).format("DD-MM-YYYY")}
                  </div>
                  <div style={styles.infoBlock}>
                     <div>Assurance</div>
                     <i className="pi pi-folder" style={{ fontSize: "0.8rem" }} />{" "}
                     {moment(voiture?.DATE_DEBUT_ASSURANCE).format("DD-MM-YYYY")}/{voiture?.DATE_FIN_ASSURANCE}
                  </div>
               </div>)}

               {/* Propriétaire */}
              {!proprio || !proprio?.NOM_PROPRIETAIRE ? (
                  <div style={{ ...styles.card, ...styles.gradientPurple }}>
                     <div style={styles.profile}>
                        <Skeleton shape="circle" size="40px" />
                        <div>
                           <Skeleton width="120px" height="12px" className="mb-1" />
                           <Skeleton width="100px" height="10px" />
                        </div>
                     </div>
                     <hr className="text-white" />
                     <div style={styles.infoBlock}>
                        <Skeleton width="160px" height="20px" className="mb-1" />
                     </div>
                     <div style={styles.infoBlock}>
                        <Skeleton width="180px" height="20px" className="mb-1" />
                     </div>
                     <div style={styles.infoBlock}>
                        <Skeleton width="140px" height="20px" />
                     </div>
                  </div>
               ):( <div style={{ ...styles.card, ...styles.gradientDarkBlue }}>
                  <div style={styles.profile}>
                     <Image
                        src={proprio ? proprio?.PHOTO_PASSPORT : proprio?.LOGO}
                        alt="proprio"
                        imageStyle={{ width: 40, height: 40, borderRadius: "50%" }}
                        preview
                     />
                     <div>
                        <div style={{ ...styles.textWhite, fontWeight: "bold", fontSize: 12 }}>
                           {proprio?.NOM_PROPRIETAIRE} {proprio?.PRENOM_PROPRIETAIRE}
                        </div>
                        <div style={{ ...styles.textWhite, fontSize: 10 }}>{proprio?.TELEPHONE}</div>
                     </div>
                  </div>
                  <hr />
                  <div style={styles.infoBlock}>
                     <i className="pi pi-envelope" style={{ fontSize: "0.8rem" }} /> {proprio?.EMAIL}
                  </div>
                  <div style={styles.infoBlock}>
                     <i className="pi pi-map-marker" style={{ fontSize: "0.8rem" }} />{" "}
                     {proprio?.provinceproprio?.PROVINCE_NAME}-{proprio?.communeproprio?.COMMUNE_NAME}-
                     {proprio?.zoneeproprio?.ZONE_NAME}-{proprio?.proprietaire?.collineproprio?.COLLINE_NAME}
                  </div>
                  <div style={styles.infoBlock}>
                     <i className="pi pi-user" style={{ fontSize: "0.8rem" }} />{" "}
                     {proprio?.type_proprio?.DESC_TYPE_PROPRIETAIRE}
                  </div>
               </div>)}
            </div>
         </div>

         {/* Statistiques + Map */}
         <div>
            {/* <div style={styles.mapContainer}> */}
            <Alltrajetcomponent truckingcar={truckingcar} />
            {/* </div> */}
         </div>
      </div>
   )
}

DetailTrajetVoiture.propTypes = {
   utilisateur: PropTypes.array.isRequired,
   chauffeur: PropTypes.array.isRequired,
   data: PropTypes.object.isRequired,
}
