import React, { useCallback, useEffect, useState } from "react"
import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import PropTypes from "prop-types"
import { useDispatch } from "react-redux"
import { Checkbox } from "primereact/checkbox"
import fetchApi from "../../helpers/fetchApi"
import { useLocation } from "react-router-dom"

const RolesDialog = ({ Rolestate, setRolestate }) => {
   const [SIDEBAR_ITEMS, setRoles] = useState([])
   const location = useLocation()
   const { IdProfil } = location.state

   useEffect(() => {
      ;(async () => {
         try {
            const response = await fetchApi(`/admin/profil/get/${IdProfil}`)
            const uti = response.result
            // setData({
            //    DESCRIPTION: response.result.DESCRIPTION,
            // })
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
               console.log(newRoles)
               setRoles(newRoles)
            }
         } catch (error) {
            console.log(error)
         }
      })()
   }, [])

   console.log(SIDEBAR_ITEMS)
   return (
      <Dialog
         header="Permissions et roles"
         headerStyle={{ backgroundColor: "#0c2448" }}
         headerClassName="text-white"
         visible={Rolestate}
         position="center"
         style={{ width: "70vw" }}
         onHide={() => {
            setRolestate(!Rolestate)
         }}
         maximizable
      >
         <table className="table table-striped table-bordered">
            <thead className="bg-light">
               <tr>
                  <th>Role</th>
                  <th>Read</th>
                  <th>Create</th>
                  <th>Delete</th>
                  <th>Update</th>
               </tr>
            </thead>
            <tbody>
               {SIDEBAR_ITEMS?.map((rol, index) => {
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
                     </tr>
                  )
               })}
            </tbody>
         </table>
      </Dialog>
   )
}

export default RolesDialog
