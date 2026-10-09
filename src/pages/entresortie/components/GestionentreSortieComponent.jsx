import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { useForm } from "../../../hooks/useForm"
import { useDispatch } from "react-redux"
import { useIntl } from "react-intl"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { setToastAction } from "../../../store/actions/appActions"
import { useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import { Dropdown } from "primereact/dropdown"
const initialForm = {
   IS_VALIDATED: "",
}
export default function GestionentreSortieComponent({ visible, setVisible, fetchmodele, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const sex = [
      {
         code: 1,
         name: "Valider",
      },
      {
         code: 2,
         name: "Rejetter",
      },
   ]

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         IS_VALIDATED: {
            required: true,
         },
      },
      {
         IS_VALIDATED: {
            required: "Champ obligatoire",
         },
      },
   )

     const handleSubmit = async (e) => {
         try {
            e.preventDefault()
            if (isValidate()) {
               setIsSubmitting(true)
               const form = new FormData()
               form.append("IS_VALIDATED", data.IS_VALIDATED.code)
                  await fetchApi(`/admin/entresortie/update/${datadone?.ID_SORTIE}`, {
                     method: "PUT",
                     body: form,
                  })
               
               dispacth(
                  setToastAction({
                     severity: "success",
                      summary: "Validation réussi",
                     detail: "Validation réussi avec success",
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
      <>
         <Dialog
            header="Validation des entrées et sorties"
            visible={visible}
            onHide={() => setVisible(false)}
            style={{ width: "50vw" }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            maximizable
         >
            <form className="form w-100 mt-5" onSubmit={handleSubmit}>
               <div className="form-group col-md-12">
                  <div className="row">
                     <div className="mb-2">
                        <label htmlFor="profile" className="label mb-1">
                           Statut{" "}
                           <span className="text-danger" htmlFor="">
                              *
                           </span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.IS_VALIDATED}
                           options={sex}
                           onChange={(e) => {
                              setValue("IS_VALIDATED", e.value)
                           }}
                           optionLabel="name"
                           id="IS_VALIDATED"
                           filter
                           filterBy="name"
                           placeholder="statut.."
                           emptyFilterMessage="aucun element"
                           emptyMessage="aucun element"
                           name="IS_VALIDATED"
                           // onHide={() => {
                           //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                           // }}
                           className={`w-100 ${hasError("IS_VALIDATED") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("IS_VALIDATED") ? getError("IS_VALIDATED") : ""}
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
                     label={datadone ? "Validation" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
