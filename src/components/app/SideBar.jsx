import React, { useCallback, useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { ProgressBar } from "primereact/progressbar"
import "../../styles/app/sidebar.css"
import { userSelector } from "../../store/selectors/userSelector"
import { setUserAction } from "../../store/actions/userActions"
import fetchApi from "../../helpers/fetchApi"

// Une entrée est visible si au moins une permission est active
const hasAnyPermission = (permis) =>
   permis?.CAN_READ !== 0 ||
   permis?.CAN_CREATE !== 0 ||
   permis?.CAN_DELETE !== 0 ||
   permis?.CAN_PROCESS !== 0

export default function SideBar() {
   const isMounted = useRef()
   const dispatch = useDispatch()
   const navigate = useNavigate()
   const location = useLocation()
   const user = useSelector(userSelector)

   const [loading, setLoading] = useState(false)
   const [SidebarData, setSidebarData] = useState([])
   const [SubNav, setSubNav] = useState([])

   // Permissions du profil connecté (l'API renvoie "profile")
   const permissions = user?.profile?.profil_sidebar_items ?? []

   const getLoadingData = useCallback(async () => {
      try {
         setLoading(true)
         const responseSider = await fetchApi(`/admin/sidebar-item-group/all?`)
         const response = await fetchApi(`/admin/sidebar-items/get?`)
         setSidebarData(responseSider?.result?.data ?? [])
         setSubNav(response?.result?.data ?? [])
      } catch (error) {
         console.log("ERR +++ : ", error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      isMounted.current = true
      getLoadingData()
      return () => {
         isMounted.current = false
      }
   }, [getLoadingData])

   const handleLogout = (e) => {
      e.preventDefault()
      dispatch(setUserAction(null))
      localStorage.removeItem("user")
      navigate("/login")
   }

   const toggleSubMenu = (e) => {
      e.preventDefault()
      e.stopPropagation()
      e.target.classList.toggle("collapse-show")
   }

   // Marque le lien actif et ouvre son groupe
   useEffect(() => {
      if (SidebarData.length > 0) {
         const prevActive = document.querySelector("nav .nav-item.active")
         if (prevActive) prevActive.classList.remove("active")

         const url = location.pathname
         const entireUrl = location.pathname + location.search
         const splits = url.split("/")

         const commonNavItem = document.querySelector(`nav a[href='/${splits[1]}']`)
         const exactNavitem = document.querySelector(`nav a[href='${entireUrl}']`)
         const activeLink = exactNavitem || commonNavItem

         if (activeLink) {
            const parent = activeLink.parentElement
            parent.classList.add("active")
            const navLinkParent = parent.parentElement
            if (navLinkParent?.classList.contains("collapse")) {
               navLinkParent.classList.add("show")
               const navLinkParentId = navLinkParent.getAttribute("id")
               const toCollapsedElement = document.querySelector(
                  `[aria-controls='${navLinkParentId}']`,
               )
               if (toCollapsedElement) {
                  toCollapsedElement.classList.add("collapsed")
                  toCollapsedElement.setAttribute("aria-expanded", true)
               }
            }
         }
      }
   }, [location, SidebarData])

   // Copies triées (évite de modifier le state directement)
   const sortedGroups = [...SidebarData].sort((a, b) =>
      (a.NOM_GROUP ?? "").localeCompare(b.NOM_GROUP ?? ""),
   )

   return (
      <aside className="sidebar d-flex flex-column justify-content-between shadow z-1">
         {/* Logo */}
         <Link
            to={"/"}
            className="sidebar-logo-link d-flex align-items-center justify-content-center bg-white text-decoration-none"
         >
            <img src="/images/food.webp" alt="Logo" className="sidebar-logo" />
         </Link>

         {loading && (
            <ProgressBar
               mode="indeterminate"
               className="rounded-0 m-1"
               style={{ height: "7px" }}
            ></ProgressBar>
         )}

         <nav className="pr-2 flex-fill">
            {/* Groupes avec sous-menus */}
            {sortedGroups.map((aside) => {
               const items = aside?.sidebar_items ?? []

               // Le groupe n'apparaît que si au moins un item est autorisé
               const groupHasPermission = items.some((item) =>
                  permissions.some(
                     (permis) => permis.ID_ITEM === item?.ID_ITEM && hasAnyPermission(permis),
                  ),
               )

               if (items.length === 0 || !groupHasPermission) return null

               return (
                  <div className="nav-item" key={aside.ID_ITEM_GROUP}>
                     <a
                        onClick={toggleSubMenu}
                        className="text-decoration-none rounded d-block"
                        data-bs-toggle="collapse"
                        href={`#aside-${aside.ID_ITEM_GROUP}`}
                        role="button"
                        aria-expanded="false"
                        aria-controls={`aside-${aside.ID_ITEM_GROUP}`}
                     >
                        <div className="d-flex align-items-center justify-content-between py-2 px-3">
                           <div className="d-flex align-items-center justify-content-between">
                              <div className="menu-icon text-white">
                                 <div dangerouslySetInnerHTML={{ __html: aside.ICON }} />
                              </div>
                              <span
                                 className="menu-title text-white"
                                 style={{ fontWeight: "640" }}
                              >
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
                        {[...items]
                           .sort((a, b) => (a.NOM ?? "").localeCompare(b.NOM ?? ""))
                           .map((item) => {
                              const permis = permissions.find(
                                 (r) => r.ID_ITEM === item?.ID_ITEM,
                              )
                              if (!permis || !hasAnyPermission(permis)) return null

                              return (
                                 <div className="nav-item" key={item.ID_ITEM}>
                                    <Link
                                       to={item.LIEN}
                                       className="text-decoration-none rounded-end-5 d-block py-1 text-white"
                                    >
                                       <div className="d-flex align-items-center justify-content-between py-2 px-3">
                                          <div className="d-flex align-items-center justify-content-between">
                                             <div className="menu-icon"></div>
                                             <span
                                                className="menu-title"
                                                style={{ fontWeight: "600" }}
                                             >
                                                {item.NOM}
                                             </span>
                                          </div>
                                       </div>
                                    </Link>
                                 </div>
                              )
                           })}
                     </div>
                  </div>
               )
            })}

            {/* Liens directs (sans groupe) */}
            {SubNav.map((item) => {
               const permis = permissions.find((r) => r.ID_ITEM == item.ID_ITEM)
               if (
                  !permis ||
                  !(permis.CAN_READ !== 0 || permis.CAN_CREATE !== 0 || permis.CAN_DELETE !== 0)
               ) {
                  return null
               }

               return (
                  <div className="nav-item" key={`sub-${item.ID_ITEM}`}>
                     <Link
                        to={item.LIEN}
                        className="text-decoration-none rounded-end-5 d-block py-1"
                     >
                        <div className="d-flex align-items-center justify-content-between py-2 px-3">
                           <div className="d-flex align-items-center justify-content-between">
                              <div className="menu-icon">
                                 <div dangerouslySetInnerHTML={{ __html: item.ICON_PATH }} />
                              </div>
                              <span className="menu-title" style={{ fontWeight: "600" }}>
                                 {item.NOM}
                              </span>
                           </div>
                        </div>
                     </Link>
                  </div>
               )
            })}
         </nav>

         {/* Pied de sidebar : déconnexion */}
         <div className="aside-footer px-2 py-2">
            <hr />
            <div className="nav-item">
               <div
                  className="text-decoration-none logout_btn d-block p-0 text-start w-100"
                  role="button"
                  onClick={handleLogout}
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
                        <span className="menu-title text-white">Déconnexion</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </aside>
   )
}