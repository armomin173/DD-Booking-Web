import axios from 'axios'
import React, { createContext, useEffect, useState } from 'react'

export const AdminContext = createContext()
const AdminProvider = ({children}) => {
    const [AdminData, setAdminData] = useState({})
    const [allbuses, setallBuses] = useState({})

    // useEffect(() => {
    //  const featchadmindata = async ()=>{
    //   await axios.get(`${import.meta.env.VITE_BASE_URI}/api/admin/dashboard`,{withCredentials:true})
    //   .then((res)=>{
    //   console.log(res);
    //   setAdminData(res.data)
    //   })
    //   .catch((err)=>{
    //     console.log(err.message); 
    //   })
    //  }
    //  featchadmindata()
    // }, [])

   
    
    
  return (
    <AdminContext.Provider value={{AdminData,setAdminData,allbuses,setallBuses}}>
       {children}
    </AdminContext.Provider>
  )
}

export default AdminProvider