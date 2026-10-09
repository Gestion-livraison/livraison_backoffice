import React, { useState } from "react";
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';
import { DataView } from 'primereact/dataview';
import { Toolbar } from 'primereact/toolbar';
import { classNames } from 'primereact/utils';
import SatelliteStreets from "../../assets/img/type-satelliteStreets.png";
import Satellite from "../../assets/img/type-satellite.png";
import Default from "../../assets/img/type-street.png";
import Dark from "../../assets/img/type-dark.png";
import Light from "../../assets/img/type-light.png";
import Outdoors from "../../assets/img/type-outdoor.png";
import TrafficDay from "../../assets/img/type-trafficday.jpg";
import TrafficNight from "../../assets/img/type-trafficnight.jpg";

export default function MapStyles({ mapStyle, setMapStyle }) {
  const [visible, setVisible] = useState(false);

  const styles = [
    {
      style: "mapbox://styles/mapbox/streets-v12",
      name: "Default",
      imageSrc: Default,
    },
    {
      style: "mapbox://styles/mapbox/satellite-v9",
      name: "Satellite",
      imageSrc: Satellite,
    },
    {
      style: "mapbox://styles/mapbox/satellite-streets-v12",
      name: "Satellite Streets",
      imageSrc: SatelliteStreets,
    },
    {
      style: "mapbox://styles/mapbox/light-v11",
      name: "Light",
      imageSrc: Light,
    },
    {
      style: "mapbox://styles/mapbox/dark-v11",
      name: "Dark",
      imageSrc: Dark,
    },
    {
      style: "mapbox://styles/mapbox/outdoors-v12",
      name: "Outdoors",
      imageSrc: Outdoors,
    },
    {
      style: "mapbox://styles/mapbox/navigation-day-v1",
      name: "Traffic Day",
      imageSrc: TrafficDay,
    },
    {
      style: "mapbox://styles/mapbox/navigation-night-v1",
      name: "Traffic Night",
      imageSrc: TrafficNight,
    },
  ];

  const handleStyleSelect = (style) => {
    setMapStyle(style);
    setVisible(false);
  };

  const itemTemplate = (style) => {
    return (
      <div 
        className={classNames("col-6 md:col-4 p-2", { 
          'bg-gray-200': mapStyle === style.style 
        })}
        onClick={() => handleStyleSelect(style.style)}
      >
        <div className="border-1 surface-border border-round p-3 cursor-pointer hover:surface-100 transition-colors transition-duration-150">
          <div className="flex flex-column align-items-center">
            <img 
              src={style.imageSrc} 
              alt={style.name}
              className="w-full border-round shadow-2 mb-2" 
              style={{ height: '100px', objectFit: 'cover' }}
            />
            <span className="text-sm font-medium">{style.name}</span>
          </div>
        </div>
      </div>
    );
  };

  const startContent = (
    <React.Fragment>
      <i className="pi pi-map mr-2"></i>
      <span className="font-medium">Map Styles</span>
    </React.Fragment>
  );

  return (
    <div className="fixed bg-white"  style={{ width:25, height:25,right: '1rem', top: '200px', zIndex: 1000,marginTop:'4%' }}>
      <i className="pi pi-map bg-white ml-1 mt-1" onClick={() => setVisible(true)}></i>
      <Sidebar
        visible={visible}
        onHide={() => setVisible(false)}
        position="right"
        className="p-sidebar-md"
        header={startContent}
      >
        <div className="grid">
          {styles.map((style) => itemTemplate(style))}
        </div>
      </Sidebar>
    </div>
  );
}