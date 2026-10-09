import { Dialog } from "primereact/dialog"
import { Calendar } from "primereact/calendar"
import { Button } from "primereact/button"
import { useState, useEffect } from "react"
import { useDispatch } from "react-redux"
import { useForm } from "../../../hooks/useForm"
import { setToastAction } from "../../../store/actions/appActions"
import { useIntl } from "react-intl"
import fetchApi from "../../../helpers/fetchApi"
const initialForm = {
   COUNTRY_ID: "",
   PROVINCE_ID: "",
}
export default function ShiftHeureComponent({ visible, setVisible, fetchmodele, datadone }) {
   const [heureDebut, setHeureDebut] = useState(null)
   const [heureFin, setHeureFin] = useState(null)
   const [errors, setErrors] = useState({})
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const dispacth = useDispatch()
   const intl = useIntl()
   useEffect(() => {
      if (datadone) {
         setHeureDebut(datadone.HEURE_DEBUT ? new Date(`1970-01-01T${datadone.HEURE_DEBUT}:00`) : null)
         setHeureFin(datadone.HEURE_FIN ? new Date(`1970-01-01T${datadone.HEURE_FIN}:00`) : null)
      } else {
         setHeureDebut(null)
         setHeureFin(null)
      }
   }, [datadone])

   const isValidate = () => {
      const err = {}
      if (!heureDebut) err.heureDebut = "Heure début obligatoire"
      if (!heureFin) err.heureFin = "Heure fin obligatoire"
      setErrors(err)
      return Object.keys(err).length === 0
   }

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            //    setIsSubmitting(true)
            const form = new FormData()
            form.append("HEURE_DEBUT", heureDebut)
            form.append("HEURE_FIN", heureFin)
            if (datadone) {
               await fetchApi(`/admin/shift/update/${datadone.SHIFT_ID}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/shift/create", {
                  method: "POST",
                  body: form,
               })
            }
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
         // setIsSubmitting(false)
      }
   }

   const resetForm = () => {
      setHeureDebut(null)
      setHeureFin(null)
      setErrors({})
   }

   return (
      <Dialog
         header="Définir les heures de shift"
         visible={visible}
         style={{ width: "50vw" }}
         onHide={() => {
            resetForm()
            setVisible(false)
            setHeureDebut(null)
            setHeureFin(null)
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{
            background: "#840410",
            position: "top",
         }}
         maximizable
      >
         <form onSubmit={handleSubmit}>
            <div className="row">
               <div className="form-group col-md-6">
                  <label htmlFor="heureDebut">Heure Début</label>
                  <Calendar
                     id="heureDebut"
                     value={heureDebut}
                     onChange={(e) => setHeureDebut(e.value)}
                     timeOnly
                     showIcon
                     hourFormat="24"
                     className={`w-100 ${errors.heureDebut ? "p-invalid" : ""}`}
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

            <div className="d-flex justify-content-end mt-4">
               <Button type="button" label="Réinitialiser" outlined onClick={resetForm} className="mr-2" />
               <Button type="submit" label="Valider" />
            </div>
         </form>
      </Dialog>
   )
}
