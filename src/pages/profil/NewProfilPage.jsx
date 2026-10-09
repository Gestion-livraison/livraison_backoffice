import React, { useEffect, useState, useCallback } from "react"
import { Button } from "primereact/button"
import PropTypes from "prop-types"
import { InputText } from "primereact/inputtext"
import { useDispatch } from "react-redux"
import Loading from "../../components/app/Loading"
import fetchApi from "../../helpers/fetchApi"
import { useForm } from "../../hooks/useForm"
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
import { Dialog } from "primereact/dialog"
import { Checkbox } from "primereact/checkbox"

// formulaire à soumettre
const initialForm = {
   DESCRIPTION: "",
}

const NewProfilPage = ({ IsVisible, setIsVisible, fetchProfil }) => {
   const dispacth = useDispatch()
   const [data, handleChange, setData] = useForm(initialForm)
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [SIDEBAR_ITEMS, setRoles] = useState([])
   const [selectAll, setSelectAll] = useState(false)
   const [loadingprofile, setLoadingprofile] = useState(true)

   // pour la gestion du formulaire
   const {
      hasError,
      getError,
      setErrors,
      checkFieldData,

      isValidate,
   } = useFormErrorsHandle(data, {
      DESCRIPTION: {
         required: true,
      },
   })

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (!isValidate()) return false
         setIsSubmitting(true)
         const form = new FormData()
         form.append("DESCRIPTION", data.DESCRIPTION)
         form.append("SIDEBAR_ITEMS", JSON.stringify(SIDEBAR_ITEMS))
         await fetchApi("/admin/profil/create", {
            method: "POST",
            body: form,
         })

         dispacth(
            setToastAction({
               severity: "success",
               summary: "Enregistrée",
               detail: "Enregistré avec succès",
               life: 5000,
            }),
         )
         setIsVisible(!IsVisible)
         fetchProfil()
      } catch (error) {
         console.log(error)
         if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
            setErrors(error.result)
         } else {
            dispacth(
               setToastAction({
                  severity: "error",
                  summary: "Erreur du système",
                  detail: "Erreur du système, réessayez plus tard",
                  life: 5000,
               }),
            )
         }
      } finally {
         setIsSubmitting(false)
      }
   }

   useEffect(() => {
      dispacth(setBreadCrumbItemsAction([]))
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [])

   const handleSelectAll = (event, ID_ITEM) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == ID_ITEM) {
            console.log(r)
            if (r.ALL) {
               return {
                  ...r,
                  CAN_READ: 0,
                  CAN_CREATE: 0,
                  CAN_DELETE: 0,
                  CAN_PROCESS: 0,
                  ALL: false,
               }
            } else {
               return {
                  ...r,
                  CAN_READ: 1,
                  CAN_CREATE: 1,
                  CAN_DELETE: 1,
                  CAN_PROCESS: 1,
                  ALL: true,
               }
            }
         } else {
            return r
         }
      })
      setRoles(newRoles)
   }

   const toggleReadPermission = (rol) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == rol.ID_ITEM) {
            // const CAN_READ = r.CAN_READ == 0 ? 1 : 0;
            const CAN_READ = selectAll ? 0 : r.CAN_READ === 0 ? 1 : 0
            return {
               ...r,
               CAN_READ,
            }
         } else {
            return r
         }
      })
      setRoles(newRoles)
   }
   const toggleWritePermission = (rol) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == rol.ID_ITEM) {
            // const CAN_CREATE = r.CAN_CREATE == 0 ? 1 : 0;
            const CAN_CREATE = selectAll ? 0 : r.CAN_CREATE === 0 ? 1 : 0

            return {
               ...r,
               CAN_CREATE,
            }
         } else {
            return r
         }
      })
      setRoles(newRoles)
   }
   const toggleDeletePermission = (rol) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == rol.ID_ITEM) {
            // const CAN_DELETE = r.CAN_DELETE == 0 ? 1 : 0;
            const CAN_DELETE = selectAll ? 0 : r.CAN_DELETE === 0 ? 1 : 0
            return {
               ...r,
               CAN_DELETE,
            }
         } else {
            return r
         }
      })
      setRoles(newRoles)
   }
   const toggleProcessPermission = (rol) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == rol.ID_ITEM) {
            // const CAN_PROCESS = r.CAN_PROCESS == 0 ? 1 : 0;
            const CAN_PROCESS = selectAll ? 0 : r.CAN_PROCESS === 0 ? 1 : 0

            return {
               ...r,
               CAN_PROCESS,
            }
         } else {
            return r
         }
      })
      setRoles(newRoles)
   }

   const fetchRole = useCallback(async () => {
      try {
         const res = await fetchApi(`/admin/sidebar-items/all`)
         console.log(res)
         const newRole = res.result.data.map((r) => ({
            ...r,
            CAN_READ: 1,
            CAN_CREATE: 1,
            CAN_DELETE: 1,
            CAN_PROCESS: 1,
         }))
         setRoles(newRole)
      } catch (error) {
         console.log(error)
      } finally {
         setLoadingprofile(false)
      }
   }, [])

   useEffect(() => {
      fetchRole()
   }, [])

   if (loadingprofile) {
      return (
         <div className="d-flex justify-content-center align-items-center h-100 w-100">
            <div className="spinner-border" role="status" />
         </div>
      )
   }

   return (
      <Dialog
         header="Nouveau Profil"
         headerStyle={{ background: "#840410" }}
         headerClassName="text-white"
         visible={IsVisible}
         position="center"
         style={{ width: "70vw" }}
         onHide={() => {
            setIsVisible(!IsVisible)
         }}
         maximizable
      >
         {isSubmitting ? <Loading /> : null}

         <form className="flex flex-column gap-2" onSubmit={handleSubmit}>
            <div className="row mt-3">
               <div className="col-md-12">
                  <div className="mb-7">
                     <div key="description" className="col-md-12">
                        <label htmlFor="description" className="label mb-1">
                           DESCRIPTION
                        </label>
                     </div>
                     <InputText
                        autoFocus
                        type="text"
                        placeholder="Description du Profil"
                        id="DESCRIPTION"
                        name="DESCRIPTION"
                        value={data.DESCRIPTION}
                        onChange={handleChange}
                        onBlur={checkFieldData}
                        className={`w-100 is-invalid ${hasError("DESCRIPTION") ? "p-invalid" : ""}`}
                     />
                     <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("DESCRIPTION") ? getError("DESCRIPTION") : ""}
                     </div>
                  </div>
               </div>
            </div>
            <div className="mt-3">
               <table className="table table-striped table-bordered">
                  <thead className="bg-light">
                     <tr>
                        <th>Role</th>
                        <th> Read</th>
                        <th> Create</th>
                        <th> Delete</th>
                        <th> Update</th>
                        <th>Select all</th>
                     </tr>
                  </thead>
                  <tbody>
                     {SIDEBAR_ITEMS.map((rol, index) => {
                        return (
                           <tr key={index}>
                              <td>
                                 <p className="">{rol.NOM}</p>
                              </td>
                              <td>
                                 <div className="mb-2">
                                    <Checkbox
                                       id={`rol_read_${rol.ID_ITEM}`}
                                       checked={rol.CAN_READ ? true : false}
                                       onChange={(e) => {
                                          e.preventDefault()
                                          toggleReadPermission(rol)
                                       }}
                                       className="ml-2"
                                    />
                                 </div>
                              </td>

                              <td>
                                 <div className="mb-2">
                                    <Checkbox
                                       id={`rol_write_${rol.ID_ITEM}`}
                                       checked={rol.CAN_CREATE ? true : false}
                                       onChange={(e) => {
                                          e.preventDefault()
                                          toggleWritePermission(rol)
                                       }}
                                       className="ml-2"
                                    />
                                 </div>
                              </td>
                              <td>
                                 <div className="mb-2">
                                    <Checkbox
                                       id={`rol_write_${rol.ID_ITEM}`}
                                       checked={rol.CAN_DELETE ? true : false}
                                       onChange={(e) => {
                                          e.preventDefault()
                                          toggleDeletePermission(rol)
                                       }}
                                       className="ml-2"
                                    />
                                 </div>
                              </td>
                              <td>
                                 <div className="mb-2">
                                    <Checkbox
                                       id={`rol_write_${rol.ID_ITEM}`}
                                       checked={rol.CAN_PROCESS ? true : false}
                                       onChange={(e) => {
                                          e.preventDefault()
                                          toggleProcessPermission(rol)
                                       }}
                                       className="ml-2"
                                    />
                                 </div>
                              </td>
                              <td>
                                 <div className="mb-2">
                                    <Checkbox
                                       id="select_all"
                                       checked={rol.ALL}
                                       onChange={(event) => {
                                          event.preventDefault()
                                          handleSelectAll(event, rol.ID_ITEM)
                                       }}
                                    />
                                 </div>
                              </td>
                           </tr>
                        )
                     })}
                  </tbody>
               </table>
            </div>
            <div
               style={{ position: "absolute", bottom: 0, right: 0 }}
               className=" bg-white w-100 d-flex justify-content-end pb-3 pr-5 "
            >
               <Button
                  label="Reinitialiser"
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
                  icon="pi pi-check"
                  label="Envoyer"
                  type="submit"
                  className="mt-3 ml-3"
                  size="small"
                  disabled={!isValidate() || isSubmitting}
               />
            </div>
         </form>
      </Dialog>
   )
}

// Add prop type validation
NewProfilPage.propTypes = {
   IsVisible: PropTypes.bool.isRequired,
   setIsVisible: PropTypes.func.isRequired,
   fetchProfil: PropTypes.func.isRequired,
}

export default NewProfilPage
