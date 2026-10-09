import { useCallback, useEffect, useRef, useState } from "react"

import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { InputText } from "primereact/inputtext"
import { useLocation, useNavigate } from "react-router-dom"
import { setBreadCrumbItemsAction, setToastAction } from "../../../store/actions/appActions"
import { useFormik } from "formik"
import * as Yup from "yup"
import { useIntl } from "react-intl"
import { useDispatch, useSelector } from "react-redux"
import fetchApi from "../../../helpers/fetchApi"
import { currentManagerError } from "../../../helpers/ManagerMyFunction"
import { userSelector } from "../../../store/selectors/userSelector"
import { Dialog } from "primereact/dialog"
import { ColorPicker } from "primereact/colorpicker"
export default function AjoutZone({ visible, setVisible, features, features1, fetchaffectation, setFeatures }) {
   let geometry = ""
   if (features1) {
      geometry = features1
   } else {
      if (features && Object.keys(features).length > 0) {
         const featureId = Object.keys(features)[0] // Prendre le premier ID
         geometry = features[featureId].geometry.coordinates
         console.log(geometry, "les donnees9999")
      } else {
         console.log("Aucune feature trouvée")
      }
   }

   const intl = useIntl()
   const isMounted = useRef()
   const location = useLocation()
   const dispacth = useDispatch()
   const state = location?.state
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [currentState] = useState(state && state)
   const [color, setColor] = useState(null)
   const initialForm = {
      NOM: currentState?.NOM,
      CHAUFFEUR_ID: currentState?.CHAUFFEUR_ID,
      VEHICULE_ID: currentState?.VEHICULE_ID,
   }
   const validateSchema = currentState?.ID_PSR_ELEMENT
      ? Yup.object().shape({
           NOM: Yup.string().required(`${intl.formatMessage({ id: "all.required-field" })}`),
        })
      : Yup.object().shape({
           NOM: Yup.string().required(`${intl.formatMessage({ id: "all.required-field" })}`),
        })
   const colorDefault = "000000"
   const formik = useFormik({
      initialValues: initialForm,
      validationSchema: validateSchema,
      enableReinitialize: true,
      onSubmit: async (data) => {
         try {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("COORD", geometry)
            const couleurToAppend = color ? color : colorDefault // Utilisation d'une couleur par défaut
            form.append("COULEUR", couleurToAppend)
            form.append("DESCR_ZONE_AFFECTATION", data.NOM)
            form.append("VEHICULE_ID", data.VEHICULE_ID.code)
            form.append("CHAUFFEUR_ID", data.CHAUFFEUR_ID.code)
            const res = await fetchApi("/admin/zonedelimitation/create", {
               method: "POST",
               body: form,
            })
            setVisible(false)
            fetchaffectation()
            setFeatures(null)
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: " Enregistrement",
                  detail: res.message,
                  life: 5000,
               }),
            )
            // navigate("/psr_element");
         } catch (error) {
            console.log(error)
            if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
               const currentError = currentManagerError(error?.result)
               dispacth(
                  setToastAction({
                     severity: "error",
                     summary: intl.formatMessage({ id: "error-validation" }),
                     detail: currentError,
                     life: 5000,
                  }),
               )
            } else {
               dispacth(
                  setToastAction({
                     severity: "error",
                     summary: intl.formatMessage({ id: "All.error-system" }),
                     detail: error?.response?.data?.message,
                     life: 5000,
                  }),
               )
            }
         } finally {
            setIsSubmitting(false)
         }
      },
   })
   const [loading, setLoading] = useState(false)
   const [chauffeur, setChauffeur] = useState()
   const [vehicule, setVehicule] = useState()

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

   useEffect(() => {
      fecthchauffeur(), fecthvehicule()
   }, [])

   useEffect(() => {
      isMounted.current = true
      document.title = "zone  d affectation"
      //   getLoadingData();
      dispacth(setBreadCrumbItemsAction([]))
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
         isMounted.current = false
      }
   }, [])

   return (
      <Dialog
         header="Ajout zone d affectation"
         visible={visible}
         onHide={() => {
            setVisible(false)
         }}
         headerClassName="text-white"
         headerStyle={{
            background: "#840410",
         }}
         maximizable
         style={{ width: "40vw" }}
      >
         <div className="mt-5">
            {/* <div className="">
            <h4 className="mb-3">{RH_routes_items.add_psr_elements.name}</h4>
            <hr className="w-100" />
          </div> */}
            <form onSubmit={formik.handleSubmit} className="flex flex-column gap-2">
               <div style={{ borderTop: "1px " }} className="shaddow -mb-2 justify-content-end pb-1 pr-2 bg-white">
                  <div className="row ">
                     <div className="col-md-6">
                        <div className="row">
                           <div className="col-md-12 col-sm">
                              <div className="col-md-12 col-sm-12">
                                 <label htmlFor="NOM" className="label mb-1">
                                    Description
                                    <span style={{ color: "red" }}>*</span>
                                 </label>
                                 <InputText
                                    type="text"
                                    placeholder="decription ......"
                                    id="NOM"
                                    name="NOM"
                                    value={formik.values.NOM}
                                    onChange={formik.handleChange}
                                    className={`w-100 is-invalid ${
                                       formik.touched.NOM && Boolean(formik.errors.NOM) ? "p-invalid" : ""
                                    }`}
                                 />
                                 <div className="invalid-feedback" style={{ minHeight: 10, display: "block" }}>
                                    {formik.touched.NOM && Boolean(formik.errors.NOM) ? formik.errors.NOM : ""}
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div></div>
                     </div>
                     <div className="col-md-6">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label ">
                              Chauffeur<span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              options={chauffeur}
                              value={formik.values.CHAUFFEUR_ID}
                              onChange={(e) => {
                                 formik.setFieldValue("CHAUFFEUR_ID", e.value)
                              }}
                              optionLabel="name"
                              id="CHAUFFEUR_ID "
                              filter
                              filterBy="name"
                              placeholder="categorie.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="CHAUFFEUR_ID "
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 is-invalid ${
                                 formik.touched.CHAUFFEUR_ID && Boolean(formik.errors.CHAUFFEUR_ID) ? "p-invalid" : ""
                              }`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {formik.touched.CHAUFFEUR_ID && Boolean(formik.errors.CHAUFFEUR_ID)
                                 ? formik.errors.CHAUFFEUR_ID
                                 : ""}
                           </div>
                        </div>
                     </div>

                     <div className="col-md-6">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label ">
                              Vehicule<span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              options={vehicule}
                              value={formik.values.VEHICULE_ID}
                              onChange={(e) => {
                                 formik.setFieldValue("VEHICULE_ID", e.value)
                              }}
                              optionLabel="name"
                              id="VEHICULE_ID "
                              filter
                              filterBy="name"
                              placeholder="categorie.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="VEHICULE_ID "
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 is-invalid ${
                                 formik.touched.VEHICULE_ID && Boolean(formik.errors.VEHICULE_ID) ? "p-invalid" : ""
                              }`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {formik.touched.VEHICULE_ID && Boolean(formik.errors.VEHICULE_ID)
                                 ? formik.errors.VEHICULE_ID
                                 : ""}
                           </div>
                        </div>
                     </div>
                     <div className="col-md-2 mt-5">
                        <ColorPicker
                           name="COULEUR"
                           value={color}
                           className="container"
                           style={{ marginTop: "4%" }}
                           onChange={(e) => setColor(e.value)}
                           required
                        />
                     </div>
                  </div>
               </div>

               <div
                  style={{ borderTop: "1px " }}
                  className=" shaddow mt-2 -mb-5 d-flex justify-content-end pb-3 pr-4 bg-white"
               >
                  <Button
                     label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                     type="reset"
                     outlined
                     icon="pi pi-replay"
                     className="mt-3"
                     size="small"
                     // onClick={(e) => {
                     //   e.preventDefault();
                     // }}
                     onClick={(e) => formik.resetForm(e)}
                     style={{ borderRadius: "10px" }}
                  />

                  <Button
                     icon={isSubmitting ? `pi pi-spin pi-spinner` : `pi pi-save`}
                     label={`${
                        currentState?.ID_PSR_ELEMENT
                           ? intl.formatMessage({ id: "utilisateurs.envoyer" })
                           : intl.formatMessage({ id: "utilisateurs.envoyer" })
                     }`}
                     style={{ borderRadius: "10px" }}
                     type="submit"
                     className="mt-3 ml-3"
                     severity="primary"
                     size="small"
                     disabled={isSubmitting}
                  />
               </div>
            </form>
         </div>
      </Dialog>
   )
}
