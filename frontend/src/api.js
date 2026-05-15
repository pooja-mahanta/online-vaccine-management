import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  headers: { "Content-Type": "application/json" }
});

// ✅ REFRESH-PROOF AUTH: Grabs the latest token for every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ GLOBAL ERROR HANDLING: Log errors to console for easier debugging
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized! Redirecting to login...");
      // Optional: localStorage.clear(); window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

/** VACCINES & STOCK **/
export const getVaccines = async () => (await API.get("/vaccines")).data;
export const createVaccine = async (data) => (await API.post("/vaccines", data)).data;
export const updateVaccine = async (id, data) => (await API.put(`/vaccines/${id}`, data)).data;
export const deleteVaccine = async (id) => (await API.delete(`/vaccines/${id}`)).data;

// ADMIN STOCK MANAGEMENT
export const getAdminStock = async () => (await API.get("/admin/stock")).data;
export const updateStock = async (id, quantity) => (await API.patch(`/admin/stock/${id}`, { quantity })).data;

/** OINTMENTS **/
export const getOintments = async () => (await API.get("/ointments")).data;
export const createOintment = async (data) => (await API.post("/ointments", data)).data;
export const updateOintment = async (id, data) => (await API.put(`/ointments/${id}`, data)).data;
export const deleteOintment = async (id) => (await API.delete(`/ointments/${id}`)).data;

/** APPOINTMENTS & BOOKING **/
export const fetchMyAppointments = async () => (await API.get("/appointments")).data;
// ✅ ADMIN: Get all appointments for the Admin Appointments page
export const getAllAppointments = async () => (await API.get("/all-appointments")).data;

export const createAppointment = async (data) => (await API.post("/appointments", data)).data;
export const cancelAppointment = async (id) => (await API.put(`/appointments/cancel/${id}`)).data;
export const getAppointmentsByDate = async (date) => (await API.get(`/appointments/by-date/${date}`)).data;

/** ADMIN DASHBOARD & REMINDERS **/
// ✅ FIXED: Ensures params (like days=all) are passed correctly to your backend
export const getUpcomingReminders = async (params) => {
  const res = await API.get("/appointments/reminders/upcoming", { params });
  return res.data;
};

// ✅ ADDED: Function to trigger the email reminder POST request
export const sendEmailReminder = async (appointmentId) => {
  const res = await API.post("/appointments/reminders/send", { appointmentId });
  return res.data;
};

export const getDashboardStats = async () => (await API.get("/dashboard/stats")).data;
export const getAppointmentChartData = async () => (await API.get("/dashboard/chart/appointments")).data;

// frontend/src/api.js
export const requestOintment = (ointmentId) => API.post("/ointment-requests", { ointmentId });
export const getOintmentRequests = () => API.get("/ointment-requests");
export const updateRequestStatus = (id, status) => API.put(`/ointment-requests/${id}`, { status });

export default API;