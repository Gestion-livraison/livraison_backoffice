import { Column } from "primereact/column"
import { DataTable } from "primereact/datatable"
import { useEffect, useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import { Image } from "primereact/image"

export default function ProprietaireItineraire({ datas }) {
   const [loading, setLoading] = useState(true)
   const [data, setData] = useState([])
   const [datacar, setDatacar] = useState()
   useEffect(() => {
      ;(async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/itineraire/byproprietaire/${datas}`)
            setData(res?.result?.data.rows || [])
            setDatacar(res.result?.car)
         } catch (error) {
            console.error(error)
         } finally {
            setLoading(false)
         }
      })()
   }, [datas])
   return (
      <>
         <DataTable
            value={data}
            loading={loading}
            stripedRows
            paginator
            rows={5}
            size="small"
            className="p-datatable-sm border-round-xl"
            emptyMessage="Aucun chauffeur trouvé"
         >
            <Column field="NUMERO_PERMIS" header="Itineraire" body={(item) => <div>{item?.DESCRIPTION}</div>} />

            <Column
               field="DATE_EXPIRATION_PERMIS"
               header="Temps de repos"
               body={(item) => <div>{item?.TEMPS_REPOS} min</div>}
            />
         </DataTable>
      </>
   )
}
