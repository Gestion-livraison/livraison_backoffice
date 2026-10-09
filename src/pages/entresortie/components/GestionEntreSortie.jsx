import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { Dropdown } from "primereact/dropdown"
import { InputText } from "primereact/inputtext"
import { useIntl } from "react-intl"
import { useDispatch, useSelector } from "react-redux"
import { useForm } from "../../../hooks/useForm"
import { useCallback, useEffect, useState } from "react"
import { Panel } from "primereact/panel"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { Calendar } from "primereact/calendar"
import fetchApi from "../../../helpers/fetchApi"
import { FileUpload } from "primereact/fileupload"
import { InputTextarea } from 'primereact/inputtextarea';
import { setToastAction } from "../../../store/actions/appActions"
import wait from "../../../helpers/wait"
import { userSelector } from "../../../store/selectors/userSelector"

const initialForm = {
   DESTINATION: "",
   DATE_COURSE:"",
   HEURE_DEPART: "",
   HEURE_ESTIMATIVE_RETOUR: "",
   VEHICULE_ID: "",
   CHAUFFEUR_ID:"",
   PHOTO_KILOMETAGE: "",
   PHOTO_CARBURANT:"",
   IMAGE_AVANT: "",
   IMAGE_ARRIERE:"",
   IMAGE_LATERALE_DROITE: "",
   IMAGE_LATERALE_GAUCHE:"",
   IMAGE_TABLEAU_DE_BORD: "",
   IMAGE_SIEGE_ARRIERE:"",
   IMAGE_SIEGE_AVANT: "",
   COMMENTAIRE: "",
   AUTEUR_COURSE:""
}

export default function GestionEntreSortie({ setVisible, visible, datadone,fetchmodele }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   //    const[loading, setLoading] = useState(false)

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         DESTINATION: {
            required: true,
         },
         HEURE_DEPART: {
            required: true,
         },
         HEURE_DEPART: {
            required: true,
         },
         VEHICULE_ID: {
            required: true,
         },
         CHAUFFEUR_ID: {
            required: true,
         },
         PHOTO_KILOMETAGE: {
            required: true,
         },
         PHOTO_CARBURANT: {
            required: true,
         },
         COMMENTAIRE: {
            required: true,   
         },
         DATE_COURSE:{
            required: true,
         },
         HEURE_ESTIMATIVE_RETOUR:{
            required: true,
         },
         AUTEUR_COURSE: {
            required: true,
         },
         PHOTO_KILOMETAGE:{
            required: true,
         },
         IMAGE_ARRIERE:{
            required: true,
         },
         IMAGE_AVANT:{
            required: true,
         },
         IMAGE_LATERALE_DROITE:{
            required: true,
         },
         IMAGE_LATERALE_GAUCHE:{
            required: true,
         },
         IMAGE_TABLEAU_DE_BORD:{
            required: true,
         },
         IMAGE_SIEGE_ARRIERE:{
            required: true,
         },
         IMAGE_SIEGE_AVANT:{
            required: true,
         },
         IMAGE_SIEGE_ARRIERE: {
            required: true,
         }
      },
      {
         DESTINATION: {
            required: "Champ obligatoire",
         },
         HEURE_DEPART: {
            required: "Champ obligatoire",
         },
         HEURE_DEPART: {
            required: "Champ obligatoire",
         },
         VEHICULE_ID: {
            required: "Champ obligatoire",
         },
         CHAUFFEUR_ID: {
            required: "Champ obligatoire",
         },
         PHOTO_KILOMETAGE: {
            required: "Champ obligatoire",
         },
         PHOTO_CARBURANT: {
            required: "Champ obligatoire",
         },
         DATE_COURSE:{
            required:'Champ obligatoire',
         },
         HEURE_ESTIMATIVE_RETOUR:{
            required: "Champ obligatoire",
         },
         AUTEUR_COURSE:{
            required: "Champ obligatoire",
         },
        IMAGE_ARRIERE:{
            required: "Champ obligatoire",
         },
         IMAGE_AVANT:{
            required: "Champ obligatoire",
         },
         IMAGE_LATERALE_DROITE:{
            required: "Champ obligatoire",
         },
         IMAGE_LATERALE_GAUCHE:{
            required: "Champ obligatoire",
         },
         IMAGE_TABLEAU_DE_BORD:{
           required: "Champ obligatoire",
         },
         IMAGE_SIEGE_ARRIERE:{
            required: "Champ obligatoire",
         },
         IMAGE_SIEGE_AVANT:{
            required: "Champ obligatoire",
         },
         IMAGE_SIEGE_ARRIERE: {
            required: "Champ obligatoire",
         }
      },
   )

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()

            form.append("DESTINATION", data.DESTINATION)
            form.append("HEURE_DEPART", data.HEURE_DEPART)
            form.append("HEURE_ESTIMATIVE_RETOUR", data.HEURE_ESTIMATIVE_RETOUR)
            form.append("VEHICULE_ID", data.VEHICULE_ID?.code)
            form.append("CHAUFFEUR_ID", data.CHAUFFEUR_ID?.code)
            form.append("PHOTO_KILOMETAGE", data.PHOTO_KILOMETAGE)
            form.append("PHOTO_CARBURANT", data.PHOTO_CARBURANT)
            form.append("FILE_CASIER_JUDICIAIRE", data.FILE_CASIER_JUDICIAIRE)
            form.append("IMAGE_AVANT", data.IMAGE_AVANT)
            form.append("IMAGE_ARRIERE", data.IMAGE_ARRIERE)
            form.append("IMAGE_LATERALE_DROITE", data.IMAGE_LATERALE_DROITE)
            form.append("IMAGE_LATERALE_GAUCHE", data.IMAGE_LATERALE_GAUCHE)
            form.append("IMAGE_TABLEAU_DE_BORD", data.IMAGE_TABLEAU_DE_BORD)
            form.append("IMAGE_SIEGE_ARRIERE", data.IMAGE_SIEGE_ARRIERE)
            form.append("IMAGE_SIEGE_AVANT", data.IMAGE_SIEGE_AVANT)
            form.append("COMMENTAIRE", data.COMMENTAIRE)
            form.append("DATE_COURSE", data.DATE_COURSE)
            form.append("AUTEUR_COURSE", data.AUTEUR_COURSE)

            if (datadone) {
               await fetchApi(`/admin/entresortie/update/${datadone.ID_SORTIE}`, {
                  method: "PUT",
                  body: form,
               })
            } else {
               await fetchApi("/admin/entresortie/create", {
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
  const user= useSelector(userSelector)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
       user:user?.PROPRIETAIRE_ID,
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })
   const fecthprovince = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule/?`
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
         setProvince(
            res.result.data.map((st) => {
               return {
              
                  code: st.VEHICULE_ID,
                  name: st.marques?.DESC_MARQUE + ' ' + st.modele?.DESC_MODELE,
            
               }}))
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])

   const fecthcommune = useCallback(async (prov) => {
      try {
         setLoading(true)
         const baseurl = `/admin/chauffeur/?`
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
         setCommune(
            res.result.data.map((st) => {
               return {
                  name: st.NOM + " " + st.PRENOM,
                  code: st.CHAUFFEUR_ID,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])

   useEffect(()=>{
      fecthcommune()
   },[])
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

   return (
      <>
         <Dialog
            header="Gestion des entrées et sorties"
            visible={visible}
            onHide={() => setVisible(false)}
            style={{ width: "65vw" }}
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
                  <div className="row">
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Véhicule
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.VEHICULE_ID}
                                 options={province}
                                 onChange={(e) => {
                                    setValue("VEHICULE_ID", e.value)
                                    // fecthcommune(e.value)
                                 }}
                                 optionLabel="name"
                                 id="VEHICULE_ID"
                                 filter
                                 filterBy="name"
                                 placeholder="vehicule.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="VEHICULE_ID"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "VEHICULE_ID" } })
                                 }}
                                 className={`w-100 ${hasError("VEHICULE_ID") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("VEHICULE_ID") ? getError("VEHICULE_ID") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Chauffeur
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <Dropdown
                                 value={data.CHAUFFEUR_ID}
                                 options={commune}
                                 onChange={(e) => {
                                    setValue("CHAUFFEUR_ID", e.value)
                                    fecthzone(e.value)
                                 }}
                                 optionLabel="name"
                                 id="CHAUFFEUR_ID"
                                 filter
                                 filterBy="name"
                                 placeholder="chauffeur.."
                                 emptyFilterMessage="aucun element"
                                 emptyMessage="aucun element"
                                 name="CHAUFFEUR_ID"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "CHAUFFEUR_ID" } })
                                 }}
                                 className={`w-100 ${hasError("CHAUFFEUR_ID") ? "p-invalid" : ""}`}
                                 showClear
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("CHAUFFEUR_ID") ? getError("CHAUFFEUR_ID") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="col-md-12 mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Destination
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="destination.."
                                 id="DESTINATION"
                                 name="DESTINATION"
                                 value={data.DESTINATION}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("DESTINATION") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DESTINATION") ? getError("DESTINATION") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                 <div className="form-group col-md-4 ">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_COURSE" className="label mb-1">
                                 Date de course
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.DATE_COURSE}
                                 name="DATE_COURSE"
                                 onChange={(e) => {
                                    setValue("DATE_COURSE", e.value)
                                    setError("DATE_COURSE", {})
                                 }}
                                 placeholder="date course...."
                                 inputClassName="w-100"
                                 dateFormat="dd/mm/yy"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "DATE_COURSE" } })
                                 }}
                                 className={`d-block w-100 ${hasError("DATE_COURSE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DATE_COURSE") ? getError("DATE_COURSE") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                      <div className="form-group col-md-4 ">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_COURSE" className="label mb-1">
                                 Départ
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.HEURE_DEPART}
                                 name="HEURE_DEPART"
                                 onChange={(e) => {
                                    setValue("HEURE_DEPART", e.value)
                                    setError("HEURE_DEPART", {})
                                 }}
                                 placeholder="départ...."
                                 inputClassName="w-100"
                                 timeOnly
                                 hourFormat="24"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "HEURE_DEPART" } })
                                 }}
                                 className={`d-block w-100 ${hasError("HEURE_DEPART") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("HEURE_DEPART") ? getError("HEURE_DEPART") : ""}
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="form-group col-md-4 ">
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
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="col-md-12 mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Auteur de la course
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="auteur de la course.."
                                 id="AUTEUR_COURSE"
                                 name="AUTEUR_COURSE"
                                 value={data.AUTEUR_COURSE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("AUTEUR_COURSE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("AUTEUR_COURSE") ? getError("AUTEUR_COURSE") : ""}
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
                     <div className="col-md-4 mb-2">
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
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IMAGE_AVANT") ? getError("IMAGE_AVANT") : ""}
                     </div>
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
                         <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IIMAGE_ARRIERE") ? getError("IMAGE_ARRIERE") : ""}
                     </div>
                     </div>

                     <div className="col-md-4 mb-2">
                        <div className="d-flex">
                           <label htmlFor="">
                              Arrière latérale gauche <span className="text-danger">*</span>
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
                          <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IMAGE_LATERALE_GAUCHE") ? getError("IMAGE_LATERALE_GAUCHE") : ""}
                     </div>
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
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IMAGE_LATERALE_DROITE") ? getError("IMAGE_LATERALE_DROITE") : ""}
                     </div>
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
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IMAGE_TABLEAU_DE_BORD") ? getError("IMAGE_TABLEAU_DE_BORD") : ""}
                     </div>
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
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IMAGE_SIEGE_AVANT") ? getError("IMAGE_SIEGE_AVANT") : ""}
                     </div>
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
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("IMAGE_SIEGE_ARRIERE") ? getError("IMAGE_SIEGE_ARRIERE") : ""}
                     </div>
                     </div>
                     <div className="form-group col-md-12">
                        <div className="row">
                           <div className="col-md-12 mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Commentaire
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputTextarea
                                 autoFocus
                                 type="text"
                                 placeholder="commentaire.."
                                 id="COMMENTAIRE"
                                 name="COMMENTAIRE"
                                 value={data.COMMENTAIRE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("COMMENTAIRE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("COMMENTAIRE") ? getError("COMMENTAIRE") : ""}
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
                     label={datadone ? "Modiier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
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
