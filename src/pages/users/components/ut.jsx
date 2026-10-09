import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom"
import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import fetchApi from "../../helpers/fetchApi"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { SlideMenu } from "primereact/slidemenu"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import Loading from "../../components/app/Loading"
import { userSelector } from "../../store/selectors/userSelector"
// import Shift_vehiculeComponent from "./components/Shift_vehiculeComponent";
import { useIntl } from "react-intl"
import { Image } from "primereact/image"
import { InputSwitch } from "primereact/inputswitch"
import Uservalidation from "./components/Uservalidation"
import AddUserModal from './components/AddUserModal'

export default function UtilisateursListpage() {
   const intl = useIntl()
   const [isVisible, setIsVisible] = useState(false)
   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(1)
   const [utilisateur, setUtilisateur] = useState([])
   const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />
   const paginatorRight = <Button type="button" icon="pi pi-download" text />
   const [selectedItems, setSelectedItems] = useState(null)
   const menu = useRef(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [globalLoading, setGloabalLoading] = useState(false)
   const [showAddUserModal, setShowAddUserModal] = useState(false)

   // console.log('utilisateur',utilisateur)

   const navigate = useNavigate()

   const [permissions, setPermissions] = useState(false)
   const [persmissiondata, setPersmissiondata] = useState(null)
   // const user = useSelector(userSelector)
   // console.log('user',user)

   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
      // user: user?.PROFIL_ID,
      filters: {
         name: { value: "", matchMode: "contains" },
         
      },
   })

   const dispacth = useDispatch()
   const handleVisibility = (e) => {
      setIsVisible(!isVisible)
   }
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
         setSelectedItems(utilisateur)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }

   const deleteItems = async (SHIFT_ID) => {
      try {
         setGloabalLoading(true)
         const form = new FormData()
         form.append("ids", JSON.stringify(SHIFT_ID))
         const res = await fetchApi("/admin/utilisateur/delete3/", {
            method: "POST",
            body: form,
         })
         dispacth(
            setToastAction({
               severity: "success",
               summary: `${intl.formatMessage({
                  id: "utilisateurs.utlisateurSupprimer",
               })}`,
               detail: `${intl.formatMessage({
                  id: "utilisateurs.utlisateurSupprimerDetail",
               })}`,
               life: 3000,
            }),
         )

         fetchmodele()

         setSelectAll(false)
         setSelectedItems(null)
      } catch (error) {
         console.log(error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: `${intl.formatMessage({ id: "erreursyteme" })}`,
               detail: `${intl.formatMessage({ id: "erreursytemeRessayer" })}`,
               life: 3000,
            }),
         )
      } finally {
         setGloabalLoading(false)
      }
   }

   const handleDeletePress = (e, USER_ID) => {
      e.preventDefault()
      e.stopPropagation()
      confirmDialog({
         headerStyle: {
            // backgroundImage: `url("/images/wasilibackground-04.jpg")`,
            // backgroundSize: "cover",
            backgroundColor: "#840410",
         },
         headerClassName: "text-white",
         header: `${intl.formatMessage({ id: "liste.supprimer" })}?`,
         message: (
            <div className="d-flex flex-column align-items-center">
               {inViewMenuItem ? (
                  <>
                     <div className="font-bold text-center my-2">{inViewMenuItem?.HEURE_DEBUT}</div>
                     <div className="text-center">{intl.formatMessage({ id: "utilisateurs.modalSupprimer" })}</div>
                  </>
               ) : (
                  <>
                     {/* <div className="text-muted">
                {selectedItems ? selectedItems.length : "0"} {intl.formatMessage({ id: "liste.selectionner" })}
                {selectedItems?.length > 1 && "s"}
              </div>
              <div className="text-center">
                {intl.formatMessage({ id: "utilisateurs.deletemore" })}
              </div> */}
                  </>
               )}
            </div>
         ),
         acceptClassName: "p-button-danger",
         acceptLabel: `${intl.formatMessage({ id: "utilisateurs.oui" })}`,
         rejectLabel: `${intl.formatMessage({ id: "utilisateurs.non" })}`,
         accept: () => {
            deleteItems(USER_ID)
         },
      })
   }
   const fetchmodele = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/utilisateur/?`
         var url = baseurl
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
         // console.log('res',res.result.data)
         setTotalRecords(res.result.totalRecords)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])

   useEffect(() => {
      dispacth(setBreadCrumbItemsAction([]))
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [])

   useEffect(() => {
      dispacth(
         setBreadCrumbItemsAction([
            {
               path: "utilisateur",
               name: "Utilisateur",
            },
         ]),
      )
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [intl.locale])

   useEffect(() => {
      document.title = `Utilisateur`
      fetchmodele()
   }, [intl.locale, lazyState])

   const [visible, setVisible] = useState(false)
   const showModal = () => {
      setVisible(true)
   }
   const [datadone, setDatadone] = useState()
   const showModal2 = (id) => {
      setVisible(true)
      setDatadone(id)
   }

//    const change_status = async (e, USER_ID) => {
//    try {
//       setGloabalLoading(true)
//       console.log('USER_ID',USER_ID)
//       await fetchApi(`/admin/utilisateur/change_status/${USER_ID}`, {
//          method: "PUT",
//       })
//       fetchmodele()
//    } catch (error) {
//       console.log(error)
//    } finally {
//       setGloabalLoading(false)
      
//       if (e && menu.current) {
//          menu.current.hide(e)
//       }
//    }
// }

 const UtilisateurSwitch = ({ utilisateur, onStatusChange }) => {
   const [checked, setChecked] = useState(false)
   
   useEffect(() => {
      if (utilisateur?.IS_ACTIF == 1) {
         setChecked(true)
      } else {
         setChecked(false)
      }
   }, [utilisateur])
   
   return (
      <InputSwitch
         checked={checked}
         onChange={(e) => {
            e.preventDefault()
            e.stopPropagation()
            // Appeler la fonction de confirmation au lieu de changer directement
            onStatusChange(utilisateur)
         }}
      />
   )
}
   const [visibleinfo,setVisibleinfo]=useState(false)
   const [visibleinfodata,setVisibleinfodata]=useState()
 const handlechangeProfil=(id)=>{
   
   setVisibleinfodata(id)
   setVisibleinfo(true)
 }

 const change_status_confirmed = async (USER_ID, currentStatus) => {
   try {
      setGloabalLoading(true)
      // console.log('change_status_confirmed',currentStatus)
      await fetchApi(`/admin/utilisateur/change_status/${USER_ID}`, {
         method: "PUT",
      })
      fetchmodele()
      
      // Message de succès
      dispacth(
         setToastAction({
            severity: "success",
            summary: "Statut modifié",
            detail: currentStatus === 1 ? "Utilisateur désactivé avec succès" : "Utilisateur activé avec succès",
            life: 3000,
         }),
      )
   } catch (error) {
      console.log(error)
      dispacth(
         setToastAction({
            severity: "error",
            summary: `${intl.formatMessage({ id: "erreursyteme" })}`,
            detail: `${intl.formatMessage({ id: "erreursytemeRessayer" })}`,
            life: 3000,
         }),
      )
   } finally {
      setGloabalLoading(false)
   }
}
 const handleStatusChangeConfirmation = (utilisateur) => {
   const isActive = utilisateur?.IS_ACTIF === 1
   const action = isActive ? "désactiver" : "activer"
   const actionCapitalized = isActive ? "Désactiver" : "Activer"
   
   confirmDialog({
      headerStyle: {
         backgroundColor: "#840410",
      },
      headerClassName: "text-white",
      header: `${actionCapitalized} l'utilisateur`,
      message: (
         <div className="d-flex flex-column align-items-center">
            <div className="font-bold text-center my-2">{utilisateur?.EMAIL}</div>
            <div className="text-center">
               Voulez-vous vraiment {action} le statut de cet utilisateur ?
            </div>
         </div>
      ),
      acceptClassName: isActive ? "p-button-danger" : "p-button-success",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
         change_status_confirmed(utilisateur?.USER_ID, utilisateur?.IS_ACTIF)
      },
   })
}
   return (
      <>
         {globalLoading && <Loading />}
         <div className="px-4 py-3 main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h1 className="mb-3">Utilisateur </h1>
               <Button
                  icon="pi pi-plus"
                  size="small"
                    onClick={() => {
                     setShowAddUserModal(true) 
                  }}
                  tooltip="Ajouter un utilisateur"
                  tooltipOptions={{ position: "bottom" }}
               />
            </div>
            <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
               <div className="d-flex  align-items-center">
                  <div className="p-input-icon-left">
                     <i className="pi pi-search" />
                     <InputText
                        type="search"
                        placeholder={intl.formatMessage({ id: "liste.recherche" })}
                        className="p-inputtext-sm"
                        style={{ minWidth: 300 }}
                        // onInput={(e) =>
                        //   setlazyState((s) => ({ ...s, search: e.target.value }))
                        // }
                        onInput={(e) => {
                           const searchTerm = e.target.value
                           setlazyState((prevState) => ({
                              ...prevState,
                              search: searchTerm,
                           }))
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
                     icon={(options) => {
                        return (
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="currentColor"
                              className="bi bi-arrow-repeat"
                              viewBox="0 0 16 16"
                              {...options.iconProps}
                           >
                              <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z" />
                              <path
                                 fillRule="evenodd"
                                 d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z"
                              />
                           </svg>
                        )
                     }}
                     rounded
                     data-pr-tooltip={intl.formatMessage({
                        id: "EmployesListPage.refresh",
                     })}
                     tooltip
                     tooltipOptions={{ position: "bottom" }}
                  />
               </div>
            </div>
            <div className="content">
               <div className="shadow rounded mt-3 pr-1 bg-white">
                  <DataTable
                     lazy
                     value={utilisateur}
                     tableStyle={{ minWidth: "50rem", fontSize: 14 }}
                     className=""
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
                     emptyMessage={intl.formatMessage({
                        id: "dashboard.AucunElemntTrouve",
                     })}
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
                     <Column
                        field="PHOTO"
                        header="Image"
                        frozen
                        headerStyle={{ width: "3rem" }}
                        body={(item) => {
                           const css = `
                                                                                                                    .round-indicator .p-image-preview-indicator {
                                                                                                                          border-radius: 50%                                                                }`
                           return (
                              <>
                                 <div className="d-flex round-indicator">
                                    <Image
                                       src={item?.PHOTO}
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="font-bold">
                                          {item?.NOM}
                                          {item?.PRENOM}
                                       </div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-phone" style={{ fontSize: "0.7rem" }}></i>
                                          </span>{" "}
                                          <span style={{ fontSize: 12 }}>
                                              {item?.TELEPHONE}
                                          </span>
                                       </div>
                                    </div>
                                    
                                 </div>
                                 <style>{css}</style>
                              </>
                           )
                        }}
                     />
                     <Column
                        field="EMAIL"
                        header="Email"
                        sortable
                        body={(item) => {
                           return <span>{item?.EMAIL}</span>
                        }}
                     />
                     <Column
                        field="DESCRIPTION"
                        header="Profil"
                        sortable
                        body={(item) => {
                           return <span>{item?.profil?.DESCRIPTION}</span>
                        }}
                     />
                     <Column
                        field="IS_ACTIF"
                        header="Statut"
                        sortable
                        body={(item) => {
                        return (
                           <UtilisateurSwitch 
                              utilisateur={item} 
                              onStatusChange={handleStatusChangeConfirmation}
                           />
                        )
                     }}
                     />

                     <Column
                        field=""
                        header=""
                        alignFrozen="right"
                        frozen
                        body={(item) => {
                           const items = [
                              {
                                 template: () => {
                                    return (
                                       <Link
                                          // to={`/utilisateur/edit/${inViewMenuItem?.SHIFT_ID}`}
                                          className="p-menuitem-link"
                                          onClick={() => {
                                             showModal2(inViewMenuItem)
                                          }}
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
                                          <span className="p-menuitem-text">
                                             {intl.formatMessage({ id: "liste.modifier" })}
                                          </span>
                                       </Link>
                                    )
                                 },
                              },
                              {
                                 template: () => {
                                    return (
                                       <a
                                          href="#"
                                          className="p-menuitem-link text-danger"
                                          onClick={(e) => handleDeletePress(e, [inViewMenuItem.USER_ID])}
                                       >
                                          <svg
                                             xmlns="http://www.w3.org/2000/svg"
                                             width="16"
                                             height="16"
                                             fill="currentColor"
                                             className="bi bi-trash"
                                             viewBox="0 0 16 16"
                                             style={{ marginRight: "0.5rem" }}
                                          >
                                             <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z" />
                                             <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1ZM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118ZM2.5 3h11V2h-11v1Z" />
                                          </svg>
                                          <span className="p-menuitem-text text-danger">
                                             {intl.formatMessage({ id: "liste.supprimer" })}
                                          </span>
                                       </a>
                                    )
                                 },
                              },
                              {
                                 template: () => {
                                    return (
                                       <a
                                          href="#"
                                          className="p-menuitem-link "
                                          onClick={(e) => handlechangeProfil(inViewMenuItem.USER_ID)}
                                       >
                                          <i className="pi pi-user-edit"></i>
                                          <span className="p-menuitem-text ml-1">
                                             Changer le profil
                                          </span>
                                       </a>
                                    )
                                 },
                              },
                           ]
                           return (
                              <>
                                 <SlideMenu
                                    ref={menu}
                                    model={items}
                                    popup
                                    viewportHeight={150}
                                    menuWidth={250}
                                    onHide={() => {
                                       setInViewMenuItem(null)
                                    }}
                                 />
                                 <Button
                                    rounded
                                    severity="secondary"
                                    text
                                    aria-label="Menu"
                                    size="small"
                                    className="mx-1"
                                    onClick={(event) => {
                                       setInViewMenuItem(item)
                                       setPersmissiondata(item?.SHIFT_ID)
                                       menu.current.toggle(event)
                                    }}
                                 >
                                    <svg
                                       xmlns="http://www.w3.org/2000/svg"
                                       width="16"
                                       height="16"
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
         <Outlet />
         {/* Modal d'ajout d'utilisateur */}
      <AddUserModal
         visible={showAddUserModal}
         setVisible={setShowAddUserModal}
         fetchmodele={fetchmodele}
      />

      {/* Votre modal Uservalidation existant */}
      <Uservalidation 
         datadone={visibleinfodata} 
         visible={visibleinfo} 
         setVisible={setVisibleinfo} 
         fetchmodele={fetchmodele} 
      />

         <Uservalidation datadone={visibleinfodata} visible={visibleinfo} setVisible={setVisibleinfo} fetchmodele={fetchmodele} /> 
      </>
   )
}
