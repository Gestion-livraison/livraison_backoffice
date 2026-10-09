import { Dialog } from "primereact/dialog"
import { useForm } from "../../../hooks/useForm"
import { useCallback, useEffect, useState } from "react"
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle"
import fetchApi from "../../../helpers/fetchApi"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { useIntl } from "react-intl"
import { setToastAction } from "../../../store/actions/appActions"

const initialForm = {
   PROFIL_ID: "",
}
export default function Uservalidation({ visible, setVisible,datadone,fetchmodele}) {
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [loading,setLoading]=useState(false)
   const dispatch = useDispatch()
   const intl = useIntl()

   const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      data,
      {
         PROFIL_ID: { required: true },
      },
      {
         PROFIL_ID: { required: "Champ obligatoire" },
      },
   )
   const [proprietaire, setProprietaire] = useState()
   const fecthtype_proprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/profil/all?`
         let url = baseurl
         const res = await fetchApi(url)
         setProprietaire(
            res.result.data.map((st) => {
               return {
                  name: st.DESCRIPTION,
                  code: st.ID_PROFIL,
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
   }, [])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("ID_PROFIL", data.PROFIL_ID.code)
            await fetchApi(`/admin/utilisateur/changeprofil/${datadone}`, {
               method: "PUT",
               body: form,
            })

            dispatch(
               setToastAction({
                  severity: "success",
                  summary: intl.formatMessage({ id: "profil.profilEnregistre" }),
                  detail: intl.formatMessage({ id: "profil.profilEnregistreDetail" }),
                  life: 3000,
               }),
            )
            fetchmodele()
            setVisible(false)
           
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
   return (
      <>
         <Dialog
            visible={visible}
            onHide={() => {
               setVisible(false)
            }}
            header="Validation profil"
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
            background: "#840410",
            position: "top",
            }}
            maximizable
           style={{ width: "50vw" }}
         >
            <form className="form w-100 mt-5" onSubmit={handleSubmit}>
               <div className="row">
                  <div className="form-group col-md-12">
                     <div className="row">
                        <div className="mb-2">
                           <label htmlFor="profile" className="label mb-1">
                              Profiles
                              <span className="text-danger" htmlFor="">
                                 *
                              </span>
                           </label>
                        </div>
                        <div className="col-sm col-md-12">
                           <Dropdown
                              value={data.PROFIL_ID}
                              options={proprietaire}
                              onChange={(e) => {
                                 setValue("PROFIL_ID", e.value)
                              }}
                              optionLabel="name"
                              id="PROFIL_ID"
                              filter
                              filterBy="name"
                              placeholder="profil.."
                              emptyFilterMessage="aucun element"
                              emptyMessage="aucun element"
                              name="PROFIL_ID"
                              // onHide={() => {
                              //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                              // }}
                              className={`w-100 ${hasError("PROFIL_ID") ? "p-invalid" : ""}`}
                              showClear
                           />
                           <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {hasError("PROFIL_ID") ? getError("PROFIL_ID") : ""}
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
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
