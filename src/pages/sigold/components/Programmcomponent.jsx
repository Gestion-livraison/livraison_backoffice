import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

export default function Programmcomponent({donnepro}) {
    
    return (
        <>
            <div>

               <DataTable
               value={donnepro}
               tableStyle={{ minWidth: "50rem", fontSize: 14 }}
               >
                <Column
                    header='Effectif jeune'
                    body={(item) => {
                        return <span>{item.JEUNE_EFFECTIFIF}</span>;
                      }}
                />
                
                <Column
                    header='Nombre'
                    body={(item) => {
                        return <span>{item.JEUNE_NOMBRE}</span>;
                      }}
                />
                <Column
                    header='Individu'
                    body={(item) => {
                        return <span>{item.JEUNE_INDIVIDU}</span>;
                      }}
                />
                <Column
                    header='Femmes effectif'
                    body={(item) => {
                        return <span>{item.FEMMES_NOMBRE}</span>;
                      }}
                />
                <Column
                    header='Nombre'
                    body={(item) => {
                        return <span>{item.FEMMES_EFFECTIF}</span>;
                      }}
                />
                <Column
                    header='individu'
                    body={(item) => {
                        return <span>{item.FEMME_INDIVIDUS}</span>;
                      }}
                />
                <Column
                    header='Total coperative'
                    body={(item) => {
                        return <span>{item.TOTAUX_COPERATIVE}</span>;
                      }}
                />
                <Column
                    header='Total'
                    body={(item) => {
                        return <span>{item.TOTAUX_INDIVIDU}</span>;
                      }}
                />
               </DataTable>
            </div>
        </>
    )
}