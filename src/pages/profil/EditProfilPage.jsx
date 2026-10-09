import { React, useEffect, useState } from "react"
import { Button } from "primereact/button"
import PropTypes from "prop-types"
import { InputText } from "primereact/inputtext"
import { useDispatch } from "react-redux"
// import { useNavigate } from "react-router-dom"
import Loading from "../../components/app/Loading"
import fetchApi from "../../helpers/fetchApi"
import { Checkbox } from "primereact/checkbox"
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
import { Dialog } from "primereact/dialog"
import { useForm } from "../../hooks/useForm"

// formulaire à modifier
const initialForm = {
   DESCRIPTION: "",
}
const EditProfilPage = ({ EditIsVisible, setEditIsVisible, dataEdit, fetchProfil }) => {
   const [SIDEBAR_ITEMS, setRoles] = useState([])
   const dispacth = useDispatch()
   const [data, handleChange, setData] = useForm(initialForm)
   const [selectAll, setSelectAll] = useState(false)
   const [isSubmitting, setIsSubmitting] = useState(false)

   // pour la gestion du formulaire
   const { hasError, getError, setErrors, checkFieldData, isValidate } = useFormErrorsHandle(dataEdit, {
      DESCRIPTION: {
         required: true,
         // string: true,
         // length: [2, 20],
      },
   })

   // pour la récuperation des données actuelles

   // useEffect(() => {
   //    (async () => {
   //      try {
   //        const res = await fetchApi(`/profil/get/${PROFIL_ID}`);
   //        const uti = res.result;
   //        setOneProfil(uti);
   //        setData({
   //          STATUT: uti.STATUT,
   //          CODE_PROFIL: uti.CODE_PROFIL,
   //          STATUT_INTL: uti.STATUT_INTL ? JSON.parse(uti.STATUT_INTL) : {},
   //        });

   //   } catch (error) {
   //     console.log(error);
   //   } finally {
   //     setLoadingUtilisateur(false);
   //   }
   //    })();
   //  }, []);
   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (!isValidate()) return false
         setIsSubmitting(true)
         const form = new FormData()
         form.append("DESCRIPTION", data?.DESCRIPTION)
         form.append("SIDEBAR_ITEMS", JSON.stringify(SIDEBAR_ITEMS))

         await fetchApi(`/admin/profil/update/${dataEdit?.ID_PROFIL}`, {
            method: "PUT",
            body: form,
         })

         dispacth(
            setToastAction({
               severity: "success",
               summary: "Modifiée",
               detail: "Le profil a été modifié avec succès.",
               life: 5000,
            }),
         )
         fetchProfil()
         setEditIsVisible(!EditIsVisible)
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

   //checkbox pour la lecture
   const toggleReadPermission = (rol) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == rol.ID_ITEM) {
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

   //checkbox pour l'ecriture
   const toggleWritePermission = (rol) => {
      const newRoles = SIDEBAR_ITEMS.map((r) => {
         if (r.ID_ITEM == rol.ID_ITEM) {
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

   useEffect(() => {
      ;(async () => {
         try {
            const response = await fetchApi(`/admin/profil/get/${dataEdit?.ID_PROFIL}`)
            const uti = response.result
            setData({
               DESCRIPTION: response.result.DESCRIPTION,
            })
            const resRoles = await fetchApi(`/admin/sidebar-items/all`)

            const allRoles = resRoles.result.data
            if (uti?.profil_sidebar_items?.length === 0) {
               // Aucune insertion pour cet PROFIL_ID, initialisation des valeurs par défaut
               const newRoles = allRoles.map((role) => ({
                  ...role,
                  CAN_READ: 0,
                  CAN_CREATE: 0,
                  CAN_DELETE: 0,
                  CAN_PROCESS: 0,
               }))
               setRoles(newRoles)
            } else {
               const newRoles = allRoles.map((role) => {
                  const foundProfileRole = uti.profil_sidebar_items.find(
                     (profileRole) => profileRole.ID_ITEM === role.ID_ITEM,
                  )
                  if (foundProfileRole) {
                     return {
                        ...role,
                        CAN_READ: foundProfileRole.CAN_READ,
                        CAN_CREATE: foundProfileRole.CAN_CREATE,
                        CAN_DELETE: foundProfileRole.CAN_DELETE,
                        CAN_PROCESS: foundProfileRole.CAN_PROCESS,
                     }
                  } else {
                     return {
                        ...role,
                        CAN_READ: 0,
                        CAN_CREATE: 0,
                        CAN_DELETE: 0,
                        // CAN_DELETE: 0,
                     }
                  }
               })
               setRoles(newRoles)
            }
         } catch (error) {
            console.log(error)
         }
      })()
   }, [])

   useEffect(() => {
      dispacth(
         setBreadCrumbItemsAction([
            // administration_routes_items.utilisateurs,
            // administration_routes_items.new_utilisateurs
         ]),
      )
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [])

   return (
      <Dialog
         header={`Modifier le profil :  (${dataEdit?.DESCRIPTION})`}
         headerStyle={{ backgroundColor: "#0c2448" }}
         headerClassName="text-white"
         visible={EditIsVisible}
         position="center"
         style={{ width: "70vw" }}
         onHide={() => {
            setEditIsVisible(!EditIsVisible)
         }}
         maximizable
      >
         {isSubmitting ? <Loading /> : null}

         <form className="flex flex-column " onSubmit={handleSubmit}>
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
                        placeholder="Description du profil"
                        id="DESCRIPTION"
                        name="DESCRIPTION"
                        value={data?.DESCRIPTION}
                        onChange={handleChange}
                        onBlur={checkFieldData}
                        className={`w-100 is-invalid ${hasError("DESCRIPTION") ? "p-invalid" : ""}`}
                     />
                     <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("DESCRIPTION") ? getError("DESCRIPTION") : ""}
                     </div>
                  </div>
               </div>
               <div>
                  <table className="table table-striped table-bordered">
                     <thead className="bg-light">
                        <tr>
                           <th>Role</th>
                           <th>Read</th>
                           <th>Create</th>
                           <th>Delete</th>
                           <th>Update</th>
                           <th> Select all</th>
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
                                          id="CAN_READ"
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
                                          id="CAN_CREATE"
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
                                          id="CAN_DELETE"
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
                                          id="CAN_PROCESS"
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
            </div>
            <div
               style={{ position: "absolute", bottom: 0, right: 0 }}
               className="w-100 d-flex justify-content-end pb-3 pr-5 "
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
                  label="Modifier"
                  icon="pi pi-check"
                  type="submit"
                  className="mt-3 ml-3"
                  size="small"
                  // disabled={!isValidate() || isSubmitting}
               />
            </div>
         </form>
      </Dialog>
   )
}

// Add prop type validation
EditProfilPage.propTypes = {
   EditIsVisible: PropTypes.bool.isRequired,
   setEditIsVisible: PropTypes.func.isRequired,
   dataEdit: PropTypes.func.isRequired,
   fetchProfil: PropTypes.func.isRequired,
}

export default EditProfilPage
