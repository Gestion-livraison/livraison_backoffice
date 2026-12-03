import { Outlet } from "react-router-dom"
import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import fetchApi from "../../helpers/fetchApi"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { SlideMenu } from "primereact/slidemenu"
import { confirmDialog } from "primereact/confirmdialog"
import { InputSwitch } from "primereact/inputswitch"
import { useIntl } from "react-intl"
import Loading from "../../components/app/Loading"
import Uservalidation from "./components/Uservalidation"
import AddUserModal from "./components/AddUserModal"

// Défini HORS du composant pour ne pas être recréé à chaque rendu
const UtilisateurSwitch = ({ utilisateur, onStatusChange }) => (
   <InputSwitch
      checked={Number(utilisateur?.STATUT) === 1}
      onChange={(e) => {
         e.originalEvent?.preventDefault?.()
         e.originalEvent?.stopPropagation?.()
         onStatusChange(utilisateur)
      }}
   />
)

export default function UtilisateursListpage() {
   const intl = useIntl()
   const dispatch = useDispatch()
   const menu = useRef(null)

   const [loading, setLoading] = useState(true)
   const [globalLoading, setGlobalLoading] = useState(false)
   const [totalRecords, setTotalRecords] = useState(0)
   const [utilisateur, setUtilisateur] = useState([])
   const [selectedItems, setSelectedItems] = useState(null)
   const [selectAll, setSelectAll] = useState(false)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)

   // Modal ajout / modification
   const [showAddUserModal, setShowAddUserModal] = useState(false)
   const [datadone, setDatadone] = useState(null)

   // Modal changement de profil
   const [visibleinfo, setVisibleinfo] = useState(false)
   const [visibleinfodata, setVisibleinfodata] = useState()

   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
      filters: {
         name: { value: "", matchMode: "contains" },
      },
   })

   const onPage = (event) => setlazyState(event)
   const onSort = (event) => setlazyState(event)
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
      if (event.checked) {
         setSelectAll(true)
         setSelectedItems(utilisateur)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }

   // ----- Chargement de la liste -----
   const fetchmodele = useCallback(async () => {
      try {
         setLoading(true)
         let url = `/admin/utilisateur/?`
         for (let key in lazyState) {
            const value = lazyState[key]
            if (value) {
               if (typeof value == "object") {
                  url += `${key}=${JSON.stringify(value)}&`
               } else {
                  url += `${key}=${value}&`
               }
            }
         }
         const res = await fetchApi(url)
         setUtilisateur(res.result.data)
         setTotalRecords(res.result.totalRecords)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])

   useEffect(() => {
      dispatch(setBreadCrumbItemsAction([{ path: "utilisateur", name: "Utilisateur" }]))
      return () => {
         dispatch(setBreadCrumbItemsAction([]))
      }
   }, [intl.locale])

   useEffect(() => {
      document.title = `Utilisateur`
      fetchmodele()
   }, [intl.locale, fetchmodele])

   // ----- Suppression -----
   const deleteItems = async (ids) => {
      try {
         setGlobalLoading(true)
         const form = new FormData()
         form.append("ids", JSON.stringify(ids))
         await fetchApi("/admin/utilisateur/delete3/", {
            method: "POST",
            body: form,
         })
         dispatch(
            setToastAction({
               severity: "success",
               summary: intl.formatMessage({ id: "utilisateurs.utlisateurSupprimer" }),
               detail: intl.formatMessage({ id: "utilisateurs.utlisateurSupprimerDetail" }),
               life: 3000,
            }),
         )
         fetchmodele()
         setSelectAll(false)
         setSelectedItems(null)
      } catch (error) {
         console.log(error)
         dispatch(
            setToastAction({
               severity: "error",
               summary: intl.formatMessage({ id: "erreursyteme" }),
               detail: intl.formatMessage({ id: "erreursytemeRessayer" }),
               life: 3000,
            }),
         )
      } finally {
         setGlobalLoading(false)
      }
   }

   const handleDeletePress = (e, user) => {
      e.preventDefault()
      e.stopPropagation()
      menu.current?.hide(e)
      confirmDialog({
         headerStyle: { backgroundColor: "#840410" },
         headerClassName: "text-white",
         header: `${intl.formatMessage({ id: "liste.supprimer" })}?`,
         message: (
            <div className="d-flex flex-column align-items-center">
               <div className="font-bold text-center my-2">{user?.USER_NAME}</div>
               <div className="text-center">
                  {intl.formatMessage({ id: "utilisateurs.modalSupprimer" })}
               </div>
            </div>
         ),
         acceptClassName: "p-button-danger",
         acceptLabel: intl.formatMessage({ id: "utilisateurs.oui" }),
         rejectLabel: intl.formatMessage({ id: "utilisateurs.non" }),
         accept: () => deleteItems([user.USER_ID]),
      })
   }

   // ----- Changement de statut -----
   const change_status_confirmed = async (USER_ID, currentStatus) => {
      try {
         setGlobalLoading(true)
         await fetchApi(`/admin/utilisateur/change_status/${USER_ID}`, {
            method: "PUT",
         })
         fetchmodele()
         dispatch(
            setToastAction({
               severity: "success",
               summary: "Statut modifié",
               detail:
                  Number(currentStatus) === 1
                     ? "Utilisateur désactivé avec succès"
                     : "Utilisateur activé avec succès",
               life: 3000,
            }),
         )
      } catch (error) {
         console.log(error)
         dispatch(
            setToastAction({
               severity: "error",
               summary: intl.formatMessage({ id: "erreursyteme" }),
               detail: intl.formatMessage({ id: "erreursytemeRessayer" }),
               life: 3000,
            }),
         )
      } finally {
         setGlobalLoading(false)
      }
   }

   const handleStatusChangeConfirmation = (user) => {
      const isActive = Number(user?.STATUT) === 1
      const action = isActive ? "désactiver" : "activer"
      const actionCapitalized = isActive ? "Désactiver" : "Activer"

      confirmDialog({
         headerStyle: { backgroundColor: "#840410" },
         headerClassName: "text-white",
         header: `${actionCapitalized} l'utilisateur`,
         message: (
            <div className="d-flex flex-column align-items-center">
               <div className="font-bold text-center my-2">{user?.USER_NAME}</div>
               <div className="text-center">
                  Voulez-vous vraiment {action} le statut de cet utilisateur ?
               </div>
            </div>
         ),
         acceptClassName: isActive ? "p-button-danger" : "p-button-success",
         acceptLabel: "Oui",
         rejectLabel: "Non",
         accept: () => change_status_confirmed(user?.USER_ID, user?.STATUT),
      })
   }

   // ----- Actions -----
   const openAdd = () => {
      setDatadone(null)
      setShowAddUserModal(true)
   }

   const openEdit = (user) => {
      setDatadone(user)
      setShowAddUserModal(true)
   }

   const handlechangeProfil = (id) => {
      setVisibleinfodata(id)
      setVisibleinfo(true)
   }

   // Menu d'actions (un seul SlideMenu pour toute la table)
   const menuItems = [
      {
         template: () => (
            <a
               href="#"
               className="p-menuitem-link"
               onClick={(e) => {
                  e.preventDefault()
                  menu.current?.hide(e)
                  openEdit(inViewMenuItem)
               }}
            >
               <i className="pi pi-pencil" style={{ marginRight: "0.5rem" }}></i>
               <span className="p-menuitem-text">
                  {intl.formatMessage({ id: "liste.modifier" })}
               </span>
            </a>
         ),
      },
      {
         template: () => (
            <a
               href="#"
               className="p-menuitem-link text-danger"
               onClick={(e) => handleDeletePress(e, inViewMenuItem)}
            >
               <i className="pi pi-trash" style={{ marginRight: "0.5rem" }}></i>
               <span className="p-menuitem-text text-danger">
                  {intl.formatMessage({ id: "liste.supprimer" })}
               </span>
            </a>
         ),
      },
      {
         template: () => (
            <a
               href="#"
               className="p-menuitem-link"
               onClick={(e) => {
                  e.preventDefault()
                  menu.current?.hide(e)
                  handlechangeProfil(inViewMenuItem?.USER_ID)
               }}
            >
               <i className="pi pi-user-edit" style={{ marginRight: "0.5rem" }}></i>
               <span className="p-menuitem-text">Changer le profil</span>
            </a>
         ),
      },
   ]

   return (
      <>
         {globalLoading && <Loading />}
         <div className="px-4 py-3 main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h1 className="mb-3">Utilisateur</h1>
               <Button
                  icon="pi pi-plus"
                  size="small"
                  onClick={openAdd}
                  tooltip="Ajouter un utilisateur"
                  tooltipOptions={{ position: "bottom" }}
               />
            </div>

            <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
               <div className="d-flex align-items-center">
                  <div className="p-input-icon-left">
                     <i className="pi pi-search" />
                     <InputText
                        type="search"
                        placeholder={intl.formatMessage({ id: "liste.recherche" })}
                        className="p-inputtext-sm"
                        style={{ minWidth: 300 }}
                        onInput={(e) => {
                           const searchTerm = e.target.value
                           setlazyState((prev) => ({ ...prev, search: searchTerm, first: 0 }))
                        }}
                     />
                  </div>
               </div>
               <div className="selection-actions d-flex align-items-center">
                  <Button
                     disabled={loading}
                     onClick={(e) => {
                        e.preventDefault()
                        fetchmodele()
                     }}
                     type="button"
                     icon="pi pi-refresh"
                     rounded
                     tooltip={intl.formatMessage({ id: "EmployesListPage.refresh" })}
                     tooltipOptions={{ position: "bottom" }}
                  />
               </div>
            </div>

            <div className="content">
               <div className="shadow rounded mt-3 pr-1 bg-white">
                  <DataTable
                     lazy
                     dataKey="USER_ID"
                     value={utilisateur}
                     tableStyle={{ minWidth: "50rem", fontSize: 14 }}
                     paginator
                     rowsPerPageOptions={[5, 10, 25, 50]}
                     paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                     currentPageReportTemplate={`${intl.formatMessage({
                        id: "dashboard.PaginationListeAffichage",
                     })} ${intl.formatMessage({
                        id: "dashboard.PaginationListeDe",
                     })} {first} ${intl.formatMessage({
                        id: "dashboard.PaginationListeA",
                     })} {last} ${intl.formatMessage({
                        id: "dashboard.PaginationListeDans",
                     })} ${totalRecords} ${intl.formatMessage({
                        id: "dashboard.PaginationListeElement",
                     })} `}
                     emptyMessage={intl.formatMessage({ id: "dashboard.AucunElemntTrouve" })}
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
                     size="normal"
                  >
                     {/* Utilisateur + téléphone */}
                     <Column
                        field="USER_NAME"
                        header="Utilisateur"
                        frozen
                        body={(item) => {
                           const fullName = `${item?.employe?.NOM ?? ""} ${
                              item?.employe?.PRENOM ?? ""
                           }`.trim()
                           return (
                              <div className="d-flex align-items-center">
                                 <i
                                    className="pi pi-user mr-2"
                                    style={{ fontSize: "1.5rem" }}
                                 ></i>
                                 <div>
                                    <div className="font-bold">
                                       {fullName || item?.USER_NAME}
                                    </div>
                                    <div className="font-muted">
                                       <i
                                          className="pi pi-phone"
                                          style={{ fontSize: "0.7rem" }}
                                       ></i>{" "}
                                       <span style={{ fontSize: 12 }}>{item?.TELEPHONE}</span>
                                    </div>
                                 </div>
                              </div>
                           )
                        }}
                     />

                     

                     {/* Profil : "profile" avec un e */}
                     <Column
                        field="DESCRIPTION"
                        header="Profil"
                        sortable
                        body={(item) => <span>{item?.profile?.DESCRIPTION}</span>}
                     />

                     {/* Statut */}
                     <Column
                        field="STATUT"
                        header="Statut"
                        sortable
                        body={(item) => (
                           <UtilisateurSwitch
                              utilisateur={item}
                              onStatusChange={handleStatusChangeConfirmation}
                           />
                        )}
                     />

                     {/* Menu d'actions */}
                     <Column
                        header=""
                        alignFrozen="right"
                        frozen
                        body={(item) => (
                           <Button
                              rounded
                              severity="secondary"
                              text
                              aria-label="Menu"
                              size="small"
                              className="mx-1"
                              icon="pi pi-ellipsis-h"
                              onClick={(event) => {
                                 setInViewMenuItem(item)
                                 menu.current.toggle(event)
                              }}
                           />
                        )}
                     />
                  </DataTable>
               </div>
            </div>
         </div>

         <SlideMenu
            ref={menu}
            model={menuItems}
            popup
            viewportHeight={150}
            menuWidth={250}
         />

         <Outlet />

         {/* Ajout / modification */}
         <AddUserModal
            visible={showAddUserModal}
            setVisible={setShowAddUserModal}
            datadone={datadone}
            fetchmodele={fetchmodele}
         />

         {/* Changement de profil (une seule fois) */}
         <Uservalidation
            datadone={visibleinfodata}
            visible={visibleinfo}
            setVisible={setVisibleinfo}
            fetchmodele={fetchmodele}
         />
      </>
   )
}