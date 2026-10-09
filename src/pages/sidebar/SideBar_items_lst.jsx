import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions"
// import { administration_routes_items } from "../../../routes/administration_routes"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import fetchApi from "../../helpers/fetchApi"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { SlideMenu } from "primereact/slidemenu"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import Loading from "../../components/app/Loading"

import { userSelector } from "../../store/selectors/userSelector"
import { Skeleton } from "primereact/skeleton"
import { Tag } from "primereact/tag"
import { Divider } from "primereact/divider"
import { Dialog } from "primereact/dialog"
import SidebarItemsGroupAdd from "./SidebarItemsGroupAdd"
import SidebarItemGroupEdit from "./SidebarItemGroupEdit"
import Sidebar_items_Add from "./Sidebar_items_Add"
import Sidebar_items_edit from "./Sidebar_items_edit"

export default function SideBar_items_lst() {
   const menu = useRef(null)

   const navigate = useNavigate()
   const user = useSelector(userSelector)

   const [isVisible, setIsVisible] = useState(false)
   const [selectAll, setSelectAll] = useState(false)
   const [loading, setLoading] = useState(true)
   const [totalRecords, setTotalRecords] = useState(0)
   const [sidebarItems, setSidebarItems] = useState([])
   const [selectedItems, setSelectedItems] = useState(null)
   const [inViewMenuItem, setInViewMenuItem] = useState(null)
   const [globalLoading, setGloabalLoading] = useState(false)
   const [showDialogGroup, setShowDialogGroup] = useState(false)
   const [showEditDialogGroup, setShowEditDialogGroup] = useState(false)
   const [showAddDialogGroup, setShowAddDialogGroup] = useState(false)
   const [itemToDelete, setItemToDelete] = useState(null)
   const [showEditDialogItem, setShowEditDialogItem] = useState(false)
   const [lazyState, setlazyState] = useState({
      first: 0,
      rows: 10,
      page: 1,
      sortField: null,
      sortOrder: null,
      search: "",
   })

   const dispacth = useDispatch()
   const handleVisibility = (e) => {
      setIsVisible(!isVisible)
   }

   // Fonction pour la pagination
   const onPage = (event) => {
      setlazyState({
         ...event,
         rows: event?.rows,
      })

      fetchItemsSidebar({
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
      fetchItemsSidebar({
         ...lazyState,
         sortField: event?.sortField,
         sortOrder: event?.sortOrder,
      })
      // setlazyState(event);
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
         setSelectedItems(profil)
      } else {
         setSelectAll(false)
         setSelectedItems([])
      }
   }

   const fetchItemsSidebar = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/sidebar-item-group/all?`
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
         setSidebarItems(res.result.data)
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

   const headerTemplate = (data) => {
      return (
         <div className="flex gap-2">
            {/* <img alt={"Image"} src={`${data.ICON}`} width="32" /> */}
            <span dangerouslySetInnerHTML={{ __html: data.ICON }} />
            <span className="font-bold">{data.NOM_GROUP}</span>
            <div className="flex font-bold ml-auto">
               <Button
                  icon="pi pi-plus"
                  onClick={(e) => {
                     e.preventDefault()
                     setSelectedItems(data)
                     setShowAddDialogGroup(true)
                  }}
                  rounded
                  text
                  severity="primary"
                  aria-label="add"
               />
               <Button
                  icon="pi pi-pencil"
                  onClick={(e) => {
                     e.preventDefault()
                     setSelectedItems(data)
                     setShowEditDialogGroup(true)
                  }}
                  rounded
                  text
                  severity="success"
                  aria-label="edit"
               />
               <Button
                  icon="pi pi-trash"
                  onClick={(e) => {
                     e.preventDefault()
                     setItemToDelete(data)
                     handleDeletePress(e, [data.ID_ITEM_GROUP], data)
                  }}
                  rounded
                  text
                  severity="danger"
                  aria-label="del"
               />
            </div>
         </div>
      )
   }

   const deleteItems = async (ID_ITEM_GROUP) => {
      try {
         setGloabalLoading(true)
         const form = new FormData()
         form.append("ids", JSON.stringify(ID_ITEM_GROUP))
         const res = await fetchApi("/admin/sidebar_items/delete", {
            method: "POST",
            body: form,
         })
         dispacth(
            setToastAction({
               severity: "success",
               summary: "delete sucessfully",
               detail: "delete sucessfully",
               life: 3000,
            }),
         )
         fetchItemsSidebar()
         setSelectAll(false)
         setSelectedItems(null)
      } catch (error) {
         console.log(error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: "stsyem error",
               detail: "system error",
               life: 3000,
            }),
         )
      } finally {
         setGloabalLoading(false)
      }
   }

   const handleDeletePress = (e, ID_ITEM_GROUP, aSupprimer) => {
      e.preventDefault()
      e.stopPropagation()
      confirmDialog({
         header: "supprimer",
         headerStyle: { backgroundColor: "#4e4e4e" },
         headerClassName: "text-white",
         message: (
            <div className="d-flex flex-column align-items-center">
               {
                  aSupprimer ? (
                     <>
                        <div className="font-bold text-center my-2">{aSupprimer?.NOM_GROUP}</div>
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
            deleteItems(ID_ITEM_GROUP)
         },
      })
   }

   const footerTemplate = (data) => {
      return (
         <React.Fragment>
            <td colSpan="3">
               <div className="flex justify-content-end font-bold w-full"></div>
            </td>
         </React.Fragment>
      )
   }

   const lienBodyData = (rowData) => {
      return (
         <>
            {rowData?.sidebar_items?.map((item, index) =>
               item ? (
                  <div className="align-items-center gap-2">
                     <span key={index}>{item?.LIEN}</span>
                     <div>
                        <Divider />
                     </div>
                  </div>
               ) : null,
            )}
         </>
      )
   }

   const itemBodyData = (rowData) => {
      return (
         <div>
            {rowData?.sidebar_items?.map((item, index) =>
               item ? (
                  <div className="align-items-center gap-2">
                     <span key={index}>{item?.NOM}</span>
                     <div>
                        <Divider />
                     </div>
                  </div>
               ) : null,
            )}
         </div>
      )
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
         setItemToDelete(null)
      } catch (error) {
         console.log(error)
         dispacth(
            setToastAction({
               severity: "error",
               summary: "system error",
               detail: "system error",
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
         headerStyle: { backgroundColor: "#4e4e4e" },
         headerClassName: "text-white",
         message: (
            <div className="d-flex flex-column align-items-center">
               {
                  itemToDelete ? (
                     <>
                        <div className="font-bold text-center my-2">{itemToDelete?.NOM}</div>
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
   const ActionBodyData = (rowData) => {
      return (
         <>
            {rowData?.sidebar_items?.map((item, index) => {
               if (item) {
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
                                 key={index}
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
                                 <span className="p-menuitem-text">modify</span>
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
                                 key={index}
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
                           className="mx-1"
                           onClick={(event) => {
                              setInViewMenuItem(item)
                              setItemToDelete(item)
                              // setItemToEdit(item)
                              menu.current.toggle(event)
                           }}
                        >
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              color="#4e4e4e"
                              fill="currentColor"
                              className="bi bi-three-dots edit_dots "
                              viewBox="0 0 16 16"
                           >
                              <path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
                           </svg>
                        </Button>
                        <div>
                           <Divider />
                        </div>
                     </>
                  )
               }
            })}
         </>
      )
   }

   useEffect(() => {
      ;(document.title = "sidebar item"),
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
   return (
      <>
         {globalLoading && <Loading />}

         {/* Modal pour ajouter un groupe d'item */}
         <Dialog
            headerStyle={{
               backgroundColor: "#840410",
            }}
            headerClassName="text-white"
            header="ajouter sidebar group"
            visible={showDialogGroup}
            style={{ width: "70vw" }}
            onHide={() => {
               setShowDialogGroup(false)
               setSelectedItems(null)
            }}
            maximizable
         >
            <SidebarItemsGroupAdd
               fetchItemsSidebar={fetchItemsSidebar}
               showDialogGroup={showDialogGroup}
               setShowDialogGroup={setShowDialogGroup}
               headerTemplate={headerTemplate}
               footerTemplate={footerTemplate}
               lienBodyData={lienBodyData}
               itemBodyData={itemBodyData}
               ActionBodyData={ActionBodyData}
               lazyState={lazyState}
               setlazyState={setlazyState}
            />
         </Dialog>
         {/* Modal pour modifier un group d'item */}
         <Dialog
            headerStyle={{
               backgroundColor:"#840410",
            }}
            headerClassName="text-white"
            header={"Modifier le nom du groupe "}
            visible={showEditDialogGroup}
            style={{ width: "70vw" }}
            onHide={() => {
               setShowEditDialogGroup(false)
            }}
            maximizable
         >
            <SidebarItemGroupEdit
               ID_ITEM_GROUP={selectedItems?.ID_ITEM_GROUP}
               fetchItemsSidebar={fetchItemsSidebar}
               showEditDialogGroup={showEditDialogGroup}
               setShowEditDialogGroup={setShowEditDialogGroup}
               headerTemplate={headerTemplate}
               footerTemplate={footerTemplate}
               lienBodyData={lienBodyData}
               itemBodyData={itemBodyData}
               ActionBodyData={ActionBodyData}
               lazyState={lazyState}
               setlazyState={setlazyState}
            />
         </Dialog>

         {/* Modal pour ajout un item dans un groupe */}
         <Dialog
            headerStyle={{
               backgroundColor: "#840410",
            }}
            headerClassName="text-white"
            header="ajouter sidebar item"
            visible={showAddDialogGroup}
            style={{ width: "70vw" }}
            onHide={() => {
               setShowAddDialogGroup(false)
            }}
            maximizable
         >
            <Sidebar_items_Add
               ID_ITEM_GROUP={selectedItems?.ID_ITEM_GROUP}
               fetchItemsSidebar={fetchItemsSidebar}
               showAddDialogGroup={showAddDialogGroup}
               setShowAddDialogGroup={setShowAddDialogGroup}
               headerTemplate={headerTemplate}
               footerTemplate={footerTemplate}
               lienBodyData={lienBodyData}
               itemBodyData={itemBodyData}
               ActionBodyData={ActionBodyData}
               lazyState={lazyState}
               setlazyState={setlazyState}
            />
         </Dialog>

         {/* Modal pour modifier un item */}
         <Dialog
            headerStyle={{
               backgroundColor: "#840410",
            }}
            headerClassName="text-white"
            header="modifier"
            visible={showEditDialogItem}
            style={{ width: "70vw" }}
            onHide={() => {
               setShowEditDialogItem(false)
            }}
            maximizable
         >
            <Sidebar_items_edit
               ID_ITEM={showEditDialogItem?.ID_ITEM}
               fetchItemsSidebar={fetchItemsSidebar}
               showEditDialogItem={showEditDialogItem}
               setShowEditDialogItem={setShowEditDialogItem}
               headerTemplate={headerTemplate}
               footerTemplate={footerTemplate}
               lienBodyData={lienBodyData}
               itemBodyData={itemBodyData}
               ActionBodyData={ActionBodyData}
               lazyState={lazyState}
               setlazyState={setlazyState}
            />
         </Dialog>
         <div className="">
            <div className="my-2 d-flex align-items-center justify-content-between">
               <h3 className="mb-0">SideBar items list</h3>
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
                        placeholder="placeholder"
                        className="p-inputtext-sm"
                        style={{ minWidth: 300 }}
                        onInput={(e) => {
                           onSearchElement(e)
                        }}
                     />
                     <Button
                        // label={intl.formatMessage({ id: "ProfilListePage.Nouveau" })}
                        // style={{ backgroundColor: "#840410" }}
                        icon="pi pi-plus"
                        size="small"
                        className="ml-2"
                        onClick={(e) => {
                           e.preventDefault()
                           setShowDialogGroup(true)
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
                        value={sidebarItems}
                        rowGroupMode="subheader"
                        groupRowsBy="sidebar_items"
                        sortMode="single"
                        sortField="NOM_GROUP"
                        sortOrder={1}
                        scrollable
                        rowGroupHeaderTemplate={headerTemplate}
                        rowGroupFooterTemplate={footerTemplate}
                        tableStyle={{ minWidth: "50rem" }}
                        // className="p-datatable-hoverable"
                     >
                        <Column
                           field="NOM_GROUP"
                           header="sidebar item"
                           body={itemBodyData}
                           style={{ minWidth: "200px" }}
                           sortable
                        ></Column>
                        <Column
                           field="LIEN"
                           header="Lien"
                           body={lienBodyData}
                           style={{ minWidth: "200px" }}
                           // sortable
                        ></Column>
                        <Column field="" header="profile" alignFrozen="right" frozen body={ActionBodyData} />
                     </DataTable>
                     // </div>
                  )}
               </div>
            </div>
         </div>
         <Outlet />
      </>
   )
}
