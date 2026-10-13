import { lazy } from "react"
import { Route } from "react-router-dom"
const Client_list_page = lazy(() => import("../../pages/clients/Client_list_page"))
export const client_routes_items = {
   clientcomponent: {
      path: "clients",
      name: "Liste des clients",
      component: Client_list_page,
   },
}
var client_routes = []
for (let key in client_routes_items) {
   const route = client_routes_items[key]
   client_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default client_routes
