import React, { createContext, useState } from "react";

export const BusContext = createContext();

const BusProvider = ({ children }) => {
  const [bus, setbus] = useState([]);

  return (
    <BusContext.Provider value={{ bus, setbus }}>
      {children}
    </BusContext.Provider>
  );
};

export default BusProvider;
