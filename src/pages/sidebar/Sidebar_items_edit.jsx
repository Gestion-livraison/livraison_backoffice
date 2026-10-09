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
import { Dropdown } from "primereact/dropdown"

const initialForm = {
   ID_ITEM_GROUP: "",
   NOM: "",
   LIEN: "",
}

export default function Sidebar_items_edit({
   ID_ITEM,
   fetchItemsSidebar,
   setShowEditDialogItem,
   showEditDialogItem,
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
   const [groupItems, setGroupItems] = useState([])

   const validationData = {}
   const validationValidation = {
      NOM: {
         required: true,
         alpha: true,
         length: [1, 50],
      },
      ID_ITEM_GROUP: {
         alpha: true,
      },
      LIEN: {
         required: true,
         alpha: true,
         length: [1, 100],
      },
   }
   const validationMessages = {
      NOM: {
         required: true,
      },
      LIEN: {
         required: true,
      },
      ID_ITEM_GROUP: {
         required: true,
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
            form.append("NOM", data?.NOM)
            form.append("LIEN", data?.LIEN)
            if (data?.ID_ITEM_GROUP) {
               form.append("ID_ITEM_GROUP", data?.ID_ITEM_GROUP.code || "")
            }

            const res = await fetchApi(`/admin/sidebar_items/edit/item/${ID_ITEM}`, {
               method: "PUT",
               body: form,
            })
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: "success",
                  detail: res.message,
                  life: 3000,
               }),
            )
            setShowEditDialogItem(false)
            fetchItemsSidebar()
         } else {
            setErrors(getErrors())
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: "system error",
                  detail: "error",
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
                  summary: "system error",
                  detail: "error",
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
                  summary: "system error",
                  detail: "error",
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
            const res = await fetchApi(`/admin/sidebar_items/find/one_item/${ID_ITEM}`)
            const uti = res.result
            // console.log(res.result);
            setOneGroupe(uti)
            setData({
               NOM: uti.NOM,
               ID_ITEM_GROUP: {
                  code: uti.sidebar_items_groups?.ID_ITEM_GROUP,
                  name: uti.sidebar_items_groups?.NOM_GROUP,
               },
               LIEN: uti?.LIEN || "",
            })
         } catch (error) {
            console.log(error)
         } finally {
            setLoadingGroup(false)
         }
      })()
   }, [ID_ITEM])

   //recuperer les types d'annulation
   const fetchGroupeI = useCallback(async () => {
      try {
         const res = await fetchApi("/admin/sidebar_items/fetch_all?")
         setGroupItems(
            res.result.data.rows.map((group) => {
               return {
                  code: group.ID_ITEM_GROUP,
                  name: group.NOM_GROUP,
               }
            }),
         )
      } catch (error) {
         console.log(error)
      }
   }, [])
   useEffect(() => {
      fetchGroupeI()
   }, [])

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
               <h1 className="mb-3">{oneGroupe?.NOM}</h1>
               <hr className="w-100" />
            </div>
            <form className="form w-75">
               <div className="form-group col-sm">
                  <div className="row">
                     <div className="col-md-4">
                        <label htmlFor="NOM" className="label mb-1">
                           Sidebar item
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="ajouter un item"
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

                  <div className="row">
                     <div className="col-md-4">
                        <label htmlFor="" className="label mb-1">
                           Groupe Item
                        </label>
                     </div>
                     <div className="col-sm">
                        <Dropdown
                           value={data.ID_ITEM_GROUP}
                           options={groupItems}
                           onChange={(e) => setValue("ID_ITEM_GROUP", e.value)}
                           filter
                           name="ID_ITEM_GROUP"
                           filterBy="name"
                           optionLabel="name"
                           placeholder="ajouter un groupe"
                           className={`w-100 is-invalid ${hasError("ID_ITEM_GROUP") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("ID_ITEM_GROUP") ? getError("ID_ITEM_GROUP") : ""}
                        </div>
                     </div>
                  </div>
                  <div className="row mb-8">
                     <div className="col-md-4">
                        <label htmlFor="" className="label mb-1">
                           Lien
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="ajouter un lien"
                           id="LIEN"
                           name="LIEN"
                           value={data.LIEN}
                           onChange={handleChange}
                           onBlur={checkFieldData}
                           className={`w-100 is-invalid ${hasError("LIEN") ? "p-invalid" : ""}`}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("LIEN") ? getError("LIEN") : ""}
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
                        setShowEditDialogItem(false)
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
