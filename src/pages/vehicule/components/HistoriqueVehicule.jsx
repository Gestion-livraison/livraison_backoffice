import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { setToastAction } from "../../../store/actions/appActions"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import Loading from "../../../components/app/Loading"
import { useIntl } from "react-intl"
import { Image } from "primereact/image"
import PropTypes from "prop-types"
import Axios from "axios"
import moment from "moment"

export default function HistoriqueVehicule({ truckingcar,data}) {
  const [globalLoading, setGloabalLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [totalRecords, setTotalRecords] = useState(1)
  const [trucking, setTrucking] = useState([])
  const [addressCache, setAddressCache] = useState({})
  const intl = useIntl()
  const dispacth = useDispatch()

  // Fonction pour calculer la distance entre deux points GPS (formule de Haversine)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance en km
  }

  // Fonction pour récupérer le nom de l'adresse à partir des coordonnées
  const getAddressName = useCallback(async (lat, lng) => {
    const cacheKey = `${lat},${lng}`
    
    // Vérifier si l'adresse est déjà en cache
    if (addressCache[cacheKey]) {
      return addressCache[cacheKey]
    }

    try {
      const response = await Axios.get(
        `https://nominatim.openstreetmap.org/reverse`,
        {
          params: {
            format: "json",
            lat: lat,
            lon: lng,
            zoom: 18,
            addressdetails: 1
          }
        }
      )

      const address = response.data.display_name || "Adresse inconnue"
      
      // Mettre à jour le cache
      setAddressCache(prev => ({
        ...prev,
        [cacheKey]: address
      }))
      
      return address
    } catch (error) {
      console.error("Erreur de géocodage inversé:", error)
      return "Erreur de chargement de l'adresse"
    }
  }, [addressCache])

  // Fonction pour calculer la distance totale du trajet
  const calculateTotalDistance = (features) => {
    if (!features || features.length < 2) return 0
    
    let totalDistance = 0
    
    for (let i = 1; i < features.length; i++) {
      const prevPoint = features[i-1].geometry.coordinates
      const currentPoint = features[i].geometry.coordinates
      
      if (prevPoint.length >= 2 && currentPoint.length >= 2) {
        const [lon1, lat1] = prevPoint
        const [lon2, lat2] = currentPoint
        totalDistance += calculateDistance(lat1, lon1, lat2, lon2)
      }
    }
    
    return totalDistance
  }

  // Fonction pour extraire les infos du trajet
  const getRouteInfo = useCallback(async (course) => {
    try {
      // Construire l'URL du GeoJSON
      const geoJsonUrl = `https://metebusiness.com:8443${course.PATH_FILE.replace('/var/www/html', '')}`
      
      // Télécharger le fichier GeoJSON
      const geoJsonRes = await Axios.get(geoJsonUrl)
      const geoJsonData = geoJsonRes.data
      
      const metadata = geoJsonData.metadata || {}
      const routeInfo = metadata.route_info || {}
      const features = geoJsonData.features || []
      
      let departAddress = "Chargement..."
      let arriveeAddress = "Chargement..."
      let distance = 0

      // Récupérer les coordonnées de départ et d'arrivée
      const startPoint = routeInfo.start_point || (features[0]?.geometry?.coordinates || [])
      const endPoint = routeInfo.end_point || (features[features.length - 1]?.geometry?.coordinates || [])
      
      // CALCULER LA DISTANCE EXACTE BASÉE SUR TOUS LES POINTS
      if (features.length > 1) {
        distance = calculateTotalDistance(features)
      } else if (routeInfo.total_distance_km) {
        // Utiliser la valeur des métadonnées si disponible
        distance = parseFloat(routeInfo.total_distance_km)
      } else {
        // Calculer une distance approximative entre départ et arrivée
        if (startPoint.length >= 2 && endPoint.length >= 2) {
          const [lon1, lat1] = startPoint
          const [lon2, lat2] = endPoint
          distance = calculateDistance(lat1, lon1, lat2, lon2)
        }
      }
      
      // Récupérer les noms d'adresse
      if (startPoint.length >= 2) {
        departAddress = await getAddressName(startPoint[1], startPoint[0])
      }
      
      if (endPoint.length >= 2) {
        arriveeAddress = await getAddressName(endPoint[1], endPoint[0])
      }

      // Calculer la durée
      const startTime = features[0]?.properties?.timestamp ? new Date(features[0].properties.timestamp) : new Date(course.TRIP_START)
      const endTime = features[features.length - 1]?.properties?.timestamp ? new Date(features[features.length - 1].properties.timestamp) : new Date(course.TRIP_END)
      const durationMs = endTime - startTime
      const durationMin = Math.floor(durationMs / 60000)

      return {
        depart: departAddress,
        arrivee: arriveeAddress,
        distance: `${distance.toFixed(2)} km`,
        duree: `${durationMin} min`,
      }
    } catch (error) {
      console.error("Erreur de traitement de la course:", error)
      
      // En cas d'erreur, utiliser les coordonnées de base
      const departAddress = await getAddressName(course.LATITUDE, course.LONGITUDE)
      
      // Calculer la durée à partir des timestamps de début/fin
      const startTime = new Date(course.TRIP_START)
      const endTime = new Date(course.TRIP_END)
      const durationMs = endTime - startTime
      const durationMin = Math.floor(durationMs / 60000)
      
      return {
        depart: departAddress,
        arrivee: departAddress, // Même adresse pour les deux en cas d'erreur
        distance: "0.00 km", // Valeur par défaut
        duree: `${durationMin} min`,
      }
    }
  }, [getAddressName])

  const fetchHistoriqueTrajet = useCallback(async () => {
    try {
      setLoading(true)
      const baseurl = `http://31.97.54.87:8000/api/get_historiques_trajets/?device_uid=${truckingcar?.[0]?.DEVICE_UID}`
      const historiqueRes = await Axios.get(baseurl)
      
      if (!historiqueRes.data || historiqueRes.data.length === 0) {
        setTrucking([])
        setTotalRecords(0)
        return
      }
      
      // Traiter les données
      const processedData = await Promise.all(
        historiqueRes.data.map(async (course) => {
          try {
            const routeInfo = await getRouteInfo(course)
            return {
              ...course,
              routeInfo
            }
          } catch (error) {
            console.error("Erreur de traitement de la course:", error)
            return {
              ...course,
              routeInfo: {
                depart: "Erreur",
                arrivee: "Erreur",
                distance: "Erreur",
                duree: "Erreur",
              }
            }
          }
        })
      )
      
      setTrucking(processedData)
      setTotalRecords(processedData.length)
    } catch (error) {
      console.error("Erreur lors de la récupération des trajets:", error)
      dispacth(setToastAction({ 
        severity: 'error', 
        summary: 'Erreur', 
        detail: 'Impossible de charger les données de trajet' 
      }))
    } finally {
      setLoading(false)
    }
  }, [truckingcar?.[0]?.DEVICE_UID, dispacth, getRouteInfo])

  useEffect(() => {
    if (truckingcar?.[0]?.DEVICE_UID) {
      fetchHistoriqueTrajet()
    }
  }, [fetchHistoriqueTrajet, truckingcar?.[0]?.DEVICE_UID])

  const formatDate = (dateString) => {
    return moment(dateString).format('DD/MM/YYYY HH:mm:ss')
  }

  return (
    <>
      {globalLoading && <Loading />}
      <div className="mt-5 container">
        <div className="d-flex align-items-center justify-content-between">
          <h4 className="mb-3">Historique des trajets</h4>
        </div>
        
        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <div className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                type="search"
                placeholder={intl.formatMessage({ id: "liste.recherche" })}
                className="p-inputtext-sm"
                style={{ minWidth: 300 }}
              />
            </div>
          </div>
          <Button
            icon="pi pi-refresh"
            rounded
            onClick={fetchHistoriqueTrajet}
            tooltip="Actualiser"
            tooltipOptions={{ position: "bottom" }}
          />
        </div>
        
        <div className="content">
          <div className="shadow rounded mt-3 pr-1 bg-white">
            <DataTable
              value={trucking}
              paginator
              rows={10}
              totalRecords={totalRecords}
              loading={loading}
              emptyMessage="Aucun trajet trouvé"
            >
              <Column
                header="Véhicule"
                body={() => {
                  const vehicle = truckingcar?.[0]
                  return (
                    <div className="d-flex align-items-center">
                      {data[0]?.PHOTO ? (
                        <Image
                          src={data[0].PHOTO}
                          alt="Véhicule"
                          className="rounded-5"
                                       imageClassName="rounded-5 object-fit-cover"
                                       imageStyle={{ width: "50px", height: "50px" }}
                                       style={{ width: "50px", height: "50px" }}
                                       preview
                        />
                      ) : (
                        <i className="pi pi-car mr-2" style={{ fontSize: '1.5rem' }} />
                      )}
                      <div className="ml-2">
                        <div className="font-bold ">
                          {data[0]?.marques?.DESC_MARQUE || 'Inconnu'} {data[0]?.modele?.DESC_MODELE || ''}
                        </div>
                        <div className="text-sm">
                           <i className="pi pi-tag text-primary"></i>
                          <span className="ml-2">{data[0]?.PLAQUE || 'Sans plaque'}</span>
                        </div>
                      </div>
                    </div>
                  )
                }}
              />

              <Column
                header="Début de course"
                body={(item) => (
                  <div>
                    <div className="font-bold">
                      {formatDate(item.TRIP_START)}
                    </div>
                    <div className="text-xs text-muted">
                      <i className="pi pi-map-marker text-success mr-1" />
                      {item.routeInfo.depart}
                    </div>
                  </div>
                )}
              />
              
              <Column
                header="Fin de course"
                body={(item) => (
                  <div>
                    <div className="font-bold">
                      {formatDate(item.TRIP_END)}
                    </div>
                    <div className="text-xs text-muted">
                      <i className="pi pi-map-marker text-danger mr-1" />
                      {item.routeInfo.arrivee}
                    </div>
                  </div>
                )}
              />
              
              <Column
                header="Distance"
                body={(item) => (
                  <div className="font-bold">
                    <i className="pi pi-arrows-h mr-1" />
                    {item.routeInfo.distance}
                  </div>
                )}
              />
              
              <Column
                header="Durée"
                body={(item) => (
                  <div className="font-bold">
                    <i className="pi pi-clock mr-1" />
                    {item.routeInfo.duree}
                  </div>
                )}
              />
            </DataTable>
          </div>
        </div>
      </div>
    </>
  )
}

HistoriqueVehicule.propTypes = {
  truckingcar: PropTypes.array.isRequired
}