import { lazy } from "react"
import { Route } from "react-router-dom"
const Produit_list_page = lazy(() => import("../../pages/produits/Produits_list_page"))

export const produit_routes_items = {
   produit: {
      path: "produit",
      name: "Liste des produits ",
      component: Produit_list_page,
   },
}

var produit_routes = []

for (let key in produit_routes_items) {
   const route = produit_routes_items[key]
   produit_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default produit_routes
