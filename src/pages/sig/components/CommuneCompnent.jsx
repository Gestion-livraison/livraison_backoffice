
import { Badge } from "primereact/badge";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { TabPanel, TabView } from "primereact/tabview";
import { useState } from "react";

export default function CommuneCompnent({province,focusMarker,fetchtaalcomune}) {
    const [visible, setVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0)
     
    const showModal = () => {
        setVisible(true);
    };
    return (
        <>
        
        {province?.map((donnee)=>{
            return(
                <>
                <div className="d-flex mb-2" style={{border:'1px solid #ddd',borderRadius:12,height:60}}>
                <i className="pi pi-map-marker text-success mt-3 ml-2" ></i>
            
                <div className="ml-2 mt-2" onClick={()=>{
                    focusMarker(donnee.PROVINCE_LATITUDE,donnee.PROVINCE_LONGITUDE)
                    fetchtaalcomune(donnee.PROVINCE_ID)
                }}>
                    <div className=" mb-2">{donnee.PROVINCE_NAME}</div>
                </div>
            </div> 
                </>
              )
             }) }  

          
            {visible ? <Dialog
                visible={visible}
                header='Commune'
                onHide={() => { setVisible(false) }}
                headerStyle={{
                    width: '70vw'
                }}
            >

                <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} >
                    <TabPanel headerClassName="flex align-items-center" headerTemplate={() => {
                        return (
                            <div className={`flex align-items-center gap-2 p-3`} style={{ cursor: 'pointer' }} >

                                <span className="font-bold white-space-nowrap">Acteurs Institutionel</span>

                            </div>
                        )
                    }}>
                        <DataTable>
                            <Column
                                header='Nom'
                            />
                            <Column
                                header='Prénom'
                            />
                            <Column
                                header='Téléphone'
                            />
                            <Column
                                header='Téléphone'
                            />
                        </DataTable>
                    </TabPanel>
                    <TabPanel headerClassName="flex align-items-center" headerTemplate={() => {
                        return (
                            <div className={`flex align-items-center gap-2 p-3`} style={{ cursor: 'pointer' }} >

                                <span className="font-bold white-space-nowrap">Acteurs Locaux</span>

                            </div>
                        )
                    }}>

                        <DataTable>
                            <Column
                                header='Nom'
                            />
                            <Column
                                header='Prénom'
                            />
                            <Column
                                header='Téléphone'
                            />
                            <Column
                                header='Téléphone'
                            />
                        </DataTable>
                    </TabPanel>

                    <TabPanel headerClassName="flex align-items-center" headerTemplate={() => {
                        return (
                            <div className={`flex align-items-center gap-2 p-3`} style={{ cursor: 'pointer' }} >

                                <span className="font-bold white-space-nowrap">Projets</span>

                            </div>
                        )
                    }}>

                        <DataTable>
                            <Column
                                header='Nom'
                            />
                            <Column
                                header='Prénom'
                            />
                            <Column
                                header='Téléphone'
                            />
                            <Column
                                header='Téléphone'
                            />
                        </DataTable>
                    </TabPanel>
                    <TabPanel headerClassName="flex align-items-center" headerTemplate={() => {
                        return (
                            <div className={`flex align-items-center gap-2 p-3`} style={{ cursor: 'pointer' }} >

                                <span className="font-bold white-space-nowrap">Partenaore Techniques et financieres</span>

                            </div>
                        )
                    }}>

                        <DataTable>
                            <Column
                                header='Nom'
                            />
                            <Column
                                header='Prénom'
                            />
                            <Column
                                header='Téléphone'
                            />
                            <Column
                                header='Téléphone'
                            />
                        </DataTable>
                    </TabPanel>
                </TabView>

            </Dialog> : null}
        </>
    )
}