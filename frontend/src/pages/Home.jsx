import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Home(){
  const [rooms, setRooms] = useState([]);

  useEffect(()=>{
    api.get('/rooms?available=true').then(r=> setRooms(r.data)).catch(console.error);
  },[]);

  return (
    <div>
      <h1>Available Rooms</h1>
      {rooms.length===0 && <p>No rooms found</p>}
      <ul>
        {rooms.map(r=> (
          <li key={r._id}>
            {r.number} - {r.building} - {r.type} - capacity: {r.capacity} - occupants: {r.occupants?.length || 0}
          </li>
        ))}
      </ul>
    </div>
  );
}
