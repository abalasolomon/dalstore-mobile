import axios from "axios";
import {
  SUPPORT_CREATE_REQUEST,
  SUPPORT_CREATE_SUCCESS,
  SUPPORT_CREATE_FAIL,
  SUPPORT_REPLY_REQUEST,
  SUPPORT_REPLY_SUCCESS,
  SUPPORT_REPLY_FAIL,
  SUPPORT_DETAILS_REQUEST,
  SUPPORT_DETAILS_SUCCESS,
  SUPPORT_DETAILS_FAIL,
  SUPPORT_LIST_REQUEST,
  SUPPORT_LIST_SUCCESS,
  SUPPORT_LIST_FAIL,
  SUPPORT_ALL_LIST_REQUEST,
  SUPPORT_ALL_LIST_SUCCESS,
  SUPPORT_ALL_LIST_FAIL,
} from "../constants/supportConstants";
import { API_URL } from "../../config/apiConfig";


// Create Ticket
export const createSupportTicket = (subject, message) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUPPORT_CREATE_REQUEST });

    const { userLogin: { userInfo } } = getState();

    const config = {
      headers: { Authorization: `Bearer ${userInfo.access}` }
    };

    const { data } = await axios.post(
      `${API_URL}/api/support/create/`,
      { subject, message },
      config
    );

    dispatch({
      type: SUPPORT_CREATE_SUCCESS,
      payload: data,
    });

  } catch (error) {
    dispatch({
      type: SUPPORT_CREATE_FAIL,
      payload: error.response?.data?.detail || error.message
    });
  }
};


// Reply to Ticket
export const replySupportTicket = (ticketId, message) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUPPORT_REPLY_REQUEST });

    const { userLogin: { userInfo } } = getState();

    const config = {
      headers: { Authorization: `Bearer ${userInfo.access}` }
    };

    const { data } = await axios.post(
      `${API_URL}/api/support/${ticketId}/reply/`,
      { message },
      config
    );

    dispatch({
      type: SUPPORT_REPLY_SUCCESS,
      payload: data,
    });

  } catch (error) {
    dispatch({
      type: SUPPORT_REPLY_FAIL,
      payload: error.response?.data?.detail || error.message
    });
  }
};


// Get Ticket Details
export const getSupportTicketDetails = (ticketId) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUPPORT_DETAILS_REQUEST });

    const { userLogin: { userInfo } } = getState();

    const config = {
      headers: { Authorization: `Bearer ${userInfo.access}` }
    };

    const { data } = await axios.get(
      `${API_URL}/api/support/${ticketId}/`,
      config
    );

    dispatch({
      type: SUPPORT_DETAILS_SUCCESS,
      payload: data,
    });

  } catch (error) {
    dispatch({
      type: SUPPORT_DETAILS_FAIL,
      payload: error.response?.data?.detail || error.message
    });
  }
};


// List user's tickets
export const listSupportTickets = () => async (dispatch, getState) => {
  try {
    dispatch({ type: SUPPORT_LIST_REQUEST });

    const { userLogin: { userInfo } } = getState();

    const config = {
      headers: { Authorization: `Bearer ${userInfo.access}` }
    };

    const { data } = await axios.get(
      `${API_URL}/api/support/my-tickets`,
      config
    );

    dispatch({
      type: SUPPORT_LIST_SUCCESS,
      payload: data,
    });

  } catch (error) {
    dispatch({
      type: SUPPORT_LIST_FAIL,
      payload: error.response?.data?.detail || error.message
    });
  }
};

export const listAllSupportTickets = () => async (dispatch, getState) => {
  try {
    dispatch({ type: SUPPORT_ALL_LIST_REQUEST });

    const { userLogin: { userInfo } } = getState();

    const config = {
      headers: { Authorization: `Bearer ${userInfo.access}` }
    };

    const { data } = await axios.get(
      `${API_URL}/api/support/tickets`,
      config
    );

    dispatch({
      type: SUPPORT_ALL_LIST_SUCCESS,
      payload: data,
    });

  } catch (error) {
    dispatch({
      type: SUPPORT_ALL_LIST_FAIL,
      payload: error.response?.data?.detail || error.message
    });
  }
};