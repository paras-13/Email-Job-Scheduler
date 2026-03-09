import { useEffect } from 'react'
import apiClient from './axios'
import AppRoutes from './routes/AppRoutes'
import {ToastContainer} from 'react-toastify'
import "react-toastify/dist/ReactToastify.css";
const App = () => {
  useEffect(() => {
    const testApi = async () => {
      try {
        const response = apiClient.get('/');
        console.log(response);
      }
      catch(err) {
        console.log(err);
      }
    }
    testApi();
  }, [])
  return (
    <>
      <ToastContainer />
      <AppRoutes />
    </>
  )
}

export default App;