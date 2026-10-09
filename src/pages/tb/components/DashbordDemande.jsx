import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";
import { useCallback, useEffect, useState } from "react";
import fetchApi from "../../../helpers/fetchApi";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";

export default function DashbordDemande() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [selectedDemandes, setSelectedDemandes] = useState([]);
  const [statusFilter, setStatusFilter] = useState(null);
  
  const fetchDemandes = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/admin/entresortie/?`;
      const res = await fetchApi(baseurl);
      setDemandes(res.result.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDemandes();
  }, [fetchDemandes]);

  // Catégoriser les demandes par statut
  const prepareChartData = () => {
    if (!demandes || demandes.length === 0) return [];

    const categories = [
      { id: 1, name: "Validées", color: "#10B981" },
      { id: 2, name: "Rejetées", color: "#EF4444" }
    ];

    return categories.map(category => {
      const count = demandes.filter(
        demande => demande.IS_VALIDATED === category.id
      ).length;
      
      return {
        name: category.name,
        y: count,
        color: category.color,
        statusId: category.id
      };
    });
  };

  const seriesData = prepareChartData();

  const optionsGauge = {
    chart: {
      type: "column"
    },
    title: {
      text: "Statut des demandes de sortie"
    },
    xAxis: {
      categories: seriesData.map(data => data.name),
      title: {
        text: "Statut"
      }
    },
    yAxis: {
      allowDecimals: false,
      min: 0,
      title: {
        text: "Nombre de demandes"
      }
    },
    tooltip: {
      pointFormat: "{point.name}: <b>{point.y}</b> demandes"
    },
    plotOptions: {
      column: {
        dataLabels: {
          enabled: true
        },
        point: {
          events: {
            click: function() {
              const statusId = this.options.statusId;
              setStatusFilter(statusId);
              
              // Filtrer les demandes par statut
              const filteredDemandes = demandes.filter(
                demande => demande.IS_VALIDATED === statusId
              );
              
              setSelectedDemandes(filteredDemandes);
              setVisible(true);
            }
          }
        }
      }
    },
    series: [
      {
        name: "Demandes",
        data: seriesData
      }
    ]
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Template pour le statut
  const statusTemplate = (rowData) => {
    const status = rowData.IS_VALIDATED;
    return (
      <Tag
        value={status === 1 ? "Validée" : "Rejetée"}
        severity={status === 1 ? "success" : "danger"}
      />
    );
  };

  // Template pour les détails du véhicule
  const vehiculeTemplate = (rowData) => {
    return (
      <div>
        <div>{rowData.vehicule?.PLAQUE}</div>
        <small className="text-gray-500">
          {rowData.vehicule?.marques?.DESC_MARQUE} - 
          {rowData.vehicule?.modele?.DESC_MODELE}
        </small>
      </div>
    );
  };

  // Template pour les détails du chauffeur
  const chauffeurTemplate = (rowData) => {
    return (
      <div>
        {rowData.chauffeur?.NOM} {rowData.chauffeur?.PRENOM}
      </div>
    );
  };

  return (
    <>
      <div className="p-4">
        {loading ? (
          <div className="text-center p-5">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2em' }}></i>
            <p>Chargement des demandes...</p>
          </div>
        ) : (
          <HighchartsReact
            highcharts={Highcharts}
            options={optionsGauge}
            containerProps={{ className: "h-96" }}
          />
        )}
      </div>
      
      <Dialog
        header={`Détails des demandes - ${
          statusFilter === 1 ? "Validées" : "Rejetées"
        }`}
        visible={visible}
        style={{ width: "90vw", maxWidth: "1200px" }}
        onHide={() => setVisible(false)}
        modal
         headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
      >
        {selectedDemandes.length > 0 ? (
          <DataTable
            value={selectedDemandes}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 25]}
            tableStyle={{ minWidth: "50rem" }}
          >
            
          
            <Column 
              field="vehicule" 
              header="Véhicule" 
              body={vehiculeTemplate} 
            />
            <Column 
              field="chauffeur" 
              header="Chauffeur" 
              body={chauffeurTemplate} 
            />
            <Column 
              field="DESTINATION" 
              header="Destination" 
              sortable 
            />
            <Column 
              field="IS_VALIDATED" 
              header="Statut" 
              body={statusTemplate} 
              sortable 
            />
              <Column 
              field="DATE_SAVE" 
              header="Date" 
              body={(rowData) => formatDate(rowData.DATE_SAVE)} 
              sortable 
            />
          </DataTable>
        ) : (
          <div className="text-center p-5">
            <i className="pi pi-info-circle" style={{ fontSize: '2em' }}></i>
            <p>Aucune demande dans cette catégorie</p>
          </div>
        )}
      </Dialog>
    </>
  );
}