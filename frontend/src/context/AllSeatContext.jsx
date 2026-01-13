import axios from "axios";
import { createContext, useEffect, useState } from "react";

export const AllSeatContext = createContext();

const AllSeatProvider = ({ children }) => {
  const [seatData, setSeatData] = useState([]);
  const [loadingSeats, setLoadingSeats] = useState(true);
  const [id, setid] = useState()

  useEffect(() => {
    const fetchSeats = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BASE_URI}/api/ticket/${id}`,{withCredentials:true}
        );
        console.log(res.data.seats);
        
        setSeatData(
          res.data.seats.map(seat => ({
            seatNo: seat.seatNo,
            status: seat.status ,
            seatId:seat._id
          }))
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSeats(false);
      }
    };

    fetchSeats();
  }, [id]);

  return (
    <AllSeatContext.Provider value={{ seatData, loadingSeats,setid }}>
      {children}
    </AllSeatContext.Provider>
  );
};

export default AllSeatProvider;
