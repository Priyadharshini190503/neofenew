import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  clearAdminToken,
  createFinancialReport,
  createLeader,
  createPolicy,
  deleteFinancialReport,
  deleteLeader,
  deletePolicy,
  fetchFinancialReports,
  fetchLeaders,
  fetchPolicies,
  fetchAdminAuthConfig,
  getAdminToken,
  loginAdmin,
  requestAdminPasswordOtp,
  resetAdminPassword,
  updateFinancialReport,
  updateLeader,
  updatePolicy,
  verifyAdminPasswordOtp,
} from "../services/policyApi.js";
import SignedImage from "../components/SignedImage.jsx";
import { getPolicyViewerUrl } from "../utils/policyViewer.js";
import { sortPoliciesByUpload } from "../utils/policySort.js";
import { getLeaderSlug } from "../utils/leaderSlug.js";

const initialForm = {
  name: "",
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  policyDate: new Date().toISOString().slice(0, 10),
  reportDate: new Date().toISOString().slice(0, 10),
  file: null,
};

const initialLeaderForm = {
  fullName: "",
  slug: "",
  designation: "",
  companyName: "",
  quote: "",
  biography: "",
  supportLine: "",
  secondQuote: "",
  achievements: [{ title: "", description: "" }],
  cardFrontImage: null,
  cardInnerImage: null,
  bannerImage: null,
  quoteImage: null,
};

const documentTypes = {
  policies: {
    label: "Policies",
    singular: "Policy",
    fetch: fetchPolicies,
    create: createPolicy,
    update: updatePolicy,
    delete: deletePolicy,
    empty: "Upload your first policy document.",
    loginCopy: "Sign in to upload, update, and delete documents.",
    sidebarCopy: "Upload new documents or edit the selected document.",
    nameLabel: "Policy name",
    placeholder: "Fair Practices Code",
  },
  financialReports: {
    label: "Financial Reporting",
    singular: "Financial Report",
    fetch: fetchFinancialReports,
    create: createFinancialReport,
    update: updateFinancialReport,
    delete: deleteFinancialReport,
    empty: "Upload your first financial reporting document.",
    loginCopy: "Sign in to upload, update, and delete documents.",
    sidebarCopy: "Upload new documents or edit the selected document.",
    nameLabel: "Report name",
    placeholder: "Quarter and Financial Year ended Financial results - March 31, 2026",
  },
  leaders: {
    label: "Our Leadership",
    singular: "Leader",
    fetch: fetchLeaders,
    create: createLeader,
    update: updateLeader,
    delete: deleteLeader,
    empty: "Add your first leadership profile.",
    loginCopy: "Sign in to upload, update, and delete documents.",
    sidebarCopy: "Add leadership profiles and profile images for the website.",
    nameLabel: "Full name",
    placeholder: "Geetika Vaida",
  },
};

const months = Array.from({ length: 12 }, (_, index) => ({
  value: index + 1,
  label: new Date(2026, index, 1).toLocaleString("en", { month: "long" }),
}));

const getPolicyDate = (policy) =>
  `${policy.monthName || months[Number(policy.month) - 1]?.label || "Month"} ${policy.year}`;

const isFinancialReportType = (type) => type === "financialReports";

const getFallbackReportDate = (document) => {
  const year = Number(document.year);
  const month = Number(document.month);
  const day = new Date(year, month, 0).getDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const AdminPolicies = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAdminToken()));
  const [activeType, setActiveType] = useState("policies");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [passwordForm, setPasswordForm] = useState({
    otp: "",
    newPassword: "",
    confirmPassword: "",
    resetToken: "",
  });
  const [passwordResetStep, setPasswordResetStep] = useState("request");
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isLeaderModalOpen, setIsLeaderModalOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [leaderForm, setLeaderForm] = useState(initialLeaderForm);
  const [editingDocument, setEditingDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const documentConfig = documentTypes[activeType];
  const isFinancialReport = isFinancialReportType(activeType);
  const isLeadership = activeType === "leaders";

  const sortedDocuments = useMemo(
    () => (isLeadership ? documents : sortPoliciesByUpload(documents)),
    [documents, isLeadership]
  );

  const loadDocuments = useCallback(async () => {
    setError("");
    setIsLoading(true);

    try {
      const data = await documentConfig.fetch();
      setDocuments(data);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsLoading(false);
    }
  }, [documentConfig]);

  useEffect(() => {
    if (isAuthenticated) {
      loadDocuments();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, loadDocuments]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSaving(true);

    try {
      await loginAdmin(loginForm);
      setIsAuthenticated(true);
      setNotice("Admin login successful.");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setIsAuthenticated(false);
    setDocuments([]);
    resetForm();
    setPasswordForm({
      otp: "",
      newPassword: "",
      confirmPassword: "",
      resetToken: "",
    });
    setPasswordResetStep("request");
    setNotice("");
    setError("");
  };

  const resetForm = () => {
    setForm(initialForm);
    setLeaderForm(initialLeaderForm);
    setEditingDocument(null);
    setIsLeaderModalOpen(false);
  };

  const handleTypeChange = (type) => {
    setActiveType(type);
    resetForm();
    setNotice("");
    setError("");
  };

  const handleEdit = (document) => {
    setEditingDocument(document);
    if (isLeadership) {
      setLeaderForm({
        ...initialLeaderForm,
        fullName: document.fullName || "",
        slug: document.slug || "",
        designation: document.designation || "",
        companyName: document.companyName || "",
        quote: document.quote || "",
        biography: document.biography || "",
        supportLine: document.supportLine || "",
        secondQuote: document.secondQuote || "",
        achievements:
          document.achievements?.length > 0
            ? document.achievements
            : [{ title: "", description: "" }],
      });
      setNotice("");
      setError("");
      setIsLeaderModalOpen(true);
      return;
    }
    setForm({
      name: document.name,
      year: document.year,
      month: document.month,
      policyDate: document.policyDate || getFallbackReportDate(document),
      reportDate: document.reportDate || getFallbackReportDate(document),
      file: null,
    });
    setNotice("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (isLeadership) {
      await handleLeaderSubmit();
      return;
    }

    if (!form.name.trim()) {
      setError(`${documentConfig.singular} name is required.`);
      return;
    }

    if (isFinancialReport && !form.reportDate) {
      setError("Report date is required.");
      return;
    }

    if (!isFinancialReport && !form.policyDate) {
      setError("Policy date is required.");
      return;
    }

    if (!editingDocument && !form.file) {
      setError("Please choose a document to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("name", form.name.trim());

    if (isFinancialReport) {
      const reportDate = new Date(`${form.reportDate}T00:00:00`);
      formData.append("reportDate", form.reportDate);
      formData.append("year", reportDate.getFullYear());
      formData.append("month", reportDate.getMonth() + 1);
    } else {
      const policyDate = new Date(`${form.policyDate}T00:00:00`);
      formData.append("policyDate", form.policyDate);
      formData.append("year", policyDate.getFullYear());
      formData.append("month", policyDate.getMonth() + 1);
    }

    if (form.file) {
      formData.append("file", form.file);
    }

    setIsSaving(true);

    try {
      if (editingDocument) {
        await documentConfig.update(editingDocument.id, formData);
        setNotice(`${documentConfig.singular} updated.`);
      } else {
        await documentConfig.create(formData);
        setNotice(`${documentConfig.singular} uploaded.`);
      }

      resetForm();
      await loadDocuments();
      setIsLeaderModalOpen(false);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLeaderSubmit = async () => {
    if (!leaderForm.fullName.trim() || !leaderForm.designation.trim() || !leaderForm.companyName.trim()) {
      setError("Full name, designation, and company name are required.");
      return;
    }

    if (!editingDocument && (!leaderForm.cardFrontImage || !leaderForm.bannerImage)) {
      setError("Card front image and banner image are required.");
      return;
    }

    const formData = new FormData();
    [
      "fullName",
      "slug",
      "designation",
      "companyName",
      "quote",
      "biography",
      "supportLine",
      "secondQuote",
    ].forEach((field) => formData.append(field, leaderForm[field].trim()));
    formData.append("achievements", JSON.stringify(leaderForm.achievements));

    ["cardFrontImage", "cardInnerImage", "bannerImage", "quoteImage"].forEach((field) => {
      if (leaderForm[field]) formData.append(field, leaderForm[field]);
    });

    setIsSaving(true);
    try {
      if (editingDocument) {
        await updateLeader(editingDocument.id, formData);
        setNotice("Leader updated.");
      } else {
        await createLeader(formData);
        setNotice("Leader added.");
      }
      resetForm();
      await loadDocuments();
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordOtpRequest = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    setIsChangingPassword(true);

    try {
      await requestAdminPasswordOtp();
      setPasswordResetStep("verify");
      setNotice("OTP sent to the admin email.");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handlePasswordOtpVerify = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!passwordForm.otp) {
      setError("OTP is required.");
      return;
    }

    setIsChangingPassword(true);

    try {
      const data = await verifyAdminPasswordOtp({ otp: passwordForm.otp });
      setPasswordForm({
        ...passwordForm,
        resetToken: data.resetToken,
      });
      setPasswordResetStep("reset");
      setNotice("OTP verified. Set a new password.");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handlePasswordReset = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!passwordForm.resetToken || !passwordForm.newPassword) {
      setError("New password is required.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setIsChangingPassword(true);

    try {
      await resetAdminPassword({
        resetToken: passwordForm.resetToken,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        otp: "",
        newPassword: "",
        confirmPassword: "",
        resetToken: "",
      });
      setPasswordResetStep("request");
      setIsPasswordModalOpen(false);
      setNotice("Admin password reset. Please sign in with the new password.");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const openPasswordResetModal = async () => {
    setPasswordForm({
      otp: "",
      newPassword: "",
      confirmPassword: "",
      resetToken: "",
    });
    setPasswordResetStep("request");
    setIsPasswordModalOpen(true);
    setError("");
    setNotice("");

    try {
      const config = await fetchAdminAuthConfig();
      setAdminEmail(config.adminEmail || "");
    } catch (apiError) {
      setError(apiError.message);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F5EC] px-5 text-[#17131F]">
        <section className="w-full max-w-md border border-[#D8CDAF] bg-white p-6 md:p-8">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-2 font-montserrat text-sm font-semibold text-[#6E5D2E]"
          >
            <ArrowLeft size={16} />
            Back to site
          </Link>

          <h1 className="font-instrument text-4xl leading-tight">
            Admin Login
          </h1>
          <p className="mt-2 font-montserrat text-sm text-[#6B6577]">
            {documentTypes.policies.loginCopy}
          </p>

          <form className="mt-6 space-y-5" onSubmit={handleLogin}>
            <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
              Email
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm({ ...loginForm, email: event.target.value })
                }
                className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                placeholder="admin@example.com"
              />
            </label>

            <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
              Password
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm({ ...loginForm, password: event.target.value })
                }
                className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                placeholder="Password"
              />
            </label>

            {error && (
              <p className="border border-red-200 bg-red-50 px-3 py-2 font-montserrat text-sm text-red-700">
                {error}
              </p>
            )}

            {notice && (
              <p className="border border-green-200 bg-green-50 px-3 py-2 font-montserrat text-sm text-green-700">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-12 w-full items-center justify-center bg-[#2B2832] px-5 font-montserrat text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Signing in..." : "Sign in"}
            </button>

            <button
              type="button"
              onClick={openPasswordResetModal}
              className="w-full font-montserrat text-sm font-semibold text-[#6E5D2E] underline underline-offset-4"
            >
              Forgot password?
            </button>
          </form>
        </section>

        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5">
            <section
              className="w-full max-w-md border border-[#D8CDAF] bg-white p-6 shadow-[0_24px_80px_rgba(0,0,0,0.24)] md:p-8"
              role="dialog"
              aria-modal="true"
              aria-labelledby="change-password-title"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="change-password-title"
                    className="font-instrument text-3xl leading-tight"
                  >
                    Forgot Password
                  </h2>
                  <p className="mt-2 font-montserrat text-sm text-[#6B6577]">
                    {passwordResetStep === "request" &&
                      "Send an OTP to the registered admin email."}
                    {passwordResetStep === "verify" &&
                      "Enter the OTP sent to the admin email."}
                    {passwordResetStep === "reset" &&
                      "OTP verified. Set a new admin password."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPasswordResetStep("request");
                    setError("");
                  }}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#D8CDAF] text-[#2B2832]"
                  aria-label="Close change password modal"
                >
                  <X size={16} />
                </button>
              </div>

              <form
                className="space-y-4"
                onSubmit={
                  passwordResetStep === "request"
                    ? handlePasswordOtpRequest
                    : passwordResetStep === "verify"
                      ? handlePasswordOtpVerify
                      : handlePasswordReset
                }
              >
                {passwordResetStep === "request" && (
                  <div className="border border-[#D8CDAF] bg-[#FFFCF4] px-3 py-3 font-montserrat text-sm text-[#6B6577]">
                    <p>OTP will be sent to this admin email:</p>
                    <p className="mt-1 break-all font-semibold text-[#2B2832]">
                      {adminEmail || "Loading admin email..."}
                    </p>
                  </div>
                )}

                {passwordResetStep === "verify" && (
                  <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                    OTP
                    <input
                      type="text"
                      inputMode="numeric"
                      value={passwordForm.otp}
                      onChange={(event) =>
                        setPasswordForm({
                          ...passwordForm,
                          otp: event.target.value,
                        })
                      }
                      className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                      placeholder="6-digit OTP"
                    />
                  </label>
                )}

                {passwordResetStep === "reset" && (
                  <>
                    <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                      New password
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(event) =>
                          setPasswordForm({
                            ...passwordForm,
                            newPassword: event.target.value,
                          })
                        }
                        className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                      />
                    </label>

                    <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                      Confirm new password
                      <input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(event) =>
                          setPasswordForm({
                            ...passwordForm,
                            confirmPassword: event.target.value,
                          })
                        }
                        className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                      />
                    </label>
                  </>
                )}

                {error && (
                  <p className="border border-red-200 bg-red-50 px-3 py-2 font-montserrat text-sm text-red-700">
                    {error}
                  </p>
                )}

                {notice && (
                  <p className="border border-green-200 bg-green-50 px-3 py-2 font-montserrat text-sm text-green-700">
                    {notice}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPasswordModalOpen(false);
                      setPasswordResetStep("request");
                      setError("");
                    }}
                    className="inline-flex h-11 items-center justify-center border border-[#D8CDAF] px-5 font-montserrat text-sm font-semibold text-[#2B2832]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="inline-flex h-11 items-center justify-center bg-[#2B2832] px-5 font-montserrat text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isChangingPassword
                      ? passwordResetStep === "request"
                        ? "Sending..."
                        : passwordResetStep === "verify"
                          ? "Verifying..."
                          : "Resetting..."
                      : passwordResetStep === "request"
                        ? "Send OTP"
                        : passwordResetStep === "verify"
                          ? "Verify OTP"
                          : "Reset"
                    }
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    );
  }

  const handleDelete = async (document) => {
    const confirmed = window.confirm(`Delete "${document.name || document.fullName}"?`);

    if (!confirmed) {
      return;
    }

    setError("");
    setNotice("");

    try {
      await documentConfig.delete(document.id);
      setNotice(`${documentConfig.singular} deleted.`);
      await loadDocuments();
    } catch (apiError) {
      setError(apiError.message);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F5EC] text-[#17131F]">
      <div className="grid min-h-screen lg:grid-cols-[290px_1fr] xl:grid-cols-[390px_1fr]">
        <aside className="hide-scrollbar bg-[#AC8A38] px-5 py-6 text-white xl:px-7 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
          <div className="mb-7">
            <Link
              to="/"
              className="mb-5 inline-flex items-center gap-2 font-montserrat text-sm font-semibold text-[#D9C381]"
            >
              <ArrowLeft size={16} />
              Back to site
            </Link>

            <h1 className="font-instrument text-4xl leading-tight md:text-5xl">
              Document Admin
            </h1>
            <p className="mt-3 font-montserrat text-sm leading-6 text-white/60">
              {documentConfig.sidebarCopy}
            </p>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-2 xl:grid-cols-3">
            {Object.entries(documentTypes).map(([type, config]) => (
              <button
                key={type}
                type="button"
                onClick={() => handleTypeChange(type)}
                className={`h-11 border px-3 font-montserrat text-sm font-semibold ${
                  activeType === type
                    ? "border-white bg-white text-[#6E5D2E]"
                    : "border-white/20 text-white"
                }`}
              >
                {config.label}
              </button>
            ))}
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={loadDocuments}
              className="inline-flex h-11 items-center justify-center gap-2 border border-white/20 px-4 font-montserrat text-sm font-semibold text-white"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-11 items-center justify-center border border-red-300/40 px-4 font-montserrat text-sm font-semibold text-red-100"
            >
              Logout
            </button>
          </div>

          {!isLeadership && (
          <section className="bg-white p-5 text-[#17131F] shadow-[0_20px_60px_rgba(0,0,0,0.18)] md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-instrument text-3xl">
                {editingDocument
                  ? `Update ${documentConfig.singular}`
                  : `Upload ${documentConfig.singular}`}
              </h2>
              {editingDocument && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex h-9 w-9 items-center justify-center border border-[#D8CDAF] text-[#2B2832]"
                  aria-label="Cancel editing"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {isLeadership ? (
                <>
                  {[
                    ["fullName", "Full name", "Geetika Vaida"],
                    ["slug", "URL", "geetika-vaida"],
                    ["designation", "Designation", "Founding Partner"],
                    ["companyName", "Company name", "Neo Wealth & Asset Management"],
                    ["quote", "Banner quote", "I believe in consistent risk adjusted returns."],
                  ].map(([field, label, placeholder]) => (
                    <label key={field} className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                      {label}
                      <input
                        type="text"
                        value={leaderForm[field]}
                        onChange={(event) =>
                          setLeaderForm({ ...leaderForm, [field]: event.target.value })
                        }
                        className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                        placeholder={placeholder}
                      />
                    </label>
                  ))}

                  {[
                    ["cardFrontImage", "Card front image"],
                    ["cardInnerImage", "Card inner image"],
                    ["bannerImage", "Banner image"],
                    ["quoteImage", "Second quote image"],
                  ].map(([field, label]) => (
                    <label key={field} className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                      {label} {editingDocument ? "(optional)" : ""}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) =>
                          setLeaderForm({
                            ...leaderForm,
                            [field]: event.target.files?.[0] || null,
                          })
                        }
                        className="mt-2 block w-full border border-dashed border-[#C9B983] bg-[#FFFCF4] p-3 text-sm font-normal"
                      />
                    </label>
                  ))}

                  {[
                    ["biography", "Biography"],
                    ["supportLine", "Support line"],
                    ["secondQuote", "Second quote"],
                  ].map(([field, label]) => (
                    <label key={field} className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                      {label}
                      <textarea
                        value={leaderForm[field]}
                        onChange={(event) =>
                          setLeaderForm({ ...leaderForm, [field]: event.target.value })
                        }
                        className="mt-2 min-h-[100px] w-full border border-[#C9B983] px-3 py-2 font-normal outline-none focus:border-[#AC8A3A]"
                      />
                    </label>
                  ))}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-montserrat text-sm font-semibold text-[#2B2832]">Achievements</p>
                      <button
                        type="button"
                        onClick={() =>
                          setLeaderForm({
                            ...leaderForm,
                            achievements: [...leaderForm.achievements, { title: "", description: "" }],
                          })
                        }
                        className="border border-[#C9B983] px-3 py-2 font-montserrat text-xs font-semibold text-[#6E5D2E]"
                      >
                        Add achievement
                      </button>
                    </div>
                    {leaderForm.achievements.map((achievement, index) => (
                      <div key={index} className="space-y-2 border border-[#E8DEC2] p-3">
                        <input
                          type="text"
                          value={achievement.title}
                          onChange={(event) => {
                            const achievements = [...leaderForm.achievements];
                            achievements[index] = { ...achievement, title: event.target.value };
                            setLeaderForm({ ...leaderForm, achievements });
                          }}
                          className="h-10 w-full border border-[#C9B983] px-3 font-montserrat text-sm outline-none"
                          placeholder={`Achievement ${index + 1}`}
                        />
                        <textarea
                          value={achievement.description}
                          onChange={(event) => {
                            const achievements = [...leaderForm.achievements];
                            achievements[index] = { ...achievement, description: event.target.value };
                            setLeaderForm({ ...leaderForm, achievements });
                          }}
                          className="min-h-[72px] w-full border border-[#C9B983] px-3 py-2 font-montserrat text-sm outline-none"
                          placeholder="Short description"
                        />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
              <>
                <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                  {documentConfig.nameLabel}
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className="mt-2 h-11 w-full border border-[#C9B983] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                    placeholder={documentConfig.placeholder}
                  />
                </label>

              <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                {isFinancialReport ? "Report date" : "Policy date"}
                <input
                  type="date"
                  value={isFinancialReport ? form.reportDate : form.policyDate}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      [isFinancialReport ? "reportDate" : "policyDate"]:
                        event.target.value,
                    })
                  }
                  className="mt-2 h-11 w-full border border-[#C9B983] bg-white px-3 font-normal outline-none focus:border-[#AC8A3A]"
                />
              </label>

              <label className="block font-montserrat text-sm font-semibold text-[#2B2832]">
                Document {editingDocument ? "(optional)" : ""}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(event) =>
                    setForm({ ...form, file: event.target.files?.[0] || null })
                  }
                  className="mt-2 block w-full border border-dashed border-[#C9B983] bg-[#FFFCF4] p-3 text-sm font-normal"
                />
              </label>
              </>
              )}

              {error && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 font-montserrat text-sm text-red-700">
                  {error}
                </p>
              )}

              {notice && (
                <p className="border border-green-200 bg-green-50 px-3 py-2 font-montserrat text-sm text-green-700">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[#AC8A38] px-5 font-montserrat text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {editingDocument ? <Pencil size={17} /> : <Upload size={17} />}
                {isSaving
                  ? "Saving..."
                  : editingDocument
                    ? `Update ${documentConfig.singular.toLowerCase()}`
                    : `Upload ${documentConfig.singular.toLowerCase()}`}
              </button>
            </form>
          </section>
          )}
        </aside>

        <section className="px-5 py-6 md:px-4 lg:px-4 xl:px-10">
          <div className="mb-6 flex flex-col gap-3 border-b border-[#D8CDAF] pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-montserrat text-xs uppercase tracking-[0.18em] text-[#8D7C4D]">
                Document Library
              </p>
              <h2 className="mt-1 font-instrument text-4xl leading-tight md:text-5xl">
                Uploaded {documentConfig.label}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {isLeadership && (
                <button
                  type="button"
                  onClick={() => {
                    setLeaderForm(initialLeaderForm);
                    setEditingDocument(null);
                    setIsLeaderModalOpen(true);
                    setError("");
                    setNotice("");
                  }}
                  className="inline-flex h-10 items-center gap-2 bg-[#AC8A38] px-4 font-montserrat text-sm font-semibold text-white"
                >
                  <Plus size={16} />
                  Add Leader
                </button>
              )}
              <span className="inline-flex h-10 w-fit items-center gap-2 border border-[#D8CDAF] bg-white px-4 font-montserrat text-sm text-[#6E5D2E]">
                <FileText size={16} />
                {documents.length} {isLeadership ? "profiles" : "files"}
              </span>
            </div>
          </div>

          <div className="border border-[#D8CDAF] bg-white p-5 md:p-6">
          {isLoading ? (
            <p className="font-montserrat text-sm text-[#6B6577]">
              Loading {documentConfig.label.toLowerCase()}...
            </p>
          ) : sortedDocuments.length === 0 ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center border border-dashed border-[#D8CDAF] text-center">
              <Plus className="mb-3 text-[#AC8A3A]" size={26} />
              <p className="font-montserrat text-sm text-[#6B6577]">
                {documentConfig.empty}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8DEC2]">
              {sortedDocuments.map((document) => (
                <article
  key={document.id}
  className="py-4"
>
  {isLeadership ? (
    <div className="flex flex-col gap-4 md:flex-row md:items-center">
      {document.images?.cardFront && (
        <SignedImage
          source={document.images.cardFront.publicId || document.images.cardFront.url}
          alt={document.fullName}
          className="h-28 w-24 object-cover"
        />
      )}
      <div>
        <p className="font-montserrat text-xs uppercase tracking-[0.18em] text-[#8D7C4D]">
          {document.companyName}
        </p>
        <h3 className="mt-1 font-montserrat text-base font-semibold text-[#2B2832] md:text-lg">
          {document.fullName}
        </h3>
        <p className="mt-1 font-montserrat text-sm text-[#6B6577]">
          {document.designation}
        </p>
        <Link
          to={`/leaders/${getLeaderSlug(document)}`}
          className="mt-2 inline-flex items-center gap-1 font-montserrat text-sm font-semibold text-[#AC8A3A] underline underline-offset-4"
        >
          View profile
          <ExternalLink size={14} />
        </Link>
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center text-center md:items-start md:text-left">
      <p className="font-montserrat text-xs uppercase tracking-[0.18em] text-[#8D7C4D] self-start md:self-auto">
        {getPolicyDate(document)}
      </p>

      <h3 className="mt-1 font-montserrat text-base font-semibold text-[#2B2832] md:text-lg">
        {document.name}
      </h3>

      <a
        href={getPolicyViewerUrl(
          document.publicId || document.url,
          document.name,
          document.resourceType
        )}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-1 font-montserrat text-sm font-semibold text-[#AC8A3A] underline underline-offset-4"
      >
        View document
        <ExternalLink size={14} />
      </a>
    </div>
  )}

  <div className="mt-4 flex items-center justify-between md:mt-0 md:justify-end md:gap-2">
    <button
      type="button"
      onClick={() => handleEdit(document)}
      className="inline-flex h-10 items-center justify-center gap-2 border border-[#C9B983] px-3 font-montserrat text-sm font-semibold text-[#2B2832]"
    >
      <Pencil size={15} />
      Edit
    </button>

    <button
      type="button"
      onClick={() => handleDelete(document)}
      className="inline-flex h-10 items-center justify-center gap-2 border border-red-200 px-3 font-montserrat text-sm font-semibold text-red-700"
    >
      <Trash2 size={15} />
      Delete
    </button>
  </div>
</article>
              ))}
            </div>
          )}
          </div>
        </section>
      </div>

      {isLeadership && isLeaderModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-3 py-5 md:px-6">
          <section
            className="mx-auto w-full max-w-6xl bg-[#F2F2F2] p-4 text-[#17131F] shadow-[0_24px_90px_rgba(0,0,0,0.28)] md:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leader-form-title"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 id="leader-form-title" className="font-montserrat text-base font-semibold text-[#2B2832]">
                {editingDocument ? "Update Leadership Profile" : "Add Leadership Profile"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex h-9 w-9 items-center justify-center border border-[#CFCFCF] bg-white text-[#2B2832]"
                aria-label="Close leadership form"
              >
                <X size={16} />
              </button>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  ["fullName", "Full Name", "Varun Bajaj"],
                  ["slug", "URL", "varun-bajaj"],
                  ["designation", "Designation", "Co-Founder"],
                  ["companyName", "Company Name", "Neo Wealth & Asset Management"],
                ].map(([field, label, placeholder]) => (
                  <label key={field} className="block font-montserrat text-xs font-semibold text-[#2B2832]">
                    {label} <span className="text-red-500">*</span>
                    <input
                      type="text"
                      value={leaderForm[field]}
                      onChange={(event) =>
                        setLeaderForm({ ...leaderForm, [field]: event.target.value })
                      }
                      className="mt-1 h-8 w-full border border-[#D9D9D9] bg-[#E5E5E5] px-3 font-normal outline-none focus:border-[#AC8A3A]"
                      placeholder={placeholder}
                    />
                  </label>
                ))}
              </div>

              {[
                ["cardFrontImage", "Card Front Image", editingDocument?.images?.cardFront?.url],
                ["cardInnerImage", "Card Inner Image", editingDocument?.images?.cardInner?.url],
                ["bannerImage", "Banner Image (Internal Page)", editingDocument?.images?.banner?.url],
                ["quoteImage", "Second Quote Image (Internal Page)", editingDocument?.images?.quote?.url],
              ].map(([field, label, currentImage]) => {
                const selectedImage = leaderForm[field];
                const hasPreviewImage = selectedImage || currentImage;

                return (
                  <label key={field} className="block bg-white p-3 font-montserrat text-xs font-semibold text-[#2B2832]">
                    {label} {!editingDocument && field !== "cardInnerImage" && field !== "quoteImage" ? <span className="text-red-500">*</span> : null}
                    <div className={`mt-2 border bg-[#F7F7F7] ${hasPreviewImage ? "border-[#1ED873]" : "border-[#D9D9D9]"}`}>
                      <div className="flex min-h-[120px] items-center justify-center px-3 py-2">
                        {selectedImage ? (
                          <img
                            src={URL.createObjectURL(selectedImage)}
                            alt=""
                            className="max-h-28 max-w-full object-contain"
                          />
                        ) : currentImage ? (
                          <SignedImage
                            source={currentImage}
                            alt=""
                            className="max-h-28 max-w-full object-contain"
                          />
                        ) : (
                          <span className="font-normal text-[#8A8A8A]">No image selected</span>
                        )}
                      </div>
                      {hasPreviewImage && (
                        <div className="border-t border-[#1ED873] bg-[#EFFFF5] px-3 py-1">
                          <span className="text-[11px] font-normal text-[#1F7A43]">
                            {selectedImage ? "Uploaded image" : "Current image"}
                          </span>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setLeaderForm({
                          ...leaderForm,
                          [field]: event.target.files?.[0] || null,
                        })
                      }
                      className="mt-2 block w-full text-xs font-normal"
                    />
                  </label>
                );
              })}

              <section className="bg-white p-4">
                <h3 className="mb-3 flex items-center gap-2 font-montserrat text-sm font-semibold text-[#2B2832]">
                  <FileText size={15} />
                  Biography
                </h3>
                <label className="block font-montserrat text-xs font-semibold text-[#2B2832]">
                  Biography <span className="text-red-500">*</span>
                  <textarea
                    value={leaderForm.biography}
                    onChange={(event) =>
                      setLeaderForm({ ...leaderForm, biography: event.target.value })
                    }
                    className="mt-1 min-h-[110px] w-full border border-[#D9D9D9] px-3 py-2 font-normal outline-none focus:border-[#AC8A3A]"
                  />
                </label>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className="block font-montserrat text-xs font-semibold text-[#2B2832]">
                    Banner Quote
                    <textarea
                      value={leaderForm.quote}
                      onChange={(event) =>
                        setLeaderForm({ ...leaderForm, quote: event.target.value })
                      }
                      className="mt-1 min-h-[80px] w-full border border-[#D9D9D9] px-3 py-2 font-normal outline-none focus:border-[#AC8A3A]"
                    />
                  </label>
                  <label className="block font-montserrat text-xs font-semibold text-[#2B2832]">
                    Second Quote
                    <textarea
                      value={leaderForm.secondQuote}
                      onChange={(event) =>
                        setLeaderForm({ ...leaderForm, secondQuote: event.target.value })
                      }
                      className="mt-1 min-h-[80px] w-full border border-[#D9D9D9] px-3 py-2 font-normal outline-none focus:border-[#AC8A3A]"
                    />
                  </label>
                </div>
                <label className="mt-4 block font-montserrat text-xs font-semibold text-[#2B2832]">
                  Support Line
                  <textarea
                    value={leaderForm.supportLine}
                    onChange={(event) =>
                      setLeaderForm({ ...leaderForm, supportLine: event.target.value })
                    }
                    className="mt-1 min-h-[70px] w-full border border-[#D9D9D9] px-3 py-2 font-normal outline-none focus:border-[#AC8A3A]"
                  />
                </label>
              </section>

              <section className="bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-montserrat text-sm font-semibold text-[#2B2832]">
                    Achievements
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setLeaderForm({
                        ...leaderForm,
                        achievements: [...leaderForm.achievements, { title: "", description: "" }],
                      })
                    }
                    className="inline-flex h-8 items-center gap-1 bg-[#D9C381] px-3 font-montserrat text-xs font-semibold text-[#2B2832]"
                  >
                    <Plus size={13} />
                    Add Achievement
                  </button>
                </div>
                <div className="space-y-3">
                  {leaderForm.achievements.map((achievement, index) => (
                    <div key={index} className="grid gap-2 md:grid-cols-[160px_1fr_32px] md:items-center">
                      <input
                        type="text"
                        value={achievement.title}
                        onChange={(event) => {
                          const achievements = [...leaderForm.achievements];
                          achievements[index] = { ...achievement, title: event.target.value };
                          setLeaderForm({ ...leaderForm, achievements });
                        }}
                        className="h-9 border border-[#D9D9D9] px-3 font-montserrat text-xs outline-none"
                        placeholder={`Achievement ${index + 1}`}
                      />
                      <input
                        type="text"
                        value={achievement.description}
                        onChange={(event) => {
                          const achievements = [...leaderForm.achievements];
                          achievements[index] = { ...achievement, description: event.target.value };
                          setLeaderForm({ ...leaderForm, achievements });
                        }}
                        className="h-9 border border-[#D9D9D9] px-3 font-montserrat text-xs outline-none"
                        placeholder="Description"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const achievements = leaderForm.achievements.filter((_, itemIndex) => itemIndex !== index);
                          setLeaderForm({
                            ...leaderForm,
                            achievements: achievements.length > 0 ? achievements : [{ title: "", description: "" }],
                          });
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center text-red-500"
                        aria-label={`Remove achievement ${index + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {error && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 font-montserrat text-sm text-red-700">
                  {error}
                </p>
              )}

              {notice && (
                <p className="border border-green-200 bg-green-50 px-3 py-2 font-montserrat text-sm text-green-700">
                  {notice}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex h-11 items-center justify-center border border-[#CFCFCF] bg-white px-5 font-montserrat text-sm font-semibold text-[#2B2832]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex h-11 items-center justify-center gap-2 bg-[#AC8A38] px-5 font-montserrat text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {editingDocument ? <Pencil size={17} /> : <Upload size={17} />}
                  {isSaving
                    ? "Saving..."
                    : editingDocument
                      ? "Update leader"
                      : "Add leader"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminPolicies;
