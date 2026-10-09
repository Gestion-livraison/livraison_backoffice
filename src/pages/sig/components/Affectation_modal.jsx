import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { Dropdown } from "primereact/dropdown"
import fetchApi from "../../../helpers/fetchApi"
import { useCallback, useEffect, useState } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { useLocation } from "react-router-dom"
import { useDispatch } from "react-redux"
import { useIntl } from "react-intl"
import { setToastAction } from "../../../store/actions/appActions"
import { useForm } from "../../../hooks/useForm"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { Calendar } from "primereact/calendar"
const initialForm = {
   CHAUFFEUR_ID: "",
   VEHICULE_ID: "",
}
export default function Affectation_modal({ visible, setVisible, datainfo }) {
   const [chauffeur, setChauffeur] = useState()
   const [vehicule, setVehicule] = useState()
    const [heureDebut, setHeureDebut] = useState(null)
   const [heureFin, setHeureFin] = useState(null)
   const [loading, setLoading] = useState(false)
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const location = useLocation()
   const state = location?.state
   const [currentState] = useState(state && state)
   const dispacth = useDispatch()
   const intl = useIntl()
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {},
   )
   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("CHAUFF_ZONE_AFFECTATION_ID", CHAUFF_ZONE_AFFECTATION_ID)
            form.append("VEHICULE_ID", data.VEHICULE_ID.code)
            form.append("CHAUFFEUR_ID", data.CHAUFFEUR_ID.code)
            await fetchApi("/admin/zonedelimitation/createdata", {
               method: "POST",
               body: form,
            })
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: `${intl.formatMessage({ id: "profil.profilEnregistre" })}`,
                  detail: `${intl.formatMessage({
                     id: "profil.profilEnregistreDetail",
                  })}`,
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

   const fecthchauffeur = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/chauffeur/?`
         let url = baseurl
         const res = await fetchApi(url)
         setChauffeur(
            res.result.data.map((st) => {
               return {
                  name: st.NOM + "" + st.PRENOM,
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

   const fecthvehicule = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule/?`
         let url = baseurl
         const res = await fetchApi(url)
         setVehicule(
            res.result.data.map((st) => {
               return {
                  name: st.PLAQUE + "-" + st.marques.DESC_MARQUE + "/" + st.modele.DESC_MODELE,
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

   const [alldata, setDatas] = useState()
   //    console.log(alldata,'ddddd')
   const fetchData = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/zonedelimitation/alldata/${datainfo?.CHAUFF_ZONE_AFFECTATION_ID}`
         let url = baseurl
         const res = await fetchApi(url)
         setDatas(res.result.data)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchData()
   }, [data?.CHAUFF_ZONE_AFFECTATION_ID])

   useEffect(() => {
      fecthchauffeur(), fecthvehicule()
   }, [])

   return (
      <>
         <Dialog
            header="Affectation gg"
            visible={visible}
            onHide={() => {
               setVisible(false)
            }}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            maximizable
            style={{ width: "60vw" }}
         >
            <form onSubmit={handleSubmit} className="flex flex-column gap-5">
               <div style={{ borderTop: "1px " }} className="mt-5 shaddow -mb-2 justify-content-end pb-1 pr-2 bg-white">
                  <div className="row ">
                     <div className="form-group col-md-4">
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
                     <div className="form-group col-md-4">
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
                                 placeholder="chauffeur.."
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
                  </div>
               </div>

               <table className="table table-bordered table-stripped">
                  <thead>
                     <th>Chauffeur</th>
                     <th>Voiture</th>
                     <th>zone Affectation</th>
                  </thead>
               </table>
               <div
                  style={{ borderTop: "1px " }}
                  className=" shaddow mt-2 -mb-5 d-flex justify-content-end pb-3 pr-4 bg-white"
               >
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
                     label={datainfo ? "Modiier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                     type="submit"
                     className="mt-3 ml-3"
                     size="small"
                     disabled={isSubmitting}
                  />
               </div>
            </form>
         </Dialog>
      </>
   )
}
