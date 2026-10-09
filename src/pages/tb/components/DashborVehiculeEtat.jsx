import { useCallback, useEffect, useState, useMemo } from "react"
import fetchApi from "../../../helpers/fetchApi"
import HighchartsReact from "highcharts-react-official"
import * as Highcharts from "highcharts"
import Proprietairevehicule from "../../proprietaire/components/Proprietairevehicule"

export default function DashbordVehiculeEtat() {
   const [donne, setDonne] = useState([])
   const [loading, setLoading] = useState(false)
   const [selectedVehicles, setSelectedVehicles] = useState([])
   const [visible, setVisible] = useState(false)

   const fetchproprietaire = useCallback(async () => {
      try {
         setLoading(true)
         const baseurl = `/admin/vehicule/?`
         const res = await fetchApi(baseurl)
         setDonne(res.result.data || [])
      } catch (error) {
         console.error(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchproprietaire()
   }, [fetchproprietaire])

   // Préparation des données pour le graphique
   const chartOptions = useMemo(() => {
      // Grouper les véhicules par état avec les données complètes
      const etatsMap = new Map()

      donne.forEach((vehicule) => {
         const etatId = vehicule.ETAT_VEHICULE
         if (etatId !== undefined && etatId !== null) {
            const etatName = vehicule.etat_vehicule?.DESCRIPTION || `État ${etatId}`

            if (!etatsMap.has(etatName)) {
               etatsMap.set(etatName, {
                  count: 0,
                  vehicles: [],
               })
            }

            const etatData = etatsMap.get(etatName)
            etatData.count += 1
            etatData.vehicles.push(vehicule)
         }
      })

      // Convertir en format Highcharts
      const categories = Array.from(etatsMap.keys())
      const seriesData = Array.from(etatsMap.values()).map((etatData) => ({
         y: etatData.count,
         vehicles: etatData.vehicles,
         name: etatData.vehicles[0]?.etat_vehicule?.DESCRIPTION || "Inconnu",
      }))

      return {
         chart: {
            type: "column",
            events: {
               load: function () {
                  // Rendre les colonnes cliquables
                  this.series[0].points.forEach((point) => {
                     point.graphic.element.style.cursor = "pointer"
                  })
               },
            },
         },
         title: {
            text: "Répartition des véhicules par état",
         },
         xAxis: {
            categories: categories,
            title: {
               text: "État du véhicule",
            },
         },
         yAxis: {
            allowDecimals: false,
            min: 0,
            title: {
               text: "Nombre de véhicules",
            },
         },
         tooltip: {
            headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
            pointFormat: '<tr><td style="padding:0"><b>{point.y} véhicules</b></td></tr>',
            footerFormat: "</table>",
            useHTML: true,
         },
         plotOptions: {
            column: {
               colorByPoint: true,
               pointPadding: 0.2,
               borderWidth: 0,
               cursor: "pointer",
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
               name: "Véhicules",
               data: seriesData,
               showInLegend: false,
            },
         ],
      }
   }, [donne])

   return (
      <>
         <div className="p-4">
            <HighchartsReact
               highcharts={Highcharts}
               options={chartOptions}
               containerProps={{ className: "h-96 w-full" }}
            />
         </div>

         <Proprietairevehicule data={selectedVehicles} setVisible={setVisible} visible={visible} />
      </>
   )
}
