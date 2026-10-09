import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { Dropdown } from "primereact/dropdown"
import { InputText } from "primereact/inputtext"
import { useIntl } from "react-intl"
import { useDispatch } from "react-redux"
import { useForm } from "../../../hooks/useForm"
import { useCallback, useEffect, useState } from "react"
import { Panel } from "primereact/panel"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { Calendar } from "primereact/calendar"
import fetchApi from "../../../helpers/fetchApi"
import { FileUpload } from "primereact/fileupload"
import { InputTextarea } from "primereact/inputtextarea"
import { setToastAction } from "../../../store/actions/appActions"
import wait from "../../../helpers/wait"
import { Image } from "primereact/image"

const initialForm = {
   HEURE_ESTIMATIVE_RETOUR: "",
   PHOTO_KILOMETAGE: "",
   PHOTO_CARBURANT: "",
}

export default function RetourVehicule({ setVisible, visible, datadone, fetchmodele }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   //    const[loading, setLoading] = useState(false)
   console.log("datadone", datadone)

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         PHOTO_CARBURANT: {
            required: true,
         },
         HEURE_ESTIMATIVE_RETOUR: {
            required: true,
         },
         PHOTO_KILOMETAGE: {
            required: true,
         },
      },
      {
         PHOTO_KILOMETAGE: {
            required: "Champ obligatoire",
         },
         PHOTO_CARBURANT: {
            required: "Champ obligatoire",
         },
         HEURE_ESTIMATIVE_RETOUR: {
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
            form.append("HEURE_RETOUR", data.HEURE_ESTIMATIVE_RETOUR)
            form.append("VEHICULE_ID", datadone.vehicule?.VEHICULE_ID)
            form.append("CHAUFFEUR_ID", datadone?.chauffeur?.CHAUFFEUR_ID)
            form.append("PHOTO_KILOMETRAGE_RETOUR", data.PHOTO_KILOMETAGE)
            form.append("PHOTO_CARBURANT_RETOUR", data.PHOTO_CARBURANT)
            await fetchApi("/admin/retourvehicule/create", {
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

   return (
      <>
         <Dialog
            header="Signalement de retour"
            visible={visible}
            onHide={() => setVisible(false)}
            style={{ width: "55vw" }}
            position="top"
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
                  <div className>
                     <div className="row">
                        <div className="col-md-8">
                           <div className="row">
                              <div className="col-md-4 mb-2">
                                 <i className="pi pi-car"></i>
                                 <span className="ml-2">
                                    {datadone?.vehicule?.marques?.DESC_MARQUE} {datadone?.vehicule?.modele?.DESC_MODELE}
                                 </span>
                                 <div className="ml-3 text-primary">{datadone?.vehicule?.CODE}</div>
                              </div>
                              <div className="col-md-4 mb-2">
                                 <i className="pi pi-user"></i>
                                 <span className="ml-2">
                                    {datadone?.chauffeur?.NOM} {datadone?.chauffeur?.PRENOM}
                                 </span>
                                 <div className="ml-5">{datadone?.chauffeur?.NUMERO_TELEPHONE}</div>
                              </div>
                              <div className="col-md-4 mb-2">
                                 <i className="pi pi-user"></i>
                                 <span className="ml-2">
                                    {datadone?.chauffeur?.NOM} {datadone?.chauffeur?.PRENOM}
                                 </span>
                                 <div className="ml-5">{datadone?.chauffeur?.NUMERO_TELEPHONE}</div>
                              </div>
                           </div>
                        </div>
                        <div className="col-md-4">
                           <div className="row">
                              <div className="col-md-4 d-flex align-items-center">
                                 <i className="pi pi-clock"></i>
                                 <span className="ml-2">{datadone?.HEURE_DEPART}</span>
                              </div>
                              <div className="col-md-4 ml-3 d-flex align-items-center">
                                 <i className="pi pi-map-marker"></i>
                                 <span className="ml-2">{datadone?.DESTINATION}</span>
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-12 ">
                        <div className="">
                           <div className="">
                              <label htmlFor="HEURE_ESTIMATIVE_RETOUR" className="label mb-1">
                                 Retour
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.HEURE_ESTIMATIVE_RETOUR}
                                 name="HEURE_ESTIMATIVE_RETOUR"
                                 onChange={(e) => {
                                    setValue("HEURE_ESTIMATIVE_RETOUR", e.value)
                                    setError("HEURE_ESTIMATIVE_RETOUR", {})
                                 }}
                                 placeholder="retour...."
                                 inputClassName="w-100"
                                 timeOnly
                                 hourFormat="24"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "HEURE_ESTIMATIVE_RETOUR" } })
                                 }}
                                 className={`d-block w-100 ${hasError("HEURE_ESTIMATIVE_RETOUR") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("HEURE_ESTIMATIVE_RETOUR") ? getError("HEURE_ESTIMATIVE_RETOUR") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </Panel>
               <Panel className="mt-3" toggleable>
                  <div className="row">
                     <div className="col-md-6 mb-2">
                        <div className="d-flex">
                           <label htmlFor="">
                              Kilométrage
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                           {datadone ? (
                              <div className="ml-4">
                                 <Image
                                    src={datadone?.PHOTO_KILOMETAGE}
                                    className="rounded-5"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           ) : null}
                        </div>
                        <FileUpload
                           name="image"
                           uploadOptions={{
                              style: { display: "none" },
                           }}
                           multiple
                           accept="image/*"
                           maxFileSize={1000000}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                           className={`w-100 mt-3 is-invalid ${hasError("PHOTO_KILOMETAGE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("PHOTO_KILOMETAGE", file)
                           }}
                           onClear={() => {
                              setError("PHOTO_KILOMETAGE", [])
                              setValue("PHOTO_KILOMETAGE", null)
                           }}
                           onRemove={() => {
                              setError("PHOTO_KILOMETAGE", [])
                              setValue("PHOTO_KILOMETAGE", null)
                           }}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("PHOTO_KILOMETAGE") ? getError("PHOTO_KILOMETAGE") : ""}
                        </div>
                     </div>
                     <div className="col-md-6 mb-2">
                        <div className="d-flex">
                           <label htmlFor="">
                              Carburant
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                           {datadone ? (
                              <div className="ml-4">
                                 <Image
                                    src={datadone?.PHOTO_CARBURANT}
                                    className="rounded-5"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           ) : null}
                        </div>
                        <FileUpload
                           name="image"
                           multiple
                           accept="image/*"
                           uploadOptions={{
                              style: { display: "none" },
                           }}
                           maxFileSize={1000000}
                           className={`w-100 mt-3 is-invalid ${hasError("PHOTO_CARBURANT") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("PHOTO_CARBURANT", file)
                           }}
                           onClear={() => {
                              setError("PHOTO_CARBURANT", [])
                              setValue("PHOTO_CARBURANT", null)
                           }}
                           onRemove={() => {
                              setError("PHOTO_CARBURANT", [])
                              setValue("PHOTO_CARBURANT", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("PHOTO_CARBURANT") ? getError("PHOTO_CARBURANT") : ""}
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
                     label={datadone ? "Signaler" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
