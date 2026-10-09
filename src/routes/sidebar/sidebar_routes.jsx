// import { lazy } from "react";
import { Route } from "react-router-dom"

import AllSideBarItems from "../../pages/sidebar/AllSideBarItems"

export const sidebar_routes_items = {
   sidebar_items: {
      path: "sidebar_items",
      name: "Items du sidebar",
      component: AllSideBarItems,
   },
}

var sidebar_routes = []
for (let key in sidebar_routes_items) {
   const route = sidebar_routes_items[key]
   sidebar_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default sidebar_routes
