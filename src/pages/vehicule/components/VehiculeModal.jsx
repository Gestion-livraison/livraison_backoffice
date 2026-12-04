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
import { TabView, TabPanel } from "primereact/tabview"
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

// Champs de l'onglet "Informations"
const INFO_FIELDS = [
   "ID_MARQUE",
   "ID_MODELE",
   "ANNEE_FABRICATION",
   "NUMERO_CHASSIS",
   "NUMERO_PLAQUE",
   "KILOMETRAGE",
   "DATE_DEBUT_ASSURANCE",
   "DATE_FIN_ASSURANCE",
   "DATE_DEBUT_CONTROTECHNIK",
   "DATE_FIN_CONTROTECHNIK",
   "ID_ASSUREUR",
   "CODE",
]

// Champs de l'onglet "Documents & photos"
const DOC_FIELDS = [
   "PHOTO",
   "FILE_ASSURANCE",
   "FILE_CONTRO_TECHNIQUE",
   "IMAGE_AVANT",
   "IMAGE_ARRIERE",
   "IMAGE_LATERALE_GAUCHE",
   "IMAGE_LATERALE_DROITE",
   "IMAGE_TABLEAU_DE_BORD",
   "IMAGE_SIEGE_AVANT",
   "IMAGE_SIEGE_ARRIERE",
]

// Liste des uploads pour éviter de répéter le même bloc 10 fois
const UPLOAD_FIELDS = [
   { name: "PHOTO", label: "Photo véhicule", required: true },
   { name: "FILE_ASSURANCE", label: "Assurance", required: true },
   { name: "FILE_CONTRO_TECHNIQUE", label: "Contrôle technique", required: true },
   { name: "IMAGE_AVANT", label: "Avant", required: true },
   { name: "IMAGE_ARRIERE", label: "Arrière", required: true },
   { name: "IMAGE_LATERALE_GAUCHE", label: "Arrière latérale gauche", required: true },
   { name: "IMAGE_LATERALE_DROITE", label: "Arrière latérale droite", required: true },
   { name: "IMAGE_TABLEAU_DE_BORD", label: "Tableau de bord", required: true },
   { name: "IMAGE_SIEGE_AVANT", label: "Siège avant", required: true },
   { name: "IMAGE_SIEGE_ARRIERE", label: "Siège arrière", required: true },
]

const requiredRule = { required: true }
const validationRules = [
   "ID_MARQUE",
   "NUMERO_PLAQUE",
   "ID_MODELE",
   "DATE_DEBUT_ASSURANCE",
   "DATE_FIN_ASSURANCE",
   "DATE_DEBUT_CONTROTECHNIK",
   "DATE_FIN_CONTROTECHNIK",
   "ANNEE_FABRICATION",
   "NUMERO_CHASSIS",
   "KILOMETRAGE",
   "ID_ASSUREUR",
   ...DOC_FIELDS,
].reduce((acc, field) => ({ ...acc, [field]: requiredRule }), {})

export default function VehiculeModal({ visible, setVisible, fetchVehicule, datadone }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [color, setColor] = useState(null)
   const [activeIndex, setActiveIndex] = useState(0)

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      validationRules,
      {},
   )

   const [Loading, setLoading] = useState(false)
   const [marque, setMarque] = useState()
   const [modele, setModel] = useState()
   const [assureur, setAssureur] = useState()

   const tabHasError = (fields) => fields.some((f) => hasError(f))

   // Ouvre l'onglet qui contient la première erreur
   const goToTabWithError = (errs) => {
      const keys = Object.keys(errs || {})
      if (keys.some((k) => INFO_FIELDS.includes(k))) setActiveIndex(0)
      else if (keys.some((k) => DOC_FIELDS.includes(k))) setActiveIndex(1)
   }

   const scrollToFirstError = () => {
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

   const fetchmarque = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi(`/admin/marque/?`)
         setMarque(
            res.result.data.map((st) => ({
               name: st.DESC_MARQUE,
               code: st.ID_MARQUE,
            })),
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
         setLoading(true)
         const res = await fetchApi(`/admin/model/allmodel/${id.code}`)
         setModel(
            res.result.data.map((st) => ({
               name: st.DESC_MODELE,
               code: st.ID_MODELE,
            })),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   const fetchassureur = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi(`/admin/assureur/`)
         setAssureur(
            res.result.data.map((st) => ({
               name: st.ASSURANCE,
               code: st.ID_ASSUREUR,
            })),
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
      DOC_FIELDS.forEach((field) => {
         if (data[field]) {
            checkFieldData({ target: { name: field } })
         }
      })
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [
      data.PHOTO,
      data.IMAGE_AVANT,
      data.IMAGE_ARRIERE,
      data.IMAGE_LATERALE_GAUCHE,
      data.IMAGE_LATERALE_DROITE,
      data.IMAGE_TABLEAU_DE_BORD,
      data.IMAGE_SIEGE_AVANT,
      data.IMAGE_SIEGE_ARRIERE,
      data.FILE_ASSURANCE,
      data.FILE_CONTRO_TECHNIQUE,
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
            NUMERO_CHASSIS: datadone?.NUMERO_CHASSIS,
            NUMERO_PLAQUE: datadone?.PLAQUE,
            ID_MARQUE: {
               code: datadone?.marques?.ID_MARQUE,
               name: datadone?.marques?.DESC_MARQUE,
            },
            ID_MODELE: {
               code: datadone?.modele?.ID_MODELE,
               name: datadone?.modele?.DESC_MODELE,
            },
         })
         const loadHierarchicalData = async () => {
            if (datadone?.marques?.ID_MARQUE) {
               await fetchmodel({ code: datadone.marques.ID_MARQUE })
            }
         }
         loadHierarchicalData()
      } else {
         setData(initialForm) // Réinitialisation si datadone est falsy
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [datadone])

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
            const couleurToAppend = color ? color : "00000" // Couleur par défaut
            form.append("COULEUR", couleurToAppend)
            form.append("KILOMETRAGE", data.KILOMETRAGE)
            form.append("ID_ASSUREUR", data.ID_ASSUREUR.code)
            form.append("PLAQUE", data.NUMERO_PLAQUE)
            form.append("DATE_DEBUT_ASSURANCE", moment(data.DATE_DEBUT_ASSURANCE).format("DD-MM-YYYY"))
            form.append("DATE_DEBUT_CONTROTECHNIK", moment(data.DATE_DEBUT_CONTROTECHNIK).format("DD-MM-YYYY"))
            form.append("DATE_FIN_ASSURANCE", moment(data.DATE_FIN_ASSURANCE).format("DD-MM-YYYY"))
            form.append("DATE_FIN_CONTROTECHNIK", moment(data.DATE_FIN_CONTROTECHNIK).format("DD-MM-YYYY"))
            form.append("IMAGE_SIEGE_ARRIERE", data.IMAGE_SIEGE_ARRIERE)
            form.append("IMAGE_SIEGE_AVANT", data.IMAGE_SIEGE_AVANT)
            form.append("IMAGE_TABLEAU_DE_BORD", data.IMAGE_TABLEAU_DE_BORD)
            form.append("IMAGE_LATERALE_GAUCHE", data.IMAGE_LATERALE_GAUCHE)
            form.append("IMAGE_LATERALE_DROITE", data.IMAGE_LATERALE_DROITE)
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
            setActiveIndex(0)
            fetchVehicule()
         } else {
            const errs = getErrors()
            setErrors(errs)
            goToTabWithError(errs)
            await wait(500)
            scrollToFirstError()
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
            goToTabWithError(error.result)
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
            scrollToFirstError()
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

   // Champ texte réutilisable
   const renderTextField = (name, label, placeholder) => (
      <div className="form-group col-sm col-md-4">
         <div className="row">
            <div className="col-sm">
               <label htmlFor={name} className="label mb-1">
                  {label} <span className="text-danger">*</span>
               </label>
            </div>
            <div className="col-sm col-md-12">
               <InputText
                  type="text"
                  placeholder={placeholder}
                  id={name}
                  name={name}
                  value={data[name]}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 is-invalid ${hasError(name) ? "p-invalid" : ""}`}
               />
               <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError(name) ? getError(name) : ""}
               </div>
            </div>
         </div>
      </div>
   )

   // Calendrier réutilisable
   const renderDateField = (name, label, placeholder) => (
      <div className="form-group col-md-4">
         <div>
            <label htmlFor={name} className="label mb-1">
               {label} <span className="text-danger">*</span>
            </label>
            <div className="col-sm">
               <Calendar
                  value={data[name]}
                  name={name}
                  onChange={(e) => {
                     setValue(name, e.value)
                     setError(name, {})
                  }}
                  placeholder={placeholder}
                  inputClassName="w-100"
                  onHide={() => {
                     checkFieldData({ target: { name } })
                  }}
                  className={`d-block w-100 ${hasError(name) ? "p-invalid" : ""}`}
               />
               <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError(name) ? getError(name) : ""}
               </div>
            </div>
         </div>
      </div>
   )

   // Section avec titre pour regrouper les champs
   const renderSection = (icon, title, children, first = false) => (
      <div className={first ? "" : "mt-3"}>
         <div className="vm-section-title">
            <i className={`pi ${icon}`} />
            <span>{title}</span>
         </div>
         <div className="row">{children}</div>
      </div>
   )

   // Upload réutilisable
   const renderUploadField = ({ name, label, required }) => (
      <div className="col-md-4 mb-3" key={name}>
         <div className={`vm-upload-card ${hasError(name) ? "has-error" : ""}`}>
            <div className="d-flex align-items-center justify-content-between mb-2">
               <label htmlFor={name} className="label m-0">
                  {label} {required && <span className="text-danger">*</span>}
               </label>
               {datadone ? (
                  <Image
                     src={datadone?.[name] || ""}
                     alt={label}
                     className="rounded-5"
                     imageClassName="rounded-5 object-fit-cover"
                     imageStyle={{ width: "40px", height: "40px" }}
                     style={{ width: "40px", height: "40px" }}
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
               className={`w-100 is-invalid ${hasError(name) ? "p-invalid" : ""}`}
               onSelect={(e) => {
                  setValue(name, e.files[0])
               }}
               onClear={() => {
                  setError(name, [])
                  setValue(name, null)
               }}
               onRemove={() => {
                  setError(name, [])
                  setValue(name, null)
               }}
               emptyTemplate={<p className="m-0 text-muted small">Glissez une image ici ou cliquez sur « Choose »</p>}
            />
            <div className="invalid-feedback" style={{ minHeight: 18, display: "block" }}>
               {hasError(name) ? getError(name) : ""}
            </div>
         </div>
      </div>
   )

   // Dropdown réutilisable
   const renderDropdown = ({ name, label, options, placeholder, onChange }) => (
      <div className="form-group col-md-4">
         <div className="row">
            <div className="col-md-12">
               <label htmlFor={name} className="label mb-1">
                  {label} <span className="text-danger">*</span>
               </label>
            </div>
            <div className="col-sm col-md-12">
               <Dropdown
                  value={data[name]}
                  options={options}
                  onChange={(e) => {
                     setValue(name, e.value)
                     if (onChange) onChange(e.value)
                  }}
                  optionLabel="name"
                  id={name}
                  filter
                  filterBy="name"
                  placeholder={placeholder}
                  emptyFilterMessage="aucun element"
                  emptyMessage="aucun element"
                  name={name}
                  className={`w-100 ${hasError(name) ? "p-invalid" : ""}`}
                  showClear
               />
               <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError(name) ? getError(name) : ""}
               </div>
            </div>
         </div>
      </div>
   )

   // Pied de page du Dialog : toujours visible, sans scroll
   const footer = (
      <div className="d-flex justify-content-end align-items-center" style={{ gap: 8 }}>
         <Button
            label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
            type="button"
            icon="pi pi-refresh"
            outlined
            size="small"
            disabled={isSubmitting}
            onClick={(e) => {
               e.preventDefault()
               setData(initialForm)
               setErrors({})
               setColor(null)
               setActiveIndex(0)
            }}
         />
         <Button
            label={intl.formatMessage({ id: "utilisateurs.envoyer" })}
            type="button"
            icon="pi pi-check"
            size="small"
            loading={isSubmitting}
            disabled={isSubmitting || Loading}
            onClick={handleSubmit}
            style={{ background: "#0b7580", borderColor: "#0b7580" }}
         />
      </div>
   )

   return (
      <Dialog
         header="Véhicule"
         position="center"
         visible={visible}
         className="vehicule-modal"
         style={{ width: "76vw", maxHeight: "92vh" }}
         breakpoints={{ "960px": "95vw" }}
         onHide={() => {
            if (!visible) return
            setVisible(false)
            setData(initialForm)
            setActiveIndex(0)
         }}
         footer={footer}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{
            background: "#0b7580",
         }}
         maximizable
      >
         <style>{`
            .vehicule-modal .p-dialog-content { padding: 0 1.5rem 1rem; }
            .vehicule-modal .p-dialog-footer {
               padding: .75rem 1.5rem;
               border-top: 1px solid #e5e7eb;
               background: #fff;
            }
            .vehicule-modal .p-tabview .p-tabview-panels { padding: 1.25rem 0 0; }
            .vehicule-modal .p-tabview .p-tabview-nav { border-width: 0 0 1px 0; }
            .vehicule-modal .p-tabview .p-tabview-nav li .p-tabview-nav-link {
               padding: .85rem 1.25rem;
               font-weight: 600;
            }
            .vehicule-modal .p-tabview .p-tabview-nav li.p-highlight .p-tabview-nav-link {
               color: #0b7580;
               border-color: #0b7580;
            }
            .vehicule-modal .p-tabview .p-tabview-nav li.p-tabview-header-error .p-tabview-nav-link { color: #dc3545; }
            .vm-section-title {
               display: flex;
               align-items: center;
               gap: .5rem;
               margin-bottom: .9rem;
               padding-bottom: .4rem;
               border-bottom: 1px solid #e5e7eb;
               font-weight: 600;
               color: #0b7580;
            }
            .vm-upload-card {
               height: 100%;
               padding: .85rem;
               border: 1px solid #e5e7eb;
               border-radius: 10px;
               background: #fafbfc;
            }
            .vm-upload-card.has-error { border-color: #dc3545; background: #fff7f7; }
            .vm-upload-card .p-fileupload .p-fileupload-buttonbar { padding: .5rem; }
            .vm-upload-card .p-fileupload .p-fileupload-content { padding: .75rem; }
            .vm-color-field { display: flex; align-items: center; gap: .75rem; }
            .vm-color-chip {
               width: 34px; height: 34px; border-radius: 8px;
               border: 1px solid #d1d5db;
            }
         `}</style>

         {Loading ? (
            <div className="p-4 text-center">Chargement...</div>
         ) : (
            <form id="vehicule-form" className="form w-100" onSubmit={handleSubmit}>
               {/* renderActiveOnly={false} : garde les FileUpload montés pour ne pas perdre les fichiers choisis */}
               <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} renderActiveOnly={false}>
                  <TabPanel
                     header="Informations"
                     leftIcon="pi pi-car mr-2"
                     headerClassName={tabHasError(INFO_FIELDS) ? "p-tabview-header-error" : ""}
                  >
                     {renderSection(
                        "pi-car",
                        "Véhicule",
                        <>
                           {renderDropdown({
                              name: "ID_MARQUE",
                              label: "Marque",
                              options: marque,
                              placeholder: "Choisir une marque",
                              onChange: (value) => fetchmodel(value),
                           })}
                           {renderDropdown({
                              name: "ID_MODELE",
                              label: "Modèle",
                              options: modele,
                              placeholder: "Choisir un modèle",
                           })}
                           {renderTextField("ANNEE_FABRICATION", "Année de fabrication", "Ex. 2018")}
                           {renderTextField("NUMERO_CHASSIS", "Numéro de chassis", "Numéro de chassis")}
                           {renderTextField("NUMERO_PLAQUE", "Numéro plaque", "Numéro de plaque")}
                           {renderTextField("KILOMETRAGE", "Kilométrage", "Ex. 85000")}
                           {renderTextField("CODE", "IMEI du véhicule", "IMEI du véhicule")}
                           <div className="form-group col-md-4">
                              <label className="label mb-1">Couleur</label>
                              <div className="vm-color-field">
                                 <ColorPicker
                                    name="COULEUR"
                                    value={color}
                                    onChange={(e) => setColor(e.value)}
                                 />
                                 <div
                                    className="vm-color-chip"
                                    style={{ background: color ? `#${color}` : "#000" }}
                                    title={color ? `#${color}` : "#000000 (par défaut)"}
                                 />
                                 <span className="text-muted small">{color ? `#${color}` : "Noir par défaut"}</span>
                              </div>
                           </div>
                        </>,
                        true,
                     )}

                     {renderSection(
                        "pi-shield",
                        "Assurance",
                        <>
                           {renderDropdown({
                              name: "ID_ASSUREUR",
                              label: "Assureur",
                              options: assureur,
                              placeholder: "Choisir un assureur",
                           })}
                           {renderDateField("DATE_DEBUT_ASSURANCE", "Début assurance", "Date de début")}
                           {renderDateField("DATE_FIN_ASSURANCE", "Fin assurance", "Date de fin")}
                        </>,
                     )}

                     {renderSection(
                        "pi-verified",
                        "Contrôle technique",
                        <>
                           {renderDateField("DATE_DEBUT_CONTROTECHNIK", "Début contrôle technique", "Date de début")}
                           {renderDateField("DATE_FIN_CONTROTECHNIK", "Fin contrôle technique", "Date de fin")}
                        </>,
                     )}
                  </TabPanel>

                  <TabPanel
                     header="Documents & photos"
                     leftIcon="pi pi-images mr-2"
                     headerClassName={tabHasError(DOC_FIELDS) ? "p-tabview-header-error" : ""}
                  >
                     {renderSection("pi-file", "Documents", UPLOAD_FIELDS.slice(0, 3).map(renderUploadField), true)}
                     {renderSection("pi-camera", "Photos extérieures", UPLOAD_FIELDS.slice(3, 7).map(renderUploadField))}
                     {renderSection("pi-image", "Photos intérieures", UPLOAD_FIELDS.slice(7).map(renderUploadField))}
                  </TabPanel>
               </TabView>
            </form>
         )}
      </Dialog>
   )
}

VehiculeModal.propTypes = {
   visible: PropTypes.bool.isRequired,
   setVisible: PropTypes.func.isRequired,
   fetchVehicule: PropTypes.func.isRequired,
   datadone: PropTypes.object,
}