import { useEffect, useState } from "react"
import fetchApi from "../../../helpers/fetchApi"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Image } from 'primereact/image'

export default function ProprietaireChauffeur({ datas }) {
   const [loading, setLoading] = useState(true)
   const [data, setData] = useState([])
   const [datacar, setDatacar] = useState()
   useEffect(() => {
      (async () => {
         try {
            setLoading(true)
            const res = await fetchApi(`/admin/chauffeur/byproprio/${datas}`)
            setData(res?.result?.data || [])
            setDatacar(res.result?.car)
         } catch (error) {
            console.error(error)
         } finally {
            setLoading(false)
         }
      })()
   }, [datas])

   const formatImageUrl = (url) => {
      return url ? url.replace(/\\/g, '/') : ''
   }

   return (
      <div>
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
            <Column
               header="Chauffeur"
               body={(item) => {
                  const imageUrl = formatImageUrl(item?.PHOTO_PASSPORT)
                  return (
                     <div className="d-flex align-items-center gap-2">
                        <Image
                           src={imageUrl}
                           alt="Photo"
                           className="rounded-5 mt-3"
                           imageClassName="rounded-5 object-fit-cover"
                           imageStyle={{ width: "40px", height: "40px" }}
                           style={{ width: "40px", height: "40px" }}
                           preview
                        />
                        <div>
                           <div className="font-bold">
                              {`${item?.NOM} ${item?.PRENOM}`}
                           </div>
                           <div className="text-sm text-color-secondary">
                              {item?.NUMERO_TELEPHONE}
                           </div>
                        </div>
                     </div>
                  )
               }}
            />
            
            <Column
               field="NUMERO_PERMIS"
               header="Permis"
            />
            
            <Column
               field="DATE_EXPIRATION_PERMIS"
               header="Expiration permis"
               body={(item) => new Date(item.DATE_EXPIRATION_PERMIS).toLocaleDateString()}
            />
            
            <Column
               header="Adresse"
               body={(item) => (
                  <div>
                     {item?.provinceproprio?.PROVINCE_NAME}, 
                     {item?.communeproprio?.COMMUNE_NAME}
                  </div>
               )}
            />
         </DataTable>
      </div>
   )
}