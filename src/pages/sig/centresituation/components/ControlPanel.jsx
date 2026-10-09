import React, { useState } from "react";
import { TabView, TabPanel } from 'primereact/tabview';
import { Badge } from "primereact/badge";
import { Button } from 'primereact/button';
import { Collapse } from 'react-bootstrap';
import {
  Car,
  Navigation,
  Circle,
  ChevronUp,
  ChevronDown,
  Eye,
  MapPin,
  Clock,
  Fuel,
  Gauge,
  Route,
  X,
  Activity,
} from "lucide-react";
import CarListItem from "./CarListItem";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import { InputText } from "primereact/inputtext";

export default function ControlPanel({ cars, onCarDetailsClick }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
 
  const onlineCars = cars.filter((car) => car.status === "online");
  const offlineCars = cars.filter((car) => car.status === "offline");

  const renderTabHeader = (label, count, icon = null) => (
    <div className="d-flex align-items-center">
      {icon && <span className="me-2">{icon}</span>}
      <span className="text-nowrap me-2">{label}</span>
      <Badge value={count} severity="info" />
    </div>
  );

  const renderCarList = (carList) => (
    <div className="p-3" style={{ maxHeight: '208px', overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
      {carList.map((car) => (
        <CarListItem
          key={car.id}
          car={car}
          onDetailsClick={onCarDetailsClick}
        />
      ))}
    </div>
  );

  return (
    <div 
        className="container bg-white shadow-lg border-top rounded-top"
  style={{
    position: 'fixed',
    width: 'calc(100% - 40px)',
    maxWidth: '75%', 
    bottom: 0,
    left: '58%',
    transform: 'translateX(-50%)',
    zIndex: 10,
    // width: 'auto',      // ou un width fixe, selon vos besoins
    margin: '0 20px',  
    borderTopLeftRadius: '12px',
    borderTopRightRadius: '12px',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.15)'
  }}
    >
      {/* Header avec tabs et bouton collapse */}
      <div className="d-flex justify-content-between align-items-center border-bottom">
        <div className="flex-grow-1">
          <TabView 
            activeIndex={activeIndex} 
            onTabChange={(e) => setActiveIndex(e.index)}
            className="custom-tabview"
          >
            <TabPanel 
              header={renderTabHeader("Tous", cars.length)}
              headerClassName="px-3 py-2"
            >
              {/* Contenu géré par Collapse */}
            </TabPanel>
            <TabPanel 
              header={renderTabHeader(
                "En mouvement", 
                onlineCars.length, 
                <Circle 
                  className="text-success" 
                  style={{ width: '12px', height: '12px', fill: 'currentColor' }} 
                />
              )}
              headerClassName="px-3 py-2"
            >
              {/* Contenu géré par Collapse */}
            </TabPanel>
            <TabPanel 
              header={renderTabHeader(
                "Au repos", 
                offlineCars.length, 
                <Circle 
                  className="text-muted" 
                  style={{ width: '12px', height: '12px', fill: 'currentColor' }} 
                />
              )}
              headerClassName="px-3 py-2"
            >
              {/* Contenu géré par Collapse */}
            </TabPanel>
          </TabView>
        </div>
        <InputText placeholder="Recherche..." className="w-25 mr-5" />
        <Button
          icon={
            <span 
              className="d-inline-block transition-all"
              style={{ 
                transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease'
              }}
            >
              <ChevronUp size={20} />
            </span>
          }
          className="p-button-text p-button-rounded me-2"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label="Toggle panel"
        />
      </div>

      {/* Contenu collapsible */}
      <Collapse in={!isCollapsed}>
        <div>
          {activeIndex === 0 && renderCarList(cars)}
          {activeIndex === 1 && renderCarList(onlineCars)}
          {activeIndex === 2 && renderCarList(offlineCars)}
        </div>
      </Collapse>

      <style jsx>{`
        .custom-tabview .p-tabview-nav {
          border-bottom: none;
          background: transparent;
        }
        
        .custom-tabview .p-tabview-header {
          border-bottom: 2px solid transparent;
        }
        
        .custom-tabview .p-tabview-header.p-highlight {
          border-bottom-color: var(--primary-color);
          background-color: rgba(var(--primary-color-rgb), 0.1);
        }
        
        .custom-tabview .p-tabview-panels {
          display: none; /* On cache les panels par défaut car on gère le contenu avec Collapse */
        }
        
        .transition-all {
          transition: all 0.3s ease;
        }
        
        .rounded-top {
          border-top-left-radius: 12px;
          border-top-right-radius: 12px;
        }
      `}</style>
    </div>
  );
}