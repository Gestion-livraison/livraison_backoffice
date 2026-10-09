import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";
import { useCallback, useEffect, useState } from "react";
import fetchApi from "../../../helpers/fetchApi";
import { Dialog } from "primereact/dialog";
import Proprietairevehicule from "../../proprietaire/components/Proprietairevehicule";

export default function DashbordVehiculeChauffeur() {
  const [donne, setDonne] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  
  const fetchZones = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/admin/zonedelimitation/?`;
      const res = await fetchApi(baseurl);
      setDonne(res.result.data.rows);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchZones();
  }, [fetchZones]);

  const prepareChartData = () => {
    if (!donne || donne.length === 0) return [];

    return donne.map((zone) => {
      return {
        name: zone.DESCR_ZONE_AFFECTATION,
        y: zone.stats.totalVehicules,
        zoneId: zone.CHAUFF_ZONE_AFFECTATION_ID,
        // Ajoutez d'autres propriétés nécessaires ici
      };
    });
  };

  const seriesData = prepareChartData();

  const optionsGauge = {
    chart: {
      type: "column",
    },
    title: {
      text: "Nombre de véhicules par zone d'affectation",
    },
    xAxis: {
      categories: seriesData.map((data) => data.name),
      title: {
        text: "Zones",
      },
      labels: {
        rotation: -45,
        style: {
          fontSize: "10px"
        }
      }
    },
    yAxis: {
      allowDecimals: false,
      min: 0,
      title: {
        text: "Nombre de véhicules",
      },
    },
    tooltip: {
      pointFormat: "{point.name}: <b>{point.y}</b> véhicules",
    },
    plotOptions: {
      column: {
        dataLabels: {
          enabled: true,
        },
        point: {
          events: {
            click: function () {
              const zoneId = this.zoneId;
              
              // Trouver la zone complète dans les données
              const fullZoneData = donne.find(
                zone => zone.CHAUFF_ZONE_AFFECTATION_ID === zoneId
              );
              
              if (fullZoneData) {
                setSelectedZone(fullZoneData);
                
                // Simuler les données des véhicules pour cette zone
                // REMPLACEZ CE CODE PAR UN APPEL API RÉEL
                let vehicles = [];
                if (zoneId === 36) {
                  vehicles = [
                    { id: 1, name: "Véhicule Musaga 1", plaque: "ABC123" },
                    { id: 2, name: "Véhicule Musaga 2", plaque: "XYZ789" }
                  ];
                } else if (zoneId === 35) {
                  vehicles = [
                    { id: 3, name: "Véhicule Nirema", plaque: "NIR456" }
                  ];
                }
                
                setSelectedVehicles(vehicles);
                setVisible(true);
              }
            },
          },
        },
      },
    },
    series: [
      {
        name: "Véhicules",
        data: seriesData,
      },
    ],
  };

  return (
    <>
      <div className="p-4">
        <HighchartsReact
          highcharts={Highcharts}
          options={optionsGauge}
          containerProps={{ className: "h-96" }}
        />
      </div>
      
      <Dialog
        header={`Détails des véhicules - ${selectedZone ? selectedZone.DESCR_ZONE_AFFECTATION : ''}`}
        visible={visible}
        style={{ width: "70vw", maxWidth: "800px" }}
        onHide={() => setVisible(false)}
        modal
      >
        {selectedVehicles.length > 0 ? (
          <Proprietairevehicule data={selectedVehicles} />
        ) : (
          <div className="text-center p-5">
            <i className="pi pi-info-circle" style={{ fontSize: '2em' }}></i>
            <p>Aucun véhicule dans cette zone</p>
          </div>
        )}
      </Dialog>
    </>
  );
}