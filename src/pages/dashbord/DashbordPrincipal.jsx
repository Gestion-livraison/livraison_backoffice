import { useCallback, useEffect, useMemo, useState } from "react"
import HighchartsReact from "highcharts-react-official"
import * as Highcharts from "highcharts"
import HighchartsMore from "highcharts/highcharts-more"
import SolidGauge from "highcharts/modules/solid-gauge"
import { Card } from "primereact/card"
import fetchApi from "../../helpers/fetchApi"

// Les modules de jauge doivent être initialisés (selon la version de Highcharts,
// l'import suffit déjà ou il faut appeler la fonction)
if (typeof HighchartsMore === "function") HighchartsMore(Highcharts)
if (typeof SolidGauge === "function") SolidGauge(Highcharts)

// En dessous de cette quantité, le produit est considéré en stock bas
const SEUIL_BAS = 20

export default function StockGauge({ refreshKey = 0 }) {
   const [stocks, setStocks] = useState([])
   const [loading, setLoading] = useState(true)

   const fetchStocks = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi("/admin/stock/?rows=1000")
         setStocks(res.result.data)
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchStocks()
   }, [fetchStocks, refreshKey])

   // Quantité totale par produit
   const produits = useMemo(() => {
      const parProduit = new Map()
      stocks.forEach((s) => {
         const actuel = parProduit.get(s.ID_PRODUIT) || {
            name: s.produit?.DESCRIPTION || `Produit ${s.ID_PRODUIT}`,
            quantite: 0,
         }
         actuel.quantite += Number(s.QUANTITE) || 0
         parProduit.set(s.ID_PRODUIT, actuel)
      })
      return [...parProduit.values()]
   }, [stocks])

   const total = produits.length
   const bas = produits.filter((p) => p.quantite < SEUIL_BAS)
   const nbOk = total - bas.length
   const pourcentage = total > 0 ? Math.round((nbOk / total) * 100) : 0

   const options = {
      chart: { type: "solidgauge", height: 240 },
      title: { text: "Santé du stock", align: "left" },
      pane: {
         center: ["50%", "85%"],
         size: "140%",
         startAngle: -90,
         endAngle: 90,
         background: {
            backgroundColor: "#eeeeee",
            innerRadius: "60%",
            outerRadius: "100%",
            shape: "arc",
            borderWidth: 0,
         },
      },
      tooltip: { enabled: false },
      yAxis: {
         min: 0,
         max: 100,
         stops: [
            [0.4, "#e53935"], // rouge : moins de 40 % des produits sont OK
            [0.7, "#f9a825"], // orange
            [1, "#0b7580"], // vert/bleu : stock sain
         ],
         lineWidth: 0,
         tickWidth: 0,
         minorTickInterval: null,
         tickAmount: 2,
         labels: { y: 18, format: "{value} %" },
      },
      plotOptions: {
         solidgauge: {
            borderRadius: 4,
            dataLabels: {
               y: -28,
               borderWidth: 0,
               useHTML: true,
               format:
                  '<div style="text-align:center">' +
                  '<span style="font-size:2rem">{y} %</span><br/>' +
                  '<span style="font-size:12px;opacity:0.7">des produits OK</span>' +
                  "</div>",
            },
         },
      },
      series: [{ name: "Produits OK", data: [pourcentage] }],
      credits: { enabled: false },
   }

   return (
      <Card className="shadow-none border" style={{ borderRadius: 10 }}>
         {loading ? (
            <p className="text-center my-4">Chargement...</p>
         ) : total === 0 ? (
            <p className="text-center my-4">Aucun stock à afficher</p>
         ) : (
            <>
               <HighchartsReact highcharts={Highcharts} options={options} />
               <p className="text-center mb-2">
                  {nbOk} sur {total} produit{total > 1 ? "s" : ""} au-dessus du seuil ({SEUIL_BAS})
               </p>
               {bas.length > 0 && (
                  <p className="text-center mb-0" style={{ color: "#e53935", fontSize: 13 }}>
                     Stock bas : {bas.map((p) => `${p.name} (${p.quantite})`).join(", ")}
                  </p>
               )}
            </>
         )}
      </Card>
   )
}