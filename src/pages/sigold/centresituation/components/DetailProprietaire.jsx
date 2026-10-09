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

export default function DetailProprietaire({ visible, setVisible, data }) {
   const intl = useIntl()

   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(1)
   const [selectedItems, setSelectedItems] = useState(null)
   const menu = useRef(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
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
      const UtilisateurSwitch = ({ utilisateur}) => {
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
         header="Proprietaire"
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
            size="normal"
            rowHover
         >
            <Column
               field="PROPRIETAIRE"
               header="Propriétaire"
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
                              src={item?.PHOTO_PASSPORT ? item?.PHOTO_PASSPORT : item?.PHOTO_PASSPORT}
                              alt="Image"
                              className="rounded-5"
                              imageClassName="rounded-5 object-fit-cover"
                              imageStyle={{ width: "50px", height: "50px" }}
                              style={{ width: "50px", height: "50px" }}
                              preview
                           />
                           <div className="ml-2">
                              <div className="font-bold">
                                 {`${item.NOM_PROPRIETAIRE} ${item.PRENOM_PROPRIETAIRE}  `}
                              </div>
                              <div className="font-muted">
                                 <span>
                                    <i className="pi pi-phone" style={{ fontSize: "0.6rem" }}></i>
                                 </span>{" "}
                                 <span style={{ color: "#777" }}>{`${item?.TELEPHONE}  `}</span>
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
               header="Type propriétaire"
               sortable
               body={(item) => {
                  return <span>{item?.type_proprio?.DESC_TYPE_PROPRIETAIRE}</span>
               }}
            />
            <Column
               field="DESCRIPTION"
               header="Vehicule"
               sortable
               body={(item) => {
                  return (
                     <>
                        <span
                           onClick={() => {
                              showvehicuproprio(item?.vehiculnombre)
                           }}
                        >
                           <Badge style={{ cursor: "pointer" }} value={item?.vehiculnombre?.length}></Badge>
                        </span>
                     </>
                  )
               }}
            />
            <Column
               field="DESCRIPTION"
               header="Localité"
               sortable
               body={(item) => {
                  return (
                     <span>
                        {item?.provinceproprio?.PROVINCE_NAME}-{item?.communeproprio?.COMMUNE_NAME}-
                        {item?.collineproprio?.COLLINE_NAME}-{item?.zoneeproprio?.ZONE_NAME}
                     </span>
                  )
               }}
            />
            <Column
               field="PROPRIETAIRE"
               header="CNI"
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
                            //   src={item?.FILE_CNI_PASSPORT}
                              alt="Image"
                              className="rounded-5"
                              imageClassName="rounded-5 object-fit-cover"
                              imageStyle={{ width: "50px", height: "50px" }}
                              style={{ width: "50px", height: "50px" }}
                              preview
                           />
                        </div>
                        <style>{css}</style>
                     </>
                  )
               }}
            />
            <Column
               field="DESCRIPTION"
               header="Statut"
               sortable
               body={(item) => {
                  return <UtilisateurSwitch utilisateur={item}  />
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
                                 // to={`/utilisateur/edit/${inViewMenuItem?.PROPRIETAIRE_ID }`}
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
                                 <span className="p-menuitem-text">{intl.formatMessage({ id: "liste.modifier" })}</span>
                              </Link>
                           )
                        },
                     },
                     {
                        template: (deleteItem, options) => {
                           return (
                              <a
                                 href="#"
                                 className="p-menuitem-link text-danger"
                                 onClick={(e) => handleDeletePress(e, [inViewMenuItem.PROPRIETAIRE_ID])}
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
      </Dialog>
   )
}
