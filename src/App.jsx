import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './App.css'

//theme
import "primereact/resources/themes/lara-light-indigo/theme.css";

//core
import "primereact/resources/primereact.min.css";
import SideBar from './components/app/SideBar';
// Bootstrap CSS
import "bootstrap/dist/css/bootstrap.min.css";
// Bootstrap Bundle JS
import "bootstrap/dist/js/bootstrap.bundle.min";
import 'primeicons/primeicons.css';
import Header from './components/app/Header';
import RoutesProvider from './routes/RoutesProvider';
import WelcomeRoutesProvider from './routes/WelcomeRoutesProvider';
import "/node_modules/primeflex/primeflex.css"
import { Toast } from 'primereact/toast';
import { useDispatch, useSelector } from 'react-redux';
import { toastSelector } from './store/selectors/appSelectors';
import { setLocaleAction, setToastAction } from './store/actions/appActions';
import { userSelector } from './store/selectors/userSelector';

import { setUserAction } from './store/actions/userActions';
import Loading from './components/app/Loading';
import fetchApi from './helpers/fetchApi';
import { useLocation } from 'react-router-dom';
import './styles/app/style.css';
import ChauffeurProvider from './routes/ChauffeurProvider';
import ChauffeurDashboardResponsive from './pages/espacepersonnel/ChauffeurEspaceComponent';

function App() {
    const toast = useRef(null);
    const appToast = useSelector(toastSelector)
    const dispatch = useDispatch()
    const user = useSelector(userSelector)
    const [loading, setLoading] = useState(true)

    useLayoutEffect(() => {
        try {
            dispatch(setUserAction(JSON.parse(localStorage.getItem('user'))))
            dispatch(setLocaleAction(localStorage.getItem('locale') || 'fr'))
            setLoading(false)
        } catch (error) {
            console.log(error)
        }
    }, [dispatch])
    useEffect(() => {
        if (appToast) {
          toast.current.clear()
            toast.current.show(appToast);
        }
    }, [appToast])
    const location = useLocation()

    useEffect(() => {
        (async () => {
            const connectedUser = JSON.parse(localStorage.getItem("user"))
            if (connectedUser) {
                const res = await fetchApi(`/admin/auth/connected_user_infos`)
                const newUser = {
                    ...connectedUser,
                    ...res.result
                }
                dispatch(setUserAction(newUser))
                localStorage.setItem('user', JSON.stringify(newUser))
            }
        }
        )()
    }, [location.pathname,dispatch])
    if (loading) {
        return <Loading />

    }
    if (!user) {
        return (
            <>
                <Toast ref={toast} position='top-left' onHide={() => {
                    dispatch(setToastAction(null))
                }} />
                <WelcomeRoutesProvider />
            </>
        )
    }
  
    return (
          <>
          <Toast ref={toast} position='top-center' onHide={() => {
              dispatch(setToastAction(null))
          }} />
        <div className="d-flex w-100">
          <div id="desktop-sidebar" style={{ zIndex: 2 }}>
            <SideBar />
          </div>
            <div className="main flex-1" /**style={{ maxWidth: "calc(100% - 70px)" }}**/>
                <Header />
                <RoutesProvider />
            </div>
        </div>
        </>
    )
}

export default App
