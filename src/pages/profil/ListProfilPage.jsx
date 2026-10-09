import React, { useRef, useState, useCallback, useEffect } from "react"
import fetchApi from "../../helpers/fetchApi.js"
import { SlideMenu } from "primereact/slidemenu"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import { Button } from "primereact/button"
import Loading from "../../components/app/Loading"
import { InputText } from "primereact/inputtext"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Link, Outlet } from "react-router-dom"
import { useDispatch } from "react-redux"
import { setToastAction } from "../../store/actions/appActions"
import NewProfilPage from "./NewProfilPage.jsx"
import EditProfilPage from "./EditProfilPage.jsx"
import { Tag } from "primereact/tag"
import RolesDialog from "./RolesDialog.jsx"
import { Chip } from "primereact/chip"

const ListProfilPage = () => {
   const [profil, setProfil] = useState([])
   const [totalRecords, setTotalRecords] = useState(0)
   const [loading, setLoading] = useState(false)
   const [IsVisible, setIsVisible] = useState(false)
   const [Rolestate, setRolestate] = useState(false)
   const [EditIsVisible, setEditIsVisible] = useState(false)
   const [SIDEBAR_ITEMS, setRoles] = useState([])
   const [dataEdit, setDataEdit] = useState({
      ID_PROFIL: "",
      DESCRIPTION: "",
   })
   const [globalLoading, setGlobalLoading] = useState(false)
   const [selectedItems, setSelectedItems] = useState(null)
   const menu = useRef(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [selectAll, setSelectAll] = useState(false)

   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
   })

   const dispacth = useDispatch()

   const onPage = (event) => {
      setlazyState(event)
   }
   const onSort = (event) => {
      setlazyState(event)
   }

   const onFilter = (event) => {
      event["first"] = 0
      setlazyState(event)
   }

   const onSelectionChange = (event) => {
      const value = event.value
      setSelectedItems(value)
      setSelectAll(value.length === totalRecords)
   }

   const onSelectAllChange = (event) => {
      const selectAll = event.checked

      if (selectAll) {
         setSelectAll(true)
         setSelectedItems(profil)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }

   const deleteItems = async (itemsIds) => {
      try {
         setGlobalLoading(true)
         const form = new FormData()
         form.append("ids", JSON.stringify(itemsIds))
         await fetchApi("/admin/profil/delete", {
            method: "POST",
            body: form,
         })
         dispacth(
            setToastAction({ severity: "success", summary: " supprimé", detail: "Supprimé avec succès", life: 3000 }),
         )
         fetchProfil(lazyState)
         setSelectAll(false)
         setSelectedItems(null)
      } catch (error) {
         console.log(error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: "Erreur du système",
               detail: "Erreur du système, réessayez plus tard",
               life: 3000,
            }),
         )
      } finally {
         setGlobalLoading(false)
      }
   }

   const handleDeletePress = (e, itemsids) => {
      e.preventDefault()
      e.stopPropagation()
      confirmDialog({
         header: "Supprimer ?",
         message: (
            <div className="d-flex flex-column align-items-center">
               {inViewMenuItem ? (
                  <>
                     <div className="font-bold text-center my-2">{inViewMenuItem?.DESCRIPTION}</div>
                     <div className="text-center">Voulez-vous vraiment supprimer ?</div>
                  </>
               ) : (
                  <>
                     <div className="text-muted">
                        {selectedItems ? selectedItems.length : "0"} selectionné{selectedItems?.length > 1 && "s"}
                     </div>
                     <div className="text-center">Voulez-vous vraiment supprimer les éléments selectionnés ?</div>
                  </>
               )}
            </div>
         ),
         acceptClassName: "p-button-danger",
         accept: () => {
            deleteItems(itemsids)
         },
      })
   }

   const fetchProfil = useCallback(
      async (currentLazy) => {
         try {
            setLoading(true)
            const baseurl = `/admin/profil/all?`
            let url = baseurl
            const params = currentLazy || lazyState
            for (let key in params) {
               const value = params[key]
               if (value) {
                  if (typeof value == "object") {
                     url += `${key}=${JSON.stringify(value)}&`
                  } else {
                     url += `${key}=${value}&`
                  }
               }
            }
            const response = await fetchApi(url)
            setProfil(response.result.data)
            setTotalRecords(response.result.totalRecords)
         } catch (error) {
            console.log(error)
         } finally {
            setLoading(false)
         }
      },
      [lazyState],
   )

   useEffect(() => {
      fetchProfil(lazyState)
   }, [])

   const ChangestatutProfil = async (data) => {
      try {
         setGlobalLoading(true)
         const response = await fetchApi(`/profil/change-statut/${data.ID_PROFIL}`, {
            method: "PUT",
            headers: {
               "Content-Type": "application/json",
            },
         })

         // Rafraîchir la liste des utilisateurs après activation/désactivation
         fetchProfil(lazyState)

         dispacth(
            setToastAction({
               severity: "success",
               summary: "Succès",
               detail: data.IS_ACTIF === 0 ? "Profil activé avec succès" : "Profil désactivé avec succès",
               life: 3000,
            }),
         )
      } catch (error) {
         console.error("Error during submission:", error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: "Erreur du système",
               detail: "Erreur du système, réessayez plus tard",
               life: 3000,
            }),
         )
      } finally {
         setGlobalLoading(false)
      }
   }

   const handleUpdateElement = (event, element) => {
      console.log("ton ele", element)

      setDataEdit({
         ID_PROFIL: element.ID_PROFIL,
         DESCRIPTION: element.DESCRIPTION,
      })
      setEditIsVisible(!EditIsVisible)
   }

   useEffect(() => {
      ;(async () => {
         try {
            const response = await fetchApi(`/profil/get/${dataEdit?.ID_PROFIL}`)
            const uti = response.result
            setData({
               DESCRIPTION: response.result.DESCRIPTION,
            })
            const resRoles = await fetchApi(`/sidebar-items/all`)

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

   const CompProps = {
      IsVisible,
      setIsVisible,
      fetchProfil,
      EditIsVisible,
      setEditIsVisible,
      dataEdit,
   }

   const PropsComp = {
      Rolestate,
      setRolestate,
   }

   const StatusBodyTemplate = (item) => {
      return (
         <span>
            <Chip
               label={item?.IS_ACTIF === 0 ? "Desactive" : "Active"}
               className="px-3 py-1"
               style={{
                  backgroundColor: item?.IS_ACTIF === 0 ? "#E9967A" : "#ff6500",
                  color: item?.IS_ACTIF === 0 ? "#fff" : "",
               }}
               icon={item?.IS_ACTIF === 0 ? "pi pi-times" : "pi pi-check"}
            />
         </span>
      )
   }

   return (
      <>
         <ConfirmDialog closable dismissableMask={true} />
         {globalLoading && <Loading />}
         <div className="px-4 py-3 main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h1 className="mb-3 ">Profil</h1>
               <Button label="Nouveau" icon="pi pi-plus" size="small" onClick={() => setIsVisible(!IsVisible)} />
            </div>
            <div className="my-2  p-3 rounded d-flex align-items-center justify-content-between">
               <div className="d-flex  align-items-center">
                  <div className="p-input-icon-left">
                     <i className="pi pi-search" />
                     <InputText
                        type="search"
                        placeholder="Recherche"
                        className="p-inputtext-sm"
                        style={{ minWidth: 300 }}
                        onInput={(e) => setlazyState((s) => ({ ...s, search: e.target.value }))}
                     />
                  </div>
               </div>
               <div className="selection-actions d-flex align-items-center">
                  <div className="text-muted mx-3">
                     {selectedItems ? selectedItems.length : "0"} selectionné{selectedItems?.length > 1 && "s"}
                  </div>

                  <button
                     className={`p-menuitem-link link-dark border-none bg-light ${
                        !selectedItems || selectedItems?.length === 0 ? "opacity-50 pe-none" : ""
                     }`}
                     disabled={!selectedItems || selectedItems?.length === 0}
                     onClick={(e) => handleDeletePress(e, selectedItems?.map((item) => item.id) || [])}
                  >
                     <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="currentColor"
                        className="bi bi-trash"
                        viewBox="0 0 16 16"
                        style={{ marginRight: "0.3rem" }}
                     >
                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z" />
                        <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1ZM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118ZM2.5 3h11V2h-11v1Z" />
                     </svg>
                     <span className="p-menuitem-text">Supprimer</span>
                  </button>
               </div>
            </div>
            <div className="content">
               <div className=" rounded mt-3 pr-1 ">
                  <DataTable
                     lazy
                     value={profil}
                     tableStyle={{ minWidth: "50rem" }}
                     className=""
                     paginator
                     rowsPerPageOptions={[5, 10, 25, 50]}
                     paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                     currentPageReportTemplate={`Affichage de {first} à {last} dans ${totalRecords} éléments`}
                     emptyMessage="Aucun élément trouvé"
                     first={lazyState.first}
                     rows={lazyState.rows}
                     totalRecords={totalRecords}
                     onPage={onPage}
                     onSort={onSort}
                     sortField={lazyState.sortField}
                     sortOrder={lazyState.sortOrder}
                     onFilter={onFilter}
                     filters={lazyState.filters}
                     loading={loading}
                     selection={selectedItems}
                     onSelectionChange={onSelectionChange}
                     selectAll={selectAll}
                     onSelectAllChange={onSelectAllChange}
                     reorderableColumns
                     resizableColumns
                     columnResizeMode="expand"
                     paginatorClassName="rounded"
                     scrollable
                  >
                     <Column selectionMode="multiple" frozen headerStyle={{ width: "3rem" }} />
                     <Column
                        field="DESCRIPTION"
                        frozen
                        header="Description"
                        sortable
                        body={(item) => {
                           return <span>{item?.DESCRIPTION}</span>
                        }}
                     />
                     <Column
                        field="DESCRIPTION"
                        frozen
                        header="Roles"
                        sortable
                        body={(item) => {
                           return (
                              <Link onClick={() => setRolestate(!Rolestate)} state={{ IdProfil: item?.ID_PROFIL }}>
                                 <Tag
                                    value="0"
                                    severity="contrast"
                                    style={{
                                       background: "#ff6500",
                                    }}
                                 />
                              </Link>
                           )
                        }}
                     />
                     <Column field="STATUS" header="Statut" sortable body={StatusBodyTemplate} />
                     <Column
                        field=""
                        header="action"
                        alignFrozen="right"
                        frozen
                        body={(item) => {
                           const items = [
                              {
                                 template: (updateItem, options) => {
                                    return (
                                       <Link
                                          className="p-menuitem-link"
                                          // to={`/profil/edit/${inViewMenuItem?.ID_PROFIL}`}
                                          onClick={(e) => handleUpdateElement(e, inViewMenuItem)}
                                       >
                                          <svg
                                             xmlns="http://www.w3.org/2000/svg"
                                             width="16"
                                             height="16"
                                             fill="currentColor"
                                             className="bi bi-pencil-square"
                                             viewBox="0 0 16 16"
                                             style={{ marginRight: "0.5rem" }}
                                          >
                                             <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                                             <path
                                                fillRule="evenodd"
                                                d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z"
                                             />
                                          </svg>
                                          <span className="p-menuitem-text">modifier</span>
                                       </Link>
                                    )
                                 },
                              },
                              {
                                 template: () => {
                                    return (
                                       <button
                                          onClick={() => {
                                             ChangestatutProfil(inViewMenuItem)
                                          }}
                                          className="p-menuitem-link border-none bg-light"
                                       >
                                          <i
                                             className={inViewMenuItem?.IS_ACTIF === 0 ? "pi pi-check" : "pi pi-times"}
                                             style={{ marginRight: "0.5rem" }}
                                          />
                                          <span className="p-menuitem-text">
                                             {inViewMenuItem?.IS_ACTIF === 0 ? "Activer" : "Désactiver"}
                                          </span>
                                       </button>
                                    )
                                 },
                              },
                              // {
                              //   template: (deleteItem, options) => {
                              //     return (
                              //       <a
                              //         href="#"
                              //         className="p-menuitem-link text-danger"
                              //         onClick={(e) =>
                              //           handleDeletePress(e, [
                              //             inViewMenuItem.PROFIL_ID,
                              //           ])
                              //         }
                              //       >
                              //         <svg
                              //           xmlns="http://www.w3.org/2000/svg"
                              //           width="16"
                              //           height="16"
                              //           fill="currentColor"
                              //           className="bi bi-trash"
                              //           viewBox="0 0 16 16"
                              //           style={{ marginRight: "0.5rem" }}
                              //         >
                              //           <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z" />
                              //           <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1ZM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118ZM2.5 3h11V2h-11v1Z" />
                              //         </svg>
                              //         <span className="p-menuitem-text text-danger">
                              //           {intl.formatMessage({ id: "All.Supprimer" })}
                              //         </span>
                              //       </a>
                              //     );
                              //   },
                              // },
                           ]
                           return (
                              <>
                                 <SlideMenu
                                    ref={menu}
                                    model={items}
                                    popup
                                    viewportHeight={50}
                                    menuWidth={100}
                                    onHide={() => {
                                       setInViewMenuItem(null)
                                    }}
                                 />
                                 <Button
                                    rounded
                                    text
                                    aria-label="Menu"
                                    size="small"
                                    // style={{ border: "1px solid #0c2448" }}
                                    className="mx-1"
                                    onClick={(event) => {
                                       setInViewMenuItem(item)
                                       menu.current.toggle(event)
                                    }}
                                 >
                                    <svg
                                       xmlns="http://www.w3.org/2000/svg"
                                       width="16"
                                       height="16"
                                       color="#0c2448"
                                       fill="currentColor"
                                       className="bi bi-three-dots"
                                       viewBox="0 0 16 16"
                                    >
                                       <path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
                                    </svg>
                                 </Button>
                              </>
                           )
                        }}
                     />
                  </DataTable>
               </div>
            </div>
         </div>

         {IsVisible && <NewProfilPage {...CompProps} />}
         {EditIsVisible && <EditProfilPage {...CompProps} />}
         {Rolestate && <RolesDialog {...PropsComp} />}
         <Outlet />
      </>
   )
}

export default ListProfilPage
