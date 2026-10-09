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
import { Calendar } from "primereact/calendar"
import { Panel } from "primereact/panel"
import { FileUpload } from "primereact/fileupload"
import { Dropdown } from "primereact/dropdown"
import { Image } from "primereact/image"
const initialForm = {
   NOM: "",
   PRENOM: "",
   ADRESSE_MAIL: "",
   ADRESSE_PHYSIQUE: "",
   NUMERO_TELEPHONE: "",
   DATE_EXPIRATION_PERMIS: "",
   DATE_NAISSANCE: "",
   NUMERO_CARTE_IDENTITE: "",
   NUMERO_PERMIS: "",
   PERSONNE_CONTACT_TELEPHONE: "",
   PROVINCE_ID: "",
   COMMUNE_ID: "",
   COLLINE_ID: "",
   ZONE_ID: "",
   FILE_PERMIS: "",
   PHOTO_PASSPORT: "",
   FILE_IDENTITE_COMPLETE: "",
   FILE_CASIER_JUDICIAIRE: "",
   FILE_CARTE_IDENTITE: "",
   GENRE_ID: "",
   PROPRIETAIRE_ID: "",
}
export default function ChauffeurComponent({ visible, setVisible, fetchmodele, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const user = useSelector(userSelector)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
      user: user?.PROPRIETAIRE_ID,
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })
   const sex = [
      {
         code: 1,
         name: "Homme",
      },
      {
         code: 2,
         name: "Femme",
      },
   ]
   const isAtLeast18YearsOld = (birthDate) => {
      const today = new Date()
      const birthDateObj = new Date(birthDate)

      let age = today.getFullYear() - birthDateObj.getFullYear()
      const monthDiff = today.getMonth() - birthDateObj.getMonth()

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
         age--
      }

      return age >= 18
   }
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         NOM: {
            required: true,
         },
         ADRESSE_MAIL: {
            required: true,
         },
         ADRESSE_PHYSIQUE: {
            required: true,
         },
         NUMERO_TELEPHONE: {
            required: true,
         },
         DATE_EXPIRATION_PERMIS: {
            required: true,
         },
         DATE_NAISSANCE: {
            required: true,
         },
         NUMERO_CARTE_IDENTITE: {
            required: true,
         },
         NUMERO_PERMIS: {
            required: true,
         },
         PERSONNE_CONTACT_TELEPHONE: {
            required: true,
         },
         PROVINCE_ID: {
            required: true,
         },
         COMMUNE_ID: {
            required: true,
         },
         ZONE_ID: {
            required: true,
         },
         COLLINE_ID: {
            required: true,
         },
         FILE_PERMIS: {
            required: true,
         },
         PHOTO_PASSPORT: {
            required: true,
         },
         FILE_IDENTITE_COMPLETE: {
            required: true,
         },
         FILE_CASIER_JUDICIAIRE: {
            required: true,
         },
         FILE_CARTE_IDENTITE: {
            required: true,
         },
         GENRE_ID: {
            required: true,
         },
         PRENOM: {
            required: true,
         },
         PROPRIETAIRE_ID: {
            required: true,
         },
      },
      {
         NOM: {
            required: "Champ obligatoire",
         },
         PRENOM: {
            required: "Champ obligatoire",
         },
         ADRESSE_MAIL: {
            required: "Champ obligatoire",
         },
         ADRESSE_PHYSIQUE: {
            required: "Champ obligatoire",
         },
         NUMERO_TELEPHONE: {
            required: "Champ obligatoire",
         },
         DATE_EXPIRATION_PERMIS: {
            required: "Champ obligatoire",
         },
         DATE_NAISSANCE: {
            required: "Champ obligatoire",
         },
         NUMERO_CARTE_IDENTITE: {
            required: "Champ obligatoire",
         },
         NUMERO_PERMIS: {
            required: "Champ obligatoire",
         },
         PERSONNE_CONTACT_TELEPHONE: {
            required: "Champ obligatoire",
         },
         PROVINCE_ID: {
            required: "Champ obligatoire",
         },
         COMMUNE_ID: {
            required: "Champ obligatoire",
         },
         ZONE_ID: {
            required: "Champ obligatoire",
         },
         COLLINE_ID: {
            required: "Champ obligatoire",
         },
         FILE_PERMIS: {
            required: "Champ obligatoire",
         },
         FILE_IDENTITE_COMPLETE: {
            required: "Champ obligatoire",
         },
         PHOTO_PASSPORT: {
            required: "Champ obligatoire",
         },
         FILE_CASIER_JUDICIAIRE: {
            required: "Champ obligatoire",
         },
         FILE_CARTE_IDENTITE: {
            required: "Champ obligatoire",
         },
         GENRE_ID: {
            required: "Champ obligatoire",
         },
         PROPRIETAIRE_ID: {
            required: "Champ obligatoire",
         },
      },
   )

   useEffect(() => {
      if (datadone) {
         setData({
            ...data,
            ADRESSE_MAIL: datadone?.ADRESSE_MAIL,
            ADRESSE_PHYSIQUE: datadone?.ADRESSE_PHYSIQUE,
            PERSONNE_CONTACT_TELEPHONE: datadone?.PERSONNE_CONTACT_TELEPHONE,
            NOM: datadone?.NOM,
            PRENOM: datadone?.PRENOM,
            NUMERO_CARTE_IDENTITE: datadone?.NUMERO_CARTE_IDENTITE,
            NUMERO_PERMIS: datadone?.NUMERO_PERMIS,
            NUMERO_TELEPHONE: datadone?.NUMERO_TELEPHONE,
            DATE_EXPIRATION_PERMIS: datadone?.DATE_EXPIRATION_PERMIS,
            DATE_NAISSANCE: datadone?.DATE_NAISSANCE,
            PROVINCE_ID: {
               name: datadone?.provinceproprio?.PROVINCE_NAME,
               code: datadone?.provinceproprio?.PROVINCE_ID,
            },
            COMMUNE_ID: {
               name: datadone?.communeproprio?.COMMUNE_NAME,
               code: datadone?.communeproprio?.COMMUNE_ID,
            },
            ZONE_ID: {
               name: datadone?.zoneeproprio?.ZONE_NAME,
               code: datadone?.zoneeproprio?.ZONE_ID,
            },
            COLLINE_ID: {
               name: datadone?.collineproprio?.COLLINE_NAME,
               code: datadone?.collineproprio?.COLLINE_ID,
            },
            GENRE_ID: {
               name: datadone?.GENRE_ID == 1 ? "HOmme" : "Femme",
               code: datadone?.GENRE_ID,
            },
            PROPRIETAIRE_ID: {
               name: datadone?.proprietaire?.NOM_PROPRIETAIRE + " " + datadone?.proprietaire?.PRENOM_PROPRIETAIRE,
               code: datadone?.PROPRIETAIRE_ID,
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
         }

         loadHierarchicalData()
      } else {
         setData(initialForm)
      }
   }, [datadone]) // Assurez-vous d'inclure datadone dans les dépendances

   useEffect(() => {
      if (!datadone && data.FILE_PERMIS) {
         checkFieldData({ target: { name: "FILE_PERMIS" } })
      }
      if (!datadone && data.PHOTO_PASSPORT) {
         checkFieldData({ target: { name: "PHOTO_PASSPORT" } })
      }
      if (!datadone && data.FILE_IDENTITE_COMPLETE) {
         checkFieldData({ target: { name: "FILE_IDENTITE_COMPLETE" } })
      }
      if (!datadone && data.FILE_CASIER_JUDICIAIRE) {
         checkFieldData({ target: { name: "FILE_CASIER_JUDICIAIRE" } })
      }
      if (data.FILE_CARTE_IDENTITE) {
         checkFieldData({ target: { name: "FILE_CARTE_IDENTITE" } })
      }
   }, [
      data.FILE_CARTE_IDENTITE,
      data.FILE_CASIER_JUDICIAIRE,
      data.FILE_IDENTITE_COMPLETE,
      data.PHOTO_PASSPORT,
      data.FILE_PERMIS,
      datadone,
   ])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("ADRESSE_MAIL", data.ADRESSE_MAIL)
            form.append("ADRESSE_PHYSIQUE", data.ADRESSE_PHYSIQUE)
            form.append("PERSONNE_CONTACT_TELEPHONE", data.PERSONNE_CONTACT_TELEPHONE)
            form.append("PRENOM", data.PRENOM)
            form.append("NOM", data.NOM)
            form.append("NUMERO_CARTE_IDENTITE", data.NUMERO_CARTE_IDENTITE)
            form.append("NUMERO_PERMIS", data.NUMERO_PERMIS)
            form.append("NUMERO_TELEPHONE", data.NUMERO_TELEPHONE)
            form.append("DATE_EXPIRATION_PERMIS", data.DATE_EXPIRATION_PERMIS)
            form.append("DATE_NAISSANCE", data.DATE_NAISSANCE)
            form.append("PROVINCE_ID", data.PROVINCE_ID?.code)
            form.append("COMMUNE_ID", data.COMMUNE_ID?.code)
            form.append("ZONE_ID", data.ZONE_ID?.code)
            form.append("COLLINE_ID", data.COLLINE_ID?.code)
            form.append("PHOTO_PASSPORT", data.PHOTO_PASSPORT)
            form.append("FILE_IDENTITE_COMPLETE", data.FILE_IDENTITE_COMPLETE)
            form.append("FILE_CARTE_IDENTITE", data.FILE_CARTE_IDENTITE)
            form.append("FILE_CASIER_JUDICIAIRE", data.FILE_CASIER_JUDICIAIRE)
            form.append("FILE_PERMIS", data.FILE_PERMIS)
            form.append("GENRE_ID", data.GENRE_ID.code)
            form.append("PROPRIETAIRE_ID", data.PROPRIETAIRE_ID.code)
            if (datadone) {
               await fetchApi(`/admin/chauffeur/update/${datadone.CHAUFFEUR_ID}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/chauffeur/create", {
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
         setIsSubmitting(false)
      }
   }

   const [province, setProvince] = useState()
   const [commune, setCommune] = useState()
   const [colline, setColline] = useState()
   const [zone, setZone] = useState()
   const [loading, setLoading] = useState(false)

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
      fecthprovince()
   }, [])
   const [propreetaire, setproprietaire] = useState()

   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/proprietaire/?`
         let url = baseurl
         for (let key in lazyState) {
            const value = lazyState[key]
            if (value) {
               if (typeof value == "object") {
                  url += `${key}=${JSON.stringify(value)}&`
               } else {
                  url += `${key}=${value}&`
               }
            }
         }
         const res = await fetchApi(url)
         setproprietaire(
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
   }, [lazyState])

   useEffect(() => {
      fetchproprietaire()
   }, [fetchproprietaire])
   return (
      <Dialog
         header="Chauffeur"
         position="top"
         visible={visible}
         style={{ width: "80vw" }}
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
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Nom{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="nom.."
                              id="NOM"
                              name="NOM"
                              value={data.NOM}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("NOM") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("NOM") ? getError("NOM") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Prénom{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="prenom.."
                              id="PRENOM"
                              name="PRENOM"
                              value={data.PRENOM}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("PRENOM") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("PRENOM") ? getError("PRENOM") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Adresse physique{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="adresse physique.."
                              id="ADRESSE_PHYSIQUE"
                              name="ADRESSE_PHYSIQUE"
                              value={data.ADRESSE_PHYSIQUE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("ADRESSE_PHYSIQUE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("ADRESSE_PHYSIQUE") ? getError("ADRESSE_PHYSIQUE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Téléphone{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="telephone.."
                              id="NUMERO_TELEPHONE"
                              name="NUMERO_TELEPHONE"
                              value={data.NUMERO_TELEPHONE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("NUMERO_TELEPHONE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("NUMERO_TELEPHONE") ? getError("NUMERO_TELEPHONE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Email{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="email.."
                              id="ADRESSE_MAIL"
                              name="ADRESSE_MAIL"
                              value={data.ADRESSE_MAIL}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("ADRESSE_MAIL") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("ADRESSE_MAIL") ? getError("ADRESSE_MAIL") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Numéro carte d identité{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="carte d identité.."
                              id="NUMERO_CARTE_IDENTITE"
                              name="NUMERO_CARTE_IDENTITE"
                              value={data.NUMERO_CARTE_IDENTITE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("NUMERO_CARTE_IDENTITE") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("NUMERO_CARTE_IDENTITE") ? getError("NUMERO_CARTE_IDENTITE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Personne de contact{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="personne de contact.."
                              id="PERSONNE_CONTACT_TELEPHONE"
                              name="PERSONNE_CONTACT_TELEPHONE"
                              value={data.PERSONNE_CONTACT_TELEPHONE}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${
                                 hasError("PERSONNE_CONTACT_TELEPHONE") ? "p-invalid" : ""
                              }`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("PERSONNE_CONTACT_TELEPHONE") ? getError("PERSONNE_CONTACT_TELEPHONE") : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-12 mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Numéro de permis de conduire{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <InputText
                              autoFocus
                              type="text"
                              placeholder="permis de conduire.."
                              id="NUMERO_PERMIS"
                              name="NUMERO_PERMIS"
                              value={data.NUMERO_PERMIS}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              className={`w-100 is-invalid ${hasError("NUMERO_PERMIS") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("NUMERO_PERMIS") ? getError("NUMERO_PERMIS") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4 ">
                     <div className="">
                        <div className="col-md-12">
                           <label htmlFor="DATE_NAISSANCE" className="label mb-1">
                              Date de naissance{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm">
                           <Calendar
                              value={data.DATE_NAISSANCE}
                              name="DATE_NAISSANCE"
                              onChange={(e) => {
                                 const selectedDate = e.value
                                 if (!selectedDate) {
                                    setValue("DATE_NAISSANCE", null)
                                    setError("DATE_NAISSANCE", "Ce champ est obligatoire")
                                 } else if (!isAtLeast18YearsOld(selectedDate)) {
                                    setError("DATE_NAISSANCE", "Vous n'avez pas 18 ans")
                                 } else {
                                    setValue("DATE_NAISSANCE", selectedDate)
                                    setError("DATE_NAISSANCE", null)
                                 }
                              }}
                              placeholder="date de naissance...."
                              inputClassName="w-100"
                              onHide={() => {
                                 if (!data.DATE_NAISSANCE) {
                                    setError("DATE_NAISSANCE", "Ce champ est obligatoire")
                                 }
                              }}
                              className={`d-block w-100 ${hasError("DATE_NAISSANCE") ? "p-invalid" : ""}`}
                              maxDate={new Date(new Date().setDate(new Date().getDate() - 1))} // Bloque aujourd'hui et futur
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("DATE_NAISSANCE")
                                 ? getError("DATE_NAISSANCE") === "Vous n'avez pas 18 ans"
                                    ? "Vous n'avez pas 18 ans"
                                    : getError("DATE_NAISSANCE")
                                 : ""}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="form-group col-md-4 ">
                     <div className="">
                        <div className="">
                           <label htmlFor="DATE_DEBUT_ASSURANCE" className="label mb-1">
                              Début expiration permis{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm">
                           <Calendar
                              value={data.DATE_EXPIRATION_PERMIS}
                              name="DATE_EXPIRATION_PERMIS"
                              onChange={(e) => {
                                 setValue("DATE_EXPIRATION_PERMIS", e.value)
                                 setError("DATE_EXPIRATION_PERMIS", {})
                              }}
                              placeholder="debut expiration permis...."
                              inputClassName="w-100"
                              onHide={() => {
                                 checkFieldData({ target: { name: "DATE_EXPIRATION_PERMIS" } })
                              }}
                              className={`d-block w-100 ${hasError("DATE_EXPIRATION_PERMIS") ? "p-invalid" : ""}`}
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("DATE_EXPIRATION_PERMIS") ? getError("DATE_EXPIRATION_PERMIS") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Genre{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.GENRE_ID}
                              options={sex}
                              onChange={(e) => {
                                 setValue("GENRE_ID", e.value)
                                 fecthcommune(e.value)
                              }}
                              optionLabel="name"
                              id="GENRE_ID"
                              filter
                              filterBy="name"
                              placeholder="genre.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="GENRE_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("GENRE_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("GENRE_ID") ? getError("GENRE_ID") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="col-md-4">
                           <label htmlFor="profile" className="label mb-1">
                              Propriétaire <span className="text-danger">*</span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.PROPRIETAIRE_ID}
                              options={propreetaire}
                              onChange={(e) => {
                                 setValue("PROPRIETAIRE_ID", e.value)
                                 // fetchmodel(e.value)
                              }}
                              optionLabel="name"
                              id="PROPRIETAIRE_ID"
                              filter
                              filterBy="name"
                              placeholder="propriétaire.."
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
               </div>
            </Panel>
            <Panel className="mt-3" toggleable>
               <div className="row">
                  <div className="form-group col-md-4">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Province{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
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
                              Commune{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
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
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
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
                              Zone{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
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
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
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
                              Colline{" "}
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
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
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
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
            <Panel className="mt-3" toggleable>
               <div className="row">
                  <div className="col-md-4 mb-2">
                     <div className="d-flex">
                        <label htmlFor="">
                           Passport{" "}
                           <span className="text-danger" htmlFor="">
                              *
                           </span>
                        </label>
                        {datadone ? (
                           <div className="ml-4">
                              <Image
                                 src={datadone?.PHOTO_PASSPORT}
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
                  <div className="col-md-4 mb-2">
                     <div className="d-flex">
                        <label htmlFor="">
                           Cni{" "}
                           <span className="text-danger" htmlFor="">
                              *
                           </span>
                        </label>
                        {datadone ? (
                           <div className="ml-4">
                              <Image
                                 src={datadone?.FILE_CARTE_IDENTITE}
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
                        className={`w-100 mt-3 is-invalid ${hasError("FILE_CARTE_IDENTITE") ? "p-invalid" : ""}`}
                        onSelect={async (e) => {
                           const file = e.files[0]
                           setValue("FILE_CARTE_IDENTITE", file)
                        }}
                        onClear={() => {
                           setError("FILE_CARTE_IDENTITE", [])
                           setValue("FILE_CARTE_IDENTITE", null)
                        }}
                        onRemove={() => {
                           setError("FILE_CARTE_IDENTITE", [])
                           setValue("FILE_CARTE_IDENTITE", null)
                        }}
                        emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                     />
                  </div>
                  <div className="col-md-4 mb-2">
                     <div className="d-flex">
                        <label htmlFor="">
                           Identité complète{" "}
                           <span className="text-danger" htmlFor="">
                              *
                           </span>
                        </label>
                        {datadone ? (
                           <div className="ml-4">
                              <Image
                                 src={datadone?.FILE_IDENTITE_COMPLETE}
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
                        className={`w-100 mt-3 is-invalid ${hasError("FILE_IDENTITE_COMPLETE") ? "p-invalid" : ""}`}
                        onSelect={async (e) => {
                           const file = e.files[0]
                           setValue("FILE_IDENTITE_COMPLETE", file)
                        }}
                        onClear={() => {
                           setError("FILE_IDENTITE_COMPLETE", [])
                           setValue("FILE_IDENTITE_COMPLETE", null)
                        }}
                        onRemove={() => {
                           setError("FILE_IDENTITE_COMPLETE", [])
                           setValue("FILE_IDENTITE_COMPLETE", null)
                        }}
                        emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                     />
                  </div>
                  <div className="col-md-4 mb-2">
                     <div className="d-flex">
                        <label htmlFor="">
                           Casier judiciare{" "}
                           <span className="text-danger" htmlFor="">
                              *
                           </span>
                        </label>
                        {datadone ? (
                           <div className="ml-4">
                              <Image
                                 src={datadone?.FILE_CASIER_JUDICIAIRE}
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
                        className={`w-100 mt-3 is-invalid ${hasError("FILE_CASIER_JUDICIAIRE") ? "p-invalid" : ""}`}
                        onSelect={async (e) => {
                           const file = e.files[0]
                           setValue("FILE_CASIER_JUDICIAIRE", file)
                        }}
                        onClear={() => {
                           setError("FILE_CASIER_JUDICIAIRE", [])
                           setValue("FILE_CASIER_JUDICIAIRE", null)
                        }}
                        onRemove={() => {
                           setError("FILE_CASIER_JUDICIAIRE", [])
                           setValue("FILE_CASIER_JUDICIAIRE", null)
                        }}
                        emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                     />
                  </div>
                  <div className="col-md-4 mb-2">
                     <div className="d-flex">
                        <label htmlFor="">
                           Permis de conduire{" "}
                           <span className="text-danger" htmlFor="">
                              *
                           </span>
                        </label>
                        {datadone ? (
                           <div className="ml-4">
                              <Image
                                 src={datadone?.FILE_PERMIS}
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
                        className={`w-100 mt-3 is-invalid ${hasError("FILE_PERMIS") ? "p-invalid" : ""}`}
                        onSelect={async (e) => {
                           const file = e.files[0]
                           setValue("FILE_PERMIS", file)
                        }}
                        onClear={() => {
                           setError("FILE_PERMIS", [])
                           setValue("FILE_PERMIS", null)
                        }}
                        onRemove={() => {
                           setError("FILE_PERMIS", [])
                           setValue("FILE_PERMIS", null)
                        }}
                        emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                     />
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
                  label={datadone ? "Modiier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
