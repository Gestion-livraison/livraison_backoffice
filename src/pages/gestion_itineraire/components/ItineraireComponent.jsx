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
const initialForm = {
   DESCRIPTION: "",
   TEMPS_REPOS: "",
   PROPRIETAIRE_ID:""
}
export default function ItineraireComponent({ visible, setVisible, fetchmodele, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const user = useSelector(userSelector)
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

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         DESCRIPTION: {
            required: true,
         },
         TEMPS_REPOS: {
            required: true,
         },
         PROPRIETAIRE_ID:{
            required:true
         }
      },
      {
         DESCRIPTION: {
            required: "Champ obligatoire",
         },
         TEMPS_REPOS: {
            required: "Champ obligatoire",
         },
         PROPRIETAIRE_ID:{
            required:'Champ obligatoire'
         }
      },
   )

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            DESCRIPTION: datadone?.DESCRIPTION,
            TEMPS_REPOS: datadone?.TEMPS_REPOS,
         })
      } else {
         setData(initialForm)
      }
   }, [datadone])
   const [loading, setLoading] = useState(false)
   const [propreetaire,setproprietaire]=useState()
   const fetchproprietaire = useCallback(async () => {
         try {
            setLoading(true)
            const baseurl = `/admin/proprietaire?`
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
            setproprietaire(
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
       useEffect(() => {
      fetchproprietaire()
   }, [fetchproprietaire])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("DESCRIPTION", data.DESCRIPTION)
            form.append("TEMPS_REPOS", data.TEMPS_REPOS)
            form.append('PROPRIETAIRE_ID',data.PROPRIETAIRE_ID.code)

            if (datadone) {
               await fetchApi(`/admin/itineraire/update/${datadone.ID_ITINERAIRE}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/itineraire/create", {
                  method: "POST",
                  body: form,
               })
            }
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: 'Enregistrement reussi',
                  detail: 'Enregistrement reussi avec success',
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
  
   return (
      <Dialog
         header="Itineraires"
         position="top"
         visible={visible}
         style={{ width: "40vw" }}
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
            <Panel toggleable>
               <div className="row">
                  <div className="form-group col-md-6">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Description{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="description.."
                              id="DESCRIPTION"
                              name="DESCRIPTION"
                              value={data.DESCRIPTION}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("DESCRIPTION") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("DESCRIPTION") ? getError("DESCRIPTION") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-6 ">
                        <div className="row">
                           <div className="col-md-12 mt-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Propriétaire <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.PROPRIETAIRE_ID}
                                 options={propreetaire}
                                 onChange={(e) => {
                                    setValue("PROPRIETAIRE_ID", e.value)
                                    // fetchmodel(e.value)
                                 }}
                                 optionLabel="name"
                                 id="PROPRIETAIRE_ID"
                                 filter
                                 filterBy="name"
                                 placeholder="propriétaire.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="PROPRIETAIRE_ID"
                                 className={`w-100 ${hasError("PROPRIETAIRE_ID") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("PROPRIETAIRE_ID") ? getError("PROPRIETAIRE_ID") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                  <div className="form-group col-md-6">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Temps de repos
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="temps repos.."
                              id="TEMPS_REPOS"
                              name="TEMPS_REPOS"
                              value={data.TEMPS_REPOS}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("TEMPS_REPOS") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("TEMPS_REPOS") ? getError("TEMPS_REPOS") : ""}
                           </div>
                        </div>
                     </div>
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
