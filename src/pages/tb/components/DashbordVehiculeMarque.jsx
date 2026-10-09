import HighchartsReact from "highcharts-react-official"
import * as Highcharts from "highcharts"
import { useCallback, useEffect, useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import { Dialog } from "primereact/dialog"
import Proprietairevehicule from "../../proprietaire/components/Proprietairevehicule"

export default function DashbordVehiculeMarque() {
   const [donne, setDonne] = useState()
   const [loading, setLoading] = useState(false)
   const [visible, setVisible] = useState(false)
   const [selectedVehicles, setSelectedVehicles] = useState([])

   const fetchvehicule = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule/?`
         const res = await fetchApi(baseurl)
         setDonne(res.result.data)
      } catch (error) {
         console.error(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchvehicule()
   }, [fetchvehicule])

   const prepareChartData = () => {
      if (!donne) return []
      const brandCount = donne.reduce((acc, vehicle) => {
         const brand = vehicle.marques.DESC_MARQUE.trim()
         if (!acc[brand]) acc[brand] = { count: 0, vehicles: [] }
         acc[brand].count += 1
         acc[brand].vehicles.push(vehicle)
         return acc
      }, {})
      return Object.entries(brandCount).map(([brand, data]) => ({
         name: brand,
         y: data.count,
         vehicles: data.vehicles,
      }))
   }
   const seriesData = prepareChartData()
   const optionBar = {
      chart: {
         type: "bar",
      },
      title: {
         text: "Nombre de véhicules par marque",
      },
      xAxis: {
         categories: seriesData.map((data) => data.name),
         title: {
            text: "Marques",
         },
      },
      yAxis: {
         min: 0,
         title: {
            text: "Nombre de véhicules",
         },
      },
      tooltip: {
         pointFormat: "{series.name}: <b>{point.y} véhicules</b>",
      },
      plotOptions: {
         series: {
            point: {
               events: {
                  click: function () {
                     const vehicles = this.options.vehicles // Get vehicles from clicked point
                     setSelectedVehicles(vehicles)
                     setVisible(true) // Show dialog
                  },
               },
            },
         },
      },
      series: [
         {
            name: "Véhicules",
            data: seriesData.map((data) => ({
               y: data.y,
               vehicles: data.vehicles, // Include vehicle details
            })),
            colorByPoint: true,
         },
      ],
   }

   return (
      <>
         <>
            <div className="p-4">
               <HighchartsReact highcharts={Highcharts} options={optionBar} containerProps={{ className: "h-96" }} />
            </div>
            <Proprietairevehicule data={selectedVehicles} setVisible={setVisible} visible={visible} />
         </>
      </>
   )
}
