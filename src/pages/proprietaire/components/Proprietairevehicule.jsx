import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Image } from "primereact/image";

export default function Proprietairevehicule({ visible, setVisible, data }) {
    console.log("Proprietairevehicule data:", data);
    return (
        <Dialog
            header='Voitures'
            visible={visible}
            onHide={() => {
                setVisible(false)
            }}
            headerClassName="text-white"
            headerStyle={{
                background: "#840410"
            }}
            maximizable
            style={{ width: "68vw" }}
        >
            <div className="mt-5">
                <DataTable
                    value={data}
                    tableStyle={{ minWidth: "50rem", fontSize: 14 }}
                    className=""
                    // paginator
                    rowsPerPageOptions={[5, 10, 25, 50]}
                >

                    <Column
                        field="PROPRIETAIRE"
                        header='Véhicule'
                        frozen
                        headerStyle={{ width: "20rem" }}
                        body={(item) => {
                            const css = `
                                                                                                                                        .round-indicator .p-image-preview-indicator {
                                                                                                                                                  border-radius: 50%
                                                                                                             }`;
                            return (
                                <>
                                    <div className="d-flex round-indicator">
                                        <Image
                                            src={item?.PHOTO ? item?.PHOTO : ''}
                                            alt="Image"
                                            className="rounded-5"
                                            imageClassName="rounded-5 object-fit-cover"
                                            imageStyle={{ width: "50px", height: "50px" }}
                                            style={{ width: "50px", height: "50px" }}
                                            preview
                                        />
                                        <div className="ml-2 ">
                                            <div className="font-bold" style={{fontSize:15}}>
                                                {`${item.marques?.DESC_MARQUE} / ${item?.modele?.DESC_MODELE}  `}
                                            </div>
                                            <div className="font-muted mt-1 " style={{fontSize:10}}>
                                                <span>
                                                    <i className="pi pi-ticket " style={{fontSize:'0.8rem'}}> </i>
                                                    <span className="ml-2">{`${item?.PLAQUE}  `}</span>
                                                </span>
                                                
                                            </div>
                                        </div>
                                    </div>
                                    <style>{css}</style>
                                </>
                            );
                        }}
                    />
                    <Column
                    field="DESCRIPTION"
                    header="Couleur"
                    sortable
                    body={(item) => {
                        
                        return <div  style={{background:`#${item.COULEUR}`,width:20,height:20,borderRadius:50}}></div>;
    
                    }}
                    />

                   <Column
                        header='Kilometrage'
                        body={(item) => {
                            return (
                                <div>
                                    {item?.KILOMETRAGE} km/h
                                </div>
                            )
                        }}
                    />
                    <Column
                        header='Numero chassis'
                        body={(item) => {
                            return (
                                <div>
                                    {item?.NUMERO_CHASSIS}
                                </div>
                            )
                        }}
                    />

                </DataTable>
            </div>
        </Dialog>
    )
}