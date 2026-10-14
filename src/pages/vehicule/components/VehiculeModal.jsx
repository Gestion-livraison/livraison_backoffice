import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { useForm } from "../../../hooks/useForm"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import fetchApi from "../../../helpers/fetchApi"
import { InputText } from "primereact/inputtext"
import wait from "../../../helpers/wait"
import { setToastAction } from "../../../store/actions/appActions"
import { Dropdown } from "primereact/dropdown"
import PropTypes from "prop-types"
import { Panel } from "primereact/panel"
import { FileUpload } from "primereact/fileupload"
import { Calendar } from "primereact/calendar"
import { useIntl } from "react-intl"
import moment from "moment"
import { ColorPicker } from "primereact/colorpicker"
import { Image } from "primereact/image"

const initialForm = {
   ID_MARQUE: "",
   NUMERO_PLAQUE: "",
   ID_MODELE: "",
   PROPRIETAIRE_ID: "",
   DATE_DEBUT_ASSURANCE: "",
   DATE_FIN_ASSURANCE: "",
   DATE_DEBUT_CONTROTECHNIK: "",
   DATE_FIN_CONTROTECHNIK: "",
   ANNEE_FABRICATION: "",
   NUMERO_CHASSIS: "",
   COULEUR: "",
   KILOMETRAGE: "",
   ID_ASSUREUR: "",
   FILE_CONTRO_TECHNIQUE: null,
   IMAGE_AVANT: null,
   IMAGE_ARRIERE: null,
   IMAGE_LATERALE_GAUCHE: null,
   IMAGE_LATERALE_DROITE: null,
   PHOTO: "",
   IMAGE_TABLEAU_DE_BORD: "",
   IMAGE_SIEGE_AVANT: "",
   IMAGE_SIEGE_ARRIERE: "",
   FILE_ASSURANCE: "",
   CODE: "",
}

export default function VehiculeModal({ visible, setVisible, fetchVehicule,datadone }) {
  
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [color, setColor] = useState(null)
   VehiculeModal.propTypes = {
      visible: PropTypes.bool.isRequired,
      setVisible: PropTypes.func.isRequired,
      fetchVehicule: PropTypes.func.isRequired,
   }
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         ID_MARQUE: {
            required: true,
         },
         NUMERO_PLAQUE: {
            required: true,
         },
         ID_MODELE: {
            required: true,
         },
         PROPRIETAIRE_ID: {
            required: true,
         },
         DATE_DEBUT_ASSURANCE: {
            required: true,
         },
         DATE_FIN_ASSURANCE: {
            required: true,
         },
         DATE_DEBUT_CONTROTECHNIK: {
            required: true,
         },
         DATE_FIN_CONTROTECHNIK: {
            required: true,
         },
         ANNEE_FABRICATION: {
            required: true,
         },
         NUMERO_CHASSIS: {
            required: true,
         },
         KILOMETRAGE: {
            required: true,
         },
         ID_ASSUREUR: {
            required: true,
         },
         FILE_CONTRO_TECHNIQUE: {
            required: true,
         },
         IMAGE_AVANT: {
            required: true,
         },
         IMAGE_ARRIERE: {
            required: true,
         },
         IMAGE_LATERALE_GAUCHE: {
            required: true,
         },
         IMAGE_LATERALE_DROITE: {
            required: true,
         },
         PHOTO: {
            required: true,
         },
         IMAGE_TABLEAU_DE_BORD: {
            required: true,
         },
         IMAGE_SIEGE_AVANT: {
            required: true,
         },
         IMAGE_SIEGE_ARRIERE: {
            required: true,
         },
         FILE_ASSURANCE: {
            required: true,
         },
      },
      {
         // MODELE: {
         //   required: "champ obligatoire",
         // },
         // PROPRIETAIRE_ID: {
         //   required: "champ obligatoire",
         // },
         // NUMERO_PLAQUE: {
         //   required: "champ obligatoire",
         // },
         // PLACES: {
         //   required: "champ obligatoire",
         // },
      },
   )
   const [Loading, setLoading] = useState(false)
   const [marque, setMarque] = useState()
   const [modele, setModel] = useState()
   const [propreetaire, setproprietaire] = useState()
   const [assureur, setAssureur] = useState()

   const fetchmarque = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/marque/?`
         let url = baseurl
         const res = await fetchApi(url)
         setMarque(
            res.result.data.map((st) => {
               return {
                  name: st.DESC_MARQUE,
                  code: st.ID_MARQUE,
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
      fetchmarque()
   }, [fetchmarque])

   const fetchmodel = useCallback(async (id) => {
      try {
         console.log(id?.code, "leeee")
         setLoading(true)
         const baseurl = `/admin/model/allmodel/${id.code}`
         let url = baseurl
         const res = await fetchApi(url)
         setModel(
            res.result.data.map((st) => {
               return {
                  name: st.DESC_MODELE,
                  code: st.ID_MODELE,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])
   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/proprietaire/`
         let url = baseurl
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
   }, [])

   useEffect(() => {
      fetchproprietaire()
   }, [fetchproprietaire])

   const fetchassureur = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/assureur/`
         let url = baseurl
         const res = await fetchApi(url)
         setAssureur(
            res.result.data.map((st) => {
               return {
                  name: st.ASSURANCE,
                  code: st.ID_ASSUREUR,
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
      fetchassureur()
   }, [fetchassureur])

   useEffect(() => {
      if (data.PHOTO) {
         checkFieldData({ target: { name: "PHOTO" } })
      }
      if (data.IMAGE_AVANT) {
         checkFieldData({ target: { name: "IMAGE_AVANT" } })
      }
      if (data.IMAGE_ARRIERE) {
         checkFieldData({ target: { name: "IMAGE_ARRIERE" } })
      }
      if (data.IMAGE_LATERALE_GAUCHE) {
         checkFieldData({ target: { name: "IMAGE_LATERALE_GAUCHE" } })
      }
      if (data.IMAGE_LATERALE_DROITE) {
         checkFieldData({ target: { name: "IMAGE_LATERALE_DROITE" } })
      }
      if (data.IMAGE_TABLEAU_DE_BORD) {
         checkFieldData({ target: { name: "IMAGE_TABLEAU_DE_BORD" } })
      }
      if (data.IMAGE_SIEGE_AVANT) {
         checkFieldData({ target: { name: "IMAGE_SIEGE_AVANT" } })
      }
      if (data.IMAGE_SIEGE_ARRIERE) {
         checkFieldData({ target: { name: "IMAGE_SIEGE_ARRIERE" } })
      }
      if (data.FILE_ASSURANCE) {
         checkFieldData({ target: { name: "FILE_ASSURANCE" } })
      }
      if (data.FILE_CONTRO_TECHNIQUE) {
         checkFieldData({ target: { name: "FILE_CONTRO_TECHNIQUE" } })
      }
   }, [
      data.PHOTO,
      data.IMAGE_AVANT,
      data.IMAGE_ARRIERE,
      data.IMAGE_LATERALE_GAUCHE,
      data.IMAGE_TABLEAU_DE_BORD,
      data.IMAGE_SIEGE_AVANT,
      data.IMAGE_SIEGE_ARRIERE,
      data.FILE_ASSURANCE,
      data.FILE_CONTRO_TECHNIQUE,
      data.IMAGE_LATERALE_DROITE,
      checkFieldData,
   ])
     useEffect(() => {
         if (datadone) {
            setData({
               ...data,
               ANNEE_FABRICATION: datadone?.ANNEE_FABRICATION,
               COULEUR: datadone?.COULEUR,
               CODE: datadone?.CODE,
               KILOMETRAGE: datadone?.KILOMETRAGE,
               PERSONNE_REFERENCE: datadone?.PERSONNE_REFERENCE,
               NUMERO_CHASSIS:datadone?.NUMERO_CHASSIS,
               NUMERO_PLAQUE:datadone?.PLAQUE,
               COUNTRY_ID: {
                  code: datadone?.pays?.COUNTRY_ID,
                  name: datadone?.pays?.CommonName,
                  code_pays: datadone?.pays?.ITU_T_Telephone_Code,
               },
               ADRESSE: datadone?.ADRESSE,
               CNI_OU_NIF: datadone?.CNI_OU_NIF,
               RC: datadone?.RC,
               PROPRIETAIRE_ID: {
                  code: datadone.proprietaire?.PROPRIETAIRE_ID,
                  name: datadone?.proprietaire?.NOM_PROPRIETAIRE +' ' + datadone?.proprietaire?.PRENOM_PROPRIETAIRE,
               },
               ID_MARQUE: {
                  code: datadone?.marques?.ID_MARQUE,
                  name: datadone?.marques?.DESC_MARQUE,
               },
               ID_MODELE: {
                  code: datadone?.modele?.ID_MODELE,
                  name: datadone?.modele?.DESC_MODELE,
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
               if (datadone?.modele?.ID_MODELE) {
                  await fetchmodel({ code: datadone.modele.ID_MODELE })
               }
               if (datadone?.marques?.ID_MARQUE) {
                  await fetchmarque({ code: datadone.marques.ID_MARQUE })
               }
               if (datadone?.proprietaire?.PROPRIETAIRE_ID) {
                  await fecthcolline({ code: datadone.proprietaire.PROPRIETAIRE_ID})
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
   

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()

            form.append("ID_MARQUE", data.ID_MARQUE.code)
            form.append("ID_MODELE", data.ID_MODELE.code)
            form.append("CODE", data.CODE)
            form.append("ANNEE_FABRICATION", data.ANNEE_FABRICATION)
            form.append("NUMERO_CHASSIS", data.NUMERO_CHASSIS)
            const couleurToAppend = color ? color : "00000" // Utilisation d'une couleur par défaut
            form.append("COULEUR", couleurToAppend)
            form.append("KILOMETRAGE", data.KILOMETRAGE)
            form.append("ID_ASSUREUR", data.ID_ASSUREUR.code)
            form.append("PLAQUE", data.NUMERO_PLAQUE)
            form.append("DATE_DEBUT_ASSURANCE", moment(data.DATE_DEBUT_ASSURANCE).format("DD-MM-YYYY"))
            form.append("DATE_DEBUT_CONTROTECHNIK", moment(data.DATE_DEBUT_CONTROTECHNIK).format("DD-MM-YYYY"))
            form.append("DATE_FIN_ASSURANCE", moment(data.DATE_FIN_ASSURANCE).format("DD-MM-YYYY"))
            form.append("DATE_FIN_CONTROTECHNIK", moment(data.DATE_FIN_CONTROTECHNIK).format("DD-MM-YYYY"))
            form.append("PROPRIETAIRE_ID", data.PROPRIETAIRE_ID.code)
            form.append("IMAGE_SIEGE_ARRIERE", data.IMAGE_SIEGE_ARRIERE)
            form.append("IMAGE_SIEGE_AVANT", data.IMAGE_SIEGE_AVANT)
            form.append("IMAGE_TABLEAU_DE_BORD", data.IMAGE_TABLEAU_DE_BORD)
            form.append("IMAGE_LATERALE_GAUCHE", data.IMAGE_LATERALE_GAUCHE)
            form.append("IMAGE_ARRIERE", data.IMAGE_ARRIERE)
            form.append("IMAGE_AVANT", data.IMAGE_AVANT)
            form.append("PHOTO", data.PHOTO)
            form.append("FILE_ASSURANCE", data.FILE_ASSURANCE)
            form.append("FILE_CONTRO_TECHNIQUE", data.FILE_CONTRO_TECHNIQUE)

            await fetchApi("/admin/vehicule/create", {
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
            fetchVehicule()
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
      <Dialog
         header="Vehicule"
         position="top"
         visible={visible}
         style={{ width: "76vw" }}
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
         {Loading ? (
            <div>chargement</div>
         ) : (
            <form className="form w-100 mt-5" onSubmit={handleSubmit}>
               <Panel toggleable>
                  <div className="row">
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="col-md-4">
                              <label htmlFor="profile" className="label mb-1">
                                 Marque <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.ID_MARQUE}
                                 options={marque}
                                 onChange={(e) => {
                                    setValue("ID_MARQUE", e.value)
                                    fetchmodel(e.value)
                                 }}
                                 optionLabel="name"
                                 id="ID_MARQUE"
                                 filter
                                 filterBy="name"
                                 placeholder="marque.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="ID_MARQUE"
                                 // onHide={() => {
                                 //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                                 // }}
                                 className={`w-100 ${hasError("ID_MARQUE") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("ID_MARQUE") ? getError("ID_MARQUE") : ""}
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="col-md-4">
                              <label htmlFor="profile" className="label mb-1">
                                 Modèle <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.ID_MODELE}
                                 options={modele}
                                 onChange={(e) => {
                                    setValue("ID_MODELE", e.value)
                                 }}
                                 optionLabel="name"
                                 id="ID_MODELE"
                                 filter
                                 filterBy="name"
                                 placeholder="modele.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="ID_MODELE"
                                 className={`w-100 ${hasError("ID_MODELE") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("ID_MODELE") ? getError("ID_MODELE") : ""}
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="form-group col-sm col-md-4">
                        <div className="row">
                           <div className="col-sm">
                              <label htmlFor="MODELE" className="label mb-1">
                                 Année de fabrication <span className="text-danger">*</span>
                              </label>
                           </div>

                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="modele.."
                                 id="ANNEE_FABRICATION"
                                 name="ANNEE_FABRICATION"
                                 value={data.ANNEE_FABRICATION}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("ANNEE_FABRICATION") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("ANNEE_FABRICATION") ? getError("ANNEE_FABRICATION") : ""}
                              </div>
                           </div>
                        </div>
                        <div className="row"></div>
                     </div>
                     <div className="form-group col-sm col-md-4">
                        <div className="row">
                           <div className="col-sm">
                              <label htmlFor="MODELE" className="label mb-1">
                                 Numéro de chassis <span className="text-danger">*</span>
                              </label>
                           </div>

                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="Numéro de chassis.."
                                 id="NUMERO_CHASSIS"
                                 name="NUMERO_CHASSIS"
                                 value={data.NUMERO_CHASSIS}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("NUMERO_CHASSIS") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("NUMERO_CHASSIS") ? getError("NUMERO_CHASSIS") : ""}
                              </div>
                           </div>
                        </div>
                        <div className="row"></div>
                     </div>
                     <div className="form-group col-sm col-md-4">
                        <div className="row">
                           <div className="col-sm">
                              <label htmlFor="NUMERO_PLAQUE" className="label mb-1">
                                 Numéro plaque <span className="text-danger">*</span>
                              </label>
                           </div>

                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="numero plaque.."
                                 id="NUMERO_PLAQUE"
                                 name="NUMERO_PLAQUE"
                                 value={data.NUMERO_PLAQUE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("NUMERO_PLAQUE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("NUMERO_PLAQUE") ? getError("NUMERO_PLAQUE") : ""}
                              </div>
                           </div>
                        </div>
                        <div className="row"></div>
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
                     <div className="form-group col-sm col-md-4">
                        <div className="row">
                           <div className="col-sm">
                              <label htmlFor="KILOMETRAGE" className="label mb-1">
                                 Kilometrage <span className="text-danger">*</span>
                              </label>
                           </div>

                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="kilometrage.."
                                 id="KILOMETRAGE"
                                 name="KILOMETRAGE"
                                 value={data.KILOMETRAGE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("KILOMETRAGE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("KILOMETRAGE") ? getError("KILOMETRAGE") : ""}
                              </div>
                           </div>
                        </div>
                        <div className="row"></div>
                     </div>
                     <div className="form-group col-md-4 ">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_DEBUT_ASSURANCE" className="label mb-1">
                                 Début assurence <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.DATE_DEBUT_ASSURANCE}
                                 name="DATE_DEBUT_ASSURANCE"
                                 onChange={(e) => {
                                    setValue("DATE_DEBUT_ASSURANCE", e.value)
                                    setError("DATE_DEBUT_ASSURANCE", {})
                                 }}
                                 placeholder="début assurence...."
                                 inputClassName="w-100"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "DATE_DEBUT_ASSURANCE" } })
                                 }}
                                 className={`d-block w-100 ${hasError("DATE_DEBUT_ASSURANCE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DATE_DEBUT_ASSURANCE") ? getError("DATE_DEBUT_ASSURANCE") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-4">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_DEBUT_ASSURANCE" className="label mb-1">
                                 Fin assurence <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.DATE_FIN_ASSURANCE}
                                 name="DATE_FIN_ASSURANCE"
                                 onChange={(e) => {
                                    setValue("DATE_FIN_ASSURANCE", e.value)
                                    setError("DATE_FIN_ASSURANCE", {})
                                 }}
                                 placeholder="fin assurence...."
                                 inputClassName="w-100"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "DATE_FIN_ASSURANCE" } })
                                 }}
                                 className={`d-block w-100 ${hasError("DATE_FIN_ASSURANCE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DATE_FIN_ASSURANCE") ? getError("DATE_FIN_ASSURANCE") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-4">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_DEBUT_CONTROTECHNIK" className="label mb-1">
                                 Début Contrôle technique <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.DATE_DEBUT_CONTROTECHNIK}
                                 name="DATE_DEBUT_CONTROTECHNIK"
                                 onChange={(e) => {
                                    setValue("DATE_DEBUT_CONTROTECHNIK", e.value)
                                    setError("DATE_DEBUT_CONTROTECHNIK", {})
                                 }}
                                 placeholder="début controle technique...."
                                 inputClassName="w-100"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "DATE_DEBUT_CONTROTECHNIK" } })
                                 }}
                                 className={`d-block w-100 ${hasError("DATE_DEBUT_CONTROTECHNIK") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DATE_DEBUT_CONTROTECHNIK") ? getError("DATE_DEBUT_CONTROTECHNIK") : ""}
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="form-group  col-md-4">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_FIN_CONTROTECHNIK" className="label mb-1">
                                 Fin Contrôle technique <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.DATE_FIN_CONTROTECHNIK}
                                 name="DATE_FIN_CONTROTECHNIK"
                                 onChange={(e) => {
                                    setValue("DATE_FIN_CONTROTECHNIK", e.value)
                                    setError("DATE_FIN_CONTROTECHNIK", {})
                                 }}
                                 placeholder="fin Contrôle technique...."
                                 inputClassName="w-100"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "DATE_FIN_CONTROTECHNIK" } })
                                 }}
                                 className={`d-block w-100 ${hasError("DATE_FIN_CONTROTECHNIK") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DATE_FIN_CONTROTECHNIK") ? getError("DATE_FIN_CONTROTECHNIK") : ""}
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
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="col-md-4">
                              <label htmlFor="profile" className="label mb-1">
                                 Assureur <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.ID_ASSUREUR}
                                 options={assureur}
                                 onChange={(e) => {
                                    setValue("ID_ASSUREUR", e.value)
                                    // fetchmodel(e.value)
                                 }}
                                 optionLabel="name"
                                 id="ID_ASSUREUR"
                                 filter
                                 filterBy="name"
                                 placeholder="assurerur.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="ID_ASSUREUR"
                                 className={`w-100 ${hasError("ID_ASSUREUR") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("ID_ASSUREUR") ? getError("ID_ASSUREUR") : ""}
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="form-group col-sm col-md-4">
                        <div className="row">
                           <div className="col-sm">
                              <label htmlFor="MODELE" className="label mb-1">
                                 Imei du véchule <span className="text-danger">*</span>
                              </label>
                           </div>

                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="imei du vehicule.."
                                 id="CODE"
                                 name="CODE"
                                 value={data.CODE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("CODE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("CODE") ? getError("CODE") : ""}
                              </div>
                           </div>
                        </div>
                        <div className="row"></div>
                     </div>
                  </div>
               </Panel>

               <Panel className="mt-3" toggleable>
                  <div className="row">
                     <div className="col-md-4 mb-2">
                        <label htmlFor="">
                           Photo véhicule <span className="text-danger">*</span>
                        </label>
                         {datadone ? (
                            <Image
                                src={datadone?.PHOTO || ""}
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
                           className={`w-100 mt-3 is-invalid ${hasError("PHOTO") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("PHOTO", file)
                           }}
                           onClear={() => {
                              setError("PHOTO", [])
                              setValue("PHOTO", null)
                           }}
                           onRemove={() => {
                              setError("PHOTO", [])
                              setValue("PHOTO", null)
                           }}
                        />
                     </div>
                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Assurance <span className="text-danger">*</span>
                        </label>
                        {datadone ? (
                            <Image
                                src={datadone?.FILE_ASSURANCE || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("FILE_ASSURANCE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("FILE_ASSURANCE", file)
                           }}
                           onClear={() => {
                              setError("FILE_ASSURANCE", [])
                              setValue("FILE_ASSURANCE", null)
                           }}
                           onRemove={() => {
                              setError("FILE_ASSURANCE", [])
                              setValue("FILE_ASSURANCE", null)
                           }}
                        />
                     </div>
                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                          Contrôle technique <span className="text-danger">*</span>
                        </label>
                         {datadone ? (
                            <Image
                                src={datadone?.FILE_CONTRO_TECHNIQUE || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("FILE_CONTRO_TECHNIQUE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("FILE_CONTRO_TECHNIQUE", file)
                           }}
                           onClear={() => {
                              setError("FILE_CONTRO_TECHNIQUE", [])
                              setValue("FILE_CONTRO_TECHNIQUE", null)
                           }}
                           onRemove={() => {
                              setError("FILE_CONTRO_TECHNIQUE", [])
                              setValue("FILE_CONTRO_TECHNIQUE", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>
                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Avant <span className="text-danger">*</span>
                        </label>
                        {datadone ? (
                            <Image
                                src={datadone?.IMAGE_AVANT || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_AVANT") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_AVANT", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_AVANT", [])
                              setValue("IMAGE_AVANT", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_AVANT", [])
                              setValue("IMAGE_AVANT", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>

                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Arrière <span className="text-danger">*</span>
                        </label>
                        {datadone ? (
                            <Image
                                src={datadone?.IMAGE_ARRIERE || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_ARRIERE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_ARRIERE", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_ARRIERE", [])
                              setValue("IMAGE_ARRIERE", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_ARRIERE", [])
                              setValue("IMAGE_ARRIERE", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>

                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Arrière  latérale gauche <span className="text-danger">*</span>
                        </label>
                           {datadone ? (
                            <Image
                                src={datadone?.IMAGE_LATERALE_GAUCHE || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_LATERALE_GAUCHE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_LATERALE_GAUCHE", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_LATERALE_GAUCHE", [])
                              setValue("IMAGE_LATERALE_GAUCHE", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_LATERALE_GAUCHE", [])
                              setValue("IMAGE_LATERALE_GAUCHE", null)
                           }}
                           
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>

                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Arrière latérale droite <span className="text-danger">*</span>
                        </label>
                         {datadone ? (
                            <Image
                                src={datadone?.IMAGE_LATERALE_DROITE || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_LATERALE_DROITE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_LATERALE_DROITE", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_LATERALE_DROITE", [])
                              setValue("IMAGE_LATERALE_DROITE", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_LATERALE_DROITE", [])
                              setValue("IMAGE_LATERALE_DROITE", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>
                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Tableau de bord <span className="text-danger">*</span>
                        </label>
                        {datadone ? (
                            <Image
                                src={datadone?.IMAGE_TABLEAU_DE_BORD || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_TABLEAU_DE_BORD") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_TABLEAU_DE_BORD", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_TABLEAU_DE_BORD", [])
                              setValue("IMAGE_TABLEAU_DE_BORD", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_TABLEAU_DE_BORD", [])
                              setValue("IMAGE_TABLEAU_DE_BORD", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>
                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">Siège avant</label>
                         {datadone ? (
                            <Image
                                src={datadone?.IMAGE_SIEGE_AVANT || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_SIEGE_AVANT") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_SIEGE_AVANT", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_SIEGE_AVANT", [])
                              setValue("IMAGE_SIEGE_AVANT", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_SIEGE_AVANT", [])
                              setValue("IMAGE_SIEGE_AVANT", null)
                           }}
                           emptyTemplate={<p className="m-0">Drag and drop files to here to upload.</p>}
                        />
                     </div>
                     <div className="col-md-4 mb-2">
                      <div className="d-flex">
                        <label htmlFor="">
                           Siège Arrière <span className="text-danger">*</span>
                        </label>
                         {datadone ? (
                            <Image
                                src={datadone?.IMAGE_SIEGE_ARRIERE || ""}
                                alt="Image"
                                className="rounded-5"
                                imageClassName="rounded-5 object-fit-cover"
                                imageStyle={{ width: "50px", height: "50px" }}
                                style={{ width: "50px", height: "50px" }}
                                preview
                            />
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
                           className={`w-100 mt-3 is-invalid ${hasError("IMAGE_SIEGE_ARRIERE") ? "p-invalid" : ""}`}
                           onSelect={async (e) => {
                              const file = e.files[0]
                              setValue("IMAGE_SIEGE_ARRIERE", file)
                           }}
                           onClear={() => {
                              setError("IMAGE_SIEGE_ARRIERE", [])
                              setValue("IMAGE_SIEGE_ARRIERE", null)
                           }}
                           onRemove={() => {
                              setError("IMAGE_SIEGE_ARRIERE", [])
                              setValue("IMAGE_SIEGE_ARRIERE", null)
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
                     label={intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
         )}
      </Dialog>
   )
}
