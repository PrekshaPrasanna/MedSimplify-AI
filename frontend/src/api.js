const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const lng = localStorage.getItem("i18nextLng") || "en";
    const separator = path.includes("?") ? "&" : "?";
    const fullPath = `${path}${separator}lang=${lng}`;
    
    const response = await fetch(`${API_BASE}${fullPath}`, {
      credentials: "include",
      ...options,
      headers: {
        ...(options.headers || {}),
        "X-App-Language": lng
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || "Request failed.");
    }
    return response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function signup(payload) {
  return request("/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function login(payload) {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function logout() {
  return request("/auth/logout", { method: "POST" });
}

export async function me() {
  return request("/auth/me");
}

export async function getProfile() {
  return request("/user/profile");
}

export async function updateProfile(payload) {
  return request("/user/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function updateMedical(payload) {
  return request("/user/medical", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function addEmergencyContact(payload) {
  return request("/user/emergency-contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function deleteEmergencyContact(id) {
  return request(`/user/emergency-contact/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function updateEmergencyContact(id, payload) {
  return request(`/user/emergency-contact/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function forgotPassword(email) {
  return request("/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(payload) {
  return request("/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function changePassword(payload) {
  return request("/user/password", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function deleteAccount() {
  return request("/user", { method: "DELETE" });
}

export async function analyzePrescription(file) {
  const form = new FormData();
  form.append("file", file);
  return request("/analyze-prescription", { method: "POST", body: form });
}

export async function simplifyReport({ file, text, eli10 }) {
  const form = new FormData();
  if (file) form.append("file", file);
  if (text) form.append("text", text);
  form.append("eli10", String(eli10));
  return request("/analyze-report", { method: "POST", body: form });
}

export async function fetchReportHistory() {
  return request("/analyze-report/history");
}

export async function fetchFirstAid(query = "") {
  return request("/first-aid", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
}

export async function chatAssistant(payload) {
  return request("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function getDashboard() {
  return request("/dashboard/metrics");
}

export async function getReminders() {
  return request("/reminders");
}

export async function addReminder(payload) {
  return request("/reminders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function deleteReminder(id) {
  return request(`/reminders/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function updateReminder(id, payload) {
  return request(`/reminders/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function markReminderMissed(id) {
  return request(`/reminders/${encodeURIComponent(id)}/missed`, {
    method: "POST",
  });
}

export async function fetchPrescriptionHistory() {
  return request("/analyze-prescription/history");
}

export async function deletePrescriptionHistory(id) {
  return request(`/analyze-prescription/history/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function deleteReportHistory(id) {
  return request(`/analyze-report/history/${encodeURIComponent(id)}`, { method: "DELETE" });
}
