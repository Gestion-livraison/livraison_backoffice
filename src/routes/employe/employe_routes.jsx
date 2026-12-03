import { lazy } from "react"
import { Route } from "react-router-dom"
const employe_liste_page = lazy(() => import("../../pages/employe/Employe_listpage"))

export const employe_items = {
   entre: {
      path: "employe",
      name: "employe",
      component: employe_liste_page,
   },
}
var employe_routes = []
for (let key in employe_items) {
   const route = employe_items[key]
   employe_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default employe_routes
