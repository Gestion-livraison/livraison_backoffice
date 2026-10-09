import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";
import { useEffect, useState } from "react";
import fetchApi from "../../../helpers/fetchApi";
import Axios from "axios";

export default function HistoriqueChauffeur({ chauffeur }) {
  const [loading, setLoading] = useState(false);
  const [vehicule, setVehicule] = useState();
  const [data, setData] = useState(null);
  const [truckingcar, setTrucking] = useState([]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [resChauffeur, resZones] = await Promise.all([
          fetchApi(`/admin/zonedelimitation/findvehiculebychauffeur/${chauffeur}`),
          fetchApi(`/admin/vehicule/byid/${chauffeur}`),
        ]);
        setVehicule(resChauffeur.result?.data?.[0]);
        setData(resZones.result?.data || []);
      } catch (error) {
        console.error("Erreur chargement données", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [chauffeur]);

  useEffect(() => {
    const fetchHistorique = async () => {
      if (data && data.length > 0 && data[0]?.CODE) {
        try {
          setLoading(true);
          const baseurl = `http://31.97.54.87:8000/api/get_historiques_trajets/?device_uid=${data[0].CODE}`;
          const historiqueRes = await Axios.get(baseurl);
          setTrucking(historiqueRes.data || []);
        } catch (error) {
          console.error("Erreur chargement historique", error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchHistorique();
  }, [data]);

  // Compter le nombre de courses par jour
  const prepareChartData = () => {
    const tripsByDate = {};
    
    truckingcar.forEach(trip => {
      // Convertir la date au format YYYY-MM-DD
      const tripDate = new Date(trip.TRIP_START);
      const dateKey = tripDate.toISOString().split('T')[0];
      
      if (!tripsByDate[dateKey]) {
        tripsByDate[dateKey] = 0;
      }
      tripsByDate[dateKey]++;
    });
    
    // Convertir en tableau pour Highcharts
    return Object.keys(tripsByDate).map(date => ({
      x: new Date(date).getTime(),
      y: tripsByDate[date],
      dateStr: date
    })).sort((a, b) => a.x - b.x);
  };

  const chartOptions = {
    chart: {
      type: "column",
      height: 260,
    },
    title: {
      text: "Nombre de courses par jour",
    },
    xAxis: {
      type: 'datetime',
      title: {
        text: 'Date'
      },
      dateTimeLabelFormats: {
        day: '%e %b',
        week: '%e %b',
        month: '%b %Y',
        year: '%Y'
      }
    },
    yAxis: {
      title: {
        text: "Nombre de courses"
      },
      allowDecimals: false,
      min: 0
    },
    tooltip: {
      headerFormat: '<b>{point.dateStr}</b><br>',
      pointFormat: 'Courses: {point.y}'
    },
    plotOptions: {
      column: {
        pointPadding: 0.2,
        borderWidth: 0,
        color: '#4CAF50'
      }
    },
    series: [{
      name: "Courses",
      data: prepareChartData(),
      dataLabels: {
        enabled: true,
        format: '{point.y}'
      }
    }],
    credits: {
      enabled: false
    }
  };

  return (
    <div className="bg-white mb-5 rounded-lg relative">
      {loading && (
        <div className="text-center absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
          <span>Chargement...</span>
        </div>
      )}
      
      {truckingcar.length > 0 ? (
        <HighchartsReact
          highcharts={Highcharts}
          options={chartOptions}
        />
      ) : (
        <div className="p-10 text-center text-gray-500">
          {!loading && "Aucune donnée d'historique disponible"}
        </div>
      )}
    </div>
  );
}