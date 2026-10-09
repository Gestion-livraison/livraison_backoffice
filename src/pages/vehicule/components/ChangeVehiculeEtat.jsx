import { Dialog } from "primereact/dialog"
import { Dropdown } from "primereact/dropdown"
import { useCallback, useEffect, useState } from "react"
import { useForm } from "../../../hooks/useForm"
import fetchApi from "../../../helpers/fetchApi"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { setToastAction } from "../../../store/actions/appActions"
import { useDispatch } from "react-redux"
import { useIntl } from "react-intl"
import { Button } from "primereact/button"

const initialForm = {
   ID_ETAT: "",
}
export default function ChangeVehiculeEtat({ visible, setVisible, fetchVehicule, datadone }) {
   const [etatvehicule, setEtatvehicule] = useState([])
   const [loading, setLoading] = useState(false)
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const dispacth = useDispatch()
   const intl = useIntl()
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         ID_ETAT: {
            required: true,
         },
      },
      {
         ID_ETAT: {
            required: "champ obligatoire",
         },
      },
   )
   const fetchetat = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/etatVehicule/`
         let url = baseurl
         const res = await fetchApi(url)
         setEtatvehicule(
            res.result.data.map((st) => {
               return {
                  name: st.DESCRIPTION,
                  code: st.ID_ETAT,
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
      fetchetat()
   }, [fetchetat])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("ID_ETAT", data.ID_ETAT.code)
            await fetchApi(`/admin/vehicule/change_status/${datadone}`, {
               method: "PUT",
               body: form,
            })
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: 'Enregistrement effectué avec succès',
                  detail: 'Enrefistrement a été effectué avec succès',
                  life: 3000,
               }),
            )
            setVisible(false)
               fetchVehicule()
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
      <>
         <Dialog
            visible={visible}
            onHide={() => setVisible(false)}
            header="Changer l'état du véhicule"
            style={{ width: "30vw" }}
            draggable={false}
                resizable={false}
                headerClassName="text-white"
                headerStyle={{ background: "#840410" }}
         >
            <form className="form w-100 mt-5" onSubmit={handleSubmit}>
               <div className="form-group col-md-12">
                  <div className="row">
                     <div className="col-md-12">
                        <label htmlFor="profile" className="label mb-1">
                           Etat du vehicule <span className="text-danger">*</span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.ID_ETAT}
                           options={etatvehicule}
                           onChange={(e) => {
                              setValue("ID_ETAT", e.value)
                              // fetchmodel(e.value)
                           }}
                           optionLabel="name"
                           id="ID_ETAT"
                           filter
                           filterBy="name"
                           placeholder="assurerur.."
                           emptyFilterMessage="aucun element"
                           emptyMessage="aucun element"
                           name="ID_ETAT"
                           className={`w-100 ${hasError("ID_ETAT") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("ID_ETAT") ? getError("ID_ETAT") : ""}
                        </div>
                     </div>
                  </div>
               </div>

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
                     label={intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
