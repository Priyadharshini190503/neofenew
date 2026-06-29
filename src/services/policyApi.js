import { resolveFileKey } from "../utils/policyViewer.js";

const API_BASE_URL = (
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE_URL) ||
  "http://localhost:5000/arvesta-cms"
).replace(/\/+$/, "");
const ADMIN_TOKEN_KEY = "neo_admin_token";
const signedUrlCache = new Map();

export const getAdminToken = () => localStorage.getItem(ADMIN_TOKEN_KEY);

export const saveAdminToken = (token) => {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
};

export const clearAdminToken = () => {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
};

const getMessage = async (response) => {
  try {
    const data = await response.json();
    return data.message || "Request failed.";
  } catch {
    return "Request failed.";
  }
};

const getAuthHeaders = () => {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const getApiUrl = (path) => `${API_BASE_URL}${path}`;

const fetchDocuments = async (path) => {
  const response = await fetch(getApiUrl(path));

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

const createDocument = async (path, formData) => {
  const response = await fetch(getApiUrl(path), {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

const updateDocument = async (path, id, formData) => {
  const response = await fetch(getApiUrl(`${path}/${id}`), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

const deleteDocument = async (path, id) => {
  const response = await fetch(getApiUrl(`${path}/${id}`), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }
};

export const getSignedFileUrl = async (source) => {
  const key = resolveFileKey(source);

  if (!key) {
    throw new Error("File key is required.");
  }

  if (!signedUrlCache.has(key)) {
    const promise = (async () => {
      const response = await fetch(
        getApiUrl(`/files/view?key=${encodeURIComponent(key)}`)
      );

      if (!response.ok) {
        throw new Error(await getMessage(response));
      }

      const data = await response.json();
      return data.url;
    })().catch((error) => {
      signedUrlCache.delete(key);
      throw error;
    });

    signedUrlCache.set(key, promise);
  }

  return signedUrlCache.get(key);
};

export const loginAdmin = async ({ email, password }) => {
  const response = await fetch(getApiUrl("/auth/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  const data = await response.json();
  saveAdminToken(data.token);
  return data;
};

export const fetchAdminAuthConfig = async () => {
  const response = await fetch(getApiUrl("/auth/config"));

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

export const requestAdminPasswordOtp = async () => {
  const response = await fetch(getApiUrl("/auth/forgot-password"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

export const verifyAdminPasswordOtp = async ({ otp }) => {
  const response = await fetch(getApiUrl("/auth/verify-otp"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ otp }),
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

export const resetAdminPassword = async ({ resetToken, newPassword }) => {
  const response = await fetch(getApiUrl("/auth/reset-password"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resetToken, newPassword }),
  });

  if (!response.ok) {
    throw new Error(await getMessage(response));
  }

  return response.json();
};

export const fetchPolicies = async () => {
  return fetchDocuments("/policies");
};

export const createPolicy = async (formData) => {
  return createDocument("/policies", formData);
};

export const updatePolicy = async (id, formData) => {
  return updateDocument("/policies", id, formData);
};

export const deletePolicy = async (id) => {
  return deleteDocument("/policies", id);
};

export const fetchFinancialReports = async () => {
  return fetchDocuments("/financial-reports");
};

export const createFinancialReport = async (formData) => {
  return createDocument("/financial-reports", formData);
};

export const updateFinancialReport = async (id, formData) => {
  return updateDocument("/financial-reports", id, formData);
};

export const deleteFinancialReport = async (id) => {
  return deleteDocument("/financial-reports", id);
};

export const fetchLeaders = async () => {
  return fetchDocuments("/leaders");
};

export const fetchLeader = async (slug) => {
  return fetchDocuments(`/leaders/${slug}`);
};

export const createLeader = async (formData) => {
  return createDocument("/leaders", formData);
};

export const updateLeader = async (id, formData) => {
  return updateDocument("/leaders", id, formData);
};

export const deleteLeader = async (id) => {
  return deleteDocument("/leaders", id);
};
