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
import PropTypes from "prop-types"
import { setToastAction } from "../../../store/actions/appActions"
import { FileUpload } from "primereact/fileupload"
import { Image } from "primereact/image"
import { Dropdown } from "primereact/dropdown"

const initialForm = {
   ADRESSE: "",
   EMAIL: "",
   TELEPHONE: "",
   PRENOM: "",
   NOM: "",
   PHOTO_PASSPORT: "",
   PHOTO_CNI:"",
   PROVINCE_ID: "",
   COMMUNE_ID: "",
   COLLINE_ID: "",
   ZONE_ID: "",
   EMAIL_CONFIRMATION:"",
   PROPRIETAIRE_ID:''
}

export default function GestionaireDialog({ visible, setVisible, fetchmodele, datadone }) {
   const intl = useIntl()
   const dispatch = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
    const[proprietaire, setProprietaire] = useState()
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         ADRESSE: { required: true },
         EMAIL: { required: true },
         TELEPHONE: { required: true },
         PROVINCE_ID: { required: true },
         COMMUNE_ID: { required: true },
         COLLINE_ID: { required: true },
         ZONE_ID: { required: true },
         NOM: { required: true },
         PRENOM: { required: true },
         EMAIL_CONFIRMATION:{required:true}
      },
      {
         COLLINE_ID: { required: "Champ obligatoire" },
         PROVINCE_ID: { required: "Champ obligatoire" },
         TELEPHONE: { required: "Champ obligatoire" },
         EMAIL: { required: "Champ obligatoire" },
         ADRESSE: { required: "Champ obligatoire" },
         NOM: { required: "Champ obligatoire" },
         PRENOM: { required: "Champ obligatoire" },
         ZONE_ID: { required: "Champ obligatoire" },
         EMAIL_CONFIRMATION:{required:"Champ obligatoire"}
      },
   )

   GestionaireDialog.propTypes = {
      visible: PropTypes.bool.isRequired,
      setVisible: PropTypes.func.isRequired,
      fetchmodele: PropTypes.func.isRequired,
      datadone: PropTypes.shape({
         EMAIL: PropTypes.string,
         TELEPHONE: PropTypes.string,
         NOM: PropTypes.string,
         PRENOM: PropTypes.string,
         MAIL: PropTypes.string,
         ADRESSE: PropTypes.string,
         PHOTO_PASSPORT: PropTypes.string,
         PHOTO_CNI: PropTypes.string,
      }).isRequired,
   }

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            EMAIL: datadone?.ADRESSE_MAIL,
            TELEPHONE: datadone?.NUMERO_TELEPHONE,
            PRENOM: datadone?.PRENOM,
            NOM: datadone?.NOM,
            ADRESSE: datadone?.ADRESSE_PHYSIQUE,
            EMAIL_CONFIRMATION: datadone?.ADRESSE_MAIL,
            PROPRIETAIRE_ID: {
               code: datadone.proprietaire?.PROPRIETAIRE_ID,
               name: datadone?.proprietaire?.NOM_PROPRIETAIRE + ' ' + datadone?.proprietaire?.PRENOM_PROPRIETAIRE,
            },
            PROVINCE_ID: {
               code: datadone?.province?.PROVINCE_ID,
               name: datadone?.province?.PROVINCE_NAME,
            },
            COMMUNE_ID: {
               code: datadone?.commune?.COMMUNE_ID,
               name: datadone?.commune?.COMMUNE_NAME,
            },
            ZONE_ID: {
               code: datadone?.zone?.ZONE_ID,
               name: datadone?.zone?.ZONE_NAME,
            },
            COLLINE_ID: {
               code: datadone?.colline?.COLINE_ID,
               name: datadone?.colline?.COLINE_NAME,
            },
            
         })
           const loadHierarchicalData = async () => {
            if (datadone?.province?.PROVINCE_ID) {
               await fecthcommune({ code: datadone.province.PROVINCE_ID })
            }
            if (datadone?.commune?.COMMUNE_ID) {
               await fecthzone({ code: datadone.commune.COMMUNE_ID })
            }
            if (datadone?.zone?.ZONE_ID) {
               await fecthcolline({ code: datadone.zone.ZONE_ID})
            }
         }
         loadHierarchicalData()
      } else {
         setData(initialForm)
      }
   }, [datadone])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("NOM", data.NOM)
            form.append("PRENOM", data.PRENOM)
            form.append("ADRESSE_PHYSIQUE", data.ADRESSE)
            form.append("ADRESSE_MAIL", data.EMAIL)
            form.append("NUMERO_TELEPHONE", data.TELEPHONE)
            form.append("GENRE_ID",1)
            form.append("COLLINE_ID", data.COLLINE_ID.code)
            form.append("PROVINCE_ID", data.PROVINCE_ID.code)
            form.append("COMMUNE_ID", data.COMMUNE_ID.code)
            form.append("ZONE_ID", data.ZONE_ID.code)
            form.append("PROPRIETAIRE_ID", data.PROPRIETAIRE_ID.code)

            if (data.PHOTO_PASSPORT) {
               form.append("PHOTO_PROFIL", data.PHOTO_PASSPORT)
               console.log("Logo added to FormData:", data.LOGO)
            }
             if (data.PHOTO_CNI) {
               form.append("CARTE_ID", data.PHOTO_CNI)
               console.log("Logo added to FormData:", data.PHOTO_CNI)
            }

            if (datadone) {
               await fetchApi(`/admin/gestionaire/update/${datadone?.ID_GESTIONNAIRE_VEHICULE}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/gestionaire/create", {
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
            console.log(getErrors())
            await wait(500)
            // Scroll to the first error
            const firstErrorElement = document.querySelector(".p-invalid")
            if (firstErrorElement) {
               firstErrorElement.scrollIntoView({ behavior: "smooth", block: "center" })
            }
         }
      } catch (error) {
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

   const [typeproprio, setTypeproprio] = useState()
   const [province, setProvince] = useState()
   const [commune, setCommune] = useState()
   const [colline, setColline] = useState()
   const [zone, setZone] = useState()
   const [typepropriomorale, setTypepropriomorale] = useState()
   const [countries, setCountries] = useState()
   const [loading, setLoading] = useState(false)

   const fecthtype_proprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/proprietaire/?`
         let url = baseurl
         const res = await fetchApi(url)
         setProprietaire(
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
   const fecthprovince = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/province/?`
         let url = baseurl
         const res = await fetchApi(url)
         setProvince(
            res.result.data.map((st) => {
               return {
                  name: st.PROVINCE_NAME,
                  code: st.PROVINCE_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fecthpays = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/countries/?`
         let url = baseurl
         const res = await fetchApi(url)
         const countriesData = res.result.data.map((st) => {
            return {
               name: st.CommonName,
               code: st.COUNTRY_ID,
               code_pays: st.ITU_T_Telephone_Code,
            }
         })
         setCountries(countriesData)
         return countriesData // Retourner les données pour les utiliser immédiatement
      } catch (error) {
         console.log(error)
         return []
      } finally {
         setLoading(false)
      }
   }, [])

   const fecthcategorie = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/type_proprio_moral/?`
         let url = baseurl
         const res = await fetchApi(url)
         setTypepropriomorale(
            res.result.data.map((st) => {
               return {
                  name: st.DESC_TYPE_PROPRIO_MORALE,
                  code: st.ID_TYPE_PROPRIO_MORALE,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fecthcommune = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/commune/${prov.code}`
         let url = baseurl
         const res = await fetchApi(url)
         setCommune(
            res.result.data.map((st) => {
               return {
                  name: st.COMMUNE_NAME,
                  code: st.COMMUNE_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])
   const fecthzone = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/zone/${prov.code}`
         let url = baseurl
         const res = await fetchApi(url)
         setZone(
            res.result.data.map((st) => {
               return {
                  name: st.ZONE_NAME,
                  code: st.ZONE_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])
   const fecthcolline = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/colline/${prov.code}`
         let url = baseurl
         const res = await fetchApi(url)
         setColline(
            res.result.data.map((st) => {
               return {
                  name: st.COLLINE_NAME,
                  code: st.COLLINE_ID,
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
      fecthtype_proprietaire()
      fecthprovince()
      fecthcategorie()
      fecthpays()
   }, [])

   return (
      <Dialog
         header="Gestionaire"
         position="top"
         visible={visible}
         style={{ width: "70vw" }}
         onHide={() => {
            if (!visible) return
            setVisible(false)
            setData(initialForm)
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{ background: "#840410" }}
         maximizable
      >
         <form className="form w-100 mt-5" onSubmit={handleSubmit}>
            <div className="row">
               <div className="form-group col-md-4">
                  <label htmlFor="NOM" className="label mb-1">
                     Nom <span className="text-danger">*</span>
                  </label>
                  <InputText
                     type="text"
                     id="NOM"
                     name="NOM"
                     value={data.NOM}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("NOM") ? "p-invalid" : ""}`}
                  />
                  {hasError("NOM") && <div className="invalid-feedback">{getError("NOM")}</div>}
               </div>
               <div className="form-group col-md-4 mb-2">
                  <label htmlFor="PRENOM" className="label mb-1">
                     Prénom <span className="text-danger">*</span>
                  </label>
                  <InputText
                     type="text"
                     id="PRENOM"
                     name="PRENOM"
                     value={data.PRENOM}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("PRENOM") ? "p-invalid" : ""}`}
                  />
                  {hasError("PRENOM") && <div className="invalid-feedback">{getError("PRENOM")}</div>}
               </div>
               <div className="form-group col-md-4">
                  <label htmlFor="EMAIL" className="label mb-1">
                     Email <span className="text-danger">*</span>
                  </label>
                  <InputText
                     type="text"
                     id="EMAIL"
                     name="EMAIL"
                     value={data.EMAIL}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("EMAIL") ? "p-invalid" : ""}`}
                  />
                  {hasError("EMAIL") && <div className="invalid-feedback">{getError("EMAIL")}</div>}
               </div>
               <div className="form-group col-md-4">
                  <label htmlFor="EMAIL_CONFIRMATION" className="label mb-1">
                     Confirmation email <span className="text-danger">*</span>
                  </label>
                  <InputText
                     type="text"
                     id="EMAIL_CONFIRMATION"
                     name="EMAIL_CONFIRMATION"
                     value={data.EMAIL_CONFIRMATION}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("EMAIL_CONFIRMATION") ? "p-invalid" : ""}`}
                  />
                  {hasError("EMAIL_CONFIRMATION") && <div className="invalid-feedback">{getError("EMAIL_CONFIRMATION")}</div>}
               </div>
               <div className="form-group col-md-4">
                  <label htmlFor="TELEPHONE" className="label mb-1">
                     Téléphone <span className="text-danger">*</span>
                  </label>
                  <InputText
                     type="text"
                     id="TELEPHONE"
                     name="TELEPHONE"
                     value={data.TELEPHONE}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("TELEPHONE") ? "p-invalid" : ""}`}
                  />
                  {hasError("TELEPHONE") && <div className="invalid-feedback">{getError("TELEPHONE")}</div>}
               </div>
               <div className="form-group col-md-4">
                  <label htmlFor="ADRESSE" className="label mb-1">
                     Adresse physique <span className="text-danger">*</span>
                  </label>
                  <InputText
                     type="text"
                     id="ADRESSE"
                     name="ADRESSE"
                     value={data.ADRESSE}
                     onChange={handleChange}
                     onBlur={checkFieldData}
                     className={`w-100 ${hasError("ADRESSE") ? "p-invalid" : ""}`}
                  />
                  {hasError("ADRESSE") && <div className="invalid-feedback">{getError("ADRESSE")}</div>}
               </div>
               <div className="form-group col-md-4">
                  <div className="row">
                     <div className="mb-2">
                        <label htmlFor="profile" className="label mb-1">
                           Proprietaire <span className="text-danger">*</span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.PROPRIETAIRE_ID}
                           options={proprietaire}
                           onChange={(e) => setValue("PROPRIETAIRE_ID", e.value)}
                           optionLabel="name"
                           id="PROPRIETAIRE_ID"
                           filter
                           filterBy="name"
                           placeholder="proprietaire.."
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

               <div className="form-group col-md-4">
                  <div className="row">
                     <div className="mb-2">
                        <label htmlFor="profile" className="label mb-1">
                           Province <span className="text-danger">*</span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.PROVINCE_ID}
                           options={province}
                           onChange={(e) => {
                              setValue("PROVINCE_ID", e.value)
                              fecthcommune(e.value)
                           }}
                           optionLabel="name"
                           id="PROVINCE_ID"
                           filter
                           filterBy="name"
                           placeholder="province.."
                           emptyFilterMessage="aucun element"
                           emptyMessage="aucun element"
                           name="PROVINCE_ID"
                           // onHide={() => {
                           //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                           // }}
                           className={`w-100 ${hasError("PROVINCE_ID") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("PROVINCE_ID") ? getError("PROVINCE_ID") : ""}
                        </div>
                     </div>
                  </div>
               </div>
               <div className="form-group col-md-4">
                  <div className="row">
                     <div className="mb-2">
                        <label htmlFor="profile" className="label mb-1">
                           Commune <span className="text-danger">*</span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.COMMUNE_ID}
                           options={commune}
                           onChange={(e) => {
                              setValue("COMMUNE_ID", e.value)
                              fecthzone(e.value)
                           }}
                           optionLabel="name"
                           id="COMMUNE_ID"
                           filter
                           filterBy="name"
                           placeholder="commune.."
                           emptyFilterMessage="aucun element"
                           emptyMessage="aucun element"
                           name="COMMUNE_ID"
                           className={`w-100 ${hasError("COMMUNE_ID") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("COMMUNE_ID") ? getError("COMMUNE_ID") : ""}
                        </div>
                     </div>
                  </div>
               </div>
               <div className="form-group col-md-4">
                  <div className="row">
                     <div className="mb-2">
                        <label htmlFor="profile" className="label mb-1">
                           Zone <span className="text-danger">*</span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.ZONE_ID}
                           options={zone}
                           onChange={(e) => {
                              setValue("ZONE_ID", e.value)
                              fecthcolline(e.value)
                           }}
                           optionLabel="name"
                           id="ZONE_ID"
                           filter
                           filterBy="name"
                           placeholder="commune.."
                           emptyFilterMessage="aucun element"
                           emptyMessage="aucun element"
                           name="ZONE_ID"
                           className={`w-100 ${hasError("ZONE_ID") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("ZONE_ID") ? getError("ZONE_ID") : ""}
                        </div>
                     </div>
                  </div>
               </div>
               <div className="form-group col-md-4">
                  <div className="row">
                     <div className="mb-2">
                        <label htmlFor="profile" className="label mb-1">
                           Colline <span className="text-danger">*</span>
                        </label>
                     </div>
                     <div className="col-sm col-md-12">
                        <Dropdown
                           value={data.COLLINE_ID}
                           options={colline}
                           onChange={(e) => setValue("COLLINE_ID", e.value)}
                           optionLabel="name"
                           id="COLLINE_ID"
                           filter
                           filterBy="name"
                           placeholder="commune.."
                           emptyFilterMessage="aucun element"
                           emptyMessage="aucun element"
                           name="COLLINE_ID"
                           className={`w-100 ${hasError("COLLINE_ID") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("COLLINE_ID") ? getError("COLLINE_ID") : ""}
                        </div>
                     </div>
                  </div>
               </div>
               <div className="col-md-6 mb-2">
                  <label htmlFor="">
                     Carte Identité <span className="text-danger">*</span>
                  </label>
                    {datadone?<Image
                     src={datadone?.CARTE_ID || ""}
                     alt="Image"
                     className="rounded-5"
                     imageClassName="rounded-5 object-fit-cover"
                     imageStyle={{ width: "50px", height: "50px" }}
                     style={{ width: "50px", height: "50px" }}
                     preview
                  />:null}
                  <FileUpload
                     name="PHOTO_CNI"
                     accept="image/*"
                     maxFileSize={1000000}
                     className={`w-100 mt-3 ${hasError("PHOTO_CNI") ? "p-invalid" : ""}`}
                     onSelect={(e) => {
                        const file = e.files[0]
                        setValue("PHOTO_CNI", file)
                     }}
                     onClear={() => {
                        setError("PHOTO_CNI", [])
                        setValue("PHOTO_CNI", null)
                     }}
                     onRemove={() => {
                        setError("PHOTO_CNI", [])
                        setValue("PHOTO_CNI", null)
                     }}
                  />
               </div>
               <div className="col-md-6 mb-2">
                  <label htmlFor="">
                     Photo passport <span className="text-danger">*</span>
                  </label>
                    {datadone?<Image
                     src={datadone?.PHOTO_PROFIL || ""}
                     alt="Image"
                     className="rounded-5"
                     imageClassName="rounded-5 object-fit-cover"
                     imageStyle={{ width: "50px", height: "50px" }}
                     style={{ width: "50px", height: "50px" }}
                     preview
                  />:null}
                  <FileUpload
                     name="PHOTO_PASSPORT"
                     accept="image/*"
                     maxFileSize={1000000}
                     className={`w-100 mt-3 ${hasError("PHOTO_PASSPORT") ? "p-invalid" : ""}`}
                     onSelect={(e) => {
                        const file = e.files[0]
                        setValue("PHOTO_PASSPORT", file)
                     }}
                     onClear={() => {
                        setError("PHOTO_PASSPORT", [])
                        setValue("PHOTO_PASSPORT", null)
                     }}
                     onRemove={() => {
                        setError("PHOTO_PASSPORT", [])
                        setValue("PHOTO_PASSPORT", null)
                     }}
                  />
               </div>
            </div>
            <div className="w-100 d-flex justify-content-end pb-3 mt-3">
               <Button
                  label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                  type="reset"
                  outlined
                  onClick={(e) => {
                     e.preventDefault()
                     setData(initialForm)
                     setErrors({})
                  }}
               />
               <Button
                  label={datadone ? "Modifier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                  type="submit"
                  className="ml-3"
                  disabled={isSubmitting}
               />
            </div>
         </form>
      </Dialog>
   )
}
