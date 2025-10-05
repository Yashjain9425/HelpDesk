import React from 'react';
import { createRoot } from 'react-dom/client';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Tickets from './pages/Tickets';
import NewTicket from './pages/NewTicket';
import TicketDetail from './pages/TicketDetail';


function App() {
return (
    
    <Routes>
    <Route path="/tickets" element={<Tickets/>} />
    <Route path="/tickets/new" element={<NewTicket/>} />
    <Route path="/tickets/:id" element={<TicketDetail/>} />
    <Route path="/login" element={<Login/>} />
    <Route path="/" element={<Tickets/>} />
    </Routes>
    
);
}

export default App
