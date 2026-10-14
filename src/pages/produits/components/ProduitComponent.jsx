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
import { Dropdown } from "primereact/dropdown"
import { FileUpload } from "primereact/fileupload"
import { Panel } from "primereact/panel"
import { Image } from "primereact/image"

const initialForm = {
   DESCRIPTION: "",
   ID_TYPE_PRODUITS: "",
   PRIX_UNITAIRE: "",
   LOGO: "",
}
export default function ProduitComponent({ visible, setVisible, fetchmarque, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)

   const user = useSelector(userSelector)
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         PRIX_UNITAIRE: {
            required: true,
         },
         ID_TYPE_PRODUITS: {
            required: true,
         },
         DESCRIPTION: {
            required: true,
         },
      },
      {
         DESCRIPTION: {
            required: "Champ obligatoire",
         },

         ID_TYPE_PRODUITS: {
            required: "Champ obligatoire",
         },
         PRIX_UNITAIRE: {
            required: "Champ obligatoire",
         },
      },
   )

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            DESCRIPTION: datadone?.DESCRIPTION,
            PRIX_UNITAIRE: datadone?.PRIX_UNITAIRE,
            ID_TYPE_PRODUITS: datadone?.ID_TYPE_PRODUITS,
            ID_TYPE_PRODUITS: {
               code: datadone.type_produit?.ID_TYPE_PRODUITS,
               name: datadone?.type_produit?.DESCRIPTION,
            },
         })
         const loadHierarchicalData = async () => {
            if (datadone.type_produit?.ID_TYPE_PRODUITS) {
               await fetchtypeproduit({ code: datadone.type_produit.ID_TYPE_PRODUITS })
            }
         }
         loadHierarchicalData()
      } else {
         setData(initialForm)
      }
   }, [datadone])

   useEffect(() => {
      if (data.LOGO) {
         checkFieldData({ target: { name: "LOGO" } })
      }
   }, [data.LOGO])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("ID_TYPE_PRODUITS", data.ID_TYPE_PRODUITS.code)
            form.append("DESCRIPTION", data.DESCRIPTION)
            form.append("PRIX_UNITAIRE", data.PRIX_UNITAIRE)
            form.append("LOGO", data.LOGO)

            if (datadone) {
               await fetchApi(`/admin/produit/update/${datadone.ID_PRODUIT}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/produit/create", {
                  method: "POST",
                  body: form,
               })
            }
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: "Enregistrement reussi",
                  detail: "Enregistrement faite avec success",
                  life: 3000,
               }),
            )
            setVisible(false)
            fetchmarque()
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
   const [typeproduit, setTypeproduit] = useState()
   const [loading, setLoading] = useState(false)

   const fetchtypeproduit = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/typeproduit/`
         let url = baseurl
         const res = await fetchApi(url)
         setTypeproduit(
            res.result.data.map((st) => {
               return {
                  name: st.DESCRIPTION,
                  code: st.ID_TYPE_PRODUIT,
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
      fetchtypeproduit()
   }, [])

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
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{
            background:"#0b7580"
         }}
         maximizable
      >
         <form className="form w-100 mt-5" onSubmit={handleSubmit}>
            <Panel toggleable>
               <div className="row">
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Type produit <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.ID_TYPE_PRODUITS}
                              options={typeproduit}
                              onChange={(e) => setValue("ID_TYPE_PRODUITS", e.value)}
                              optionLabel="name"
                              id="ID_TYPE_PRODUITS"
                              filter
                              filterBy="name"
                              placeholder="type proprietaire.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="ID_TYPE_PRODUITS"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("ID_TYPE_PRODUITS") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("ID_TYPE_PRODUITS") ? getError("ID_TYPE_PRODUITS") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Prix unitaire <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="nom.."
                              id="PRIX_UNITAIRE"
                              name="PRIX_UNITAIRE"
                              value={data.PRIX_UNITAIRE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("PRIX_UNITAIRE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("PRIX_UNITAIRE") ? getError("PRIX_UNITAIRE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Descriptiom <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="nom.."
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
                  label={datadone ? "Modifier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                  type="submit"
                  className="mt-3 ml-3"
                  size="small"
                  disabled={isSubmitting}
                  style={{
                        background:"#0b7580"
                     }}
               />
            </div>
         </form>
      </Dialog>
   )
}
