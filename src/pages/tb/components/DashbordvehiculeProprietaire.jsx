import HighchartsReact from "highcharts-react-official"
import * as Highcharts from "highcharts"
import { useCallback, useEffect, useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import { Dialog } from "primereact/dialog"
import Proprietairevehicule from "../../proprietaire/components/Proprietairevehicule"

export default function DashbordvehiculeProprietaire() {
   const [donne, setDonne] = useState()
   const [loading, setLoading] = useState(false)
   const [visible, setVisible] = useState(false)
   const [selectedVehicles, setSelectedVehicles] = useState([])

   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/proprietaire/?`
         const res = await fetchApi(baseurl)
         setDonne(res.result.data)
      } catch (error) {
         console.error(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchproprietaire()
   }, [fetchproprietaire])

   // Prepare data for Highcharts
   const prepareChartData = () => {
      if (!donne) return []

      const groupedData = donne.reduce((acc, owner) => {
         const type = owner.type_proprio.TYPE_PROPRIETAIRE_ID === 1 ? "Physique" : "Moral"
         if (!acc[type]) acc[type] = { totalOwners: 0, vehiculeCount: 0, vehicles: [] }

         acc[type].totalOwners++
         acc[type].vehiculeCount += owner.vehiculnombre.length

         // Add vehicles to the group
         acc[type].vehicles.push(...owner.vehiculnombre)

         return acc
      }, {})

      console.log(groupedData) // Debugging: Check contents of groupedData

      // Prepare series for Highcharts
      return Object.entries(groupedData).map(([type, data]) => ({
         name: type,
         y: data.vehiculeCount,
         vehicles: data.vehicles,
         sliced: true,
         selected: type === "Physique",
      }))
   }

   const seriesData = prepareChartData()

   const chartOptions = {
      chart: {
         plotBackgroundColor: null,
         plotBorderWidth: null,
         plotShadow: false,
         type: "pie",
      },
      title: {
         text: "Véhicules par type de propriétaire",
      },
      tooltip: {
         pointFormat: "{series.name}: <b>{point.y} véhicules</b>",
      },
      accessibility: {
         point: {
            valueSuffix: " véhicules",
         },
      },
      plotOptions: {
         pie: {
            allowPointSelect: true,
            cursor: "pointer",
            dataLabels: {
               enabled: false,
            },
            showInLegend: true,
            point: {
               events: {
                  click: function () {
                     const vehicles = this.options.vehicles
                     setSelectedVehicles(vehicles)
                     setVisible(true)
                  },
               },
            },
         },
      },
      series: [
         {
            name: "",
            colorByPoint: true,
            data: seriesData,
         },
      ],
   }

   return (
      <>
         <div className="p-4">
            <HighchartsReact highcharts={Highcharts} options={chartOptions} containerProps={{ className: "h-96" }} />
         </div>

         <Proprietairevehicule data={selectedVehicles} setVisible={setVisible} visible={visible} />
      </>
   )
}
