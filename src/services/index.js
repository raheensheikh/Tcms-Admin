import axios from "axios";
import { store } from "../redux";
import { setLogout } from "../redux/slice/userslice";
import { toast } from "react-toastify";

const instance = axios.create({
  baseURL: "https://tcms-backend.deployment-uat.com/api/v1/",
  timeout: 20000,
});

instance.interceptors.request.use(
  (config) => {
    const token = store.getState().user.token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || error.message;

    console.error("API Error:", message);
    if (typeof message === "string") {
      if (
        message.includes("Unauthorized") ||
        message.includes("Invalid session token") ||
        message.includes("Token has been revoked") ||
        message.includes("Invalid or expired token") ||
        message.includes("Token expired") ||
        message.includes("Invalid token")
      ) {
        store.dispatch(setLogout());
        toast.error("Session expired. Please login again.");
        window.location.href = "#/login";
        return Promise.reject(message);
      }
    }

    return Promise.reject(message || "Something went wrong. Please try again.");
  },
);

export const apiHelper = async (
  method,
  endPoint,
  customHeaders = {},
  body = null,
  customConfig = {},
) => {
  try {
    const isFormData = body instanceof FormData;
    const config = {
      method,
      url: endPoint,
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...customHeaders,
      },
      ...(body != null ? { data: body } : {}),
      ...customConfig,
    };

    const response = await instance.request(config);
    return {
      error: null,
      response,
    };
  } catch (error) {
    return {
      error:
        typeof error === "string"
          ? error
          : error?.message || "Something went wrong.",
      response: null,
    };
  }
};

export const getRideConfig = async () => {
  return apiHelper("GET", "admin/ride-config/");
};

export const updateRideConfig = async (body) => {
  return apiHelper("PATCH", "admin/ride-config/update", {}, body);
};

export const getProfile = async () => {
  return apiHelper("GET", "admin/get-profile");
};

export const changePassword = async (body) => {
  return apiHelper("PATCH", "admin/change-password", {}, body);
};

export const loginUser = async (body) => {
  return apiHelper("POST", "admin/login", {}, body);
};

export const verifyOtp = async (body) => {
  return apiHelper("POST", "auth/verify-otp", {}, body);
};

export const getDashboardStats = async () => {
  return apiHelper("GET", "admin/dashboard-stats");
};

export const getBcbaList = async () => {
  return apiHelper("GET", "admin/get-bcbas");
};

export const deleteBcba = async (id) => {
  return apiHelper("DELETE", `admin/delete-lead/${id}`);
};

export const suspendBcba = async (id) => {
  return apiHelper(
    "PATCH",
    `admin/suspend-lead/${id}`,
    {},
    { suspended: true },
  );
};

export const activateBcba = async (id) => {
  return apiHelper(
    "PATCH",
    `admin/activate-lead/${id}`,
    {},
    { suspended: false },
  );
};

export const getBehaviorCodes = async () => {
  return apiHelper("GET", "admin/behavior-codes");
};

export const deleteBehaviorCode = async (id) => {
  return apiHelper("DELETE", `admin/behavior-codes/${id}`);
};

export const updateBehaviorCode = async (id, body) => {
  return apiHelper("PATCH", `admin/behavior-codes/${id}`, {}, body);
};

export const createBehaviorCode = async (body) => {
  return apiHelper("POST", "admin/behavior-codes", {}, body);
};

export const createBulkBehaviorCodes = async (body) => {
  return apiHelper("POST", "admin/behavior-codes/bulk", {}, body);
};

export const getDisputes = async () => {
  return apiHelper("GET", "admin/disputes");
};

export const getTutorials = async () => {
  return apiHelper("GET", "admin/tutorials");
};

export const getResourcesList = async () => {
  return apiHelper("GET", "admin/resources");
};

export const getResourceById = async (id) => {
  return apiHelper("GET", `admin/resource/${id}`);
};

export const createResource = async (formData) => {
  return apiHelper("POST", "admin/add-resource", {}, formData);
};

export const updateResource = async (id, formData) => {
  return apiHelper("PATCH", `admin/resources/${id}`, {}, formData);
};

export const deleteResource = async (id) => {
  return apiHelper("DELETE", `admin/delete-resource/${id}`);
};

export const createTutorial = async (formData) => {
  return apiHelper("POST", "admin/tutorial", {}, formData);
};

export const deleteTutorial = async (id) => {
  return apiHelper("DELETE", `admin/delete-tutorial/${id}`);
};

export const assignCustomSubscription = async (body) => {
  return apiHelper("POST", "admin/assign-custom-subscription", {}, body);
};
