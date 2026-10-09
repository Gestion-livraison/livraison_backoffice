import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import fetchApi from "../../../helpers/fetchApi";

export default function RetourVehiculeDashboard() {
  const [retours, setRetours] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRetours, setSelectedRetours] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const chartRef = useRef(null);

  const fetchRetours = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetchApi("/admin/retourvehicule");
      setRetours(res.result?.data || []);
    } catch (error) {
      console.error("Erreur chargement retours:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRetours();
  }, [fetchRetours]);

  // Préparation des données pour le graphique
  const { chartData, categories, vehiculeCategories } = useMemo(() => {
    if (!retours.length) return { chartData: [], categories: [], vehiculeCategories: [] };

    // 1. Données pour le graphique temporel
    const retoursParDate = {};
    const categoriesVehicules = {};
    
    retours.forEach(retour => {
      // Traitement des dates
      const date = new Date(retour.DATE_SAVE).toLocaleDateString();
      
      if (!retoursParDate[date]) {
        retoursParDate[date] = 0;
      }
      retoursParDate[date]++;
      
      // Traitement des catégories
      const categorie = retour.vehicule?.marques?.DESC_MARQUE || 'Inconnu';
      
      if (!categoriesVehicules[categorie]) {
        categoriesVehicules[categorie] = 0;
      }
      categoriesVehicules[categorie]++;
    });

    // Préparation des séries
    const datesTriees = Object.keys(retoursParDate).sort();
    const donneesGraphique = datesTriees.map(date => ({
      date,
      y: retoursParDate[date],
      retours: retours.filter(r => 
        new Date(r.DATE_SAVE).toLocaleDateString() === date
      )
    }));

    // Formatage des catégories pour le second graphique
    const categoriesData = Object.entries(categoriesVehicules)
      .map(([name, count]) => ({ name, y: count }));

    return {
      chartData: donneesGraphique,
      categories: datesTriees,
      vehiculeCategories: categoriesData
    };
  }, [retours]);

  // Configuration du graphique principal (retours par date)
  const chartOptions = useMemo(() => ({
    chart: { type: "column" },
    title: { text: "Retours de véhicules par date" },
    xAxis: { 
      categories: categories,
      title: { text: "Date" } 
    },
    yAxis: { 
      title: { text: "Nombre de retours" } 
    },
    tooltip: {
      headerFormat: "<b>{point.key}</b><br/>",
      pointFormat: "Retours: <b>{point.y}</b>"
    },
    plotOptions: {
      column: {
        cursor: "pointer",
        point: {
          events: {
            click: function() {
              setSelectedRetours(this.options.retours);
              setShowDetails(true);
            }
          }
        }
      }
    },
    series: [{
      name: "Retours",
      data: chartData.map(item => ({
        ...item,
        retours: item.retours
      })),
      color: "#3498db"
    }]
  }), [categories, chartData]);

  // Configuration du graphique des catégories
  const categoriesOptions = useMemo(() => ({
    chart: { type: "pie" },
    title: { text: "Répartition par marque de véhicule" },
    tooltip: {
      pointFormat: "{series.name}: <b>{point.percentage:.1f}%</b>"
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: "pointer",
        dataLabels: {
          enabled: true,
          format: "<b>{point.name}</b>: {point.y}"
        }
      }
    },
    series: [{
      name: "Marques",
      colorByPoint: true,
      data: vehiculeCategories
    }]
  }), [vehiculeCategories]);

  return (
    <div className="p-4">
      {loading ? (
        <div className="text-center py-12">
          <p className="text-lg">Chargement des données...</p>
        </div>
      ) : retours.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-gray-500">Aucune donnée de retour disponible</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-4 container rounded-lg shadow">
              <HighchartsReact
                highcharts={Highcharts}
                options={chartOptions}
                containerProps={{ className: "h-96" }}
              />
            </div>
          </div>          
        </>
      )}
    </div>
  );
}