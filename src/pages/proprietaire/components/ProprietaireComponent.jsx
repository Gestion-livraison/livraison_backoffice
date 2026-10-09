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
   COUNTRY_ID: "",
   PROVINCE_ID: "",
   COMMUNE_ID: "",
   COLLINE_ID: "",
   ZONE_ID: "",
   TYPE_PROPRIETAIRE_ID: "",
   CATEGORIE_ID: "",
   NOM_PROPRIETAIRE: "",
   PRENOM_PROPRIETAIRE: "",
   EMAIL: "",
   PERSONNE_REFERENCE: "",
   TELEPHONE: "",
   ADRESSE: "",
   ID_TYPE_PROPRIETAIRE_MORALE: "",
   CNI_OU_NIF: "",
   RC: "",
   LOGO: "",
   FILE_NIF: "",
   FILE_CNI: "",
   FILE_RC: "",
   PHOTO_PASSPORT: "",
   FILE_CNI_PASSPORT: "",
}
export default function ProprietaireComponent({ visible, setVisible, fetchmarque, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)

   const user = useSelector(userSelector)
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         COUNTRY_ID: {
            required: true,
         },
         TYPE_PROPRIETAIRE_ID: {
            required: true,
         },
         NOM_PROPRIETAIRE: {
            required: true,
         },
         PRENOM_PROPRIETAIRE: {
            required: true,
         },
         EMAIL: {
            required: true,
         },
         PERSONNE_REFERENCE: {
            required: true,
         },
         TELEPHONE: {
            required: true,
         },
         ADRESSE: {
            required: true,
         },
         CNI_OU_NIF: {
            required: true,
         },
         RC: {
            required: true,
         },
      },
      {
         COUNTRY_ID: {
            required: "Champ obligatoire",
         },
        
         TYPE_PROPRIETAIRE_ID: {
            required: "Champ obligatoire",
            required: true,
         },
         NOM_PROPRIETAIRE: {
            required: "Champ obligatoire",
         },
         PRENOM_PROPRIETAIRE: {
            required: "Champ obligatoire",
         },
         EMAIL: {
            required: "Champ obligatoire",
         },
         PERSONNE_REFERENCE: {
            required: "Champ obligatoire",
         },
         TELEPHONE: {
            required: "Champ obligatoire",
         },
         ADRESSE: {
            required: "Champ obligatoire",
         },
         RC: {
            required: "Champ obligatoire",
         },
         CNI_OU_NIF: {
            required: "Champ obligatoire",
         },
      },
   )

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            NOM_PROPRIETAIRE: datadone?.NOM_PROPRIETAIRE,
            PRENOM_PROPRIETAIRE: datadone?.PRENOM_PROPRIETAIRE,
            EMAIL: datadone?.EMAIL,
            TELEPHONE: datadone?.TELEPHONE,
            PERSONNE_REFERENCE: datadone?.PERSONNE_REFERENCE,
            COUNTRY_ID: {
               code: datadone?.pays?.COUNTRY_ID,
               name: datadone?.pays?.CommonName,
               code_pays: datadone?.pays?.ITU_T_Telephone_Code,
            },
            ADRESSE: datadone?.ADRESSE,
            CNI_OU_NIF: datadone?.CNI_OU_NIF,
            RC: datadone?.RC,
            TYPE_PROPRIETAIRE_ID: {
               code: datadone.type_proprio?.TYPE_PROPRIETAIRE_ID,
               name: datadone?.type_proprio?.DESC_TYPE_PROPRIETAIRE,
            },
            PROVINCE_ID: {
               code: datadone?.provinceproprio?.PROVINCE_ID,
               name: datadone?.provinceproprio?.PROVINCE_NAME,
            },
            COMMUNE_ID: {
               code: datadone?.communeproprio?.COMMUNE_ID,
               name: datadone?.communeproprio?.COMMUNE_NAME,
            },
            ZONE_ID: {
               code: datadone?.zoneeproprio?.ZONE_ID,
               name: datadone?.zoneeproprio?.ZONE_NAME,
            },
            COLLINE_ID: {
               code: datadone?.collineproprio?.COLINE_ID,
               name: datadone?.collineproprio?.COLINE_NAME,
            },
         })
         const loadHierarchicalData = async () => {
            if (datadone?.provinceproprio?.PROVINCE_ID) {
               await fecthcommune({ code: datadone.provinceproprio.PROVINCE_ID })
            }
            if (datadone?.communeproprio?.COMMUNE_ID) {
               await fecthzone({ code: datadone.communeproprio.COMMUNE_ID })
            }
            if (datadone?.zoneeproprio?.ZONE_ID) {
               await fecthcolline({ code: datadone.zoneeproprio.ZONE_ID })
            }
            if (datadone?.pays?.COUNTRY_ID) {
               await fecthpays({
                  code: datadone?.pays?.COUNTRY_ID,
                  name: datadone?.pays?.CommonName,
                  code_pays: datadone?.pays?.ITU_T_Telephone_Code,
               })
            }
         }

         loadHierarchicalData()
      } else {
         setData(initialForm) // Réinitialisation si datadone est falsy
      }
   }, [datadone]) // Assurez-vous d'inclure datadone dans les dépendances

   useEffect(() => {
      if (data.LOGO) {
         checkFieldData({ target: { name: "LOGO" } })
      }
      if (data.PHOTO_PASSPORT) {
         checkFieldData({ target: { name: "PHOTO_PASSPORT" } })
      }
      if (data.FILE_CNI_PASSPORT) {
         checkFieldData({ target: { name: "FILE_CNI_PASSPORT" } })
      }
      if (data.FILE_NIF) {
         checkFieldData({ target: { name: "FILE_NIF" } })
      }
      if (data.FILE_RC) {
         checkFieldData({ target: { name: "FILE_RC" } })
      }
   }, [data.FILE_RC, data.FILE_NIF, data.FILE_CNI_PASSPORT, data.LOGO])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("TYPE_PROPRIETAIRE_ID", data.TYPE_PROPRIETAIRE_ID.code)
            if (data.TYPE_PROPRIETAIRE_ID.code === 1) {
               form.append("ID_TYPE_PROPRIETAIRE_MORALE", "")
            } else {
               form.append("ID_TYPE_PROPRIETAIRE_MORALE", data.CATEGORIE_ID?.code)
            }
            form.append("ID_TYPE_PROPRIO_MORALE", data.CATEGORIE_ID?.code)
            form.append("NOM_PROPRIETAIRE", data.NOM_PROPRIETAIRE)
            form.append("PRENOM_PROPRIETAIRE", data.PRENOM_PROPRIETAIRE)
            form.append("EMAIL", data.EMAIL)
            form.append("COUNTRY_ID", data.COUNTRY_ID?.code)
            form.append("CODE_PAYS", data.COUNTRY_ID?.code_pays)
            form.append("PERSONNE_REFERENCE", data.PERSONNE_REFERENCE)
            form.append("TELEPHONE", data.TELEPHONE)
            form.append("ADRESSE", data.ADRESSE)
            form.append("CNI_OU_NIF", data.CNI_OU_NIF)
            form.append("RC", data.RC)
            form.append("PROVINCE_ID", data.PROVINCE_ID?.code)
            form.append("COMMUNE_ID", data.COMMUNE_ID?.code)
            form.append("ZONE_ID", data.ZONE_ID?.code)
            form.append("COLLINE_ID", data.COLLINE_ID?.code)
            form.append("LOGO", data.LOGO)
            form.append("PHOTO_PASSPORT", data.PHOTO_PASSPORT)
            form.append("FILE_CNI_PASSPORT", data.FILE_CNI_PASSPORT)
            form.append("FILE_NIF", data.FILE_NIF)
            form.append("FILE_RC", data.FILE_RC)
            if (datadone) {
               await fetchApi(`/admin/proprietaire/update/${datadone.PROPRIETAIRE_ID}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/proprietaire/create", {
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
         const baseurl = `/admin/type_proprio/?`
         let url = baseurl
         const res = await fetchApi(url)
         setTypeproprio(
            res.result.data.map((st) => {
               return {
                  name: st.DESC_TYPE_PROPRIETAIRE,
                  code: st.TYPE_PROPRIETAIRE_ID,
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
         header="Propriétaire"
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
            background: "#840410",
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
                              Type proprietaire <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.TYPE_PROPRIETAIRE_ID}
                              options={typeproprio}
                              onChange={(e) => setValue("TYPE_PROPRIETAIRE_ID", e.value)}
                              optionLabel="name"
                              id="TYPE_PROPRIETAIRE_ID"
                              filter
                              filterBy="name"
                              placeholder="type proprietaire.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="TYPE_PROPRIETAIRE_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("TYPE_PROPRIETAIRE_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("TYPE_PROPRIETAIRE_ID") ? getError("TYPE_PROPRIETAIRE_ID") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  {data.TYPE_PROPRIETAIRE_ID?.code == 2 ? (
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Categorie <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.CATEGORIE_ID}
                                 options={typepropriomorale}
                                 onChange={(e) => setValue("CATEGORIE_ID", e.value)}
                                 optionLabel="name"
                                 id="CATEGORIE_ID"
                                 filter
                                 filterBy="name"
                                 placeholder="categorie.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="CATEGORIE_ID"
                                 // onHide={() => {
                                 //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                                 // }}
                                 className={`w-100 ${hasError("CATEGORIE_ID") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("CATEGORIE_ID") ? getError("CATEGORIE_ID") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                  ) : null}

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Nom <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="nom.."
                              id="NOM_PROPRIETAIRE"
                              name="NOM_PROPRIETAIRE"
                              value={data.NOM_PROPRIETAIRE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("NOM_PROPRIETAIRE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("NOM_PROPRIETAIRE") ? getError("NOM_PROPRIETAIRE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Prenom <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="prenom.."
                              id="PRENOM_PROPRIETAIRE"
                              name="PRENOM_PROPRIETAIRE"
                              value={data.PRENOM_PROPRIETAIRE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("PRENOM_PROPRIETAIRE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("PRENOM_PROPRIETAIRE") ? getError("PRENOM_PROPRIETAIRE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-4 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Email <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="email.."
                              id="EMAIL"
                              name="EMAIL"
                              value={data.EMAIL}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("EMAIL") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("EMAIL") ? getError("EMAIL") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Personne de référence <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="référence.."
                              id="PERSONNE_REFERENCE"
                              name="PERSONNE_REFERENCE"
                              value={data.PERSONNE_REFERENCE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("PERSONNE_REFERENCE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("PERSONNE_REFERENCE") ? getError("PERSONNE_REFERENCE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Pays <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.COUNTRY_ID}
                              options={countries}
                              onChange={(e) => setValue("COUNTRY_ID", e.value)}
                              optionLabel="name"
                              id="COUNTRY_ID"
                              filter
                              filterBy="name"
                              placeholder="type proprietaire.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="COUNTRY_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("COUNTRY_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("COUNTRY_ID") ? getError("COUNTRY_ID") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Téléphone <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <div className="p-inputgroup">
                              {data.COUNTRY_ID && (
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
                                    <span className="mr-1">{data.COUNTRY_ID?.code_pays}</span>
                                    {/* <img 
                                            src={data.COUNTRY_ID?.drapeau} 
                                            alt={data.COUNTRY_ID?.libelle} 
                                            style={{ width: '20px', height: '15px' }}
                                            /> */}
                                 </span>
                              )}
                              <InputText
                                 type="text"
                                 placeholder="Numéro de téléphone"
                                 id="TELEPHONE"
                                 name="TELEPHONE"
                                 value={data.TELEPHONE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`${hasError("TELEPHONE") ? "p-invalid" : ""}`}
                                 style={{
                                    borderLeft: data.COUNTRY_ID ? "none" : undefined,
                                    flex: 1,
                                 }}
                              />
                           </div>
                           {hasError("TELEPHONE") && (
                              <small className="p-error" style={{ display: "block", marginTop: "4px" }}>
                                 {getError("TELEPHONE")}
                              </small>
                           )}
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Adresse <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="addresse.."
                              id="ADRESSE"
                              name="ADRESSE"
                              value={data.ADRESSE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("ADRESSE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("ADRESSE") ? getError("ADRESSE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              <span>
                                 {data.TYPE_PROPRIETAIRE_ID === 1
                                    ? "NIF"
                                    : data.TYPE_PROPRIETAIRE_ID === 2
                                      ? "CNI"
                                      : "CNI/NIF"}{" "}
                                 <span className="text-danger">*</span>
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="cni ou nif.."
                              id="CNI_OU_NIF"
                              name="CNI_OU_NIF"
                              value={data.CNI_OU_NIF}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("CNI_OU_NIF") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("CNI_OU_NIF") ? getError("CNI_OU_NIF") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Rc <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="rc.."
                              id="RC"
                              name="RC"
                              value={data.RC}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("RC") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("RC") ? getError("RC") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </Panel>
            {data.COUNTRY_ID?.code_pays == "+257" ? (
               <Panel className="mt-3" toggleable>
                  <div className="row">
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
                                 {hasError("COUNTRY_ID") ? getError("COUNTRY_ID") : ""}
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
                  </div>
               </Panel>
            ) : null}

            {data.TYPE_PROPRIETAIRE_ID ? (
               <Panel className="mt-3" toggleable>
                  <div className="row">
                     {data.TYPE_PROPRIETAIRE_ID?.code == 1 ? (
                        <div className="col-md-4 mb-2">
                           <label htmlFor="">
                              Passport <span className="text-danger">*</span>
                           </label>
                           {datadone ? (
                              <Image
                                 src={datadone?.PHOTO_PASSPORT || ""}
                                 alt="Image"
                                 className="rounded-5"
                                 imageClassName="rounded-5 object-fit-cover"
                                 imageStyle={{ width: "50px", height: "50px" }}
                                 style={{ width: "50px", height: "50px" }}
                                 preview
                              />
                           ) : null}
                           <FileUpload
                              name="image"
                              uploadOptions={{
                                 style: { display: "none" },
                              }}
                              multiple
                              accept="image/*"
                              maxFileSize={1000000}
                              emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                              className={`w-100 mt-3 is-invalid ${hasError("PHOTO_PASSPORT") ? "p-invalid" : ""}`}
                              onSelect={async (e) => {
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
                     ) : null}
                     {data.TYPE_PROPRIETAIRE_ID?.code == 1 ? (
                        <div className="col-md-4 mb-2">
                           <label htmlFor="">
                              Cni <span className="text-danger">*</span>
                           </label>
                           {datadone ? (
                              <Image
                                 src={datadone?.FILE_CNI_PASSPORT || ""}
                                 alt="Image"
                                 className="rounded-5"
                                 imageClassName="rounded-5 object-fit-cover"
                                 imageStyle={{ width: "50px", height: "50px" }}
                                 style={{ width: "50px", height: "50px" }}
                                 preview
                              />
                           ) : null}
                           <FileUpload
                              name="image"
                              multiple
                              accept="image/*"
                              uploadOptions={{
                                 style: { display: "none" },
                              }}
                              maxFileSize={1000000}
                              className={`w-100 mt-3 is-invalid ${hasError("FILE_CNI_PASSPORT") ? "p-invalid" : ""}`}
                              onSelect={async (e) => {
                                 const file = e.files[0]
                                 setValue("FILE_CNI_PASSPORT", file)
                              }}
                              onClear={() => {
                                 setError("FILE_CNI_PASSPORT", [])
                                 setValue("FILE_CNI_PASSPORT", null)
                              }}
                              onRemove={() => {
                                 setError("FILE_CNI_PASSPORT", [])
                                 setValue("FILE_CNI_PASSPORT", null)
                              }}
                              emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                           />
                        </div>
                     ) : null}
                     {data.TYPE_PROPRIETAIRE_ID?.code == 2 ? (
                        <div className="col-md-4 mb-2">
                           <label htmlFor="">
                              Nif <span className="text-danger">*</span>
                           </label>
                           <FileUpload
                              name="image"
                              multiple
                              accept="image/*"
                              uploadOptions={{
                                 style: { display: "none" },
                              }}
                              maxFileSize={1000000}
                              className={`w-100 mt-3 is-invalid ${hasError("FILE_NIF") ? "p-invalid" : ""}`}
                              onSelect={async (e) => {
                                 const file = e.files[0]
                                 setValue("FILE_NIF", file)
                              }}
                              onClear={() => {
                                 setError("FILE_NIF", [])
                                 setValue("FILE_NIF", null)
                              }}
                              onRemove={() => {
                                 setError("FILE_NIF", [])
                                 setValue("FILE_NIF", null)
                              }}
                              emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                           />
                        </div>
                     ) : null}
                     {data.TYPE_PROPRIETAIRE_ID?.code == 2 ? (
                        <div className="col-md-4 mb-2">
                           <label htmlFor="">
                              RC <span className="text-danger">*</span>
                           </label>
                           <FileUpload
                              name="image"
                              multiple
                              accept="image/*"
                              uploadOptions={{
                                 style: { display: "none" },
                              }}
                              maxFileSize={1000000}
                              className={`w-100 mt-3 is-invalid ${hasError("FILE_RC") ? "p-invalid" : ""}`}
                              onSelect={async (e) => {
                                 const file = e.files[0]
                                 setValue("FILE_RC", file)
                              }}
                              onClear={() => {
                                 setError("FILE_RC", [])
                                 setValue("FILE_RC", null)
                              }}
                              onRemove={() => {
                                 setError("FILE_RC", [])
                                 setValue("FILE_RC", null)
                              }}
                              emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                           />
                        </div>
                     ) : null}
                     {data.TYPE_PROPRIETAIRE_ID?.code == 2 ? (
                        <div className="col-md-4 mb-2">
                           <label htmlFor="">
                              Logo <span className="text-danger">*</span>
                           </label>
                           <FileUpload
                              name="image"
                              multiple
                              accept="image/*"
                              uploadOptions={{
                                 style: { display: "none" },
                              }}
                              maxFileSize={1000000}
                              className={`w-100 mt-3 is-invalid ${hasError("LOGO") ? "p-invalid" : ""}`}
                              onSelect={async (e) => {
                                 const file = e.files[0]
                                 setValue("LOGO", file)
                              }}
                              onClear={() => {
                                 setError("LOGO", [])
                                 setValue("LOGO", null)
                              }}
                              onRemove={() => {
                                 setError("LOGO", [])
                                 setValue("LOGO", null)
                              }}
                              emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                           />
                        </div>
                     ) : null}
                  </div>
               </Panel>
            ) : null}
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
               />
            </div>
         </form>
      </Dialog>
   )
}
