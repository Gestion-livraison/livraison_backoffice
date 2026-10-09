import React, { useRef, useState, useCallback, useEffect } from "react"
import fetchApi from "../../helpers/fetchApi.js"
import { SlideMenu } from "primereact/slidemenu"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import { Button } from "primereact/button"
import Loading from "../../components/app/Loading.jsx"
import { InputText } from "primereact/inputtext"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { useDispatch } from "react-redux"
import { setToastAction } from "../../store/actions/appActions.js"
import { Chip } from "primereact/chip"
import TraiterIncidentDialog from "./TraiterIncidentDialog.jsx"
import DetailsIncidentDialog from "./DetailsIncidentDialog.jsx"

const ListIncidentPage = () => {
   const [incidents, setIncidents] = useState([])
   const [totalRecords, setTotalRecords] = useState(0)
   const [loading, setLoading] = useState(false)
   const [globalLoading, setGlobalLoading] = useState(false)
   const [selectedItems, setSelectedItems] = useState(null)
   const [traiterDialogVisible, setTraiterDialogVisible] = useState(false)
   const [detailsDialogVisible, setDetailsDialogVisible] = useState(false)
   const [currentIncident, setCurrentIncident] = useState(null)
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

   const dispatch = useDispatch()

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
         setSelectedItems(incidents)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }

   const fetchIncidents = useCallback(
      async (currentLazy) => {
         try {
            setLoading(true)
            const baseurl = `/incident/allNonDuplicates?`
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
            setIncidents(response.result.data)
            setTotalRecords(response.result.totalRecords)
         } catch (error) {
            console.log(error)
            dispatch(
               setToastAction({
                  severity: "error",
                  summary: "Erreur",
                  detail: "Erreur lors du chargement des incidents",
                  life: 3000,
               }),
            )
         } finally {
            setLoading(false)
         }
      },
      [lazyState, dispatch],
   )

   useEffect(() => {
      fetchIncidents(lazyState)
   }, [lazyState])

   const handleTraiterIncident = (incident) => {
      setCurrentIncident(incident)
      setTraiterDialogVisible(true)
   }

   const handleDetailsIncident = (incident) => {
      setCurrentIncident(incident)
      setDetailsDialogVisible(true)
   }

   const handleFermerIncident = async (incident) => {
      confirmDialog({
         header: "Fermer l'incident ?",
         message: (
            <div className="d-flex flex-column align-items-center">
               <div className="font-bold text-center my-2">Incident #{incident.INCIDENT_ID}</div>
               <div className="text-center">Voulez-vous vraiment fermer cet incident ?</div>
               <div className="text-muted text-center mt-2" style={{ fontSize: "0.9rem" }}>
                  Cette action est irréversible.
               </div>
            </div>
         ),
         acceptClassName: "p-button-danger",
         acceptLabel: "Fermer",
         rejectLabel: "Annuler",
         accept: async () => {
            try {
               setGlobalLoading(true)
               await fetchApi(`/incident/fermer/${incident.INCIDENT_ID}`, {
                  method: "PUT",
               })
               dispatch(
                  setToastAction({
                     severity: "success",
                     summary: "Succès",
                     detail: "Incident fermé avec succès",
                     life: 3000,
                  }),
               )
               fetchIncidents(lazyState)
            } catch (error) {
               console.log(error)
               dispatch(
                  setToastAction({
                     severity: "error",
                     summary: "Erreur",
                     detail: error.message || "Erreur lors de la fermeture de l'incident",
                     life: 3000,
                  }),
               )
            } finally {
               setGlobalLoading(false)
            }
         },
      })
   }

   const StatusBodyTemplate = (item) => {
      const getStatusConfig = (statut) => {
         switch (statut) {
            case 1:
               return { label: "Non traité", color: "#E9967A", icon: "pi pi-clock" }
            case 2:
               return { label: "Traité", color: "#ff6500", icon: "pi pi-check" }
            case 3:
               return { label: "Fermé", color: "#4CAF50", icon: "pi pi-lock" }
            default:
               return { label: "Inconnu", color: "#999", icon: "pi pi-question" }
         }
      }

      const config = getStatusConfig(item?.STATUT_TRAITEMENT)
      return (
         <Chip
            label={config.label}
            className="px-3 py-1"
            style={{ backgroundColor: config.color, color: "#fff" }}
            icon={config.icon}
         />
      )
   }

   const TypeIncidentBodyTemplate = (item) => {
      const getTypeLabel = (type) => {
         const types = {
            1: "Incendie",
            2: "Maladie",
            3: "Ravageur",
            4: "Autre",
         }
         return types[type] || `Type ${type}`
      }

      return <span>{getTypeLabel(item?.TYPE_INCIDENT)}</span>
   }

   const DoublonBodyTemplate = (item) => {
      return (
         <Chip
            label={item?.IS_DOUBLON === 1 ? "Oui" : "Non"}
            className="px-3 py-1"
            style={{
               backgroundColor: item?.IS_DOUBLON === 1 ? "#6e3c3cff" : "#f83f06ff",
               color: "#fff",
            }}
         />
      )
   }

   const DateBodyTemplate = (item) => {
      return item?.DATE_INSERTION
         ? new Date(item.DATE_INSERTION).toLocaleDateString("fr-FR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
           })
         : "-"
   }

   return (
      <>
         <ConfirmDialog closable dismissableMask={true} />
         {globalLoading && <Loading />}
         <div className="px-4 py-3 main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h1 className="mb-3">Incidents</h1>
            </div>
            <div className="my-2 p-3 rounded d-flex align-items-center justify-content-between">
               <div className="d-flex align-items-center">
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
               </div>
            </div>
            <div className="content">
               <div className="rounded mt-3 pr-1">
                  <DataTable
                     lazy
                     value={incidents}
                     tableStyle={{ minWidth: "50rem" }}
                     paginator
                     rowsPerPageOptions={[5, 10, 25, 50]}
                     paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                     currentPageReportTemplate={`Affichage de {first} à {last} dans ${totalRecords} éléments`}
                     emptyMessage="Aucun incident trouvé"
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
                     {/* <Column field="INCIDENT_ID" frozen header="ID" sortable style={{ minWidth: "80px" }} /> */}
                     <Column
                        field="TYPE_INCIDENT"
                        header="Type"
                        sortable
                        body={TypeIncidentBodyTemplate}
                        style={{ minWidth: "120px" }}
                     />
                     <Column
                        field="DESCRIPTION"
                        header="Description"
                        sortable
                        style={{ minWidth: "250px" }}
                        body={(item) => (
                           <span className="text-truncate" style={{ maxWidth: "250px", display: "block" }}>
                              {item?.DESCRIPTION}
                           </span>
                        )}
                     />
                     <Column
                        field="declarant.NOM_DECLARANT"
                        header="Déclarant"
                        sortable
                        style={{ minWidth: "150px" }}
                        body={(item) => (
                           <span>
                              {item?.declarant?.NOM_DECLARANT} {item?.declarant?.PRENOM_DECLARANT}
                           </span>
                        )}
                     />
                     {/* <Column
                        field="IS_DOUBLON"
                        header="Doublon"
                        sortable
                        body={DoublonBodyTemplate}
                        style={{ minWidth: "100px" }}
                     /> */}
                     <Column
                        field="DATE_INSERTION"
                        header="Date"
                        sortable
                        body={DateBodyTemplate}
                        style={{ minWidth: "180px" }}
                     />
                     <Column
                        field="STATUT_TRAITEMENT"
                        header="Statut"
                        sortable
                        body={StatusBodyTemplate}
                        style={{ minWidth: "130px" }}
                     />
                     <Column
                        field=""
                        header="Actions"
                        alignFrozen="right"
                        frozen
                        body={(item) => {
                           const menuItems = []

                           if (inViewMenuItem?.STATUT_TRAITEMENT === 1) {
                              menuItems.push({
                                 template: () => (
                                    <button
                                       className="p-menuitem-link border-none bg-light"
                                       onClick={() => {
                                          handleTraiterIncident(inViewMenuItem)
                                          menu.current.hide()
                                       }}
                                    >
                                       <i className="pi pi-check-circle" style={{ marginRight: "0.5rem" }} />
                                       <span className="p-menuitem-text">Traiter</span>
                                    </button>
                                 ),
                              })
                           }

                           if (inViewMenuItem?.STATUT_TRAITEMENT === 2) {
                              menuItems.push({
                                 template: () => (
                                    <button
                                       className="p-menuitem-link border-none bg-light"
                                       onClick={() => {
                                          handleDetailsIncident(inViewMenuItem)
                                          menu.current.hide()
                                       }}
                                    >
                                       <i className="pi pi-eye" style={{ marginRight: "0.5rem" }} />
                                       <span className="p-menuitem-text">Détails</span>
                                    </button>
                                 ),
                              })
                              menuItems.push({
                                 template: () => (
                                    <button
                                       className="p-menuitem-link border-none bg-light"
                                       onClick={() => {
                                          handleFermerIncident(inViewMenuItem)
                                          menu.current.hide()
                                       }}
                                    >
                                       <i className="pi pi-lock" style={{ marginRight: "0.5rem" }} />
                                       <span className="p-menuitem-text">Fermer</span>
                                    </button>
                                 ),
                              })
                           }

                           if (inViewMenuItem?.STATUT_TRAITEMENT === 3) {
                              menuItems.push({
                                 template: () => (
                                    <button
                                       className="p-menuitem-link border-none bg-light"
                                       onClick={() => {
                                          handleDetailsIncident(inViewMenuItem)
                                          menu.current.hide()
                                       }}
                                    >
                                       <i className="pi pi-eye" style={{ marginRight: "0.5rem" }} />
                                       <span className="p-menuitem-text">Détails</span>
                                    </button>
                                 ),
                              })
                           }

                           return (
                              <>
                                 <SlideMenu
                                    ref={menu}
                                    model={menuItems}
                                    popup
                                    viewportHeight={150}
                                    menuWidth={150}
                                    onHide={() => setInViewMenuItem(null)}
                                 />
                                 <Button
                                    rounded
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

         {traiterDialogVisible && (
            <TraiterIncidentDialog
               visible={traiterDialogVisible}
               setVisible={setTraiterDialogVisible}
               incident={currentIncident}
               fetchIncidents={fetchIncidents}
               lazyState={lazyState}
            />
         )}

         {detailsDialogVisible && (
            <DetailsIncidentDialog
               visible={detailsDialogVisible}
               setVisible={setDetailsDialogVisible}
               incident={currentIncident}
            />
         )}
      </>
   )
}

export default ListIncidentPage