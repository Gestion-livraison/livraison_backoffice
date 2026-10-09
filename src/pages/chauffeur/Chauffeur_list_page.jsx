import { Link, Outlet, useNavigate } from "react-router-dom"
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
import { useIntl } from "react-intl"
import ChauffeurComponent from "./components/ChauffeurComponent"
import { Image } from "primereact/image"
import { InputSwitch } from "primereact/inputswitch"
import PropTypes from "prop-types"
import { userSelector } from "../../store/selectors/userSelector"
export default function Chauffeur_list_page() {
   const intl = useIntl()
   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(1)
   const [utilisateur, setUtilisateur] = useState([])
   const [selectedItems, setSelectedItems] = useState(null)
   const menu = useRef(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [globalLoading, setGloabalLoading] = useState(false)
   const navigate = useNavigate()
   const user= useSelector(userSelector)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
       user:user?.PROPRIETAIRE_ID,
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })
   Chauffeur_list_page.propTypes = {
      utilisateur: PropTypes.shape({
         IS_ACTIVE: PropTypes.bool.isRequired,
         CHAUVEUR_ID: PropTypes.string.isRequired,
      }).isRequired,
      change_status: PropTypes.func.isRequired,
   }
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
         setSelectedItems(utilisateur)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }
   const deleteItems = async (CHAUFFEUR_ID) => {
      try {
         setGloabalLoading(true)
         const form = new FormData()
         form.append("ids", JSON.stringify(CHAUFFEUR_ID))
         await fetchApi("/admin/chauffeur/delete/", {
            method: "POST",
            body: form,
         })
         navigate("/chauffeur")
         dispacth(
            setToastAction({
               severity: "success",
               summary: "Suppression effectuée",
               detail: "Suppression effectuée avec succès",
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
   const handleDeletePress = (e, CHAUFFEUR_ID) => {
      e.preventDefault()
      e.stopPropagation()
      confirmDialog({
         headerStyle: {
            // backgroundImage: `url("/images/wasilibackground-04.jpg")`,
            // backgroundSize: "cover",
            backgroundColor: "#134f72cb",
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
                  <></>
               )}
            </div>
         ),
         acceptClassName: "p-button-danger",
         acceptLabel: `${intl.formatMessage({ id: "utilisateurs.oui" })}`,
         rejectLabel: `${intl.formatMessage({ id: "utilisateurs.non" })}`,
         accept: () => {
            deleteItems(CHAUFFEUR_ID)
         },
      })
   }
   const fetchmodele = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/chauffeur/?`
         let url = baseurl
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
      dispacth(setBreadCrumbItemsAction([]))
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [dispacth])

   useEffect(() => {
      dispacth(
         setBreadCrumbItemsAction([
            {
               path: "chauffeur",
               name: "Chauffeur ",
            },
         ]),
      )
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [intl.locale, dispacth])
   useEffect(() => {
      document.title = `Chauffeur`
      fetchmodele()
   }, [intl.locale, lazyState, fetchmodele])
   const [visible, setVisible] = useState(false)
   const showModal = () => {
      setVisible(true)
   }
   const [datadone, setDatadone] = useState()
   const showModal2 = (id) => {
      setVisible(true)
      setDatadone(id)
   }
   const change_status = async (e, CHAUFFEUR_ID) => {
      try {
         setGloabalLoading(true)
         await fetchApi(`/admin/chauffeur/change_status/${CHAUFFEUR_ID}`, {
            method: "PUT",
         })
         // fetchutilisateur(lazyState,profilselect);
         fetchmodele()
      } catch (error) {
         console.log(error)
      } finally {
         setGloabalLoading(false)
         menu.current.hide(e)
      }
   }
   const UtilisateurSwitch = ({ utilisateur, change_status }) => {
      const [checked, setChecked] = useState(false)
      useEffect(() => {
         if (utilisateur?.IS_ACTIVE == 1) {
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
               setChecked(e.value)
               change_status(null, utilisateur?.CHAUFFEUR_ID)
            }}
         />
      )
   }

   /**pour ajouter les details */
   const handleEdit = (id) => {
      setVisible(true)
      setDatadone(id)
   }
   return (
      <>
         {globalLoading && <Loading />}
         <div className="px-4 py-3 main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h1 className="mb-3">Chauffeur</h1>
               <Button
                  icon="pi pi-plus"
                  size="small"
                  onClick={() => {
                     showModal()
                  }}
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
                     tableStyle={{ minWidth: "50rem", fontSize: 14, cursor: "pointer" }}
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
                     onRowClick={(e) => {
                        navigate(`/chauffeur/detail/${e.data?.CHAUFFEUR_ID}`)
                     }}
                     rowHover
                  >
                     {/* <Column
                selectionMode="multiple"
                frozen
                headerStyle={{ width: "3rem" }}
              /> */}

                     <Column
                        field="PROPRIETAIRE"
                        header="Chauffeur"
                        frozen
                        headerStyle={{ width: "3rem" }}
                        body={(item) => {
                           const css = `
                                                                                    .round-indicator .p-image-preview-indicator {
                                                                                              border-radius: 50%
                                                          }`
                           return (
                              <>
                                 <div className="d-flex round-indicator">
                                    <Image
                                       src={item?.PHOTO_PASSPORT ? item?.PHOTO_PASSPORT : ""}
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "40px", height: "40px" }}
                                       style={{ width: "40px", height: "40px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="font-bold">{`${item.NOM}  ${item.PRENOM}  `}</div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                          </span>
                                          {`${item?.NUMERO_TELEPHONE}  `}
                                       </div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-envelop"></i>
                                          </span>
                                          {`${item?.ADRESSE_MAIL}  `}
                                       </div>
                                    </div>
                                 </div>
                                 <style>{css}</style>
                              </>
                           )
                        }}
                     />

                     <Column
                        field="DESCRIPTION"
                        header="Adresse physique"
                        sortable
                        body={(item) => {
                           return <span>{item?.ADRESSE_PHYSIQUE}</span>
                        }}
                     />

                     <Column
                        field="DESCRIPTION"
                        header="Genre"
                        sortable
                        body={(item) => {
                           return <span>{item?.GENRE_ID === 1 ? "Homme" : "Femme"}</span>
                        }}
                     />
                     {/* <Column
                        field="PROPRIETAIRE"
                        header="Chauffeur"
                        frozen
                        headerStyle={{ width: "3rem" }}
                        body={(item) => {
                           const css = `
                                                                                    .round-indicator .p-image-preview-indicator {
                                                                                              border-radius: 50%
                                                          }`
                           return (
                              <>
                                 <div className="d-flex round-indicator">
                                    <Image
                                       src={ item?.proprietaire?.PHOTO_PASSPORT || item?.proprietaire?.LOGO }
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "40px", height: "40px" }}
                                       style={{ width: "40px", height: "40px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="font-bold">{`${item.proprietaire?.NOM_PROPRIETAIRE}  ${item.proprietaire?.PRENOM_PROPRIETAIRE}  `}</div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                          </span>
                                          {`${item?.proprietaire?.TELEPHONE}  `}
                                       </div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-envelop"></i>
                                          </span>
                                          {`${item?.proprietaire?.EMAIL}  `}
                                       </div>
                                    </div>
                                 </div>
                                 <style>{css}</style>
                              </>
                           )
                        }}
                     /> */}
                     <Column
                        field="DESCRIPTION"
                        header="Localité"
                        sortable
                        body={(item) => {
                           return (
                              <span>
                                 {item?.provinceproprio?.PROVINCE_NAME}/{item?.communeproprio?.COMMUNE_NAME}/
                                 {item?.collineproprio?.COLLINE_NAME}/{item?.zoneeproprio?.ZONE_NAME}
                              </span>
                           )
                        }}
                     />

                     <Column
                        field="DESCRIPTION"
                        header="Statut"
                        sortable
                        body={(item) => {
                           return (
                              <>
                                 <UtilisateurSwitch utilisateur={item} change_status={change_status} />
                              </>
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
                                          to={`/chauffeur/detail/${inViewMenuItem?.CHAUFFEUR_ID}`}
                                          className="p-menuitem-link"
                                          onClick={() => {
                                             showModal2(inViewMenuItem)
                                          }}
                                       >
                                          <i className="pi pi-eye"></i>
                                          <span className="p-menuitem-text ml-1">Détail</span>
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
                                          onClick={(e) => handleDeletePress(e, [inViewMenuItem.CHAUFFEUR_ID])}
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
                                          onClick={() => handleEdit(inViewMenuItem)}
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
                                          <span className="p-menuitem-text ">Modifier</span>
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

         <ChauffeurComponent datadone={datadone} visible={visible} setVisible={setVisible} fetchmodele={fetchmodele} />
      </>
   )
}
