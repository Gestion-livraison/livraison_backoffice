import { useCallback, useEffect, useMemo, useState } from "react"
import * as turf from "@turf/turf"
import { InputText } from "primereact/inputtext"
import { Badge } from "primereact/badge"
import { ScrollPanel } from "primereact/scrollpanel"
import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { Dialog } from "primereact/dialog"
import { useForm } from "../../../hooks/useForm"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { setToastAction } from "../../../store/actions/appActions"
import { useDispatch, useSelector } from "react-redux"
import { useIntl } from "react-intl"
import fetchApi from "../../../helpers/fetchApi"
import { confirmDialog } from "primereact/confirmdialog"
import { Image } from "primereact/image"
import { Calendar } from "primereact/calendar"
import moment from "moment"
import { userSelector } from "../../../store/selectors/userSelector"
import { use } from "react"

const initialForm = {
   CHAUFFEUR_ID: "",
   VEHICULE_ID: "",
}

export default function SideMap({ affectation, fetchpolygone, fetchaffectation }) {
   const [visibleModal, setVisibleModal] = useState(false)
   const [visibleModaldata, setVisibleModaldata] = useState(null)
   const [chauffeur, setChauffeur] = useState([])
   const [vehicule, setVehicule] = useState([])
   const [loading, setLoading] = useState(false)
   const{errors,setErros}=useState()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [alldata, setAlldata] = useState([])
   const dispatch = useDispatch()
   const intl = useIntl()
   const [heureDebut, setHeureDebut] = useState(null)
   const [heureFin, setHeureFin] = useState(null)
   const { hasError, getError, setErrors, getErrors, isValidate } = useFormErrorsHandle(data, {})
   const user= useSelector(userSelector)
   const [lazyState, setlazyState] = useState({
         first: 0,
         rows: 10,
         page: 1,
         sortField: null,
         sortOrder: null,
         search: "",
          user:user?.PROPRIETAIRE_ID,
         filters: {
            name: { value: "", matchMode: "contains" },
            "country.name": { value: "", matchMode: "contains" },
            company: { value: "", matchMode: "contains" },
            "representative.name": { value: "", matchMode: "contains" },
         },
      })
   const zonesWithLength = useMemo(() => {
      return (affectation || []).map((zone) => {
         try {
            const parts = zone?.COORD?.split(",").map(Number)
            const coords = []
            for (let i = 0; i < parts?.length; i += 2) {
               coords.push([parts[i], parts[i + 1]])
            }
            const polygon = turf.polygon([coords])
            const lengthKm = turf.length(polygon, { units: "kilometers" })
            return { ...zone, lengthKm }
         } catch (error) {
            console.error("Erreur calcul zone:", error)
            return { ...zone, lengthKm: 0 }
         }
      })
   }, [affectation])

   const modaldata = (zone) => {
      setVisibleModaldata(zone)
      setVisibleModal(true)
   }

   const fetchChauffeurs =useCallback(async () => {
      try {
         setLoading(true)
           const baseurl = `/admin/chauffeur/?`
          let url = baseurl
                  for (let key in lazyState) {
                     const value = lazyState[key]
                     if (value) {
                        if (typeof value == "object") {
                           url += `${key}=${JSON.stringify(value)}&`
                        } else {
                           url += `${key}=${value}&`
                        }
                     }
                  }
                  const res = await fetchApi(url)
         setChauffeur(
            res.result.data.map((st) => ({
               name: `${st.NOM} ${st.PRENOM}`,
               code: st.CHAUFFEUR_ID,
            })),
         )

      } catch (error) {
         console.error("Erreur chargement chauffeurs:", error)
         dispatch(
            setToastAction({

               severity: "error",
               summary: "Erreur système",
               detail: "Impossible de charger les chauffeurs",
               life: 3000,
            }),
         )
      } finally {
         setLoading(false)
      }
   },[lazyState])

   useEffect(() => {
      fetchChauffeurs()
   }, [fetchChauffeurs])

   
   const fetchvehicule =useCallback(async () => {
      try {
         setLoading(true)
           const baseurl = `/admin/vehicule/?`
          let url = baseurl
                  for (let key in lazyState) {
                     const value = lazyState[key]
                     if (value) {
                        if (typeof value == "object") {
                           url += `${key}=${JSON.stringify(value)}&`
                        } else {
                           url += `${key}=${value}&`
                        }
                     }
                  }
                  const res = await fetchApi(url)
        setVehicule(
            res.result.data.map((st) => ({
               name: `${st.PLAQUE} - ${st.marques?.DESC_MARQUE}/${st.modele?.DESC_MODELE}`,
               code: st.VEHICULE_ID,
            })),
         )

      } catch (error) {
         console.error("Erreur chargement chauffeurs:", error)
         dispatch(
            setToastAction({

               severity: "error",
               summary: "Erreur système",
               detail: "Impossible de charger les chauffeurs",
               life: 3000,
            }),
         )
      } finally {
         setLoading(false)
      }
   },[lazyState])

   // const fetchResources = useCallback(async () => {
   //    try {
   //       setLoading(true)

   //       // Récupération chauffeurs
        
   //       // Récupération véhicules
   //       const vehRes = await fetchApi("/admin/vehicule/")
   //       setVehicule(
   //          vehRes.result.data.map((st) => ({
   //             name: `${st.PLAQUE} - ${st.marques?.DESC_MARQUE}/${st.modele?.DESC_MODELE}`,
   //             code: st.VEHICULE_ID,
   //          })),
   //       )
   //    } catch (error) {
   //       console.error("Erreur chargement ressources:", error)
   //       dispatch(
   //          setToastAction({
   //             severity: "error",
   //             summary: "Erreur système",
   //             detail: "Impossible de charger les ressources",
   //             life: 3000,
   //          }),
   //       )
   //    } finally {
   //       setLoading(false)
   //    }
   // }, [dispatch])

   const fetchZoneData = useCallback(async () => {
      if (!visibleModaldata) return

      try {
         setLoading(true)
         const res = await fetchApi(`/admin/zonedelimitation/alldata/${visibleModaldata.CHAUFF_ZONE_AFFECTATION_ID}`)
         setAlldata(res.result.data || [])
      } catch (error) {
         console.error("Erreur chargement données zone:", error)
      } finally {
         setLoading(false)
      }
   }, [visibleModaldata])

   const [messages, setMessages] = useState()

   const handleSubmit = async (e) => {
      e.preventDefault()

      if (!isValidate()) {
         setErrors(getErrors())
         dispatch(
            setToastAction({
               severity: "error",
               summary: "Validation requise",
               detail: "Veuillez corriger les erreurs",
               life: 3000,
            }),
         )
         return
      }

      try {
         setIsSubmitting(true)

         const formData = new FormData()
         formData.append("CHAUFF_ZONE_AFFECTATION_ID", visibleModaldata.CHAUFF_ZONE_AFFECTATION_ID)
         formData.append("VEHICULE_ID", data.VEHICULE_ID.code)
         formData.append("CHAUFFEUR_ID", data.CHAUFFEUR_ID.code)
         formData.append("DATE_DEBUT", moment(heureDebut).format('DD/MM/YYYY'))
         formData.append("DATE_FIN", moment(heureFin).format('DD/MM/YYYY'))
         await fetchApi("/admin/zonedelimitation/affectationzonechauffeur", {
            method: "POST",
            body: formData,
         })
         dispatch(
            setToastAction({
               severity: "success",
               summary: "Affectation réussie",
               detail: "Les ressources ont été affectées avec succès",
               life: 3000,
            }),
         )
         setData(initialForm)
         fetchaffectation()
         fetchZoneData()
         setHeureDebut()
         setHeureFin()
      } catch (error) {
         console.error("Erreur soumission:", error)
         if (error.message) {
            setMessages(error.message)
            console.log(error.message, "les messages")
         }
         if (error.httpStatus === "UNPROCESSABLE_ENTITY") {
            setErrors(error.result)
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: "Erreur validation",
                  detail: "Données invalides",
                  life: 3000,
               }),
            )
         } else {
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: "Erreur système",
                  detail: "Une erreur est survenue",
                  life: 3000,
               }),
            )
         }
      } finally {
         setIsSubmitting(false)
      }
   }

   useEffect(() => {
      fetchvehicule()
   }, [fetchvehicule])

   useEffect(() => {
      if (visibleModal) fetchZoneData()
   }, [visibleModal, fetchZoneData])

   const [globalLoading, setGloabalLoading] = useState(false)
   const dispacth = useDispatch()
   const deleteItems = async (ID_ZONE_VEH_CHAUFFEUR) => {
      try {
         setGloabalLoading(true)
         const form = new FormData()
         form.append("ID_ZONE_VEH_CHAUFFEUR", ID_ZONE_VEH_CHAUFFEUR)
         await fetchApi(`/admin/zonedelimitation/delete`, {
            method: "POST",
            body: form,
         })
         //   navigate("/type_proprio");
         dispacth(
            setToastAction({
               severity: "success",
               summary: "Suppression effectuée",
               detail: "Suppression effectuée avec succès",
               life: 3000,
            }),
         )
         fetchZoneData()
         fetchaffectation()
         setSelectAll(false)
         setSelectedItems(null)
      } catch (error) {
         console.log(error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: `${intl.formatMessage({ id: "erreursyteme" })}`,
               detail: `${intl.formatMessage({ id: "erreursytemeRessayer" })}`,
               life: 3000,
            }),
         )
      } finally {
         setGloabalLoading(false)
      }
   }

   const handleDeletePress = (e, ID_ZONE_VEH_CHAUFFEUR) => {
      e.preventDefault()
      e.stopPropagation()
      confirmDialog({
         headerStyle: {
            backgroundColor: "#840410",
         },
         headerClassName: "text-white",
         header: `${intl.formatMessage({ id: "liste.supprimer" })}?`,
         message: (
            <div className="d-flex flex-column align-items-center">
               <div>Vous voulez desaffecter?</div>
            </div>
         ),
         acceptClassName: "p-button-danger",
         acceptLabel: `${intl.formatMessage({ id: "utilisateurs.oui" })}`,
         rejectLabel: `${intl.formatMessage({ id: "utilisateurs.non" })}`,
         accept: () => {
            deleteItems(ID_ZONE_VEH_CHAUFFEUR)
         },
      })
   }

   return (
      <div
         style={{
            height: "90%",
            width: "20%",
            position: "absolute",
            zIndex: 1,
            borderRadius: 10,
            overflow: "hidden",
            background: "#FFF",
            border: "1px solid #BDC3C7",
         }}
      >
         <div className="p-3" style={{ background: "#840410", color: "#ECF0F1" }}>
            <InputText placeholder="Recherche..." className="w-full" />
         </div>

         <ScrollPanel style={{ height: "520px", padding: "10px" }}>
            {zonesWithLength.map((zone, idx) => (
               <div
                  key={idx}
                  className="d-flex align-items-center mb-3"
                  style={{
                     cursor: "pointer",
                     borderRadius: 8,
                     border: `1px solid #${zone?.COULEUR}`,
                     padding: 15,
                     background: "#F9F9F9",
                  }}
               >
                  <div
                     style={{
                        width: 2,
                        height: 50,
                        background: `#${zone?.COULEUR}`,
                        marginRight: "15px",
                     }}
                  ></div>
                  <div className="flex-grow-1">
                     <div className="d-flex justify-content-between">
                        <div
                           style={{ fontWeight: "bold", color: "#34495E" }}
                           onClick={() => {
                              fetchpolygone(zone)
                              // getZone(zone)
                           }}
                        >
                           <i className="pi pi-map-marker me-2"></i>
                           {zone?.DESCR_ZONE_AFFECTATION}
                        </div>
                        <div
                           style={{ color: "#888" }}
                           onClick={() => {
                              modaldata(zone)
                           }}
                        >
                           <i className="pi pi-bars"></i>
                        </div>
                     </div>
                     <div className="mt-1 mb-2 text-sm text-gray-600">
                        <span className="ml-1">
                           {" "}
                           Superficie : <strong>{zone?.lengthKm?.toFixed(2)} km</strong>{" "}
                        </span>
                     </div>
                     <div className="d-flex ">
                        <div className="d-flex align-items-center me-3">
                           <i className="pi pi-car"></i>
                           <Badge className="ml-2" value={zone?.stats?.totalVehicules} />
                        </div>
                        <div className="d-flex align-items-center">
                           <i className="pi pi-user"></i>
                           <Badge className="ml-2" value={zone?.stats?.totalChauffeurs} />
                        </div>
                     </div>
                  </div>
               </div>
            ))}
         </ScrollPanel>

         <Dialog
            header={`Affectation - ${visibleModaldata?.DESCR_ZONE_AFFECTATION || ""}`}
            visible={visibleModal}
            onHide={() => setVisibleModal(false)}
            className="affectation-modal"
            style={{ width: "70vw" }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            maximizable
         >
            <form onSubmit={handleSubmit} className="affectation-form">
               <div className="row mt-5">
                  <div className="col-md-6 mb-5">
                     <label>
                        Chauffeur <span className="required">*</span>
                     </label>
                     <Dropdown
                        value={data.CHAUFFEUR_ID}
                        options={chauffeur}
                        onChange={(e) => setValue("CHAUFFEUR_ID", e.value)}
                        optionLabel="name"
                        placeholder="Sélectionner un chauffeur"
                        className={`w-full ${hasError("CHAUFFEUR_ID") ? "p-invalid" : ""}`}
                        disabled={loading}
                        showClear
                     />
                     {hasError("CHAUFFEUR_ID") && <small className="p-error">{getError("CHAUFFEUR_ID")}</small>}
                  </div>

                  <div className="col-md-6 mb-5">
                     <label>
                        Véhicule <span className="required">*</span>
                     </label>
                     <Dropdown
                        value={data.VEHICULE_ID}
                        options={vehicule}
                        onChange={(e) => setValue("VEHICULE_ID", e.value)}
                        optionLabel="name"
                        placeholder="Sélectionner un véhicule"
                        className={`w-full ${hasError("VEHICULE_ID") ? "p-invalid" : ""}`}
                        disabled={loading}
                        showClear
                     />
                     {hasError("VEHICULE_ID") && <small className="p-error">{getError("VEHICULE_ID")}</small>}
                  </div>
                  <div className="form-group col-md-6">
                     <label htmlFor="heureDebut">Heure Début</label>
                     <Calendar
                        id="heureDebut"
                        value={heureDebut}
                        onChange={(e) => setHeureDebut(e.value)}
                        // timeOnly
                        showIcon
                        hourFormat="24"
                        className={`w-100 ${errors?.heureDebut ? "p-invalid" : ""}`}
                     />
                     {errors?.heureDebut && <small className="p-error">{errors?.heureDebut}</small>}
                  </div>
                  <div className="form-group col-md-6">
                     <label htmlFor="heureFin">Heure Fin</label>
                     <Calendar
                        id="heureFin"
                        value={heureFin}
                        onChange={(e) => setHeureFin(e.value)}
                        // timeOnly
                        showIcon
                        hourFormat="24"
                        className={`w-100 ${errors?.heureFin ? "p-invalid" : ""}`}
                     />
                     {errors?.heureFin && <small className="p-error">{errors?.heureFin}</small>}
                  </div>
               </div>
               <div className="text-danger">{messages ? messages : ""}</div>
               <div className="existing-assignments mt-5">
                  <h4>Affectations existantes</h4>
                  {alldata.length > 0 ? (
                     <table className="table table-striped table-bordered mt-5 mb-5">
                        <thead>
                           <tr>
                              <th>Chauffeur</th>
                              <th>Véhicule</th>
                              <th>Date début</th>
                              <th>Date fin</th>
                              <th>Status</th>
                              <th>Options</th>
                           </tr>
                        </thead>
                        <tbody>
                           {alldata.map((item) => (
                              <tr key={item.ID}>
                                 <td>
                                    <div className="d-flex round-indicator">
                                       <Image
                                          src={item ?? item?.chauffnombre[0]?.PHOTO}
                                          className="rounded-5"
                                          imageClassName="rounded-5 object-fit-cover"
                                          imageStyle={{ width: "50px", height: "50px" }}
                                          style={{ width: "50px", height: "50px" }}
                                          preview
                                       />
                                       <div className="ml-2">
                                          <div className="font-bold">
                                             {item.chaufnombre[0]?.NOM} {item.chaufnombre[0]?.PRENOM}
                                          </div>
                                          <div className="font-muted">
                                             <span>
                                                <i className="pi pi-phone" style={{ fontSize: "0.6rem" }}></i>
                                             </span>{" "}
                                             <span
                                                style={{ color: "#777" }}
                                             >{`${item ? item?.chaufnombre[0]?.NUMERO_TELEPHONE : ""}  `}</span>
                                          </div>
                                       </div>
                                    </div>
                                 </td>
                                 <td>
                                    <div className="d-flex round-indicator">
                                       <Image
                                          src={item ?? item?.vehiculnombre[0]?.PHOTO}
                                          className="rounded-5"
                                          imageClassName="rounded-5 object-fit-cover"
                                          imageStyle={{ width: "50px", height: "50px" }}
                                          style={{ width: "50px", height: "50px" }}
                                          preview
                                       />
                                       <div className="ml-2">
                                          <div className="font-bold">
                                             {item.vehiculnombre[0]?.marques?.DESC_MARQUE}{" "}
                                             {item.vehiculnombre[0]?.modele?.DESC_MODELE}
                                          </div>
                                          <div className="font-muted">
                                             <span>
                                                <i className="pi pi-ticket" style={{ fontSize: "0.9rem" }}></i>
                                             </span>
                                             <span
                                                className="ml-1"
                                                style={{ color: "#777" }}
                                             >{`${item?.vehiculnombre[0]?.PLAQUE}  `}</span>
                                          </div>
                                       </div>
                                    </div>
                                 </td>
                                 <td>
                                    <div>
                                       {item.DATE_DEBUT}
                                    </div>
                                 </td>
                                  <td>
                                    <div>
                                       {item.DATE_FIN}
                                    </div>
                                 </td>
                                 <td>
                                    <div>
                                       {item?.STATUS==0? 'en attente':'accepter'}
                                    </div>
                                 </td>
                                 <td>
                                    <div>
                                       <i
                                          className="pi pi-pencil ml-5"
                                          onClick={(e) => {
                                             handleDeletePress(e, item.ID_ZONE_VEH_CHAUFFEUR)
                                          }}
                                       ></i>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  ) : (
                     <p>Aucune affectation existante</p>
                  )}
               </div>

               <div className="form-actions">
                  <Button
                     label="Réinitialiser"
                     type="button"
                     outlined
                     onClick={() => setData(initialForm)}
                     disabled={isSubmitting}
                  />
                  <Button
                     className="ml-2"
                     label={isSubmitting ? "Traitement..." : "Valider"}
                     type="submit"
                     loading={isSubmitting}
                  />
               </div>
            </form>
         </Dialog>
      </div>
   )
}
