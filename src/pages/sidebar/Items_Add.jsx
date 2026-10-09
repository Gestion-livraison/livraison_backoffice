import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"

import { Button } from "primereact/button"
import { useForm } from "../../hooks/useForm"
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle"
import { InputText } from "primereact/inputtext"
import wait from "../../helpers/wait"
import { useNavigate } from "react-router-dom"
// import { useIntl } from "react-intl";
import Loading from "../../components/app/Loading"
import fetchApi from "../../helpers/fetchApi"

const initialForm = {
   NOM: "",
   LIEN: "",
   ICON_PATH: "",
}

export default function Items_Add({
   ID_ITEM_GROUP,
   fetchItemsSidebar,
   setShowAddDialogGroup,
   showAddDialogGroup,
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

   const validationData = {}
   const validationValidation = {
      NOM: {
         required: true,
         alpha: true,
         length: [1, 50],
      },
      // ID_ITEM_GROUP: {
      //     alpha: true,
      // },
      LIEN: {
         required: true,
         alpha: true,
         length: [1, 100],
      },
   }
   const validationMessages = {
      NOM: {
         required: "required",
         alpha: "alpha",
         // length: ,
      },
      LIEN: {
         required: "required",
         alpha: "alpha",
         // length: ,
      },
      // ID_ITEM_GROUP: {
      //     alpha: "alpha",
      // },
   }
   // for (let key in data) {
   //   if (key == "NOM_INTL") {
   //     for (let intKey in data[key]) {
   //       validationData[`${key}_${intKey}`] = data[key][intKey];
   //       validationValidation[`${key}_${intKey}`] = {
   //         required: true,
   //         alpha: true,
   //       };
   //       validationMessages[`${key}_${intKey}`] = {
   //         required: "required",
   //         alpha: "alpha",
   //       };
   //     }
   //   } else {
   //     validationData[key] = data[key];
   //     validationValidation[key] = validationValidation[key];
   //     validationMessages[key] = validationMessages[key];
   //   }
   // }
   const { hasError, getError, getErrors, setErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
      validationData,
      validationValidation,
      validationMessages,
   )

   // const removeLang = (parentKey, removeKey) => {
   //   const newData = {};
   //   for (let key in data) {
   //     if (key == parentKey) {
   //       var newIntlData = {};
   //       for (let intKey in data[parentKey]) {
   //         if (intKey != removeKey) {
   //           newIntlData = {
   //             ...newIntlData,
   //             [intKey]: data[key][intKey],
   //           };
   //         }
   //       }
   //       newData[key] = newIntlData;
   //     } else {
   //       newData[key] = data[key];
   //     }
   //   }
   //   setData(newData);
   // };

   // const handleAddNewLang = (parentKey) => {
   //   const langKey = prompt(`${intl.formatMessage({ id: "hundelnewlang" })}`);
   //   if (langKey) {
   //     const newData = {};
   //     for (let key in data) {
   //       if (key == parentKey) {
   //         var newIntlData = {
   //           ...data[key],
   //           [langKey]: "",
   //         };
   //         newData[key] = newIntlData;
   //       } else {
   //         newData[key] = data[key];
   //       }
   //     }
   //     setData(newData);
   //   }
   // };

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (data) {
            setIsSubmitting(true)
            const form = new FormData()
            form.append("NOM", data?.NOM)
            form.append("LIEN", data?.LIEN)
            if (data?.ICON_PATH) {
               form.append("ICON_PATH", data.ICON_PATH)
            }
            if (ID_ITEM_GROUP) {
               form.append("ID_ITEM_GROUP", ID_ITEM_GROUP)
            }

            const res = await fetchApi("/admin/sidebar-items/create", {
               method: "POST",
               body: form,
            })
            dispacth(
               setToastAction({
                  severity: "success",
                  summary: "success",
                  detail: "success",
                  life: 3000,
               }),
            )
            setShowAddDialogGroup(false)
            fetchItemsSidebar()
         } else {
            setErrors(getErrors())
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: "error du system",
                  detail: "erro du system",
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
                  summary: "error",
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
                  summary: "error",
                  detail: "error",
                  life: 3000,
               }),
            )
         }
      } finally {
         setIsSubmitting(false)
      }
   }

   const invalidClass = (name) => (hasError(name) ? "is-invalid" : "")
   return (
      <>
         {isSubmitting ? <Loading /> : null}
         <div className="px-0 py-0 mt-5">
            <form className="form w-75">
               <div className="form-group col-sm">
                  <div className="row">
                     <div className="col-md-4">
                        <label htmlFor="NOM" className="label mb-1">
                           nom
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="placehoder"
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
                           lien
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="placeholder"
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
                           icon
                        </label>
                     </div>
                     <div className="col-sm">
                        <InputText
                           type="text"
                           placeholder="placeholder"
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
                     label="reset"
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
                     label="submit"
                     type="submit"
                     className="mt-3 ml-3"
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
