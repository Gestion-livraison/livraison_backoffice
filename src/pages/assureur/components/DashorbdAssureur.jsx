import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";

export default function DashbordAssureur({ data }) {
  console.log(data, 'les donnees');
  
  // Traitement des données des véhicules
  // Vérifier si data est un tableau ou un objet avec propriété vehicule
  const vehicules = Array.isArray(data) ? data : (data?.vehicule || []);
  
  // Compter les véhicules actifs et inactifs
  const vehiculesActifs = vehicules.filter(v => v.IS_ACTIVE === 1).length;
  const vehiculesInactifs = vehicules.filter(v => v.IS_ACTIVE === 0).length;
  
  // Données pour le graphique
  const chartData = [
    {
      name: 'Actifs',
      y: vehiculesActifs,
      color: '#28a745' // Vert pour actif
    },
    {
      name: 'Inactifs', 
      y: vehiculesInactifs,
      color: '#dc3545' // Rouge pour inactif
    }
  ];

  const dailyChartOptions = {
    chart: {
      type: "pie",
      marginTop: 50,
      height: 400
    },
    title: {
      text: "Statut des véhicules",
      align: "left"
    },
    xAxis: {
      type: "category",
      title: {
        text: "Statut"
      }
    },
    yAxis: {
      title: {
        text: "Nombre de véhicules"
      }
    },
    tooltip: {
      pointFormat: "{point.name}: <b>{point.y}</b> véhicules"
    },
    plotOptions: {
      column: {
        colorByPoint: true,
        dataLabels: {
          enabled: true,
          format: '{point.y}'
        }
      }
    },
    series: [{
      name: "Véhicules",
      data: chartData,
      showInLegend: false
    }]
  };

  return (
    <>
      {/* Affichage debug */}
    
      
      <div className="bg-white mb-5 rounded-lg shadow">
        <HighchartsReact
          highcharts={Highcharts}
          options={dailyChartOptions}
        />
      </div>
    </>
  );
}