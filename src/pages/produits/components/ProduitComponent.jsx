import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useRef, useState } from "react"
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
import { FileUpload } from "primereact/fileupload"
import { Panel } from "primereact/panel"
import { Image } from "primereact/image"

// Valeurs vides en "" pour que la règle "required" les détecte
const initialForm = {
   DESCRIPTION: "",
   ID_TYPE_PRODUITS: "",
   PRIX_UNITAIRE: "",
   LOGO_PATH: "",
}

// Fait défiler la page jusqu'au premier champ en erreur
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

export default function ProduitComponent({ visible, setVisible, fetchmarque, datadone }) {
   const intl = useIntl()
   const dispatch = useDispatch()
   const fileUploadRef = useRef(null)

   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [typeproduit, setTypeproduit] = useState([])
   const [loading, setLoading] = useState(false)

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } =
      useFormErrorsHandle(
         data,
         {
            PRIX_UNITAIRE: { required: true },
            ID_TYPE_PRODUITS: { required: true },
            DESCRIPTION: { required: true },
         },
         {
            DESCRIPTION: { required: "Champ obligatoire" },
            ID_TYPE_PRODUITS: { required: "Champ obligatoire" },
            PRIX_UNITAIRE: { required: "Champ obligatoire" },
         },
      )

   // Chargement des types de produit (une seule fois)
   const fetchtypeproduit = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi("/admin/typeproduit/")
         setTypeproduit(
            res.result.data.map((st) => ({
               name: st.DESCRIPTION,
               code: st.ID_TYPE_PRODUIT,
            })),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchtypeproduit()
   }, [fetchtypeproduit])

   // ✅ Pré-remplissage en mode modification / reset complet en création
   //    + nettoyage erreurs & FileUpload à chaque changement de datadone
   useEffect(() => {
      fileUploadRef.current?.clear()
      setErrors({})

      if (datadone) {
         setData({
            ...initialForm,
            DESCRIPTION: datadone.DESCRIPTION ?? "",
            PRIX_UNITAIRE: datadone.PRIX_UNITAIRE ?? "",
            ID_TYPE_PRODUITS: datadone.type_produit
               ? {
                    code: datadone.type_produit.ID_TYPE_PRODUIT,
                    name: datadone.type_produit.DESCRIPTION,
                 }
               : "",
         })
      } else {
         setData(initialForm)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [datadone])

   const resetForm = () => {
      setData(initialForm)
      setErrors({})
      fileUploadRef.current?.clear()
   }

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()

         if (isValidate()) {
            setIsSubmitting(true)

            const form = new FormData()
            // ✅ Guard sur .code (dropdown vidé → "" au lieu de crash silencieux)
            form.append("ID_TYPE_PRODUITS", data.ID_TYPE_PRODUITS?.code ?? "")
            form.append("DESCRIPTION", data.DESCRIPTION)
            form.append("PRIX_UNITAIRE", data.PRIX_UNITAIRE)
            // N'envoie le fichier que s'il y en a un nouveau
            if (data.LOGO_PATH instanceof File) {
               form.append("LOGO_PATH", data.LOGO_PATH)
            }

            if (datadone) {
               await fetchApi(`/admin/produit/update/${datadone.ID_PRODUITS}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/produit/create", {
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
            fetchmarque?.() // ✅ Guard optionnel
         } else {
            setErrors(getErrors())
            console.log("Erreurs de validation :", getErrors())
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
         header="Produit"
         position="top"
         visible={visible}
         style={{ width: "68vw" }}
         onHide={() => {
            if (!visible) return
            setVisible(false)
            setData(initialForm)
            setErrors({})
            fileUploadRef.current?.clear() // ✅ Nettoyage du FileUpload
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
                  {/* Type produit */}
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="ID_TYPE_PRODUITS" className="label mb-1">
                              Type de produit <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              id="ID_TYPE_PRODUITS"
                              name="ID_TYPE_PRODUITS"
                              value={data.ID_TYPE_PRODUITS}
                              options={typeproduit}
                              onChange={(e) => setValue("ID_TYPE_PRODUITS", e.value ?? "")}
                              onHide={() =>
                                 checkFieldData({ target: { name: "ID_TYPE_PRODUITS" } })
                              }
                              optionLabel="name"
                              dataKey="code"
                              filter
                              filterBy="name"
                              placeholder="Choisir un type de produit"
                              emptyFilterMessage="Aucun élément"
                              emptyMessage="Aucun élément"
                              loading={loading}
                              className={`w-100 ${hasError("ID_TYPE_PRODUITS") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div
                              className="invalid-feedback"
                              style={{ minHeight: 21, display: "block" }}
                           >
                              {hasError("ID_TYPE_PRODUITS")
                                 ? getError("ID_TYPE_PRODUITS")
                                 : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Prix unitaire */}
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="PRIX_UNITAIRE" className="label mb-1">
                              Prix unitaire <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              keyfilter="num"
                              placeholder="Prix unitaire"
                              id="PRIX_UNITAIRE"
                              name="PRIX_UNITAIRE"
                              value={data.PRIX_UNITAIRE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 ${hasError("PRIX_UNITAIRE") ? "p-invalid" : ""}`}
                           />
                           <div
                              className="invalid-feedback"
                              style={{ minHeight: 21, display: "block" }}
                           >
                              {hasError("PRIX_UNITAIRE") ? getError("PRIX_UNITAIRE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Description */}
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="DESCRIPTION" className="label mb-1">
                              Description <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              type="text"
                              placeholder="Description"
                              id="DESCRIPTION"
                              name="DESCRIPTION"
                              value={data.DESCRIPTION}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 ${hasError("DESCRIPTION") ? "p-invalid" : ""}`}
                           />
                           <div
                              className="invalid-feedback"
                              style={{ minHeight: 21, display: "block" }}
                           >
                              {hasError("DESCRIPTION") ? getError("DESCRIPTION") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Image du produit */}
                  <div className="col-md-12 mb-2">
                     <label htmlFor="LOGO_PATH">Image du produit</label>
                     {datadone?.LOGO_PATH ? (
                        <div className="mt-2">
                           <Image
                              src={datadone.LOGO_PATH}
                              alt="Image du produit"
                              className="rounded-5"
                              imageClassName="rounded-5 object-fit-cover"
                              imageStyle={{ width: "50px", height: "50px" }}
                              style={{ width: "50px", height: "50px" }}
                              preview
                           />
                        </div>
                     ) : null}
                     <FileUpload
                        ref={fileUploadRef}
                        name="LOGO_PATH"
                        uploadOptions={{ style: { display: "none" } }}
                        accept="image/*"
                        maxFileSize={1000000}
                        emptyTemplate={
                           <p className="m-0">Glissez-déposez une image ici.</p>
                        }
                        className={`w-100 mt-3 ${hasError("LOGO_PATH") ? "p-invalid" : ""}`}
                        onSelect={(e) => {
                           setValue("LOGO_PATH", e.files[0])
                        }}
                        onClear={() => {
                           setError("LOGO_PATH", [])
                           setValue("LOGO_PATH", "")
                        }}
                        onRemove={() => {
                           setError("LOGO_PATH", [])
                           setValue("LOGO_PATH", "")
                        }}
                     />
                     <div
                        className="invalid-feedback"
                        style={{ minHeight: 21, display: "block" }}
                     >
                        {hasError("LOGO_PATH") ? getError("LOGO_PATH") : ""}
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