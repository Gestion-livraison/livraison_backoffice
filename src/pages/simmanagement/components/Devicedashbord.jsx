import { useState, useEffect, useCallback } from 'react';
import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";

export default function DeviceDashboard() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [lazyState, setLazyState] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null,
    sortOrder: null,
    filters: {}
  });

  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/admin/device/?`;
      let url = baseurl;
      for (let key in lazyState) {
        const value = lazyState[key];
        if (value) {
          if (typeof value === "object") {
            url += `${key}=${JSON.stringify(value)}&`;
          } else {
            url += `${key}=${value}&`;
          }
        }
      }
      const res = await fetchApi(url);
      setDevices(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  // Catégoriser les IMEI basé sur DATE_EXPIRE_MEGA
  const categorizeIMEI = () => {
    const now = new Date();
    const warningThreshold = new Date();
    warningThreshold.setDate(now.getDate() + 30); // 30 jours avant expiration

    const expired = [];
    const expiringSoon = [];
    const valid = [];
    const neverActivated = [];

    devices.forEach(device => {
      // Vérifier si l'IMEI n'a jamais été activé
      if (!device.DATE_ACTIVE_MEGA) {
        neverActivated.push(device);
        return;
      }

      // Vérifier si l'IMEI n'a pas de date d'expiration
      if (!device.DATE_EXPIRE_MEGA) {
        valid.push(device);
        return;
      }

      const expDate = new Date(device.DATE_EXPIRE_MEGA);
      const activeDate = new Date(device.DATE_ACTIVE_MEGA);
      
      if (expDate < now) {
        expired.push(device);
      } else if (expDate < warningThreshold) {
        expiringSoon.push(device);
      } else {
        valid.push(device);
      }
    });

    return { expired, expiringSoon, valid, neverActivated };
  };

  const { expired, expiringSoon, valid, neverActivated } = categorizeIMEI();

  // Options pour le graphique circulaire
  const pieChartOptions = {
    chart: {
      type: 'pie',
      marginTop: 50
    },
    title: {
      text: 'Statut des IMEI',
      align: 'left'
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: 'pointer',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y} ({point.percentage:.1f}%)'
        }
      }
    },
    series: [{
      name: 'IMEI',
      colorByPoint: true,
      data: [
        {
          name: 'Expirés',
          y: expired.length,
          color: '#ff5252'
        },
        {
          name: 'Expire bientôt',
          y: expiringSoon.length,
          color: '#ffc107'
        },
        {
          name: 'Valides',
          y: valid.length,
          color: '#4caf50'
        },
        {
          name: 'Jamais activés',
          y: neverActivated.length,
          color: '#9e9e9e'
        }
      ]
    }]
  };

  // Options pour le graphique à barres
  const barChartOptions = {
    chart: {
      type: 'column',
      marginTop: 50
    },
    title: {
      text: 'Répartition des IMEI par statut',
      align: 'left'
    },
    xAxis: {
      categories: ['Expirés', 'Expire bientôt', 'Valides', 'Jamais activés'],
      crosshair: true
    },
    yAxis: {
      min: 0,
      title: {
        text: 'Nombre d\'IMEI'
      }
    },
    tooltip: {
      headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
      pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
        '<td style="padding:0"><b>{point.y}</b></td></tr>',
      footerFormat: '</table>',
      shared: true,
      useHTML: true
    },
    plotOptions: {
      column: {
        pointPadding: 0.2,
        borderWidth: 0
      }
    },
    series: [{
      name: 'IMEI',
      data: [expired.length, expiringSoon.length, valid.length, neverActivated.length],
      colorByPoint: true,
      colors: ['#ff5252', '#ffc107', '#4caf50', '#9e9e9e']
    }]
  };

  // Options pour le graphique temporel
  const timeSeriesOptions = {
    chart: {
      type: 'line',
      marginTop: 50
    },
    title: {
      text: 'Expiration des IMEI dans le temps',
      align: 'left'
    },
    xAxis: {
      type: 'datetime',
      title: {
        text: 'Date'
      }
    },
    yAxis: {
      title: {
        text: 'Nombre d\'IMEI'
      }
    },
    tooltip: {
      headerFormat: '<b>{series.name}</b><br>',
      pointFormat: '{point.x:%e %b %Y}: {point.y} IMEI'
    },
    plotOptions: {
      series: {
        marker: {
          enabled: true
        }
      }
    },
    series: [{
      name: 'IMEI expirant',
      data: getExpirationTimeSeries(),
      color: '#ff9800'
    }]
  };

  // Fonction pour générer les données temporelles d'expiration
  function getExpirationTimeSeries() {
    const monthlyExpirations = {};
    
    devices.forEach(device => {
      if (!device.DATE_EXPIRE_MEGA) return;
      
      const expDate = new Date(device.DATE_EXPIRE_MEGA);
      const monthYear = `${expDate.getFullYear()}-${expDate.getMonth()}`;
      
      if (!monthlyExpirations[monthYear]) {
        monthlyExpirations[monthYear] = {
          count: 0,
          date: new Date(expDate.getFullYear(), expDate.getMonth(), 1)
        };
      }
      
      monthlyExpirations[monthYear].count++;
    });
    
    return Object.values(monthlyExpirations)
      .sort((a, b) => a.date - b.date)
      .map(item => [item.date.getTime(), item.count]);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-red-600">IMEI Expirés</h3>
          <p className="text-3xl font-bold">{expired.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-yellow-600">IMEI Expirent bientôt</h3>
          <p className="text-3xl font-bold">{expiringSoon.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-green-600">IMEI Valides</h3>
          <p className="text-3xl font-bold">{valid.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-600">Jamais activés</h3>
          <p className="text-3xl font-bold">{neverActivated.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow">
          <HighchartsReact
            highcharts={Highcharts}
            options={pieChartOptions}
          />
        </div>
        <div className="bg-white rounded-lg shadow">
          <HighchartsReact
            highcharts={Highcharts}
            options={barChartOptions}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <HighchartsReact
          highcharts={Highcharts}
          options={timeSeriesOptions}
        />
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="text-white">Chargement...</div>
        </div>
      )}
    </div>
  );
}