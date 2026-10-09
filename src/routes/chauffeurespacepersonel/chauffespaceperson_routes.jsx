import { lazy } from "react"
import { Route } from "react-router-dom"
const ChauffeurEspaceComponent = lazy(() => import("../../pages/espacepersonnel/ChauffeurEspaceComponent"))

export const chauffeurespace_routes_items = {
   espace: {
      path: "espace",
      name: "Espace Personnel Chauffeur",
      component: ChauffeurEspaceComponent,
   },
}
var chauffeurespace_routes = []
for (let key in chauffeurespace_routes_items) {
   const route = chauffeurespace_routes_items[key]
   chauffeurespace_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default chauffeurespace_routes
