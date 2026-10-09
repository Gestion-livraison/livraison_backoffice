import { Dialog } from "primereact/dialog"
import { Button } from "primereact/button"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { useIntl } from "react-intl"
import { useEffect, useRef, useState } from "react"
import { Image } from "primereact/image"
import { SlideMenu } from "primereact/slidemenu"
import { Badge } from "primereact/badge"
import { InputSwitch } from "primereact/inputswitch"
import moment from "moment"

export default function DetailChauffeur({ visible, setVisible, data }) {
   const intl = useIntl()
   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(1)
   const [selectedItems, setSelectedItems] = useState(null)
   const menu = useRef(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 5,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
      filters: {
         name: { value: "", matchMode: "contains" },
         "country.name": { value: "", matchMode: "contains" },
         company: { value: "", matchMode: "contains" },
         "representative.name": { value: "", matchMode: "contains" },
      },
   })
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
      } else {
         setSelectAll(false)
      }
   }
   const UtilisateurSwitch = ({ utilisateur }) => {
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
            }}
         />
      )
   }
   return (
      <Dialog
         header="Chauffeur"
         visible={visible}
         onHide={() => {
            setVisible(false)
         }}
         headerClassName="text-white"
         headerStyle={{
            background: "#840410",
         }}
         maximizable
         style={{ width: "60vw" }}
      >
         <DataTable
            lazy
            value={data}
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
            // loading={loading}
            selection={selectedItems}
            onSelectionChange={onSelectionChange}
            selectAll={selectAll}
            onSelectAllChange={onSelectAllChange}
            reorderableColumns
            resizableColumns
            columnResizeMode="expand"
            paginatorClassName="rounded"
            scrollable
            rowHover
         >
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
                              imageStyle={{ width: "50px", height: "50px" }}
                              style={{ width: "50px", height: "50px" }}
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
                        <UtilisateurSwitch utilisateur={item} />
                     </>
                  )
               }}
            />
         </DataTable>
      </Dialog>
   )
}
