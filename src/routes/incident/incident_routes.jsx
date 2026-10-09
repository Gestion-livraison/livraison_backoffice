import React from "react"
import { Route } from "react-router-dom"
import ListIncidentPage from "../../pages/incident/ListIncidentPage"


export const incident_routes_items = {
   incident: {
      path: "incident",
      name: "incident",
      component: ListIncidentPage,
   },
   
}

const incident_routes = []

for (let key in incident_routes_items) {
   const route = incident_routes_items[key]
   incident_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}

console.log(typeof incident_routes)
export default incident_routes
