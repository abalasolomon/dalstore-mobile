// //userActions.js
// import {
//   USER_LOGIN_FAIL,
//   USER_LOGIN_SUCCESS,
//   USER_LOGOUT,
//   USER_LOGIN_REQUEST,
//   USER_REGISTER_FAIL,
//   USER_REGISTER_SUCCESS,
//   USER_REGISTER_REQUEST,
// } from "../constants/userContants";
// // import axios from "axios";
// import axios from "../../auth/axiosConfig";

// import { API_URL } from "../../config/apiConfig";

// export const login = (loginData) => async (dispatch) => {
//   try {
//     dispatch({
//       type: USER_LOGIN_REQUEST,
//     });

//     const config = {
//       headers: {
//         "Content-type": "application/json",
//       },
//     };

//     const { data } = await axios.post(
//       `${API_URL}/api/users/login/`,
//       loginData,
//       config
//     );

//     dispatch({
//       type: USER_LOGIN_SUCCESS,
//       payload: data,
//     });
//     await AsyncStorage.setItem("userInfo", JSON.stringify(data));
//    // localStorage.setItem("userInfo", JSON.stringify(data));
//   } catch (error) {
//     dispatch({
//       type: USER_LOGIN_FAIL,
//       payload:
//         error.response && error.response.data
//            ? error.response.data.detail ||
//         error.response.data.error ||
//         error.response.data.message ||
//         error.message
//       : error.message,
//     });
//   }
// };

// export const register = (formData) => async (dispatch) => {
//   try {
//     dispatch({
//       type: USER_REGISTER_REQUEST,
//     });

//     const config = {
//       headers: {
//         "Content-type": "application/json",
//       },
//     };

//     const { data } = await axios.post(
//       `${API_URL}/api/users/register/`,
//       formData,
//       config
//     );

//     dispatch({
//       type: USER_REGISTER_SUCCESS,
//       payload: data,
//     });

//     console.log("registrationData", JSON.stringify(formData));
//   } catch (error) {
//     dispatch({
//       type: USER_REGISTER_FAIL,
//       payload:
//         error.response && error.response.data
//           ? error.response.data
//           : error.message,
//     });
//   }
// };

// export const refreshToken = (refreshToken) => async (dispatch) => {
//   try {
//     const config = {
//       headers: {
//         "Content-Type": "application/json",
//       },
//     };

//     const { data } = await axios.post(
//       `${API_URL}/api/token/refresh/`,
//       { refresh: refreshToken },
//       config
//     );

//     AsyncStorage.setItem("userInfo", JSON.stringify(data));

//     let refreshTokenTime = 1000 * 60 * 60 * 24 * 7; // ms * hr * mins
//     setTimeout(() => {
//       dispatch(refreshToken(data.refresh));
//     }, refreshTokenTime);
//   } catch (error) {
//     console.log("Error refreshing token:", error);
//     if (error.response && error.response.status === 401) {
//       dispatch(logout());
//     } else {
//       dispatch(logout());
//     }
//   }
// };

// export const logout = () => async (dispatch) => {
//   try {
//     const userInfo = JSON.parse(AsyncStorage.getItem("userInfo"));
//     const config = {
//       headers: {
//         "Content-type": "application/json",
//         Authorization: `Bearer ${userInfo.access}`,
//       },
//     };
//     await axios.post(
//       `${API_URL}/api/users/logout/`,
//       { refresh: userInfo.refresh },
//       config
//     );
//   } catch (error) {
//     console.log("Error logging out:", error);
//   }
//   // Remove access token from Axios headers
//   delete axios.defaults.headers.common["Authorization"];
//   await AsyncStorage.removeItem("userInfo");
//   dispatch({ type: USER_LOGOUT });
//   window.location.href = "/login";
// };


import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "../../auth/axiosConfig";
import { API_URL } from "../../config/apiConfig";
import {
  USER_LOGIN_FAIL,
  USER_LOGIN_SUCCESS,
  USER_LOGOUT,
  USER_LOGIN_REQUEST,
  USER_REGISTER_FAIL,
  USER_REGISTER_SUCCESS,
  USER_REGISTER_REQUEST,
} from "../constants/userContants";

// ✅ Login Action
export const login = (loginData) => async (dispatch) => {
  console.log("login data", loginData)
  
  try {
    dispatch({ type: USER_LOGIN_REQUEST });

    const config = { headers: { "Content-Type": "application/json" } };

    const { data } = await axios.post(
      `${API_URL}/api/users/login/`,
      loginData,
      config
    );
    
    dispatch({
      type: USER_LOGIN_SUCCESS,
      payload: data,
    });

    await AsyncStorage.setItem("userInfo", JSON.stringify(data));

  } catch (error) {
    dispatch({
      type: USER_LOGIN_FAIL,
      payload:
        error.response?.data?.detail ||
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message,
    });
  }
};

// ✅ Register Action
export const register = (formData) => async (dispatch) => {
  try {
    dispatch({ type: USER_REGISTER_REQUEST });

    const config = { headers: { "Content-Type": "application/json" } };

    const { data } = await axios.post(
      `${API_URL}/api/users/register/`,
      formData,
      config
    );

    dispatch({
      type: USER_REGISTER_SUCCESS,
      payload: data,
    });

  } catch (error) {
    dispatch({
      type: USER_REGISTER_FAIL,
      payload: error.response?.data || error.message,
    });
  }
};

// ✅ Refresh Token
export const refreshToken = (refreshToken) => async (dispatch) => {
  try {
    const config = { headers: { "Content-Type": "application/json" } };

    const { data } = await axios.post(
      `${API_URL}/api/token/refresh/`,
      { refresh: refreshToken },
      config
    );

    await AsyncStorage.setItem("userInfo", JSON.stringify(data));

    // Re-dispatch refresh after 7 days
    const refreshTokenTime = 1000 * 60 * 60 * 24 * 7;
    setTimeout(() => {
      dispatch(refreshToken(data.refresh));
    }, refreshTokenTime);

  } catch (error) {
    console.log("Error refreshing token:", error);
    dispatch(logout());
  }
};

// ✅ Logout
export const logout = () => async (dispatch) => {
  try {
    const userInfo = JSON.parse(await AsyncStorage.getItem("userInfo"));

    if (userInfo?.access) {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo.access}`,
        },
      };

      await axios.post(`${API_URL}/api/users/logout/`, { refresh: userInfo.refresh }, config);
    }
  } catch (error) {
    console.log("Error logging out:", error);
  }

  // Remove from storage & axios
  delete axios.defaults.headers.common["Authorization"];
  await AsyncStorage.removeItem("userInfo");

  dispatch({ type: USER_LOGOUT });
};
