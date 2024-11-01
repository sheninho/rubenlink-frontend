"use client"
import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Actions
const SET_POST_DETAILS = 'SET_POST_DETAILS';
const RESET_POST = 'RESET_POST';
const ADVANCE_STEP = 'ADVANCE_STEP';

// Reducer
function postReducer(state, action) {
    switch (action.type) {
        case SET_POST_DETAILS:
            return { ...state, ...action.payload };
        case RESET_POST:
            if (typeof localStorage !== 'undefined') {
                localStorage.removeItem('postId');
                localStorage.removeItem('postStep');
            }
            return { id: null, step: '0' };

        case ADVANCE_STEP:
            const nextStep = parseInt(state.step) + 1;
            return { ...state, step: nextStep.toString() };
        default:
            throw new Error(`Unhandled action type: ${action.type}`);
    }
}

const PostContext = createContext();

export const PostProvider = ({ children }) => {
    
    const [state, dispatch] = useReducer(postReducer, {
        id: typeof localStorage !== 'undefined' ? localStorage.getItem('postId') || null : null,
        step: typeof localStorage !== 'undefined' ? localStorage.getItem('postStep') || '0' : '0'
    });

    useEffect(() => {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('postId', state.id);
            localStorage.setItem('postStep', state.step);
        }
    }, [state.id, state.step]);

    const setPostDetails = (id, step) => {
        dispatch({ type: SET_POST_DETAILS, payload: { id, step } });
    };

    const resetPost = () => {
        dispatch({ type: RESET_POST });
    };

    const nextStep = () => {
        dispatch({ type: ADVANCE_STEP });
    };

    return (
        <PostContext.Provider value={{ state, setPostDetails, resetPost, nextStep }}>
            {children}
        </PostContext.Provider>
    );
};

// Hook pour utiliser le contexte
export const usePost = () => useContext(PostContext);
