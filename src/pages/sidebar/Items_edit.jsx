import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { setToastAction } from "../../store/actions/appActions"

import { Button } from "primereact/button"
import { useForm } from "../../hooks/useForm"
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle"
import { InputText } from "primereact/inputtext"
import wait from "../../helpers/wait"
import { useIntl } from "react-intl"
import Loading from "../../components/app/Loading"
import fetchApi from "../../helpers/fetchApi"
import { Dropdown } from "primereact/dropdown"

const initialForm = {
   ID_ITEM_GROUP: "",
   NOM: "",
   LIEN: "",
   ICON_PATH: "",
   NOM_INTL: {
      fr: "",
      en: "",
   },
}

export default function Items_edit({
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
   const intl = useIntl()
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
         required: intl.formatMessage({ id: "SidebarItemsAdd.required" }),
         alpha: intl.formatMessage({ id: "SidebarItemsAdd.alpha" }),
         length: intl.formatMessage({ id: "SidebarItemsAdd.length" }),
      },
      LIEN: {
         required: intl.formatMessage({ id: "SidebarItemsAdd.required" }),
         alpha: intl.formatMessage({ id: "SidebarItemsAdd.alpha" }),
         length: intl.formatMessage({ id: "SidebarItemsAdd.length" }),
      },
      ID_ITEM_GROUP: {
         alpha: intl.formatMessage({ id: "SidebarItemsAdd.alpha" }),
      },
   }
   for (let key in data) {
      if (key == "NOM_INTL") {
         for (let intKey in data[key]) {
            validationData[`${key}_${intKey}`] = data[key][intKey]
            validationValidation[`${key}_${intKey}`] = {
               required: true,
               alpha: true,
            }
            validationMessages[`${key}_${intKey}`] = {
               required: intl.formatMessage({ id: "SidebarItemsAdd.required" }),
               alpha: intl.formatMessage({ id: "SidebarItemsAdd.alpha" }),
            }
         }
      } else {
         validationData[key] = data[key]
         validationValidation[key] = validationValidation[key]
         validationMessages[key] = validationMessages[key]
      }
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

   const handleAddNewLang = (parentKey) => {
      const langKey = prompt(`${intl.formatMessage({ id: "hundelnewlang" })}`)
      if (langKey) {
         const newData = {}
         for (let key in data) {
            if (key == parentKey) {
               var newIntlData = {
                  ...data[key],
                  [langKey]: "",
               }
               newData[key] = newIntlData
            } else {
               newData[key] = data[key]
            }
         }
         setData(newData)
      }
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
            if (data?.ICON_PATH) {
               form.append("ICON_PATH", data.ICON_PATH)
            }
            if (data?.ID_ITEM_GROUP) {
               form.append("ID_ITEM_GROUP", data?.ID_ITEM_GROUP.code || "")
            }
            if (Object.keys(data.NOM_INTL).length > 0) {
               form.append("NOM_INTL", JSON.stringify(data.NOM_INTL))
            }
            const res = await fetchApi(`/admin/sidebar_items/update/${ID_ITEM}`, {
               method: "PUT",
               body: form,
            })
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: intl.formatMessage({
                     id: "SidebarItemGroupEdit.sussSammary",
                  }),
                  detail: intl.formatMessage({
                     id: "SidebarItemGroupEdit.successDetails",
                  }),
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
                  summary: intl.formatMessage({ id: "SidebarItemsAdd.errorSammary" }),
                  detail: intl.formatMessage({ id: "SidebarItemsAdd.errorDetail" }),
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
                  summary: intl.formatMessage({ id: "SidebarItemsAdd.errorSammary" }),
                  detail: intl.formatMessage({ id: "SidebarItemsAdd.errorDetail" }),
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
                  summary: intl.formatMessage({ id: "SidebarItemsAdd.sysSammary" }),
                  detail: intl.formatMessage({ id: "SidebarItemsAdd.sysDetail" }),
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
               ICON_PATH: uti?.ICON_PATH || "",
               NOM_INTL: uti.NOM_INTL ? JSON.parse(uti.NOM_INTL) : {},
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
                           {intl.formatMessage({ id: "Sidebar_items_Add.item" })}
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder={intl.formatMessage({
                              id: "items_Add.placeHolder",
                           })}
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
                        <div className="card p-2 mb-3 w-100" style={{ marginLeft: 2 }}>
                           <h6>{intl.formatMessage({ id: "ItemsAdd.traduction" })}</h6>
                           {Object.keys(data.NOM_INTL).map((key, index) => {
                              return (
                                 <div className="w-100" key={index}>
                                    <div className="d-flex align-items-center">
                                       <div className="p-inputgroup flex-1 w-100 mr-3">
                                          <span className="p-inputgroup-addon text-uppercase">{key}</span>
                                          <InputText
                                             type="text"
                                             placeholder={`${intl.formatMessage({
                                                id: "Input.placeholdertraduction",
                                             })} ${key}`}
                                             id={`NOM_INTL_${key}`}
                                             name={`NOM_INTL_${key}`}
                                             value={data.NOM_INTL ? data.NOM_INTL[key] : ""}
                                             onChange={(e) => {
                                                setValue("NOM_INTL", {
                                                   ...data.NOM_INTL,
                                                   [key]: e.target.value,
                                                })
                                             }}
                                             onBlur={() => {
                                                checkFieldData({
                                                   target: { name: `NOM_INTL_${key}` },
                                                })
                                             }}
                                             className={`p-inputtext-sm w-100 is-invalid ${
                                                hasError(`NOM_INTL_${key}`) ? "p-invalid" : ""
                                             }`}
                                             size={"small"}
                                          />
                                       </div>
                                       <Button
                                          icon="pi pi-times"
                                          type="button"
                                          outlined
                                          size="small"
                                          onClick={(e) => {
                                             e.preventDefault()
                                             removeLang("NOM_INTL", key)
                                          }}
                                       />
                                    </div>
                                    <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                       {hasError(`NOM_INTL_${key}`) ? getError(`NOM_INTL_${key}`) : ""}
                                    </div>
                                 </div>
                              )
                           })}
                           <Button
                              icon="pi pi-plus"
                              outlined
                              size="small"
                              label={intl.formatMessage({
                                 id: "SidebarItemsAdd.newLang",
                              })}
                              className="w-max"
                              onClick={(e) => {
                                 e.preventDefault()
                                 handleAddNewLang("NOM_INTL")
                              }}
                           />
                        </div>
                     </div>
                  </div>

                  <div className="row">
                     <div className="col-md-4">
                        <label htmlFor="" className="label mb-1">
                           {intl.formatMessage({ id: "Sidebar_items_edit.groupeItem" })}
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
                           placeholder={intl.formatMessage({
                              id: "Sidebar_items_edit.groupeItemPlcH",
                           })}
                           className={`w-100 is-invalid ${hasError("ID_ITEM_GROUP") ? "p-invalid" : ""}`}
                           showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("ID_ITEM_GROUP") ? getError("ID_ITEM_GROUP") : ""}
                        </div>
                     </div>
                  </div>
                  <div className="row ">
                     <div className="col-md-4">
                        <label htmlFor="" className="label mb-1">
                           {intl.formatMessage({ id: "Sidebar_items_Add.lien" })}
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder={intl.formatMessage({
                              id: "Sidebar_items_Add.lienPlaceH",
                           })}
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
                  <div className="row mb-8">
                     <div className="col-md-4">
                        <label htmlFor="" className="label mb-1">
                           {intl.formatMessage({ id: "SidebarItemsAdd.icon" })}
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder={intl.formatMessage({
                              id: "SidebarItemsAdd.iconPchlder",
                           })}
                           id="ICON_PATH"
                           name="ICON_PATH"
                           value={data.ICON_PATH}
                           onChange={handleChange}
                           onBlur={checkFieldData}
                           className={`w-100 is-invalid ${hasError("ICON_PATH") ? "p-invalid" : ""}`}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                           {hasError("ICON_PATH") ? getError("ICON_PATH") : ""}
                        </div>
                     </div>
                  </div>
               </div>
               <div
                  style={{ position: "absolute", bottom: 0, right: 0 }}
                  className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
               >
                  <Button
                     label={intl.formatMessage({ id: "avirejetter.leave" })}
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
                     label={intl.formatMessage({ id: "signalement.validate" })}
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
