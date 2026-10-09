import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { useForm } from "../../../hooks/useForm"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import fetchApi from "../../../helpers/fetchApi"
import { InputText } from "primereact/inputtext"
import wait from "../../../helpers/wait"
import { useIntl } from "react-intl"
import { setToastAction } from "../../../store/actions/appActions"
import { Dropdown } from "primereact/dropdown"
import { Calendar } from "primereact/calendar"
import moment from "moment"

const initialForm = {
   OPERATEUR_ID: "",
   PROPRIETAIRE_ID: "",
   VEHICULE_ID: "",
   NUMERO: "", // Laisser vide pour que l'utilisateur puisse entrer le numéro sans le code pays
   DATE_INSTALLATION: "",
   DATE_EXPIRATION: "",
   DATE_ACTIVATION: "",
   CODE_UI:''
}

export default function AddDevice({ visible, setVisible, fetchmodele, datadone }) {
   const intl = useIntl()
   const dispatch = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [loading, setLoading] = useState(false)
   const [vehicule, setVehicule] = useState([])
   const [proprietaire, setProprietaire] = useState([])
   const [operateur, setOperateur] = useState([])

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      // {
      //    DESCRIPTION: { required: true },
      //    VEHICULE_ID: { required: true },
      //    PROPRIETAIRE_ID: { required: true },
      //    NUMERO: { required: true },
      //    OPERATEUR_ID: { required: true },
      // },
      // {
      //    DESCRIPTION: { required: "Champ obligatoire" },
      //    VEHICULE_ID: { required: "Champ obligatoire" },
      //    PROPRIETAIRE_ID: { required: "Champ obligatoire" },
      //    NUMERO: { required: "Champ obligatoire" },
      //    OPERATEUR_ID: { required: "Champ obligatoire" },
      // },
   )

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            DESCRIPTION: datadone.DESCRIPTION_PROFIL,
         })
      } else {
         setData(initialForm)
      }
   }, [datadone])

   const validateNumber = (number, operator) => {
      const prefix = number.substring(0, 2) // Vérifie les premiers chiffres
      if (operator === "Lumitel") {
         return ["67", "68", "69"].includes(prefix)
      } else if (operator === "Onamob") {
         return prefix === "77"
      } else if (operator === "Leo") {
         return ["71", "76", "79"].includes(prefix)
      }
      return false
   }

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            // Validate the phone number based on the selected operator
            // if (!validateNumber(data.NUMERO, data.OPERATEUR_ID)) {
            //    dispatch(
            //       setToastAction({
            //          severity: "error",
            //          summary: intl.formatMessage({ id: "toast.invalidNumber" }),
            //          detail: "Le numéro de téléphone est invalide pour cet opérateur.",
            //          life: 3000,
            //       }),
            //    )
            //    return
            // }

            setIsSubmitting(true)
            const form = new FormData()
            console.log(moment(data.DATE_INSTALLATION).format('DD-MM-YYYY'),'le ddddddd')

            form.append("NUMERO", data.NUMERO)
            form.append("CODE", data.CODE_UI)
            form.append("VEHICULE_ID", data.VEHICULE_ID.code)
            form.append("DATE_INSTALL", data.DATE_INSTALLATION)
            form.append("OPERATEUR_ID", data.OPERATEUR_ID.code)
            form.append("DATE_ACTIVE_MEGA",  data.DATE_ACTIVATION)
            form.append("DATE_EXPIRE_MEGA",  data.DATE_EXPIRATION)
           
            if (datadone) {
               await fetchApi(`/admin/device/update/${datadone?.PROFIL_ID}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/device/create", {
                  method: "POST",
                  body: form,
               })
            }
            dispatch(
               setToastAction({
                  severity: "success",
                  summary: intl.formatMessage({ id: "profil.profilEnregistre" }),
                  detail: intl.formatMessage({ id: "profil.profilEnregistreDetail" }),
                  life: 3000,
               }),
            )
            setVisible(false)
            fetchmodele()
         } else {
            setErrors(getErrors())
            await wait(500)
            scrollToError()
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: intl.formatMessage({ id: "toast.validationError" }),
                  detail: intl.formatMessage({ id: "toast.DetailvalidationError" }),
                  life: 3000,
               }),
            )
         }
      } catch (error) {
         handleError(error)
      } finally {
         setIsSubmitting(false)
      }
   }

   const scrollToError = () => {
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
   }

   const handleError = (error) => {
      console.log(error)
      if (error.httpStatus === "UNPROCESSABLE_ENTITY") {
         setErrors(error.result)
         dispatch(
            setToastAction({
               severity: "error",
               summary: intl.formatMessage({ id: "toast.problemeValidationdata" }),
               detail: intl.formatMessage({ id: "toast.corrigerError" }),
               life: 3000,
            }),
         )
         scrollToError()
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
   }

   const fetchvehicule = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi(`/admin/vehicule/`)
         setVehicule(
            res.result.data.map((st) => ({
               name: `${st.marques?.DESC_MARQUE} -- ${st.modele?.DESC_MODELE}`,
               code: st.VEHICULE_ID,
            })),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fetchoperateur = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi(`/admin/operateur/`)
         setOperateur(
            res.result.data.map((st) => ({
               name: `${st.DESC_OPERATEUR}`,
               code: st.OPERATEUR_ID,
            })),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fetchproprietaire = useCallback(async (id) => {
      try {
         setLoading(true)
         const res = await fetchApi(`/admin/vehicule/byid/${id.code}`)
         const proprietaires = res.result.data.map((st) => ({
            name: `${st.proprietaire?.NOM_PROPRIETAIRE} ${st.proprietaire?.PRENOM_PROPRIETAIRE}`,
            code: st.proprietaire?.PROPRIETAIRE_ID,
         }))
         setProprietaire(proprietaires)
         if (proprietaires.length > 0) {
            setValue("PROPRIETAIRE_ID", proprietaires[0].code) // Sélectionne le premier propriétaire
         }
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchvehicule()
      fetchoperateur()
   }, [fetchvehicule, fetchoperateur])

   return (
      <Dialog
         header="Ajout d'un véhicule"
         position="top"
         visible={visible}
         style={{ width: "60vw" }}
         onHide={() => {
            setVisible(false)
            setData(initialForm)
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{ background: "#840410" }}
      >
         <form className="form w-100 mt-5" onSubmit={handleSubmit}>
            <div className="row">
               <div className="form-group col-md-4">
                  <label htmlFor="CODE_UI" className="label mb-1">
                     Code (device uid) <span className="text-danger">*</span>
                  </label>
                  <InputText
                     autoFocus
                     type="text"
                     placeholder="device uid.."
                     id="CODE_UI"
                     name="CODE_UI"
                     value={data.CODE_UI}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("CODE_UI") ? "p-invalid" : ""}`}
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("CODE_UI") ? getError("CODE_UI") : ""}
                  </div>
               </div>

               <div className="form-group col-md-4">
                  <label htmlFor="VEHICULE_ID" className="label mb-1">
                     Véhicule <span className="text-danger">*</span>
                  </label>
                  <Dropdown
                     value={data.VEHICULE_ID}
                     options={vehicule}
                     onChange={(e) => {
                        setValue("VEHICULE_ID", e.value)
                        fetchproprietaire(e.value)
                     }}
                     optionLabel="name"
                     id="VEHICULE_ID"
                     filter
                     placeholder="véhicule.."
                     className={`w-100 ${hasError("VEHICULE_ID") ? "p-invalid" : ""}`}
                     showClear
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("VEHICULE_ID") ? getError("VEHICULE_ID") : ""}
                  </div>
               </div>

               <div className="form-group col-md-4">
                  <label htmlFor="PROPRIETAIRE_ID" className="label mb-1">
                     Propriétaire <span className="text-danger">*</span>
                  </label>
                  <InputText
                     autoFocus
                     type="text"
                     placeholder="Nom du propriétaire"
                     id="PROPRIETAIRE_ID"
                     name="PROPRIETAIRE_ID"
                     value={proprietaire[0]?.name}
                     onChange={handleChange}
                     disabled
                     className={`w-100 ${hasError("PROPRIETAIRE_ID") ? "p-invalid" : ""}`}
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("PROPRIETAIRE_ID") ? getError("PROPRIETAIRE_ID") : ""}
                  </div>
               </div>

               <div className="form-group col-md-4">
                  <label htmlFor="DATE_INSTALLATION" className="label mb-1">
                     Date d'installation <span className="text-danger">*</span>
                  </label>
                  <Calendar
                     name="DATE_INSTALLATION"
                     value={data?.DATE_INSTALLATION}
                     onChange={(e) => {
                        setValue("DATE_INSTALLATION", e.value)
                        setError("DATE_INSTALLATION", {})
                     }}
                     placeholder="date d'installation...."
                     inputClassName="w-100"
                     className={`d-block w-100 ${hasError("DATE_INSTALLATION") ? "p-invalid" : ""}`}
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("DATE_INSTALLATION") ? getError("DATE_INSTALLATION") : ""}
                  </div>
               </div>

               <div className="form-group col-md-4">
                  <label htmlFor="OPERATEUR_ID" className="label mb-1">
                     Opérateur <span className="text-danger">*</span>
                  </label>
                  <Dropdown
                     optionLabel="name"
                     id="OPERATEUR_ID"
                     options={operateur}
                     value={data.OPERATEUR_ID}
                     onChange={(e) => {
                        setValue("OPERATEUR_ID", e.value)
                     }}
                     filter
                     placeholder="Sélectionnez un opérateur..."
                     className={`w-100 ${hasError("OPERATEUR_ID") ? "p-invalid" : ""}`}
                     showClear
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("OPERATEUR_ID") ? getError("OPERATEUR_ID") : ""}
                  </div>
               </div>
               <div className="form-group col-md-4">
                  <label htmlFor="NUMERO" className="label mb-1">
                     Numéro <span className="text-danger">*</span>
                  </label>

                  <div className="p-inputgroup">
                     <span
                        className="p-inputgroup-addon"
                        style={{
                           background: "#f8f9fa",
                           borderRight: "none",
                           minWidth: "60px",
                           display: "flex",
                           alignItems: "center",
                           justifyContent: "center",
                        }}
                     >
                        <span className="mr-1">+257</span>
                     
                     </span>

                     <InputText
                        type="text"
                        placeholder="Numéro de téléphone"
                        id="NUMERO"
                        name="NUMERO"
                        value={data.NUMERO}
                        onChange={handleChange}
                        onBlur={checkFieldData}
                        className={`${hasError("NUMERO") ? "p-invalid" : ""}`}
                        style={{
                           borderLeft: data.NUMERO ? "none" : undefined,
                           flex: 1,
                        }}
                     />
                  </div>

                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("NUMERO") ? getError("NUMERO") : ""}
                  </div>
               </div>

               <div className="form-group col-md-4">
                  <label htmlFor="DATE_ACTIVATION" className="label mb-1">
                     Date activation forfait <span className="text-danger">*</span>
                  </label>
                  <Calendar
                     name="DATE_ACTIVATION"
                     value={data?.DATE_ACTIVATION}
                     onChange={(e) => {
                        setValue("DATE_ACTIVATION", e.value)
                        setError("DATE_ACTIVATION", {})
                     }}
                     placeholder="date d'activation...."
                     inputClassName="w-100"
                     className={`d-block w-100 ${hasError("DATE_ACTIVATION") ? "p-invalid" : ""}`}
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("DATE_ACTIVATION") ? getError("DATE_ACTIVATION") : ""}
                  </div>
               </div>

               <div className="form-group col-md-4">
                  <label htmlFor="DATE_EXPIRATION" className="label mb-1">
                     Date expiration forfait <span className="text-danger">*</span>
                  </label>
                  <Calendar
                     name="DATE_EXPIRATION"
                     value={data?.DATE_EXPIRATION}
                     onChange={(e) => {
                        setValue("DATE_EXPIRATION", e.value)
                        setError("DATE_EXPIRATION", {})
                     }}
                     placeholder="date d'expiration...."
                     inputClassName="w-100"
                     className={`d-block w-100 ${hasError("DATE_EXPIRATION") ? "p-invalid" : ""}`}
                  />
                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                     {hasError("DATE_EXPIRATION") ? getError("DATE_EXPIRATION") : ""}
                  </div>
               </div>
            </div>

            <div style={{ marginTop: 30 }} className="w-100 d-flex justify-content-end pb-3">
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
                  label={datadone ? "Modifier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
