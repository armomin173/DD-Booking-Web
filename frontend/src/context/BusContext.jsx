import axios from "axios";
import React, { createContext, useEffect, useState } from "react";

export const BusContext = createContext();

const BusProvider = ({ children }) => {
  const [bus, setbus] = useState([]);

  // useEffect(() => {
  //      const featchRoute = async ()=>{
  //       await axios.get(`${import.meta.env.VITE_BASE_URI}/api/admin`,{withCredentials:true})
  //       .then((res)=>{
  //         if(res.data.success === true){
  //           setbus(res.data)
  //         }
  //       })
  //       .catch((err)=>{
  //       console.log(err);
  //       })
  //      }
  //      featchRoute()
  //     }, [])
      
  return (
    <BusContext.Provider value={{ bus, setbus }}>
      {children}
    </BusContext.Provider>
  );
};

export default BusProvider;
