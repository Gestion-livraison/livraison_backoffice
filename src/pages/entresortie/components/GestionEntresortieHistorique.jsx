import { Link, Outlet, useNavigate } from "react-router-dom"
import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import { setBreadCrumbItemsAction, setToastAction } from "../../../store/actions/appActions"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import fetchApi from "../../../helpers/fetchApi"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { SlideMenu } from "primereact/slidemenu"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import Loading from "../../../components/app/Loading"
import { useIntl } from "react-intl"
import { TabView, TabPanel } from "primereact/tabview"
import { Image } from "primereact/image"
import { InputSwitch } from "primereact/inputswitch"
import PropTypes from "prop-types"
import { Dialog } from "primereact/dialog"

export default function GestionEntresortieHistorique({visible, setVisible, datadone}) {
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
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 5,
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
   

console.log(datadone,'yes')
   const fetchmodele = useCallback(async () => {
         try {
            setLoading(true)
            const baseurl = `/admin/historiqueSortie/byid/${datadone}`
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
      }, [lazyState,datadone])
   
   GestionEntresortieHistorique.propTypes = {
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
   
   /**pour ajouter les details */
   const [visiblevalidation, setVisiblevalidation] = useState()
   const [visibleDocument, setVisibleDocument] = useState()

  
   return (
      <>
         {globalLoading && <Loading />}
        <Dialog
            header="Historique des entrées et sorties"
            visible={visible}
            onHide={() => setVisible(false)}
            style={{ width: "70vw" }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            maximizable
        >
         <div className="main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h3 className="mb-3"></h3>
               
            </div>
            <div className="shadow my-2 bg-white  rounded d-flex align-items-center justify-content-between">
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
                    //  loading={loading}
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
                                       src={item?.sortieVehicule?.vehicule?.IMAGE_AVANT ? item?.sortieVehicule?.vehicule?.IMAGE_AVANT : ""}
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="font-bold">{`${item.sortieVehicule?.vehicule?.marques?.DESC_MARQUE}  ${item.sortieVehicule?.vehicule?.modele?.DESC_MODELE}  `}</div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-ticket ml-1" style={{ fontSize: "0.8rem" }}></i>
                                          </span>
                                          <span className="ml-1"> {`${item?.sortieVehicule?.vehicule?.PLAQUE}  `}</span>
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
                                       src={item?.sortieVehicule?.chauffeur?.PHOTO_PASSPORT ? item?.sortieVehicule?.chauffeur?.PHOTO_PASSPORT : ""}
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="font-bold">{`${item?.sortieVehicule?.chauffeur?.NOM}  ${item?.sortieVehicule?.chauffeur?.PRENOM}  `}</div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-phone" style={{ fontSize: "0.8rem" }}></i>
                                          </span>
                                          {`${item?.sortieVehicule?.chauffeur?.NUMERO_TELEPHONE}  `}
                                       </div>
                                       <div className="font-muted">
                                          <span>
                                             <i className="pi pi-envelop"></i>
                                          </span>
                                          {`${item?.sortieVehicule?.chauffeur?.ADRESSE_MAIL}  `}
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
                           return <span>{item?.sortieVehicule?.AUTEUR_COURSE}</span>
                        }}
                     />

                     <Column
                        field="DESCRIPTION"
                        header="Destination"
                        sortable
                        body={(item) => {
                           return <span>{item?.sortieVehicule?.DESTINATION}</span>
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
         </Dialog>
      </>
   )
}
