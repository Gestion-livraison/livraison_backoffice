import { lazy } from "react"
import { Route } from "react-router-dom"
const commande_liste_page = lazy(() => import("../../pages/commande/Commande_list_page"))

export const Commande_items = {
   entre: {
      path: "commande",
      name: "commande",
      component: commande_liste_page,
   },
}
var Commande_routes = []
for (let key in Commande_items) {
   const route = Commande_items[key]
   Commande_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default Commande_routes
