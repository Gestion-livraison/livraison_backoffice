import { lazy } from "react"
import { Route } from "react-router-dom"
const Stock_list_page = lazy(() => import("../../pages/stocks/Stock_list_page"))

export const stock_routes_items = {
   stockpage: {
      path: "stock",
      name: "Stock list",
      component: Stock_list_page,
   },
}

var stock_routes = []
for (let key in stock_routes_items) {
   const route = stock_routes_items[key]
   stock_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default stock_routes
