import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"

import { Button } from "primereact/button"
import { useForm } from "../../hooks/useForm"
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle"
import { InputText } from "primereact/inputtext"
import wait from "../../helpers/wait"
import { useNavigate } from "react-router-dom"
// import { useIntl } from "react-intl"
import Loading from "../../components/app/Loading"
import fetchApi from "../../helpers/fetchApi"

const initialForm = {
   NOM_GROUP: "",
   ICON: "",
}

export default function SidebarItemGroupEdit({
   ID_ITEM_GROUP,
   fetchItemsSidebar,
   setShowEditDialogGroup,
   showEditDialogGroup,
   headerTemplate,
   footerTemplate,
   lienBodyData,
   itemBodyData,
   ActionBodyData,
   lazyState,
   setlazyState,
}) {
   const dispacth = useDispatch()
   const [data, handleChange, setData, setValue] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)

   const [oneGroupe, setOneGroupe] = useState(null)
   const [loadingGroup, setLoadingGroup] = useState(false)

   const validationData = {}
   const validationValidation = {
      // NOM_GROUP: {
      //    required: true,
      //    alpha: true,
      //    length: [1, 50],
      // },
      ICON: {
         alpha: true,
      },
   }
   const validationMessages = {
      // NOM_GROUP: {
      //    required: "required",
      //    alpha: "alpha",
      // },
      ICON: {
         alpha: "alpha",
      },
   }

   const { hasError, getError, getErrors, setErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      validationData,
      validationValidation,
      validationMessages,
   )

   const removeLang = (parentKey, removeKey) => {
      const newData = {}
      for (let key in data) {
         if (key == parentKey) {
            var newIntlData = {}
            for (let intKey in data[parentKey]) {
               if (intKey != removeKey) {
                  newIntlData = {
                     ...newIntlData,
                     [intKey]: data[key][intKey],
                  }
               }
            }
            newData[key] = newIntlData
         } else {
            newData[key] = data[key]
         }
      }
      setData(newData)
   }

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         e.stopPropagation()
         if (isValidate()) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("NOM_GROUP", data.NOM_GROUP)
            if (data?.ICON) {
               form.append("ICON", data.ICON)
            }

            const res = await fetchApi(`/admin/sidebar_items/edit/${ID_ITEM_GROUP}`, {
               method: "PUT",
               body: form,
            })
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: "sucess",
                  detail: "sucess",
                  life: 3000,
               }),
            )
            setShowEditDialogGroup(false)
            fetchItemsSidebar()
         } else {
            setErrors(getErrors())
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: "error system",
                  detail: "error system",
                  life: 3000,
               }),
            )
            await wait(500)
            const header = document.querySelector("header")
            const nav = document.querySelector("nav")
            const firstErrorElement = document.querySelector(".p-invalid")
            const mainContent = document.querySelector(".main_content")
            if (firstErrorElement) {
               var headerHeight = 0
               if (header) headerHeight += header.offsetHeight
               if (nav) headerHeight += nav.offsetHeight
               const scrollPosition = firstErrorElement.getBoundingClientRect().top + mainContent.scrollY - headerHeight
               mainContent.scrollTo({
                  top: scrollPosition,
                  behavior: "smooth",
               })
            }
         }
      } catch (error) {
         console.log(error)
         if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
            setErrors(error.result)
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: "error system",
                  detail: "error system",
                  life: 3000,
               }),
            )
            await wait(500)
            const header = document.querySelector("form")
            const nav = document.querySelector("nav")
            const firstErrorElement = document.querySelector(".p-invalid")
            const mainContent = document.querySelector(".main_content")

            if (firstErrorElement) {
               var headerHeight = 0
               if (header) headerHeight += header.offsetHeight
               if (nav) headerHeight += nav.offsetHeight
               const scrollPosition = firstErrorElement.getBoundingClientRect().top + mainContent.scrollY - headerHeight
               mainContent.scrollTo({
                  top: scrollPosition,
                  behavior: "smooth",
               })
            }
         } else {
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: "error system",
                  detail: "error system",
                  life: 3000,
               }),
            )
         }
      } finally {
         setIsSubmitting(false)
      }
   }

   useEffect(() => {
      ;(async () => {
         try {
            setLoadingGroup(true)
            const res = await fetchApi(`/admin/sidebar_items/find/one/${ID_ITEM_GROUP}`)
            const uti = res.result
            setOneGroupe(uti)
            setData({
               NOM_GROUP: uti.NOM_GROUP,
               ICON: uti?.ICON || "",
            })
         } catch (error) {
            console.log(error)
         } finally {
            setLoadingGroup(false)
         }
      })()
   }, [ID_ITEM_GROUP])

   const invalidClass = (name) => (hasError(name) ? "is-invalid" : "")
   if (loadingGroup) {
      return (
         <div className="d-flex justify-content-center align-items-center h-100 w-100">
            <div className="spinner-border" role="status" />
         </div>
      )
   }
   return (
      <>
         {isSubmitting ? <Loading /> : null}
         <div className="px-0 py-0 mt-5">
            <div className="">
               <h1 className="mb-3">{oneGroupe?.NOM_GROUP}</h1>
               <hr className="w-100" />
            </div>
            <form className="form w-75">
               <div className="form-group col-sm">
                  <div className="row">
                     <div className="col-md-4">
                        <label htmlFor="NOM_GROUP" className="label mb-1">
                           nom
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="nom du group"
                           id="NOM_GROUP"
                           name="NOM_GROUP"
                           value={data.NOM_GROUP}
                           onChange={handleChange}
                           onBlur={checkFieldData}
                           className={`w-100 is-invalid ${hasError("NOM_GROUP") ? "p-invalid" : ""}`}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("NOM_GROUP") ? getError("NOM_GROUP") : ""}
                        </div>
                     </div>
                  </div>
                  <div className="row mb-8">
                     <div className="col-md-4">
                        <label htmlFor="" className="label mb-1">
                           icon
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="icon"
                           id="ICON"
                           name="ICON"
                           value={data.ICON}
                           onChange={handleChange}
                           onBlur={checkFieldData}
                           className={`w-100 is-invalid ${hasError("ICON") ? "p-invalid" : ""}`}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("ICON") ? getError("ICON") : ""}
                        </div>
                     </div>
                  </div>
               </div>
               <div
                  style={{ position: "absolute", bottom: 0, right: 0 }}
                  className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
               >
                  <Button
                     label="cancel"
                     type="reset"
                     outlined
                     className="mt-3"
                     size="small"
                     onClick={(e) => {
                        e.preventDefault()
                        setShowEditDialogGroup(false)
                     }}
                  />
                  <Button
                     label="modify"
                     className="mt-3 ml-3"
                     type="submit"
                     size="small"
                     onClick={(e) => {
                        handleSubmit(e)
                     }}
                     disabled={isSubmitting}
                     style={{ backgroundColor: "#0c2448", borderRadius: "10px" }}
                  />
               </div>
            </form>
         </div>
      </>
   )
}
