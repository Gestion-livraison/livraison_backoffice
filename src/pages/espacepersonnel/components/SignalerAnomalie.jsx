import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { Dropdown } from "primereact/dropdown"
import { InputText } from "primereact/inputtext"
import { useIntl } from "react-intl"
import { useDispatch } from "react-redux"
import { useForm } from "../../../hooks/useForm"
import { useCallback, useEffect, useState } from "react"
import { Panel } from "primereact/panel"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import { Calendar } from "primereact/calendar"
import fetchApi from "../../../helpers/fetchApi"
import { FileUpload } from "primereact/fileupload"
import { InputTextarea } from "primereact/inputtextarea"
import { setToastAction } from "../../../store/actions/appActions"
import wait from "../../../helpers/wait"
import { Image } from "react-bootstrap"

const initialForm = {
   LIEU_ANOMALIE: "",
   DATE_ANOMALIE: "",
   HEURE_DEPART: "",
   HEURE_ESTIMATIVE_RETOUR: "",
   VEHICULE_ID: "",
   CHAUFFEUR_ID: "",
   PHOTO_KILOMETAGE: "",
   PHOTO_CARBURANT: "",
   IMAGE_AVANT: "",
   IMAGE_ARRIERE: "",
   IMAGE_LATERALE_DROITE: "",
   IMAGE_LATERALE_GAUCHE: "",
   IMAGE_TABLEAU_DE_BORD: "",
   IMAGE_SIEGE_ARRIERE: "",
   IMAGE_SIEGE_AVANT: "",
   COMMENTAIRE: "",
   AUTEUR_COURSE: "",
}

export default function SignalerAnomalie({ setVisible, visible, datadone, fetchmodele }) {
   const intl = useIntl()
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   //    const[loading, setLoading] = useState(false)
   console.log(datadone, "les donnees")
   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
        //  LIEU_ANOMALIE: {
        //     required: true,
        //  },
        //  VEHICULE_ID: {
        //     required: true,
        //  },
        //  CHAUFFEUR_ID: {
        //     required: true,
        //  },
        //  COMMENTAIRE: {
        //     required: true,
        //  },
        //  DATE_ANOMALIE: {
        //     required: true,
        //  },
        //  IMAGE_ARRIERE: {
        //     required: true,
        //  },
        //  IMAGE_AVANT: {
        //     required: true,
        //  },
        //  IMAGE_LATERALE_DROITE: {
        //     required: true,
        //  },
        //  IMAGE_LATERALE_GAUCHE: {
        //     required: true,
        //  },
        //  IMAGE_TABLEAU_DE_BORD: {
        //     required: true,
        //  },
        //  IMAGE_SIEGE_ARRIERE: {
        //     required: true,
        //  },
        //  IMAGE_SIEGE_AVANT: {
        //     required: true,
        //  },
        //  IMAGE_SIEGE_ARRIERE: {
        //     required: true,
        //  },
      },
      {
        //  LIEU_ANOMALIE: {
        //     required: "Champ obligatoire",
        //  },
        //  VEHICULE_ID: {
        //     required: "Champ obligatoire",
        //  },
        //  CHAUFFEUR_ID: {
        //     required: "Champ obligatoire",
        //  },
        //  DATE_ANOMALIE: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_ARRIERE: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_AVANT: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_LATERALE_DROITE: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_LATERALE_GAUCHE: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_TABLEAU_DE_BORD: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_SIEGE_ARRIERE: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_SIEGE_AVANT: {
        //     required: "Champ obligatoire",
        //  },
        //  IMAGE_SIEGE_ARRIERE: {
        //     required: "Champ obligatoire",
        //  },
      },
   )

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()

            form.append("LIEU_ANOMALIE", data.LIEU_ANOMALIE)
            form.append("VEHICULE_ID", datadone?.vehicule.VEHICULE_ID)
            form.append("CHAUFFEUR_ID", datadone?.chauffeur.CHAUFFEUR_ID)
            form.append("IMAGE_AVANT", data.IMAGE_AVANT)
            form.append("IMAGE_ARRIERE", data.IMAGE_ARRIERE)
            form.append("IMAGE_LATERALE_DROITE", data.IMAGE_LATERALE_DROITE)
            form.append("IMAGE_LATERALE_GAUCHE", data.IMAGE_LATERALE_GAUCHE)
            form.append("IMAGE_TABLEAU_DE_BORD", data.IMAGE_TABLEAU_DE_BORD)
            form.append("IMAGE_SIEGE_ARRIERE", data.IMAGE_SIEGE_ARRIERE)
            form.append("IMAGE_SIEGE_AVANT", data.IMAGE_SIEGE_AVANT)
            form.append("COMMENTAIRE", data.COMMENTAIRE)
            form.append("DATE_ANOMALIE", data.DATE_ANOMALIE)
        

            // if (datadone) {
            //    await fetchApi(`/admin/entresortie/update/${datadone.ID_SORTIE}`, {
            //       method: "PUT",
            //       body: form,
            //    })
            // } else {
               await fetchApi("/admin/anomalie/createanomalievehicule", {
                  method: "POST",
                  body: form,
               })
            // }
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
         const baseurl = `/admin/zonedelimitation/findcar?`
         let url = baseurl
         const res = await fetchApi(url)
         setProvince(
            res.result.data.map((st) => {
               return {
                  code: st.VEHICULE_ID,
                  name: st.marques?.DESC_MARQUE + " " + st.modele?.DESC_MODELE,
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
         const baseurl = `/admin/zonedelimitation/finddriver/${prov.code}`
         let url = baseurl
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

   return (
      <>
         <Dialog
            header="Signaler l anomalie"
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
                              <label className="label mb-1">
                                 Véhicule
                                 <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputText value={datadone?.vehicule?.PLAQUE || ""} disabled className="w-100" />
                           </div>
                        </div>
                     </div>

                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="mb-2">
                              <label className="label mb-1">
                                 Chauffeur
                                 <span className="text-danger">*</span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputText
                                 value={
                                    datadone?.chauffeur ? `${datadone.chauffeur.NOM} ${datadone.chauffeur.PRENOM}` : ""
                                 }
                                 disabled
                                 className="w-100"
                              />
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-4">
                        <div className="row">
                           <div className="col-md-12 mb-2">
                              <label htmlFor="profile" className="label mb-1">
                                 Lieu anomalie
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm col-md-12">
                              <InputText
                                 autoFocus
                                 type="text"
                                 placeholder="lieu anomalie.."
                                 id="LIEU_ANOMALIE"
                                 name="LIEU_ANOMALIE"
                                 value={data.LIEU_ANOMALIE}
                                 onChange={handleChange}
                                 onBlur={checkFieldData}
                                 className={`w-100 is-invalid ${hasError("LIEU_ANOMALIE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("LIEU_ANOMALIE") ? getError("LIEU_ANOMALIE") : ""}
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="form-group col-md-4 ">
                        <div className="">
                           <div className="">
                              <label htmlFor="DATE_ANOMALIE" className="label mb-1">
                                 Date Anomalie
                                 <span className="text-danger" htmlFor="">
                                    *
                                 </span>
                              </label>
                           </div>
                           <div className="col-sm">
                              <Calendar
                                 value={data.DATE_ANOMALIE}
                                 name="DATE_ANOMALIE"
                                 onChange={(e) => {
                                    setValue("DATE_ANOMALIE", e.value)
                                    setError("DATE_ANOMALIE", {})
                                 }}
                                 placeholder="date anomalie...."
                                 inputClassName="w-100"
                                 dateFormat="dd/mm/yy"
                                 onHide={() => {
                                    checkFieldData({ target: { name: "DATE_ANOMALIE" } })
                                 }}
                                 className={`d-block w-100 ${hasError("DATE_ANOMALIE") ? "p-invalid" : ""}`}
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                 {hasError("DATE_ANOMALIE") ? getError("DATE_ANOMALIE") : ""}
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
