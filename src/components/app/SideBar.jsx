import React from "react"
import Logo from "../../../public/images/logofinance.jpg"
import "../../styles/app/sidebar.css"
// import { Link } from "react-router-dom"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useCallback, useEffect, useRef, useState } from "react"
import { userSelector } from "../../store/selectors/userSelector"
import { useDispatch, useSelector } from "react-redux"
import { Skeleton } from "primereact/skeleton"
import { ProgressBar } from "primereact/progressbar"
import { confirmDialog } from "primereact/confirmdialog"
import { setUserAction } from "../../store/actions/userActions"
import fetchApi from "../../helpers/fetchApi"
import { Button } from "primereact/button"

export default function SideBar() {
   const isMounted = useRef()
   const dispacth = useDispatch()
   const navigate = useNavigate()
   const userProfil = localStorage.getItem("user")
   const user = useSelector(userSelector)

   const [loading, setLoading] = useState(false)
   const [SidebarData, setSidebarData] = useState([])

   const [SubNav, setSubNav] = useState([])
   const location = useLocation()

   const getLoadingData = useCallback(async () => {
      try {
         setLoading(true)

         const uriSider = `/admin/sidebar-item-group/all?`
         const uriItems = `/admin/sidebar-items/get?`

         const responseSider = await fetchApi(uriSider)
         const response = await fetchApi(uriItems)

         setSidebarData(responseSider?.result?.data)
         setSubNav(response.result.data)
         setLoading(false)
      } catch (error) {
         console.log("ERR +++ : ", error)
         setLoading(false)
      }
   })

   const logout = () => {
      navigate("/")
      localStorage.removeItem("user")
   }

   useEffect(() => {
      isMounted.current = true
      getLoadingData()
      return () => {
         isMounted.current = false
      }
   }, [])
   const handleLogout = async (e) => {
      e.preventDefault()
      dispacth(setUserAction(null)) // Correction de "dispacth" à "dispatch"
      localStorage.setItem("user", null)
      navigate("/login")
   }
   const toggleSubMenu = (e) => {
      e.preventDefault()
      e.stopPropagation()
      e.target.classList.toggle("collapse-show")
   }

   useEffect(() => {
      if (SidebarData.length > 0) {
         const prevActive = document.querySelector("nav .nav-item.active")
         if (prevActive) {
            prevActive.classList.remove("active")
         }
         const url = location.pathname
         const entrireUrl = location.pathname + location.search
         const splits = url.split("/")
         var activeLink
         const commonNavItem = document.querySelector(`nav a[href='/${splits[1]}']`)
         const exactNavitem = document.querySelector(`nav a[href='${entrireUrl}']`)
         if (exactNavitem) {
            activeLink = exactNavitem
         } else {
            activeLink = commonNavItem
         }
         if (activeLink) {
            const parent = activeLink.parentElement
            parent.classList.add("active")
            const navLinkParent = parent.parentElement
            console.log(navLinkParent)
            if (navLinkParent.classList.contains("collapse")) {
               navLinkParent.classList.add("show")
               const navLinkParentId = navLinkParent.getAttribute("id")
               const toCollapsedElement = document.querySelector(`[aria-controls='${navLinkParentId}']`)
               console.log(toCollapsedElement)
               if (toCollapsedElement) {
                  toCollapsedElement.classList.add("collapsed")
                  toCollapsedElement.setAttribute("aria-expanded", true)
               }
            }
         }
      }
   }, [location, SidebarData])

   return (
      <aside className="sidebar d-flex flex-column justify-content-between shadow z-1">
         <Link to={"/"} className="d-flex align-items-center px-3 py-2 bg-white text-decoration-none link-dark">
            {/* <img src={Logo} alt="" className="logo" /> */}
            <h4 className="mx-2 mb-0 text-dark">Livraison backofice</h4>
         </Link>
         {loading ? (
            <ProgressBar mode="indeterminate" className="rounded-0 m-1" style={{ height: "7px" }}></ProgressBar>
         ) : (
            ""
         )}
         <nav className={`pr-2 flex-fill`}>
            {SidebarData?.sort((a, b) => a.NOM_GROUP.localeCompare(b.NOM_GROUP)).map((aside, index) => {
               // console.log(aside,'aside')
               // Vérification si le groupe a au moins une permission valide
               const groupHasPermission = aside.sidebar_items.some((item) =>
                  
                  user?.profile?.profil_sidebar_items.some(
                     (permis) =>
                        permis.ID_ITEM === item?.ID_ITEM &&
                        (permis.CAN_READ !== 0 ||
                           permis.CAN_CREATE !== 0 ||
                           permis.CAN_DELETE !== 0 ||
                           permis.CAN_PROCESS !== 0),
                  ),
               )

               // console.log("firt",SidebarData)

               return (
                  aside?.sidebar_items?.length > 0 &&
                  groupHasPermission && (
                     <div className={`nav-item`} key={index}>
                        <a
                           onClick={toggleSubMenu}
                           className="text-decoration-none rounded d-block"
                           data-bs-toggle="collapse"
                           href={`#aside-${aside.ID_ITEM_GROUP}`}
                           role="button"
                           aria-expanded="false"
                           aria-controls={`aside-${aside.ID_ITEM_GROUP}`}
                        >
                           {/* <div className="d-flex align-items-center justify-content-between py-2 px-3">
<div className="d-flex align-items-center justify-content-between"> */}

                           <div className="d-flex align-items-center justify-content-between py-2 px-3">
                              <div className="d-flex align-items-center justify-content-between ">
                                 <div className="menu-icon text-white">
                                    <div dangerouslySetInnerHTML={{ __html: aside.ICON }} />
                                 </div>
                                 <span className="menu-title text-white" style={{ fontWeight: "640" }}>
                                    {aside.NOM_GROUP}
                                 </span>
                              </div>
                              <div className="down_caret">
                                 <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="12"
                                    height="12"
                                    fill="currentColor"
                                    className="bi bi-chevron-right"
                                    viewBox="0 0 16 16"
                                 >
                                    <path
                                       fillRule="evenodd"
                                       d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                                    />
                                 </svg>
                              </div>
                           </div>
                        </a>

                        <div className="sub-menus collapse" id={`aside-${aside.ID_ITEM_GROUP}`}>
                           {aside?.sidebar_items
                              .sort((a, b) => a.NOM.localeCompare(b.NOM))
                              .map((item, index) => {
                                 return user?.profile?.profil_sidebar_items
                                    .filter((r) => r.ID_ITEM === item?.ID_ITEM)
                                    .map((permis, index) => {
                                       if (
                                          permis?.CAN_READ !== 0 ||
                                          permis?.CAN_CREATE !== 0 ||
                                          permis?.CAN_DELETE !== 0 ||
                                          permis?.CAN_PROCESS !== 0
                                       ) {
                                          return (
                                             <div className="nav-item" key={item.ID_ITEM}>
                                                <Link
                                                   to={item.LIEN}
                                                   className="text-decoration-none rounded-end-5 d-block py-1 text-white"
                                                >
                                                   <div className="d-flex align-items-center justify-content-between py-2 px-3">
                                                      <div className="d-flex align-items-center justify-content-between">
                                                         <div className="menu-icon"></div>
                                                         <span className="menu-title" style={{ fontWeight: "600" }}>
                                                            {item.NOM}
                                                         </span>
                                                      </div>
                                                   </div>
                                                </Link>
                                             </div>
                                          )
                                       }
                                       return null // Si pas de permission, ne rien afficher
                                    })
                              })}
                        </div>
                     </div>
                  )
               )
            })}
            {SubNav.map((item, index) => {
               return (
                  <>
                     {user?.profil?.profil_sidebar_items
                        .filter((r) => r.ID_ITEM == item.ID_ITEM)
                        .map((permis, index) => {
                           return permis.ID_ITEM == item.ID_ITEM &&
                              (permis.CAN_READ !== 0 || permis.CAN_CREATE !== 0 || permis.CAN_DELETE !== 0) ? (
                              <div className="nav-item">
                                 <Link
                                    to={item.LIEN}
                                    className="text-decoration-none rounded-end-5 d-block py-1"
                                    href={item.LIEN}
                                 >
                                    <div className="d-flex align-items-center justify-content-between py-2 px-3">
                                       <div className="d-flex align-items-center justify-content-between">
                                          <div className="menu-icon">
                                             <div
                                                dangerouslySetInnerHTML={{
                                                   __html: item.ICON_PATH,
                                                }}
                                             />
                                          </div>
                                          <span className="menu-title" style={{ fontWeight: "600" }}>
                                             {item.NOM}
                                          </span>
                                       </div>
                                    </div>
                                 </Link>
                              </div>
                           ) : null
                        })}
                  </>
               )
            })}
         </nav>
         {/* <nav className={`px-2 flex-fill`}>
            <div className="nav-item">
               <Link to={"declaration"} className="text-decoration-none rounded d-block" href="/declaration">
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-headset"
                              viewBox="0 0 16 16"
                           >
                              <path d="M8 1a5 5 0 0 0-5 5v1h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a6 6 0 1 1 12 0v6a2.5 2.5 0 0 1-2.5 2.5H9.366a1 1 0 0 1-.866.5h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 .866.5H11.5A1.5 1.5 0 0 0 13 12h-1a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1V6a5 5 0 0 0-5-5z" />
                           </svg>
                        </div>
                        <span className="menu-title">Demandes</span>
                     </div>
                  </div>
               </Link>
            </div>
            <div className="nav-item">
               <a
                  onClick={toggleSubMenu}
                  className="text-decoration-none rounded d-block"
                  data-bs-toggle="collapse"
                  href="#administration"
                  role="button"
                  aria-expanded="false"
                  aria-controls="administration"
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-database"
                              viewBox="0 0 16 16"
                           >
                              <path d="M4.318 2.687C5.234 2.271 6.536 2 8 2s2.766.27 3.682.687C12.644 3.125 13 3.627 13 4c0 .374-.356.875-1.318 1.313C10.766 5.729 9.464 6 8 6s-2.766-.27-3.682-.687C3.356 4.875 3 4.373 3 4c0-.374.356-.875 1.318-1.313ZM13 5.698V7c0 .374-.356.875-1.318 1.313C10.766 8.729 9.464 9 8 9s-2.766-.27-3.682-.687C3.356 7.875 3 7.373 3 7V5.698c.271.202.58.378.904.525C4.978 6.711 6.427 7 8 7s3.022-.289 4.096-.777A4.92 4.92 0 0 0 13 5.698ZM14 4c0-1.007-.875-1.755-1.904-2.223C11.022 1.289 9.573 1 8 1s-3.022.289-4.096.777C2.875 2.245 2 2.993 2 4v9c0 1.007.875 1.755 1.904 2.223C4.978 15.71 6.427 16 8 16s3.022-.289 4.096-.777C13.125 14.755 14 14.007 14 13V4Zm-1 4.698V10c0 .374-.356.875-1.318 1.313C10.766 11.729 9.464 12 8 12s-2.766-.27-3.682-.687C3.356 10.875 3 10.373 3 10V8.698c.271.202.58.378.904.525C4.978 9.71 6.427 10 8 10s3.022-.289 4.096-.777A4.92 4.92 0 0 0 13 8.698Zm0 3V13c0 .374-.356.875-1.318 1.313C10.766 14.729 9.464 15 8 15s-2.766-.27-3.682-.687C3.356 13.875 3 13.373 3 13v-1.302c.271.202.58.378.904.525C4.978 12.71 6.427 13 8 13s3.022-.289 4.096-.777c.324-.147.633-.323.904-.525Z" />
                           </svg>
                        </div>
                        <span className="menu-title">Administration</span>
                     </div>
                     <div className="down_caret">
                        <svg
                           xmlns="http://www.w3.org/2000/svg"
                           width="15"
                           height="15"
                           fill="currentColor"
                           className="bi bi-chevron-right"
                           viewBox="0 0 16 16"
                        >
                           <path
                              fillRule="evenodd"
                              d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                           />
                        </svg>
                     </div>
                  </div>
               </a>
            </div>
            <div className="sub-menus collapse" id="administration">
               <div className="nav-item">
                  <Link to={"profil"} className="text-decoration-none rounded d-block" href="/profil">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Profil</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"sidebar_items"} className="text-decoration-none rounded d-block" href="/sidebar_items">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Sidebar</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"plainte"} className="text-decoration-none rounded d-block" href="/plainte">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Utilisateurs</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"incident"} className="text-decoration-none rounded d-block" href="/incident">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Incidents</span>
                        </div>
                     </div>
                  </Link>
               </div>
            </div>
            <div className="nav-item">
               <a
                  onClick={toggleSubMenu}
                  className="text-decoration-none rounded d-block"
                  data-bs-toggle="collapse"
                  href="#ticket"
                  role="button"
                  aria-expanded="false"
                  aria-controls="ticket"
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-database"
                              viewBox="0 0 16 16"
                           >
                              <path d="M4.318 2.687C5.234 2.271 6.536 2 8 2s2.766.27 3.682.687C12.644 3.125 13 3.627 13 4c0 .374-.356.875-1.318 1.313C10.766 5.729 9.464 6 8 6s-2.766-.27-3.682-.687C3.356 4.875 3 4.373 3 4c0-.374.356-.875 1.318-1.313ZM13 5.698V7c0 .374-.356.875-1.318 1.313C10.766 8.729 9.464 9 8 9s-2.766-.27-3.682-.687C3.356 7.875 3 7.373 3 7V5.698c.271.202.58.378.904.525C4.978 6.711 6.427 7 8 7s3.022-.289 4.096-.777A4.92 4.92 0 0 0 13 5.698ZM14 4c0-1.007-.875-1.755-1.904-2.223C11.022 1.289 9.573 1 8 1s-3.022.289-4.096.777C2.875 2.245 2 2.993 2 4v9c0 1.007.875 1.755 1.904 2.223C4.978 15.71 6.427 16 8 16s3.022-.289 4.096-.777C13.125 14.755 14 14.007 14 13V4Zm-1 4.698V10c0 .374-.356.875-1.318 1.313C10.766 11.729 9.464 12 8 12s-2.766-.27-3.682-.687C3.356 10.875 3 10.373 3 10V8.698c.271.202.58.378.904.525C4.978 9.71 6.427 10 8 10s3.022-.289 4.096-.777A4.92 4.92 0 0 0 13 8.698Zm0 3V13c0 .374-.356.875-1.318 1.313C10.766 14.729 9.464 15 8 15s-2.766-.27-3.682-.687C3.356 13.875 3 13.373 3 13v-1.302c.271.202.58.378.904.525C4.978 12.71 6.427 13 8 13s3.022-.289 4.096-.777c.324-.147.633-.323.904-.525Z" />
                           </svg>
                        </div>
                        <span className="menu-title">Tickets</span>
                     </div>
                     <div className="down_caret">
                        <svg
                           xmlns="http://www.w3.org/2000/svg"
                           width="15"
                           height="15"
                           fill="currentColor"
                           className="bi bi-chevron-right"
                           viewBox="0 0 16 16"
                        >
                           <path
                              fillRule="evenodd"
                              d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                           />
                        </svg>
                     </div>
                  </div>
               </a>
            </div>
            <div className="sub-menus collapse" id="ticket">
               <div className="nav-item">
                  <Link to={"bugs"} className="text-decoration-none rounded d-block" href="/bugs">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Bugs</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"amelioration"} className="text-decoration-none rounded d-block" href="/amelioration">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Améliorations</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"plainte"} className="text-decoration-none rounded d-block" href="/plainte">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Plaintes</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"incident"} className="text-decoration-none rounded d-block" href="/incident">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Incidents</span>
                        </div>
                     </div>
                  </Link>
               </div>
            </div>
            <div className="nav-item">
               <a
                  onClick={toggleSubMenu}
                  className="text-decoration-none rounded d-block"
                  data-bs-toggle="collapse"
                  href="#configuration"
                  role="button"
                  aria-expanded="false"
                  aria-controls="configuration"
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-database"
                              viewBox="0 0 16 16"
                           >
                              <path d="M4.318 2.687C5.234 2.271 6.536 2 8 2s2.766.27 3.682.687C12.644 3.125 13 3.627 13 4c0 .374-.356.875-1.318 1.313C10.766 5.729 9.464 6 8 6s-2.766-.27-3.682-.687C3.356 4.875 3 4.373 3 4c0-.374.356-.875 1.318-1.313ZM13 5.698V7c0 .374-.356.875-1.318 1.313C10.766 8.729 9.464 9 8 9s-2.766-.27-3.682-.687C3.356 7.875 3 7.373 3 7V5.698c.271.202.58.378.904.525C4.978 6.711 6.427 7 8 7s3.022-.289 4.096-.777A4.92 4.92 0 0 0 13 5.698ZM14 4c0-1.007-.875-1.755-1.904-2.223C11.022 1.289 9.573 1 8 1s-3.022.289-4.096.777C2.875 2.245 2 2.993 2 4v9c0 1.007.875 1.755 1.904 2.223C4.978 15.71 6.427 16 8 16s3.022-.289 4.096-.777C13.125 14.755 14 14.007 14 13V4Zm-1 4.698V10c0 .374-.356.875-1.318 1.313C10.766 11.729 9.464 12 8 12s-2.766-.27-3.682-.687C3.356 10.875 3 10.373 3 10V8.698c.271.202.58.378.904.525C4.978 9.71 6.427 10 8 10s3.022-.289 4.096-.777A4.92 4.92 0 0 0 13 8.698Zm0 3V13c0 .374-.356.875-1.318 1.313C10.766 14.729 9.464 15 8 15s-2.766-.27-3.682-.687C3.356 13.875 3 13.373 3 13v-1.302c.271.202.58.378.904.525C4.978 12.71 6.427 13 8 13s3.022-.289 4.096-.777c.324-.147.633-.323.904-.525Z" />
                           </svg>
                        </div>
                        <span className="menu-title">Configuration</span>
                     </div>
                     <div className="down_caret">
                        <svg
                           xmlns="http://www.w3.org/2000/svg"
                           width="15"
                           height="15"
                           fill="currentColor"
                           className="bi bi-chevron-right"
                           viewBox="0 0 16 16"
                        >
                           <path
                              fillRule="evenodd"
                              d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                           />
                        </svg>
                     </div>
                  </div>
               </a>
            </div>
            <div className="sub-menus collapse" id="configuration">
               <div className="nav-item">
                  <Link to={"processus"} className="text-decoration-none rounded d-block" href="/processus">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Process</span>
                        </div>
                     </div>
                  </Link>
               </div>

               <div className="nav-item">
                  <Link to={"statut-phase"} className="text-decoration-none rounded d-block" href="/statut-phase">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Statut Phase</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"etape"} className="text-decoration-none rounded d-block" href="/etape">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Etape</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"action"} className="text-decoration-none rounded d-block" href="/action">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Action</span>
                        </div>
                     </div>
                  </Link>
               </div>
               
               <div className="nav-item">
                  <Link to={"config"} className="text-decoration-none rounded d-block" href="/config">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Configuration process</span>
                        </div>
                     </div>
                  </Link>
               </div>
            </div>

            
            <div className="nav-item">
               <a
                  onClick={toggleSubMenu}
                  className="text-decoration-none rounded d-block"
                  data-bs-toggle="collapse"
                  href="#fiche"
                  aria-expanded="false"
                  aria-controls="fiche"
                  role="button"
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-book"
                              viewBox="0 0 16 16"
                           >
                              <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811V2.828zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492V2.687zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783z" />
                           </svg>
                        </div>
                        <span className="menu-title">Projet</span>
                     </div>
                     <div className="down_caret">
                        <svg
                           xmlns="http://www.w3.org/2000/svg"
                           width="15"
                           height="15"
                           fill="currentColor"
                           className="bi bi-chevron-right"
                           viewBox="0 0 16 16"
                        >
                           <path
                              fillRule="evenodd"
                              d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                           />
                        </svg>
                     </div>
                  </div>
               </a>
            </div>
            <div className="sub-menus collapse" id="fiche">
               <div className="nav-item">
                  <Link to={"/fiche/list"} className="text-decoration-none rounded d-block" href="/fiche/list">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Fiche projet</span>
                        </div>
                     </div>
                  </Link>
               </div>
               <div className="nav-item">
                  <Link to={"site"} className="text-decoration-none rounded d-block" href="">
                     <div className="d-flex align-items-center justify-content-between py-2 px-3">
                        <div className="d-flex align-items-center justify-content-between">
                           <div className="menu-icon"></div>
                           <span className="menu-title">Site</span>
                        </div>
                     </div>
                  </Link>
               </div>
            </div>
         </nav> */}

         <div className="aside-footer px-2 py-2">
            <hr />
            {/* <div className="nav-item">
               <a
                  className="text-decoration-none rounded d-block"
                  data-bs-toggle="collapse"
                  href="#rapport"
                  role="button"
                  aria-expanded="false"
                  aria-controls="collapseExample"
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-headset"
                              viewBox="0 0 16 16"
                           >
                              <path d="M8 1a5 5 0 0 0-5 5v1h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a6 6 0 1 1 12 0v6a2.5 2.5 0 0 1-2.5 2.5H9.366a1 1 0 0 1-.866.5h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 .866.5H11.5A1.5 1.5 0 0 0 13 12h-1a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1V6a5 5 0 0 0-5-5z" />
                           </svg>
                        </div>
                        <span className="menu-title">Custom support </span>
                     </div>
                  </div>
               </a>
            </div>
            <div className="nav-item">
               <a
                  className="text-decoration-none rounded d-block"
                  data-bs-toggle="collapse"
                  href="#rapport"
                  role="button"
                  aria-expanded="false"
                  aria-controls="collapseExample"
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-gear"
                              viewBox="0 0 16 16"
                           >
                              <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z" />
                              <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115l.094-.319z" />
                           </svg>
                        </div>
                        <span className="menu-title">Paramètres </span>
                     </div>
                  </div>
               </a>
            </div> */}
            <div className="nav-item">
               <div
                  className="text-decoration-none logout_btn d-block  p-0 text-start w-100"
                  data-bs-toggle="collapse"
                  data-bs-target="#rapport"
                  aria-expanded="false"
                  aria-controls="collapseExample"
                  onClick={logout}
               >
                  <div className="d-flex align-items-center justify-content-between py-2 px-3">
                     <div className="d-flex align-items-center justify-content-between">
                        <div className="menu-icon">
                           <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-box-arrow-left text-white"
                              viewBox="0 0 16 16"
                           >
                              <path
                                 fillRule="evenodd"
                                 d="M6 12.5a.5.5 0 0 0 .5.5h8a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5v2a.5.5 0 0 1-1 0v-2A1.5 1.5 0 0 1 6.5 2h8A1.5 1.5 0 0 1 16 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 5 12.5v-2a.5.5 0 0 1 1 0v2z"
                              />
                              <path
                                 fillRule="evenodd"
                                 d="M.146 8.354a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L1.707 7.5H10.5a.5.5 0 0 1 0 1H1.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3z"
                              />
                           </svg>
                        </div>
                        <span className="menu-title text-white" onClick={handleLogout}>
                           Déconnexion
                        </span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </aside>
   )
}
