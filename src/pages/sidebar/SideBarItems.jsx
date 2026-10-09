import { Link, Outlet, useNavigate } from "react-router-dom"
// import { useIntl } from "react-intl"
import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import Loading from "../../components/app/Loading"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
import fetchApi from "../../helpers/fetchApi"
import { InputText } from "primereact/inputtext"
import { Button } from "primereact/button"
import { Skeleton } from "primereact/skeleton"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { SlideMenu } from "primereact/slidemenu"
import { confirmDialog } from "primereact/confirmdialog"
import { Dialog } from "primereact/dialog"
import Sidebar_items_edit from "./Sidebar_items_edit"
import Sidebar_items_Add from "./Sidebar_items_Add"
import Items_Add from "./Items_Add"
import Items_edit from "./Items_edit"

const SideBarItems = () => {
   const navigate = useNavigate()
   const menu = useRef(null)
   const [isVisible, setIsVisible] = useState(false)
   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(0)
   const [sideBarItems, setSideBarItems] = useState([])
   const [selectedItems, setSelectedItems] = useState(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [globalLoading, setGloabalLoading] = useState(false)
   const [showEditDialogItem, setShowEditDialogItem] = useState(false)
   const [showAddDialogGroup, setShowAddDialogGroup] = useState(false)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
   })

   const dispacth = useDispatch()

   // Fonction pour la pagination
   const onPage = (event) => {
      setlazyState({
         ...event,
         rows: event?.rows,
      })

      fetchItems({
         ...event,
         rows: event?.rows,
         page: event.page + 1,
      })
   }

   const onSort = (event) => {
      setlazyState((s) => ({
         ...s,
         sortField: event.sortField,
         sortOrder: event?.sortOrder,
      }))
      fetchItems({
         ...lazyState,
         sortField: event?.sortField,
         sortOrder: event?.sortOrder,
      })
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
         setSelectedItems(sideBarItems)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }

   const deleteItemsSideB = async (ID_ITEM) => {
      try {
         setGloabalLoading(true)
         const form = new FormData()
         form.append("ids", JSON.stringify(ID_ITEM))
         const res = await fetchApi("/admin/sidebar_items/del/items", {
            method: "POST",
            body: form,
         })
         dispacth(
            setToastAction({
               severity: "success",
               summary: "success",
               detail: "success",
               life: 3000,
            }),
         )
         fetchItemsSidebar()
         setSelectAll(false)
         setSelectedItems(null)
         setInViewMenuItem(null)
      } catch (error) {
         console.log(error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: "error system",
               detail: "error system",
               life: 3000,
            }),
         )
      } finally {
         setGloabalLoading(false)
      }
   }

   const handleDeletePressSideB = (e, ID_ITEM) => {
      e.preventDefault()
      e.stopPropagation()
      confirmDialog({
         header: "supprimer",
         headerStyle: { backgroundColor: "#0c2448" },
         headerClassName: "text-white",
         message: (
            <div className="d-flex flex-column align-items-center">
               {
                  inViewMenuItem ? (
                     <>
                        <div className="font-bold text-center my-2">{inViewMenuItem?.NOM}</div>
                        <div className="text-center">supprimer</div>
                     </>
                  ) : null
                  // <>
                  //   <div className="text-muted">
                  //     {selectedItems ? selectedItems.length : "0"} selectionné
                  //     {selectedItems?.length > 1 && "s"}
                  //   </div>
                  //   <div className="text-center">
                  //     {intl.formatMessage({
                  //       id: "ProfilListePage.Voulez-vousSupprimerLesElémentsSelectionnés?",
                  //     })}
                  //   </div>
                  // </>
               }
            </div>
         ),
         acceptClassName: "p-button-danger",
         accept: () => {
            deleteItemsSideB(ID_ITEM)
         },
      })
   }

   const fetchItemsSidebar = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/sidebar-items/all?`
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
         setSideBarItems(res.result.data)
         setTotalRecords(res.result.totalRecords)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [lazyState])

   useEffect(() => {
      fetchItemsSidebar()
   }, [lazyState])

   useEffect(() => {
      document.title = "sidebar items"
      dispacth(
         setBreadCrumbItemsAction([
            {
               path: "sidebar_items",
               name: "sidebar items",
            },
         ]),
      )
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [])
   const onSearchElement = (e) => {
      setlazyState((s) => ({
         ...s,
         search: e.target.value,
      }))
      fetchItemsSidebar({
         ...lazyState,
         search: e.target.value,
      })
   }

   return (
      <>
         {/* <ConfirmDialog closable dismissableMask={true} /> */}
         <Dialog
            headerStyle={{
               backgroundColor: "#840410",
            }}
            headerClassName="text-white"
            header="sidebar Ajouter item"
            visible={showAddDialogGroup}
            style={{ width: "70vw" }}
            onHide={() => {
               setShowAddDialogGroup(false)
            }}
            maximizable
         >
            <Items_Add
               ID_ITEM={selectedItems?.ID_ITEM}
               fetchItemsSidebar={fetchItemsSidebar}
               showAddDialogGroup={showAddDialogGroup}
               setShowAddDialogGroup={setShowAddDialogGroup}
               lazyState={lazyState}
               setlazyState={setlazyState}
            />
         </Dialog>
         <Dialog
            headerStyle={{
               backgroundColor: "#0c2448",
            }}
            headerClassName="text-white"
            header="sidebar Modifier element"
            visible={showEditDialogItem}
            style={{ width: "70vw" }}
            onHide={() => {
               setShowEditDialogItem(false)
            }}
            maximizable
         >
            <Items_edit
               ID_ITEM={showEditDialogItem?.ID_ITEM}
               fetchItemsSidebar={fetchItemsSidebar}
               showEditDialogItem={showEditDialogItem}
               setShowEditDialogItem={setShowEditDialogItem}
               lazyState={lazyState}
               setlazyState={setlazyState}
            />
         </Dialog>
         {globalLoading && <Loading />}
         <div className="">
            <div className=" my-2  d-flex align-items-center justify-content-between">
               <h3 className="mb-0">sideBar Item</h3>
               <div className="selection-actions  align-items-center">
                  <div className="flex justify-content-left ">
                     <div className="col-md-12">
                        <div className="flex justify-content-left "></div>
                     </div>
                  </div>
               </div>

               <div className="d-flex align-items-center ">
                  <div className="p-input-icon-left flex justify-content-left">
                     <i className="pi pi-search" />
                     <InputText
                        type="search"
                        placeholder="recherche"
                        className="p-inputtext-sm"
                        style={{ minWidth: 300 }}
                        onInput={(e) => {
                           onSearchElement(e)
                        }}
                     />
                     <Button
                        // label={intl.formatMessage({ id: "ProfilListePage.Nouveau" })}
                        // style={{ backgroundColor: "#0c2448" }}
                        icon="pi pi-plus"
                        size="small"
                        className="ml-2"
                        onClick={(e) => {
                           e.preventDefault()
                           // setSelectedItems(data);
                           setShowAddDialogGroup(true)
                        }}
                     />
                  </div>
               </div>
            </div>

            <div className="">
               <div className="shadow rounded mt-3 pr-1 bg-white">
                  {loading ? (
                     <div
                        className="data-table-loader bg-white"
                        style={{ padding: "2rem", backgroundColor: "#f9f9f9" }}
                     >
                        <div className="loader-row">
                           <Skeleton width="1200px" height="20px" className="mb-1" />
                        </div>
                        <div className="loader-row">
                           <Skeleton width="950px" height="20px" className="mb-1" />
                        </div>
                        <div className="loader-row">
                           <Skeleton width="650px" height="20px" />
                        </div>
                     </div>
                  ) : (
                     // <div className="shadow rounded mt-3 pr-1 bg-white">
                     <DataTable
                        lazy
                        value={sideBarItems}
                        tableStyle={{ minWidth: "50rem" }}
                        // className="p-datatable-hoverable"
                        paginator
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        currentPageReportTemplate="affichage"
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
                        {/* <Column
                    selectionMode="multiple"
                    frozen
                    headerStyle={{ width: "5rem" }}
                  /> */}
                        <Column
                           field="NOM"
                           frozen
                           header="sidebar item"
                           sortable
                           body={(item) => {
                              return (
                                 <div>
                                    <span className="m-2" dangerouslySetInnerHTML={{ __html: item.ICON_PATH }} />
                                    <span>{item.NOM}</span>
                                 </div>
                              )
                           }}
                        />
                        <Column
                           field="LIEN"
                           frozen
                           header="lien"
                           sortable
                           // body={(item) => {
                           //   return <span>{item.CODE_PROFIL}</span>;
                           // }}
                        />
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
                                          <a
                                             className="p-menuitem-link"
                                             onClick={(e) => {
                                                e.preventDefault()
                                                // setSelectedItems(item);
                                                // setItemToEdit(item)
                                                setShowEditDialogItem(inViewMenuItem)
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
                                             <span className="p-menuitem-text">modifier</span>
                                          </a>
                                       )
                                    },
                                 },
                                 {
                                    template: (deleteItem, options) => {
                                       return (
                                          <a
                                             href="#"
                                             className="p-menuitem-link text-danger"
                                             onClick={(e) => handleDeletePressSideB(e, [inViewMenuItem.ID_ITEM])}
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
                                             <span className="p-menuitem-text text-danger">supprimer</span>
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
                                       viewportHeight={100}
                                       menuWidth={220}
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
                     // </div>
                  )}
               </div>
            </div>
         </div>

         {/* <ProfileDialog {...propsInComponents} /> */}
         <Outlet />
      </>
   )
}

export default SideBarItems
