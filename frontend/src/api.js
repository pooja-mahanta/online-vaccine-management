// src/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api",
});

// 🔐 Attach token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🚨 Global auth error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ==============================
// AUTH
// ==============================
export const registerUser = (payload) =>
  API.post("/auth/register", payload).then(res => res.data);

export const loginUser = (payload) =>
  API.post("/auth/login", payload).then(res => res.data);

export const getCurrentUser = () =>
  API.get("/auth/me").then(res => res.data);

export const updateUserProfile = (payload) =>
  API.put("/auth/profile", payload).then(res => res.data);

// ==============================
// VACCINES
// ==============================
export const getVaccines = () =>
  API.get("/vaccines").then(res => res.data);

export const getVaccineById = (id) =>
  API.get(`/vaccines/${id}`).then(res => res.data);

export const createVaccine = (payload) =>
  API.post("/vaccines", payload).then(res => res.data);

// ==============================
// OINTMENTS
// ==============================
export const getOintments = () =>
  API.get("/ointments").then(res => res.data);

export const createOintment = (payload) =>
  API.post("/ointments", payload).then(res => res.data);

export const updateOintment = (id, payload) =>
  API.put(`/ointments/${id}`, payload).then(res => res.data);

export const deleteOintment = (id) =>
  API.delete(`/ointments/${id}`).then(res => res.data);

// ==============================
// APPOINTMENTS  ✅ FIXED
// ==============================
export const getAppointmentsByDate = (date) =>
  API.get(`/appointments/by-date/${date}`).then(res => res.data);

export const createAppointment = (payload) =>
  API.post("/appointments", payload).then(res => res.data);

// ✅ THIS WAS THE BUG — NOW FIXED
export const fetchMyAppointments = () =>
  API.get("/appointments").then(res => res.data);

export const getAppointmentById = (id) =>
  API.get(`/appointments/${id}`).then(res => res.data);

export const cancelAppointment = (id) =>
  API.put(`/appointments/cancel/${id}`).then(res => res.data);

export const rescheduleAppointment = (id, payload) =>
  API.put(`/appointments/reschedule/${id}`, payload).then(res => res.data);

// ==============================
// CLINICS
// ==============================
export const getClinics = () =>
  API.get("/clinics").then(res => res.data);

export const getAvailableSlots = (clinicId, date) =>
  API.get(`/clinics/${clinicId}/slots/${date}`).then(res => res.data);

// ==============================
// DASHBOARD
// ==============================
export const getDashboardStats = () =>
  API.get("/dashboard/stats").then(res => res.data);

// ==============================
// REMINDERS (ADMIN)
// ==============================
export const getUpcomingReminders = (opts = {}) =>
  API.get("/appointments/reminders/upcoming", { params: opts })
    .then(res => res.data);

export const sendReminderMail = (appointmentId) =>
  API.post("/appointments/reminders/send", { appointmentId })
    .then(res => res.data);

// ==============================
// ADMIN STOCK
// ==============================
export const getAdminStock = () =>
  API.get("/admin/stock").then(res => res.data);

export const updateStock = (id, payload) =>
  API.patch(`/admin/stock/${id}`, payload).then(res => res.data);

export default API;
