import { lazy } from "react"
import { Route } from "react-router-dom"
const Type_produits = lazy(() => import("../../pages/typeproduit/Type_produitsListe_page"))

export const type_produits_routes_items = {
   typecourrier: {
      path: "type_produit",
      name: "Type produit",
      component: Type_produits,
   },
}
var type_produits_routes = []
for (let key in type_produits_routes_items) {
   const route = type_produits_routes_items[key]
   type_produits_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default type_produits_routes
