import HighchartsReact from "highcharts-react-official";
import * as Highcharts from "highcharts";
import { useCallback, useEffect, useState } from "react";
import fetchApi from "../../../helpers/fetchApi";
import { Dialog } from "primereact/dialog";
import Proprietairevehicule from "../../proprietaire/components/Proprietairevehicule";

export default function DashbordVehiculeAssurence() {
    const [donne, setDonne] = useState();
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);
    const [selectedVehicles, setSelectedVehicles] = useState([]);

    const fetchpassurence = useCallback(async () => {
        try {
            setLoading(true);
            const baseurl = `/admin/assureur/?`;
            const res = await fetchApi(baseurl);
            setDonne(res.result.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchpassurence();
    }, [fetchpassurence]);

    const prepareChartData = () => {
        if (!donne) return [];

        const groupedData = donne.reduce((acc, insurer) => {
            const activeVehicles = insurer.vehiculnombre.filter(v => v.IS_ACTIVE === 1);
            const inactiveVehicles = insurer.vehiculnombre.filter(v => v.IS_ACTIVE === 0);

            // Aggregate data for active and inactive vehicles
            if (!acc['Actif']) acc['Actif'] = { count: 0, vehicles: [] };
            if (!acc['Non actif']) acc['Non actif'] = { count: 0, vehicles: [] };

            acc['Actif'].count += activeVehicles.length;
            acc['Actif'].vehicles.push(...activeVehicles);
            acc['Non actif'].count += inactiveVehicles.length;
            acc['Non actif'].vehicles.push(...inactiveVehicles);

            return acc;
        }, {});

        console.log(groupedData); // Debugging: Check contents of groupedData

        // Prepare series for Highcharts
        return Object.entries(groupedData).map(([status, data]) => ({
            name: status,
            y: data.count,
            vehicles: data.vehicles, // Include vehicles for the dialog
        }));
    };

    const seriesData = prepareChartData();

    console.log(seriesData); // Debugging: Check contents of seriesData

    const chartOptions = {
        chart: {
            plotBackgroundColor: null,
            plotBorderWidth: null,
            plotShadow: false,
            type: 'pie',
        },
        title: {
            text: 'Total de véhicules par Assureur (Actif / Non actif)',
        },
        tooltip: {
            pointFormat: '{point.name}: <b>{point.y} véhicules</b> '
        },
        accessibility: {
            point: {
                valueSuffix: ' véhicules'
            }
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: false
                },
                showInLegend: true,
                point: {
                    events: {
                        click: function () {
                            const vehicles = this.options.vehicles; // Get vehicles from clicked point
                            setSelectedVehicles(vehicles);
                            setVisible(true); // Show dialog
                        }
                    }
                }
            }
        },
        series: [{
            name: 'Statut des véhicules',
            colorByPoint: true,
            data: seriesData,
        }]
    };

    return (
        <div className="p-4">
                <>
                    <HighchartsReact
                        highcharts={Highcharts}
                        options={chartOptions}
                        containerProps={{ className: "h-96" }} // Increased height for better visibility
                    />
                    <Proprietairevehicule data={selectedVehicles} setVisible={setVisible} visible={visible} />
                </>
        
        </div>
    );
}