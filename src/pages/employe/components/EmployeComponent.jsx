import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { useForm } from "../../../hooks/useForm"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import fetchApi from "../../../helpers/fetchApi"
import { InputText } from "primereact/inputtext"
import { Dropdown } from "primereact/dropdown"
import wait from "../../../helpers/wait"
import { useIntl } from "react-intl"
import { setToastAction } from "../../../store/actions/appActions"
import { Panel } from "primereact/panel"

const initialForm = {
   NOM: "",
   PRENOM: "",
   TELEPHONE: "",
   EMAIL: "",
   ID_PROFIL: "",
}

const fields = [
   { name: "NOM", label: "Nom", placeholder: "Nom", type: "text" },
   { name: "PRENOM", label: "Prénom", placeholder: "Prénom", type: "text" },
   { name: "TELEPHONE", label: "Téléphone", placeholder: "Téléphone", type: "text", keyfilter: /[0-9+\s]/ },
   { name: "EMAIL", label: "Email", placeholder: "Email", type: "email" },
]

const scrollToFirstError = async () => {
   await wait(500)
   const header = document.querySelector("header")
   const nav = document.querySelector("nav")
   const firstErrorElement = document.querySelector(".p-invalid")
   if (!firstErrorElement) return

   let headerHeight = 0
   if (header) headerHeight += header.offsetHeight
   if (nav) headerHeight += nav.offsetHeight

   const scrollPosition =
      firstErrorElement.getBoundingClientRect().top + window.scrollY - headerHeight
   window.scrollTo({ top: scrollPosition, behavior: "smooth" })
}

export default function EmployeComponent({ visible, setVisible, fetchmarque, datadone }) {
   const intl = useIntl()
   const dispatch = useDispatch()

   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [profils, setProfils] = useState([])
   const [loading, setLoading] = useState(false)

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate } =
      useFormErrorsHandle(
         data,
         {
            NOM: { required: true },
            PRENOM: { required: true },
            TELEPHONE: { required: true },
            EMAIL: { required: true },
            ID_PROFIL: { required: true },
         },
         {
            NOM: { required: "Champ obligatoire" },
            PRENOM: { required: "Champ obligatoire" },
            TELEPHONE: { required: "Champ obligatoire" },
            EMAIL: { required: "Champ obligatoire" },
            ID_PROFIL: { required: "Champ obligatoire" },
         },
      )

   // Charge la liste des profils
   const fetchProfils = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi("/admin/profil/all/")
         setProfils(
            res.result.data.map((p) => ({
               name: p.DESCRIPTION,
               code: p.ID_PROFIL,
            })),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchProfils()
   }, [fetchProfils])

   // Pré-remplit en modification, vide en création
   useEffect(() => {
      setErrors({})
      if (datadone) {
         setData({
            NOM: datadone.NOM ?? "",
            PRENOM: datadone.PRENOM ?? "",
            TELEPHONE: datadone.TELEPHONE ?? "",
            EMAIL: datadone.EMAIL ?? "",
            ID_PROFIL: datadone.ID_PROFIL ?? "",
         })
      } else {
         setData(initialForm)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [datadone])

   const resetForm = () => {
      setData(initialForm)
      setErrors({})
   }

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()

         if (isValidate()) {
            setIsSubmitting(true)

            const form = new FormData()
            form.append("NOM", data.NOM)
            form.append("PRENOM", data.PRENOM)
            form.append("TELEPHONE", data.TELEPHONE)
            form.append("EMAIL", data.EMAIL)
            form.append("ID_PROFIL", data.ID_PROFIL)

            if (datadone) {
               await fetchApi(`/admin/employe/update/${datadone.ID_EMPLOYE}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/employe/create", {
                  method: "POST",
                  body: form,
               })
            }

            dispatch(
               setToastAction({
                  severity: "success",
                  summary: "Enregistrement réussi",
                  detail: "Enregistrement fait avec succès",
                  life: 3000,
               }),
            )
            setVisible(false)
            fetchmarque?.()
         } else {
            setErrors(getErrors())
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: intl.formatMessage({ id: "toast.validationError" }),
                  detail: intl.formatMessage({ id: "toast.DetailvalidationError" }),
                  life: 3000,
               }),
            )
            await scrollToFirstError()
         }
      } catch (error) {
         console.log(error)
         if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
            setErrors(error.result)
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: intl.formatMessage({ id: "toast.problemeValidationdata" }),
                  detail: intl.formatMessage({ id: "toast.corrigerError" }),
                  life: 3000,
               }),
            )
            await scrollToFirstError()
         } else {
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: intl.formatMessage({ id: "toast.erreursyteme" }),
                  detail: intl.formatMessage({ id: "toast.erreursytemeRessayer" }),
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
         header="Employé"
         position="top"
         visible={visible}
         style={{ width: "68vw" }}
         onHide={() => {
            if (!visible) return
            setVisible(false)
            setData(initialForm)
            setErrors({})
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{ background: "#0b7580" }}
         maximizable
      >
         <form className="form w-100 mt-5" onSubmit={handleSubmit}>
            <Panel toggleable>
               <div className="row">
                  {fields.map((f, index) => (
                     <div className="form-group col-md-6" key={f.name}>
                        <div className="row">
                           <div className="col-md-12 mb-2">
                              <label htmlFor={f.name} className="label mb-1">
                                 {f.label} <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus={index === 0}
                                 type={f.type}
                                 keyfilter={f.keyfilter}
                                 placeholder={f.placeholder}
                                 id={f.name}
                                 name={f.name}
                                 value={data[f.name]}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 ${hasError(f.name) ? "p-invalid" : ""}`}
                              />
                              <div
                                 className="invalid-feedback"
                                 style={{ minHeight: 21, display: "block" }}
                              >
                                 {hasError(f.name) ? getError(f.name) : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                  ))}

                  {/* Profil */}
                  <div className="form-group col-md-6">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="ID_PROFIL" className="label mb-1">
                              Profil <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              id="ID_PROFIL"
                              name="ID_PROFIL"
                              value={data.ID_PROFIL}
                              options={profils}
                              optionLabel="name"
                              optionValue="code"
                              onChange={(e) => setValue("ID_PROFIL", e.value ?? "")}
                              onHide={() => checkFieldData({ target: { name: "ID_PROFIL" } })}
                              filter
                              filterBy="name"
                              placeholder="Choisir un profil"
                              emptyFilterMessage="Aucun élément"
                              emptyMessage="Aucun élément"
                              loading={loading}
                              className={`w-100 ${hasError("ID_PROFIL") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div
                              className="invalid-feedback"
                              style={{ minHeight: 21, display: "block" }}
                           >
                              {hasError("ID_PROFIL") ? getError("ID_PROFIL") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </Panel>

            <div
               className="w-100 d-flex justify-content-end gap-2 pb-3"
               style={{ marginTop: 30 }}
            >
               <Button
                  label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                  type="button"
                  outlined
                  className="mt-3"
                  size="small"
                  onClick={(e) => {
                     e.preventDefault()
                     resetForm()
                  }}
               />
               <Button
                  label={
                     datadone
                        ? "Modifier"
                        : intl.formatMessage({ id: "utilisateurs.envoyer" })
                  }
                  type="submit"
                  className="mt-3"
                  size="small"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  style={{ background: "#0b7580" }}
               />
            </div>
         </form>
      </Dialog>
   )
}