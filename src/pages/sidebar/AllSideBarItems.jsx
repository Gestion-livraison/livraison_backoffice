import React, { useState } from "react"
import SideBar_items_lst from "./SideBar_items_lst"
import SideBarItems from "./SideBarItems"
import { Button } from "primereact/button"

export default function AllSideBarItems() {
   const [activeDashboard, setActiveDashboard] = useState("itemsGroupe")
   return (
      <>
         <div className="px-2 py-2 main_content" data-testid="main-container">
            <div className="d-flex  sidebar_items justify-content-between align-items-center mb-2">
               <div className="d-flex mt-2 mb-3">
                  <Button
                     className={`border-none custom-button-dashboard ${activeDashboard === "itemsGroupe" ? "active" : ""} mr-2`}
                     onClick={() => setActiveDashboard("itemsGroupe")}
                     style={{
                        background:"#0b7580"
                     }}
                  >
                     Sidebar item group
                  </Button>
                  <Button
                     className={`border-none custom-button-dashboard ${activeDashboard === "items" ? "active" : ""} mr-2`}
                     onClick={() => setActiveDashboard("items")}
                     style={{
                        background:"#0b7580"
                     }}
                  >
                     Sidebar items
                  </Button>
               </div>
            </div>
            {activeDashboard === "itemsGroupe" && (
               <div>
                  <SideBar_items_lst />
               </div>
            )}

            {activeDashboard === "items" && (
               <div>
                  <SideBarItems />
               </div>
            )}
         </div>
      </>
   )
}
