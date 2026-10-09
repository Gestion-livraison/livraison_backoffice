import { Link, Outlet, useNavigate } from "react-router-dom"
import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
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
import { TabView, TabPanel } from "primereact/tabview"
import { Image } from "primereact/image"
import { InputSwitch } from "primereact/inputswitch"
import PropTypes from "prop-types"
import GestionEntreSortie from "./components/GestionEntreSortie"
import GestionentreSortieComponent from "./components/GestionentreSortieComponent"
import GestionSortieDocument from "./components/GestionSortieDocument"
import GestionEntresortieHistorique from "./components/GestionEntresortieHistorique"
import RetourVehicule from "./components/RetourVehicule"
import { Dialog } from "primereact/dialog"
import ValidationRetour from "./components/ValidationRetour"
import HistoriqueRetour from "./components/HistoriqueRetour"

export default function Gestion_entreSortie() {
   const intl = useIntl()
   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(1)
   const [utilisateur, setUtilisateur] = useState([])
   const [retour, setretour] = useState([])
   const [selectedItems, setSelectedItems] = useState(null)
   const menu = useRef(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [globalLoading, setGloabalLoading] = useState(false)
   const navigate = useNavigate()
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 3,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
      isValidated: "",
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })
   console.log(lazyState, "lazyState")
   Gestion_entreSortie.propTypes = {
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
         const baseurl = `/admin/entresortie/?`
         let url = baseurl
         const isValidatedFilter = lazyState.isValidated // supposons que lazyState contienne la clé isValidated
         if (isValidatedFilter !== undefined) {
            url += `IS_VALIDATED=${isValidatedFilter}&`
         }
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

   const fetchretour = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/retourvehicule/?`
         let url = baseurl
         const isValidatedFilter = lazyState.isValidated // supposons que lazyState contienne la clé isValidated
         if (isValidatedFilter !== undefined) {
            url += `IS_VALIDATED=${isValidatedFilter}&`
         }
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
         setretour(res.result.data)
         setTotalRecords(res.result.totalRecords)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])
   useEffect(() => {
      fetchretour()
   }, [])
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
               path: "gestionenteresortie",
               name: "Gestion des Entrées et Sorties",
            },
         ]),
      )
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [intl.locale, dispacth])
   useEffect(() => {
      document.title = `Gestion des Entrées et Sorties`
      fetchmodele()
   }, [intl.locale, lazyState, fetchmodele])
   const [visible, setVisible] = useState(false)
   const showModal = () => {
      setVisible(true)
   }
   const [datadone, setDatadone] = useState()
   const [datadone1, setDatadone1] = useState()
   
   const [visiblevalidation, setVisiblevalidation] = useState()
   const [visibleDocument, setVisibleDocument] = useState()
   const [visibleDocument1, setVisibleDocument1] = useState()
   const [visibleHistorique, setVisibleHistorique] = useState(false)
   const [visibleHistoriquedata, setVisibleHistoriquesdata] = useState()
    const [visibleHistorique1, setVisibleHistorique1] = useState(false)
   const [visibleHistoriquedata1, setVisibleHistoriquesdata1] = useState()
   const [signalementretour, setSignalementretour] = useState(false)
   const [signalementretourdata, setSignalementretourdata] = useState(false)
   const [visibleretour, setVisibleretour] = useState(false)
   const [visibleretourdata, setVisibleretourdata] = useState(false)

   const handleEdit = (id) => {
      setVisiblevalidation(true)
      setDatadone(id)
   }
   const handleDocument = (id) => {
      setVisibleDocument(true)
      setDatadone(id)
   }
   const handleDocument1 = (id) => {
      setVisibleDocument1(true)
      setDatadone1(id)
   }
   const handleHistorique = (id) => {
      setVisibleHistorique(true)
      setVisibleHistoriquesdata(id)
   }
   const handleHistorique1 = (id) => {
      setVisibleHistorique1(true)
      setVisibleHistoriquesdata1(id)
   }
   const handleSignalerRetour = (id) => {
      setSignalementretour(true)
      setSignalementretourdata(id)
   }
   const handleSignaledonne =(id)=>{
      setVisibleretourdata(id)
      setVisibleretour(!visibleretour)
   }
   const [activeIndex, setActiveIndex] = useState(0)
   return (
      <>
         {globalLoading && <Loading />}
         <TabView
            className=" mt-3 container-fluid"
            activeIndex={activeIndex}
            onTabChange={(e) => {
               setlazyState((prevState) => ({
                  ...prevState,
                  isValidated: e.index === 1 ? 1 : e.index === 2 ? 2 : "",
               }))
               setActiveIndex(e.index)
            }}
         >
            <TabPanel
               header={
                  <>
                     <span className="mr-2">Tous</span>
                  </>
               }
               leftIcon="pi pi-bars mr-2"
            >
               <div className="main_content">
                  <div className="d-flex align-items-center justify-content-between">
                     <h3 className="mb-3"></h3>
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
                           // onRowClick={(e) => {
                           //    navigate(`/chauffeur/detail/${e.data?.CHAUFFEUR_ID}`)
                           // }}
                           rowHover
                        >
                           <Column
                              field="PROPRIETAIRE"
                              header="Véhicule"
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
                                             src={item?.vehicule?.IMAGE_AVANT ? item?.vehicule?.IMAGE_AVANT : ""}
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.vehicule?.marques?.DESC_MARQUE}  ${item.vehicule?.modele?.DESC_MODELE}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-ticket ml-1" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                <span className="ml-1"> {`${item?.vehicule?.PLAQUE}  `}</span>
                                             </div>
                                          </div>
                                       </div>
                                       <style>{css}</style>
                                    </>
                                 )
                              }}
                           />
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
                                             src={
                                                item?.chauffeur?.PHOTO_PASSPORT ? item?.chauffeur?.PHOTO_PASSPORT : ""
                                             }
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.chauffeur?.NOM}  ${item.chauffeur?.PRENOM}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                {`${item?.chauffeur?.NUMERO_TELEPHONE}  `}
                                             </div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-envelop"></i>
                                                </span>
                                                {`${item?.chauffeur?.ADRESSE_MAIL}  `}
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
                              header="Auteur"
                              sortable
                              body={(item) => {
                                 return <span>{item?.AUTEUR_COURSE}</span>
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Destination"
                              sortable
                              body={(item) => {
                                 return <span>{item?.DESTINATION}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Images"
                              sortable
                              body={(item) => {
                                 return (
                                    <>
                                       <span
                                          onClick={() => {
                                             handleDocument(item)
                                          }}
                                       >
                                          <i className="pi pi-image text-warning" style={{ fontSize: "1.9rem" }}></i>
                                       </span>
                                    </>
                                 )
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Date course"
                              sortable
                              body={(item) => {
                                 return <span>{item?.DATE_COURSE}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Heure départ"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_DEPART}</span>
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Heure Retour"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_ESTIMATIVE_RETOUR}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Statut"
                              sortable
                              body={(item) => {
                                 if (item?.IS_VALIDATED === 1) {
                                    return (
                                       <span className="text-green-500">
                                          <i className="pi pi-check mr-1"></i>
                                       </span>
                                    )
                                 } else if (item?.IS_VALIDATED === 2) {
                                    return (
                                       <span className="text-red-500">
                                          <i className="pi pi-times mr-1"></i>
                                       </span>
                                    )
                                 } else {
                                    return (
                                       <span className="text-gray-500">
                                          <i className="pi pi-clock mr-1"></i>
                                       </span>
                                    )
                                 }
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Motif"
                              sortable
                              body={(item) => {
                                 return <span>{item?.COMMENTAIRE}</span>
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
                                                <span className="p-menuitem-text ">Validation</span>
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
                                                onClick={() => handleHistorique(inViewMenuItem?.ID_SORTIE)}
                                             >
                                                <svg
                                                   xmlns="http://www.w3.org/2000/svg"
                                                   width="16"
                                                   height="16"
                                                   fill="currentColor"
                                                   className="bi bi-clock-history"
                                                   viewBox="0 0 16 16"
                                                   style={{ marginRight: "0.5rem" }}
                                                >
                                                   <path d="M8 3.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" />
                                                   <path d="M8.515 5.485a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0V6H9a.5.5 0 0 1-.485-.515z" />
                                                   <path d="M8 7.5a.5.5 0 1 1 .5.5h2a.5.5 0 0 1 0 1H8.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 1 0v1.793l1.146-1.147a.5.5 0 0 1 .708.708l-2 2a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L8 7.793V7.5z" />
                                                   <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm0 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1z" />
                                                </svg>
                                                <span className="p-menuitem-text ">Historique</span>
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
                                                onClick={() => handleSignalerRetour(inViewMenuItem)}
                                             >
                                                <svg
                                                   xmlns="http://www.w3.org/2000/svg"
                                                   width="16"
                                                   height="16"
                                                   fill="currentColor"
                                                   className="bi bi-clock-history"
                                                   viewBox="0 0 16 16"
                                                   style={{ marginRight: "0.5rem" }}
                                                >
                                                   <path d="M8 3.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" />
                                                   <path d="M8.515 5.485a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0V6H9a.5.5 0 0 1-.485-.515z" />
                                                   <path d="M8 7.5a.5.5 0 1 1 .5.5h2a.5.5 0 0 1 0 1H8.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 1 0v1.793l1.146-1.147a.5.5 0 0 1 .708.708l-2 2a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L8 7.793V7.5z" />
                                                   <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm0 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1z" />
                                                </svg>
                                                <span className="p-menuitem-text ">Signaler le retour</span>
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
            </TabPanel>
            <TabPanel header="Validées" leftIcon="pi pi-check mr-2">
               <div className="main_content">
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
                           // onRowClick={(e) => {
                           //    navigate(`/chauffeur/detail/${e.data?.CHAUFFEUR_ID}`)
                           // }}
                           rowHover
                        >
                           <Column
                              field="PROPRIETAIRE"
                              header="Véhicule"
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
                                             src={item?.vehicule?.IMAGE_AVANT ? item?.vehicule?.IMAGE_AVANT : ""}
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.vehicule?.marques?.DESC_MARQUE}  ${item.vehicule?.modele?.DESC_MODELE}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-ticket ml-1" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                <span className="ml-1"> {`${item?.vehicule?.PLAQUE}  `}</span>
                                             </div>
                                          </div>
                                       </div>
                                       <style>{css}</style>
                                    </>
                                 )
                              }}
                           />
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
                                             src={
                                                item?.chauffeur?.PHOTO_PASSPORT ? item?.chauffeur?.PHOTO_PASSPORT : ""
                                             }
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.chauffeur?.NOM}  ${item.chauffeur?.PRENOM}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                {`${item?.chauffeur?.NUMERO_TELEPHONE}  `}
                                             </div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-envelop"></i>
                                                </span>
                                                {`${item?.chauffeur?.ADRESSE_MAIL}  `}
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
                              header="Auteur"
                              sortable
                              body={(item) => {
                                 return <span>{item?.AUTEUR_COURSE}</span>
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Destination"
                              sortable
                              body={(item) => {
                                 return <span>{item?.DESTINATION}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Images"
                              sortable
                              body={(item) => {
                                 return (
                                    <>
                                       <span
                                          onClick={() => {
                                             handleDocument(item)
                                          }}
                                       >
                                          <i className="pi pi-image text-warning" style={{ fontSize: "1.9rem" }}></i>
                                       </span>
                                    </>
                                 )
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Date course"
                              sortable
                              body={(item) => {
                                 return <span>{item?.DATE_COURSE}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Heure départ"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_DEPART}</span>
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Heure Retour"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_ESTIMATIVE_RETOUR}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Statut"
                              sortable
                              body={(item) => {
                                 if (item?.IS_VALIDATED === 1) {
                                    return (
                                       <span className="text-green-500">
                                          <i className="pi pi-check mr-1"></i>
                                       </span>
                                    )
                                 } else if (item?.IS_VALIDATED === 2) {
                                    return (
                                       <span className="text-red-500">
                                          <i className="pi pi-times mr-1"></i>
                                       </span>
                                    )
                                 } else {
                                    return (
                                       <span className="text-gray-500">
                                          <i className="pi pi-clock mr-1"></i>
                                       </span>
                                    )
                                 }
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Motif"
                              sortable
                              body={(item) => {
                                 return <span>{item?.COMMENTAIRE}</span>
                              }}
                           />
                        </DataTable>
                     </div>
                  </div>
               </div>
            </TabPanel>
            <TabPanel header="Rejetés" leftIcon="pi pi-trash mr-2">
               <div className="main_content">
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
                           // onRowClick={(e) => {
                           //    navigate(`/chauffeur/detail/${e.data?.CHAUFFEUR_ID}`)
                           // }}
                           rowHover
                        >
                           <Column
                              field="PROPRIETAIRE"
                              header="Véhicule"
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
                                             src={item?.vehicule?.IMAGE_AVANT ? item?.vehicule?.IMAGE_AVANT : ""}
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.vehicule?.marques?.DESC_MARQUE}  ${item.vehicule?.modele?.DESC_MODELE}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-ticket ml-1" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                <span className="ml-1"> {`${item?.vehicule?.PLAQUE}  `}</span>
                                             </div>
                                          </div>
                                       </div>
                                       <style>{css}</style>
                                    </>
                                 )
                              }}
                           />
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
                                             src={
                                                item?.chauffeur?.PHOTO_PASSPORT ? item?.chauffeur?.PHOTO_PASSPORT : ""
                                             }
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.chauffeur?.NOM}  ${item.chauffeur?.PRENOM}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                {`${item?.chauffeur?.NUMERO_TELEPHONE}  `}
                                             </div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-envelop"></i>
                                                </span>
                                                {`${item?.chauffeur?.ADRESSE_MAIL}  `}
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
                              header="Auteur"
                              sortable
                              body={(item) => {
                                 return <span>{item?.AUTEUR_COURSE}</span>
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Destination"
                              sortable
                              body={(item) => {
                                 return <span>{item?.DESTINATION}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Images"
                              sortable
                              body={(item) => {
                                 return (
                                    <>
                                       <span
                                          onClick={() => {
                                             handleDocument(item)
                                          }}
                                       >
                                          <i className="pi pi-image text-warning" style={{ fontSize: "1.9rem" }}></i>
                                       </span>
                                    </>
                                 )
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Date course"
                              sortable
                              body={(item) => {
                                 return <span>{item?.DATE_COURSE}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Heure départ"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_DEPART}</span>
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Heure Retour"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_ESTIMATIVE_RETOUR}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Statut"
                              sortable
                              body={(item) => {
                                 if (item?.IS_VALIDATED === 1) {
                                    return (
                                       <span className="text-green-500">
                                          <i className="pi pi-check mr-1"></i>
                                       </span>
                                    )
                                 } else if (item?.IS_VALIDATED === 2) {
                                    return (
                                       <span className="text-red-500">
                                          <i className="pi pi-times mr-1"></i>
                                       </span>
                                    )
                                 } else {
                                    return (
                                       <span className="text-gray-500">
                                          <i className="pi pi-clock mr-1"></i>
                                       </span>
                                    )
                                 }
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Motif"
                              sortable
                              body={(item) => {
                                 return <span>{item?.COMMENTAIRE}</span>
                              }}
                           />
                        </DataTable>
                     </div>
                  </div>
               </div>
            </TabPanel>
            <TabPanel header="Retour" leftIcon="pi pi-clock mr-2">
               <div className="main_content">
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
                           value={retour}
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
                           // onRowClick={(e) => {
                           //    navigate(`/chauffeur/detail/${e.data?.CHAUFFEUR_ID}`)
                           // }}
                           rowHover
                        >
                           <Column
                              field="PROPRIETAIRE"
                              header="Véhicule"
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
                                             src={item?.vehicule?.IMAGE_AVANT ? item?.vehicule?.IMAGE_AVANT : ""}
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.vehicule?.marques?.DESC_MARQUE}  ${item.vehicule?.modele?.DESC_MODELE}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-ticket ml-1" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                <span className="ml-1"> {`${item?.vehicule?.PLAQUE}  `}</span>
                                             </div>
                                          </div>
                                       </div>
                                       <style>{css}</style>
                                    </>
                                 )
                              }}
                           />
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
                                             src={
                                                item?.chauffeur?.PHOTO_PASSPORT ? item?.chauffeur?.PHOTO_PASSPORT : ""
                                             }
                                             alt="Image"
                                             className="rounded-5"
                                             imageClassName="rounded-5 object-fit-cover"
                                             imageStyle={{ width: "50px", height: "50px" }}
                                             style={{ width: "50px", height: "50px" }}
                                             preview
                                          />
                                          <div className="ml-2">
                                             <div className="font-bold">{`${item.chauffeur?.NOM}  ${item.chauffeur?.PRENOM}  `}</div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                                </span>
                                                {`${item?.chauffeur?.NUMERO_TELEPHONE}  `}
                                             </div>
                                             <div className="font-muted">
                                                <span>
                                                   <i className="pi pi-envelop"></i>
                                                </span>
                                                {`${item?.chauffeur?.ADRESSE_MAIL}  `}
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
                              header="Images"
                              sortable
                              body={(item) => {
                                 return (
                                    <>
                                       <span
                                          onClick={() => {
                                             handleDocument1(item)
                                          }}
                                       >
                                          <i className="pi pi-image text-warning" style={{ fontSize: "1.9rem" }}></i>
                                       </span>
                                    </>
                                 )
                              }}
                           />

                           <Column
                              field="DESCRIPTION"
                              header="Heure Retour"
                              sortable
                              body={(item) => {
                                 return <span>{item?.HEURE_RETOUR}</span>
                              }}
                           />
                           <Column
                              field="DESCRIPTION"
                              header="Statut"
                              sortable
                              body={(item) => {
                                 if (item?.IS_VALIDATED === 1) {
                                    return (
                                       <span className="text-green-500">
                                          <i className="pi pi-check mr-1"></i>
                                       </span>
                                    )
                                 } else if (item?.IS_VALIDATED === 2) {
                                    return (
                                       <span className="text-red-500">
                                          <i className="pi pi-times mr-1"></i>
                                       </span>
                                    )
                                 } else {
                                    return (
                                       <span className="text-gray-500">
                                          <i className="pi pi-clock mr-1"></i>
                                       </span>
                                    )
                                 }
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
                                             <a
                                                href="#"
                                                className="p-menuitem-link "
                                                onClick={() => handleSignaledonne(inViewMenuItem)}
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
                                                <span className="p-menuitem-text ">Validation</span>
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
                                                onClick={() => handleHistorique1(inViewMenuItem?.ID_RETOUR)}
                                             >
                                                <svg
                                                   xmlns="http://www.w3.org/2000/svg"
                                                   width="16"
                                                   height="16"
                                                   fill="currentColor"
                                                   className="bi bi-clock-history"
                                                   viewBox="0 0 16 16"
                                                   style={{ marginRight: "0.5rem" }}
                                                >
                                                   <path d="M8 3.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" />
                                                   <path d="M8.515 5.485a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0V6H9a.5.5 0 0 1-.485-.515z" />
                                                   <path d="M8 7.5a.5.5 0 1 1 .5.5h2a.5.5 0 0 1 0 1H8.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 1 0v1.793l1.146-1.147a.5.5 0 0 1 .708.708l-2 2a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L8 7.793V7.5z" />
                                                   <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm0 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1z" />
                                                </svg>
                                                <span className="p-menuitem-text ">Historique</span>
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
            </TabPanel>
         </TabView>
         <GestionEntreSortie visible={visible} setVisible={setVisible} fetchmodele={fetchmodele} />
         <GestionentreSortieComponent
            visible={visiblevalidation}
            setVisible={setVisiblevalidation}
            fetchmodele={fetchmodele}
            datadone={datadone}
         />
         <GestionSortieDocument
            visible={visibleDocument}
            setVisible={setVisibleDocument}
            fetchmodele={fetchmodele}
            datadone={datadone}
         />
         <GestionEntresortieHistorique
            visible={visibleHistorique}
            setVisible={setVisibleHistorique}
            fetchmodele={fetchmodele}
            datadone={visibleHistoriquedata}
         />
         <HistoriqueRetour
            visible={visibleHistorique1}
            setVisible={setVisibleHistorique1}
            fetchmodele={fetchmodele}
            datadone={visibleHistoriquedata1}
         />
         <RetourVehicule
            visible={signalementretour}
            setVisible={setSignalementretour}
            fetchmodele={fetchmodele}
            datadone={signalementretourdata}
         />
         <ValidationRetour
         visible={visibleretour}
         setVisible={setVisibleretour}
         fetchmodele={fetchmodele}
         datadone={visibleretourdata}
         />
         <Dialog
            visible={visibleDocument1}
            onHide={() => setVisibleDocument1(false)}
            header="état Actuel du véhicule"
            style={{ width: "35vw" }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            maximizable
            footerClassName="flex justify-end"
         >
            <div className="d-flex  mt-4 flex-wrap justify-content-center align-items-center gap-2">
               {[datadone1?.PHOTO_CARBURANT_RETOUR, datadone1?.PHOTO_KILOMETRAGE_RETOUR].map((src, index) => (
                  <div key={index}>
                     <Image src={src} imageStyle={{ width: "150px", height: "150px" }} preview />
                  </div>
               ))}
            </div>
         </Dialog>
         <Outlet />
      </>
   )
}
