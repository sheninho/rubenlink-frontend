"use client"
import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosService from '../services/axiosService';
import { API_URL } from '../services/authService';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState({ firstName: '', lastName: '', phoneNumber:'' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosService.get(`${API_URL}user/profile/`)
            .then(response => {
                setUser({ firstName: response.data.first_name, lastName: response.data.last_name, phoneNumber: response.data.phone_number });
                setLoading(false);
            })
            .catch(error => {
                console.error('Error fetching user data:', error);
                setLoading(false);
            });
    }, []);

    const updateUser = (userData) => {
        axiosService.put(`${API_URL}user/profile/`, userData)
            .then(response => {
                setUser({ firstName: response.data.first_name, lastName: response.data.last_name, phoneNumber: response.data.phone_number });
            })
            .catch(error => {
                console.error('Error updating user data:', error);
            });
    };

    return (
        <UserContext.Provider value={{ user, updateUser, loading }}>
            {!loading && children}
        </UserContext.Provider>
    );
};
