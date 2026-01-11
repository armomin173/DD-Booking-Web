import axios from 'axios'
import React, { createContext, useEffect, useState } from 'react'

export const RouteContex = createContext()
const RouteProvider = ({children}) => {
      const [route, setroute] = useState({})

      useEffect(() => {
       const featchRoute = async ()=>{
        await axios.get(`${import.meta.env.VITE_BASE_URI}/api/admin/route/get`,{withCredentials:true})
        .then((res)=>{
          if(res.data.success === true){
            setroute(res.data)
          }
        })
        .catch((err)=>{
        console.log(err);
        })
       }
       featchRoute()
      }, [])
      
    

    
  return (
    <RouteContex.Provider value={{route,setroute}}>
     {children}
    </RouteContex.Provider>
  )
}

export default RouteProvider;