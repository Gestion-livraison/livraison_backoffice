import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Button } from "primereact/button"
import { useForm } from "../../../hooks/useForm"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import fetchApi from "../../../helpers/fetchApi"
import { InputText } from "primereact/inputtext"
import wait from "../../../helpers/wait"
import { useIntl } from "react-intl"
import { userSelector } from "../../../store/selectors/userSelector"
import { setToastAction } from "../../../store/actions/appActions"
import { Calendar } from "primereact/calendar"
import { Panel } from "primereact/panel"
import { FileUpload } from "primereact/fileupload"
import { Dropdown } from "primereact/dropdown"
import { Image } from "primereact/image"
import { use } from "react"
const initialForm = {
   ITINERAIRE_ID: "",
   CHAUFFEUR_ID: "",
   VEHICULE_ID: "",
}
export default function AffectationComponent({ visible, setVisible, fetchmodele, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const user = useSelector(userSelector)
   const [heureDebut, setHeureDebut] = useState(null)
   const [heureFin, setHeureFin] = useState(null)
   //    const [errors, setErrors] = useState({})
     console.log(datadone,'datadone')
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
        user: user?.PROPRIETAIRE_ID,
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })

   const { errors, hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } =
      useFormErrorsHandle(
         data,
         {
            CHAUFFEUR_ID: {
               required: true,
            },
            // ITINERAIRE_ID: {
            //    required: true,
            // },
            VEHICULE_ID: {
               required: true,
            },
         },
         {
            CHAUFFEUR_ID: {
               required: "Champ obligatoire",
            },
            // ITINERAIRE_ID: {
            //    required: "Champ obligatoire",
            // },
            VEHICULE_ID: {
               required: "Champ obligatoire",
            },
         },
      )

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            CHAUFFEUR_ID: datadone?.CHAUFFEUR_ID,
            // ITINERAIRE_ID: datadone?.ITINERAIRE_ID,
            VEHICULE_ID: datadone?.VEHICULE_ID,
         })
      } else {
         setData(initialForm)
      }
   }, [datadone])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("ID_VOITURE", data.VEHICULE_ID.code)
            form.append("ID_ITINERAIRE", datadone.ID_ITINERAIRE)
            form.append("ID_CHAUFFEUR", data.CHAUFFEUR_ID.code)
            form.append("HEURE_DEPART", heureDebut)
            form.append("HEURE_ARRIVE", heureFin)

            // if (datadone) {
            //    await fetchApi(`/admin/itineraire/update/${datadone.ID_ITINERAIRE}`, {
            //       method: "PUT",
            //       body: form,
            //    })
            // } else {
            await fetchApi("/admin/affectation_itineraire/create", {
               method: "POST",
               body: form,
            })
            // }
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: "Enregistrement reussi",
                  detail: "Enregistrement reussi avec success",
                  life: 3000,
               }),
            )
            setVisible(false)
            fetchmodele()
         } else {
            setErrors(getErrors())
            console.log(getErrors())
            await wait(500)
            const header = document.querySelector("header")
            const nav = document.querySelector("nav")
            const firstErrorElement = document.querySelector(".p-invalid")
            if (firstErrorElement) {
               let headerHeight = 0
               if (header) headerHeight += header.offsetHeight
               if (nav) headerHeight += nav.offsetHeight
               const scrollPosition = firstErrorElement.getBoundingClientRect().top + window.scrollY - headerHeight
               window.scrollTo({
                  top: scrollPosition,
                  behavior: "smooth",
               })
            }
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: `${intl.formatMessage({ id: "toast.validationError" })}`,
                  detail: `${intl.formatMessage({
                     id: "toast.DetailvalidationError",
                  })}`,
                  life: 3000,
               }),
            )
         }
      } catch (error) {
         console.log(error)
         if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
            setErrors(error.result)

            dispacth(
               setToastAction({
                  severity: "error",
                  summary: `${intl.formatMessage({
                     id: "toast.problemeValidationdata",
                  })}`,
                  detail: `${intl.formatMessage({ id: "toast.corrigerError" })}`,
                  life: 3000,
               }),
            )
            await wait(500)
            const header = document.querySelector("header")
            const nav = document.querySelector("nav")
            const firstErrorElement = document.querySelector(".p-invalid")
            if (firstErrorElement) {
               let headerHeight = 0
               if (header) headerHeight += header.offsetHeight
               if (nav) headerHeight += nav.offsetHeight
               const scrollPosition = firstErrorElement.getBoundingClientRect().top + window.scrollY - headerHeight
               window.scrollTo({
                  top: scrollPosition,
                  behavior: "smooth",
               })
            }
         } else {
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: `${intl.formatMessage({ id: "toast.erreursyteme" })}`,
                  detail: `${intl.formatMessage({
                     id: "toast.erreursytemeRessayer",
                  })}`,
                  life: 3000,
               }),
            )
         }
      } finally {
         setIsSubmitting(false)
      }
   }

   const [itineraire, setItineraire] = useState()
   const [chauffeur, setChauffeur] = useState()
   const [vehicule, setVehicule] = useState()
   const [loading, setLoading] = useState(false)

   const fecthitineraire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/itineraire/?`
         let url = baseurl
         const res = await fetchApi(url)
         setItineraire(
            res.result.data.map((st) => {
               return {
                  name: st.DESCRIPTION,
                  code: st.ID_ITINERAIRE,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fecthitineraire()
   }, [])

   const fetchChauffeur = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/chauffeur?`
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
   useEffect(() => {
      fetchChauffeur()
   }, [lazyState])
   const fecthvehicule = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule?`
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
            res.result.data.map((st) => {
               return {
                  name: st.modele?.DESC_MODELE + " - " + st.marques?.DESC_MARQUE,
                  code: st.VEHICULE_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fecthvehicule()
   }, [lazyState])
   return (
      <Dialog
         header="Itineraires Affectation"
         position="top"
         visible={visible}
         style={{ width: "60vw" }}
         onHide={() => {
            if (!visible) return
            setVisible(false)
            setData(initialForm)
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{
            background: "#840410",
         }}
         maximizable
      >
         <form className="form w-100 mt-5" onSubmit={handleSubmit}>
            <Panel className="mt-3" toggleable>
               <div className="row">
                  <div className="form-group col-md-6">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Itineraire
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                            <InputText
                              value={datadone?.DESCRIPTION}
                              disabled
                              className={`w-100 ${hasError("ITINERAIRE_ID") ? "p-invalid" : ""}`}
                           />
                           {/* <Dropdown
                              value={data.ITINERAIRE_ID}
                              options={itineraire}
                              onChange={(e) => {
                                 setValue("ITINERAIRE_ID", e.value)
                              }}
                              optionLabel="name"
                              id="ITINERAIRE_ID"
                              filter
                              filterBy="name"
                              placeholder="itineraire.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="ITINERAIRE_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("ITINERAIRE_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("ITINERAIRE_ID") ? getError("ITINERAIRE_ID") : ""}
                           </div> */}
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-6">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Chauffeur
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.CHAUFFEUR_ID}
                              options={chauffeur}
                              onChange={(e) => {
                                 setValue("CHAUFFEUR_ID", e.value)
                              }}
                              optionLabel="name"
                              id="CHAUFFEUR_ID"
                              filter
                              filterBy="name"
                              placeholder="chauffeur.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="CHAUFFEUR_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("CHAUFFEUR_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("CHAUFFEUR_ID") ? getError("CHAUFFEUR_ID") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-6">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Vehicule
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.VEHICULE_ID}
                              options={vehicule}
                              onChange={(e) => {
                                 setValue("VEHICULE_ID", e.value)
                              }}
                              optionLabel="name"
                              id="VEHICULE_ID"
                              filter
                              filterBy="name"
                              placeholder="vehicule.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="VEHICULE_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("VEHICULE_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("VEHICULE_ID") ? getError("VEHICULE_ID") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-6">
                     <label htmlFor="heureDebut">Heure Début</label>
                     <Calendar
                        id="heureDebut"
                        value={heureDebut}
                        onChange={(e) => setHeureDebut(e.value)}
                        timeOnly
                        showIcon
                        hourFormat="24"
                        className={`w-100 mt-2 ${errors.heureDebut ? "p-invalid" : ""}`}
                     />
                     {errors.heureDebut && <small className="p-error">{errors.heureDebut}</small>}
                  </div>
                  <div className="form-group col-md-6">
                     <label htmlFor="heureFin">Heure Fin</label>
                     <Calendar
                        id="heureFin"
                        value={heureFin}
                        onChange={(e) => setHeureFin(e.value)}
                        timeOnly
                        showIcon
                        hourFormat="24"
                        className={`w-100 ${errors.heureFin ? "p-invalid" : ""}`}
                     />
                     {errors.heureFin && <small className="p-error">{errors.heureFin}</small>}
                  </div>
               </div>
            </Panel>

            <div style={{ marginTop: 30, right: 0 }} className="w-100 d-flex justify-content-end  pb-3  ">
               <Button
                  label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                  type="reset"
                  outlined
                  className="mt-3"
                  size="small"
                  onClick={(e) => {
                     e.preventDefault()
                     setData(initialForm)
                     setErrors({})
                  }}
               />
               <Button
                  label={datadone ? "Modiier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                  type="submit"
                  className="mt-3 ml-3"
                  size="small"
                  disabled={isSubmitting}
               />
            </div>
         </form>
      </Dialog>
   )
}
