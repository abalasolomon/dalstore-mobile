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
  
  
  // Create Ticket Reducer
  export const supportCreateReducer = (state = {}, action) => {
    switch (action.type) {
      case SUPPORT_CREATE_REQUEST:
        return { loading: true };
      case SUPPORT_CREATE_SUCCESS:
        return { loading: false, success: true, ticket: action.payload };
      case SUPPORT_CREATE_FAIL:
        return { loading: false, error: action.payload };
      default:
        return state;
    }
  };
  
  
  // Reply Reducer
  export const supportReplyReducer = (state = {}, action) => {
    switch (action.type) {
      case SUPPORT_REPLY_REQUEST:
        return { loading: true };
      case SUPPORT_REPLY_SUCCESS:
        return { loading: false, success: true, reply: action.payload };
      case SUPPORT_REPLY_FAIL:
        return { loading: false, error: action.payload };
      default:
        return state;
    }
  };
  
  
  // Ticket Details Reducer
  export const supportDetailsReducer = (state = { ticket: {} }, action) => {
    switch (action.type) {
      case SUPPORT_DETAILS_REQUEST:
        return { ...state, loading: true };
      case SUPPORT_DETAILS_SUCCESS:
        return { loading: false, ticket: action.payload };
      case SUPPORT_DETAILS_FAIL:
        return { loading: false, error: action.payload };
      default:
        return state;
    }
  };
  
  
  // User Ticket List Reducer
  export const supportListReducer = (state = { tickets: [] }, action) => {
    switch (action.type) {
      case SUPPORT_LIST_REQUEST:
        return { loading: true };
      case SUPPORT_LIST_SUCCESS:
        return { loading: false, tickets: action.payload };
      case SUPPORT_LIST_FAIL:
        return { loading: false, error: action.payload };
      default:
        return state;
    }
  };
  // User Ticket List Reducer
  export const allSupportListReducer = (state = { tickets: [] }, action) => {
    switch (action.type) {
      case SUPPORT_ALL_LIST_REQUEST:
        return { loading: true };
      case SUPPORT_ALL_LIST_SUCCESS:
        return { loading: false, tickets: action.payload };
      case SUPPORT_ALL_LIST_FAIL:
        return { loading: false, error: action.payload };
      default:
        return state;
    }
  };
  