import { lazy } from "react"
import { Route } from "react-router-dom"
const Chatcomponent = lazy(() => import("../../pages/chat/Chatcomponent"))

export const chat_app_routes_items = {
   chatcomponent: {
      path: "chat",
      name: "Discussion",
      component: Chatcomponent,
   },
}
var chat_app_routes = []
for (let key in chat_app_routes_items) {
   const route = chat_app_routes_items[key]
   chat_app_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default chat_app_routes
