import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import fetchApi from "../../../helpers/fetchApi";
import AnomalyDetailsDialog from "./AnomalyDetailsDialog";

export default function DashborbdAnomalie() {
  const [donne, setDonne] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [selectedAnomalies, setSelectedAnomalies] = useState([]);
  const chartRef = useRef(null);

  const fetchAnomalies = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/admin/anomalie/anomalievehicule/?`;
      const res = await fetchApi(baseurl);
      setDonne(res.result.data.rows || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnomalies();
  }, [fetchAnomalies]);

  // Préparation des données pour le graphique
  const { chartData, categories } = useMemo(() => {
    if (!donne.length) return { chartData: [], categories: [] };

    // Grouper les anomalies par date
    const anomaliesByDate = {};
    donne.forEach(anomalie => {
      const date = anomalie.DATE_ANOMALIE;
      if (!anomaliesByDate[date]) {
        anomaliesByDate[date] = [];
      }
      anomaliesByDate[date].push(anomalie);
    });

    // Trier les dates et préparer les données
    const sortedDates = Object.keys(anomaliesByDate).sort();
    const chartData = sortedDates.map(date => ({
      date,
      y: anomaliesByDate[date].length
    }));

    return {
      chartData,
      categories: sortedDates,
      anomaliesByDate // Nous gardons cette référence
    };
  }, [donne]);

  // Configuration du graphique
  const chartOptions = useMemo(() => ({
    chart: {
      type: "column",
      events: {
        load: function() {
          chartRef.current = this;
        }
      }
    },
    title: {
      text: "Anomalies des véhicules "
    },
    xAxis: {
      categories: categories,
      title: {
        text: "Date"
      }
    },
    yAxis: {
      title: {
        text: "Nombre d'anomalies"
      }
    },
    tooltip: {
      headerFormat: "<b>{point.key}</b><br/>",
      pointFormat: "Anomalies: <b>{point.y}</b>"
    },
    plotOptions: {
      series: {
        cursor: "pointer",
        point: {
          events: {
          }
        }
      }
    },
    series: [
      {
        name: "Anomalies",
        data: chartData,
        color: "#3498db",
        events: {
          click: function(event) {
            handleChartClick(event);
          }
        }
      }
    ]
  }), [categories, chartData]);

  // Gestionnaire de clic pour le graphique
  const handleChartClick = (event) => {
    if (!event.point) return;
    const date = event.point.category;
    const anomaliesForDate = donne.filter(a => a.DATE_ANOMALIE === date);
    if (anomaliesForDate.length > 0) {
      setSelectedAnomalies(anomaliesForDate);
      setVisible(true);
    }
  };

  // Alternative: Ajouter un écouteur d'événements après le rendu
  useEffect(() => {
    if (!chartRef.current) return;
    // Ajouter un écouteur d'événements au conteneur du graphique
    const container = chartRef.current.container;
    container.addEventListener('click', handleContainerClick);
    return () => {
      if (container) {
        container.removeEventListener('click', handleContainerClick);
      }
    };
  }, [donne]);

  const handleContainerClick = (event) => {
    if (!chartRef.current) return;
    // Trouver le point cliqué
    const point = chartRef.current.series[0].searchPoint(event, true);
    
    if (point) {
      const date = point.category;
      const anomaliesForDate = donne.filter(a => a.DATE_ANOMALIE === date);
      
      if (anomaliesForDate.length > 0) {
        setSelectedAnomalies(anomaliesForDate);
        setVisible(true);
      }
    }
  };

  return (
    <div className="p-4">
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <>
          <HighchartsReact
            highcharts={Highcharts}
            options={chartOptions}
            containerProps={{ 
              className: "h-96",
              id: "anomalies-chart-container"
            }}
          />
          <AnomalyDetailsDialog
            visible={visible} 
            setVisible={setVisible} 
            anomalies={selectedAnomalies} 
            fetchAnomalies={fetchAnomalies}
          />
        </>
      )}
    </div>
  );
}

