import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { SlideMenu } from "primereact/slidemenu"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import { useIntl } from "react-intl"
import fetchApi from "../../helpers/fetchApi"
import Loading from "../../components/app/Loading"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
import StockComponent from "./components/StockComponent"
import { Image } from "primereact/image"

const formatMontant = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(Number(n) || 0)

// Prix unitaire : celui enregistré avec le stock s'il existe, sinon celui du produit
const prixUnitaireDe = (item) => Number(item?.PRIX_UNITAIRE ?? item?.produit?.PRIX_UNITAIRE) || 0
// Total : celui enregistré s'il existe, sinon prix × quantité
const totalDe = (item) => Number(item?.PRIX_TOTALE ?? prixUnitaireDe(item) * (Number(item?.QUANTITE) || 0)) || 0

export default function StockListPage() {
   const intl = useIntl()
   const dispatch = useDispatch()
   const menu = useRef(null)

   const [loading, setLoading] = useState(true)
   const [globalLoading, setGlobalLoading] = useState(false)
   const [totalRecords, setTotalRecords] = useState(0)
   const [stocks, setStocks] = useState([])
   const [inViewMenuItem, setInViewMenuItem] = useState(null)

   const [visible, setVisible] = useState(false)
   const [datadone, setDatadone] = useState()

   const [lazyState, setLazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
   })

   const onPage = (event) => setLazyState((s) => ({ ...s, ...event }))
   const onSort = (event) => setLazyState((s) => ({ ...s, ...event, first: 0 }))

   const fetchstock = useCallback(async () => {
      try {
         setLoading(true)
         const params = new URLSearchParams()
         Object.entries(lazyState).forEach(([key, value]) => {
            if (value !== null && value !== "" && value !== undefined) params.append(key, value)
         })
         const res = await fetchApi(`/admin/stock/?${params.toString()}`)
         setStocks(res.result.data)
         setTotalRecords(res.result.totalRecords)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])

   useEffect(() => {
      dispatch(setBreadCrumbItemsAction([{ path: "stock", name: "stock" }]))
      return () => {
         dispatch(setBreadCrumbItemsAction([]))
      }
   }, [intl.locale])

   useEffect(() => {
      document.title = "Stock"
      fetchstock()
   }, [fetchstock])

   // Nouveau stock : on vide datadone, sinon le formulaire reste en mode "modification"
   const showAddModal = () => {
      setDatadone(undefined)
      setVisible(true)
   }

   const showEditModal = (item) => {
      setDatadone(item)
      setVisible(true)
   }

   const handleDeletePress = (item) => {
      confirmDialog({
         message: "Voulez-vous vraiment supprimer ce stock ?",
         header: "Confirmation",
         icon: "pi pi-exclamation-triangle",
         acceptClassName: "p-button-danger",
         accept: async () => {
            try {
               setGlobalLoading(true)
               // Route à créer côté backend : DELETE /admin/stock/delete/:ID_STOCK
               await fetchApi(`/admin/stock/delete/${item.ID_STOCK}`, { method: "DELETE" })
               dispatch(
                  setToastAction({
                     severity: "success",
                     summary: "Suppression reussie",
                     detail: "Le stock a été supprimé",
                     life: 3000,
                  }),
               )
               fetchstock()
            } catch (error) {
               console.log(error)
               dispatch(
                  setToastAction({
                     severity: "error",
                     summary: intl.formatMessage({ id: "toast.erreursyteme" }),
                     detail: intl.formatMessage({ id: "toast.erreursytemeRessayer" }),
                     life: 3000,
                  }),
               )
            } finally {
               setGlobalLoading(false)
            }
         },
      })
   }

   // Menu d'actions (un seul pour toute la table)
   const menuItems = [
      {
         label: intl.formatMessage({ id: "liste.modifier" }),
         icon: "pi pi-pencil",
         command: () => showEditModal(inViewMenuItem),
      },
      {
         label: intl.formatMessage({ id: "liste.supprimer" }),
         icon: "pi pi-trash",
         className: "text-danger",
         command: () => handleDeletePress(inViewMenuItem),
      },
   ]

   // Total des lignes affichées sur la page courante
   const totalPage = stocks.reduce((somme, s) => somme + totalDe(s), 0)

   return (
      <>
         {globalLoading && <Loading />}
         <ConfirmDialog />

         <div className="px-4 py-3 main_content">
            <div className="d-flex align-items-center justify-content-between">
               <h1 className="mb-3">Stocks</h1>
               <Button icon="pi pi-plus" size="small" onClick={showAddModal} />
            </div>

            <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
               <div className="p-input-icon-left">
                  <i className="pi pi-search" />
                  <InputText
                     type="search"
                     placeholder={intl.formatMessage({ id: "liste.recherche" })}
                     className="p-inputtext-sm"
                     style={{ minWidth: 300 }}
                     onInput={(e) => {
                        const search = e.target.value
                        setLazyState((s) => ({ ...s, search, first: 0, page: 1 }))
                     }}
                  />
               </div>
               <div className="ms-auto me-4 text-end">
                  <div className="text-muted" style={{ fontSize: 13 }}>
                     Total du stock
                  </div>
                  <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#0b7580", lineHeight: 1.2 }}>
                     {formatMontant(totalPage)} fbu
                  </div>
               </div>
               <Button
                  type="button"
                  icon="pi pi-refresh"
                  rounded
                  disabled={loading}
                  onClick={fetchstock}
                  tooltip={intl.formatMessage({ id: "EmployesListPage.refresh" })}
                  tooltipOptions={{ position: "bottom" }}
               />
            </div>

            <div className="content">
               <div className="shadow rounded mt-3 pr-1 bg-white">
                  <DataTable
                     lazy
                     dataKey="ID_STOCK"
                     value={stocks}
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
                     loading={loading}
                     paginatorClassName="rounded"
                     scrollable
                  >
                     <Column
                        field="DESCRIPTION"
                        header="Produit"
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
                                       src={item?.produit?.LOGO_PATH || ""}
                                       alt="Image"
                                       className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                                    />
                                    <div className="ml-2">
                                       <div className="font-bold">{`${item?.produit?.DESCRIPTION}`}</div>
                                    </div>
                                 </div>
                                 <style>{css}</style>
                              </>
                           )
                        }}
                     />

                     <Column
                        header="Catégorie"
                        body={(item) => <span>{item.produit?.typeproduit?.DESCRIPTION}</span>}
                     />

                     <Column
                        header="Prix unitaire"
                        body={(item) => <span>{formatMontant(prixUnitaireDe(item))} fbu</span>}
                     />

                     <Column field="QUANTITE" header="Quantité" sortable />

                     <Column header="Total" body={(item) => <strong>{formatMontant(totalDe(item))} fbu</strong>} />

                     <Column
                        alignFrozen="right"
                        frozen
                        style={{ width: 70 }}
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

                  <SlideMenu ref={menu} model={menuItems} popup viewportHeight={110} menuWidth={220} />
               </div>
            </div>
         </div>

         <StockComponent datadone={datadone} visible={visible} setVisible={setVisible} fetchstock={fetchstock} />
      </>
   )
}
