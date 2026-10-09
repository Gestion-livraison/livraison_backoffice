import { lazy } from "react"
import { Route } from "react-router-dom"
const anomalieListPage = lazy(() => import("../../pages/anomalie/Anomalie_list_page"))
const AnomalieDetail = lazy(() => import("../../pages/anomalie/components/AnomalieDetail"))

export const anomalie_routes_items = {
   utilisateurs: {
      path: "anomalie",
      name: "Anomalies",
      component: anomalieListPage,
   },
    detail: {
      path: "anomalie/detail/:ID_ANOMALIE_VEHICULE",
      name: "Anomalies detail",
      component: AnomalieDetail,
   },
   
}
var anomalie_routes = []
for (let key in anomalie_routes_items) {
   const route = anomalie_routes_items[key]
   anomalie_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default anomalie_routes
