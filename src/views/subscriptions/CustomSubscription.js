import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CRow,
  CSpinner,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilArrowLeft,
  cilDescription,
  cilNotes,
  cilUser,
} from "@coreui/icons";
import { toast } from "react-toastify";
import { assignCustomSubscription } from "../../services";

const CUSTOM_SUBSCRIPTION_STORAGE_KEY = "tcms-custom-subscription-overrides";

const getDefaultFormData = () => ({
  email: "",
  fullName: "",
  phoneNumber: "",
  clientLimit: "",
  stakeholderLimit: "",
  months: "1",
  notes: "",
});

const normalizePrefillLead = (lead = {}) => ({
  email: lead.email || lead.emailAddress || "",
  fullName: lead.fullName || "",
  phoneNumber: lead.phoneNumber || lead.phone || "",
  clientLimit:
    lead.customClientLimit?.toString() ||
    (lead.clients?.length ? lead.clients.length.toString() : ""),
  stakeholderLimit:
    lead.customStakeholderLimit?.toString() ||
    (lead.stakeholders?.length ? lead.stakeholders.length.toString() : ""),
});

const isSuccessResponse = (status) => status === true || status === 1;

const formatDateTime = (value) => {
  if (!value) return "N/A";

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString();
};

const sanitizePositiveInteger = (value) => value.replace(/[^\d]/g, "");

const readStoredSubscriptionOverrides = () => {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const rawValue = window.localStorage.getItem(
      CUSTOM_SUBSCRIPTION_STORAGE_KEY,
    );

    return rawValue ? JSON.parse(rawValue) : {};
  } catch (error) {
    console.error("Failed to read subscription overrides:", error);
    return {};
  }
};

const persistSubscriptionOverride = (data) => {
  if (typeof window === "undefined" || !data?.user) {
    return;
  }

  const userId = data.user._id;
  const email = data.user.email?.toLowerCase();

  if (!userId && !email) {
    return;
  }

  const nextEntry = {
    user: data.user,
    subscription: data.subscription || null,
    savedAt: new Date().toISOString(),
  };

  try {
    const currentOverrides = readStoredSubscriptionOverrides();

    if (userId) {
      currentOverrides[`id:${userId}`] = nextEntry;
    }

    if (email) {
      currentOverrides[`email:${email}`] = nextEntry;
    }

    window.localStorage.setItem(
      CUSTOM_SUBSCRIPTION_STORAGE_KEY,
      JSON.stringify(currentOverrides),
    );
  } catch (error) {
    console.error("Failed to persist subscription override:", error);
  }
};

const CustomSubscription = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const lead = location.state?.lead || null;

  const [formData, setFormData] = useState(getDefaultFormData());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!lead) return;

    setFormData({
      ...getDefaultFormData(),
      ...normalizePrefillLead(lead),
    });
    setResult(null);
  }, [lead]);

  const leadSummary = useMemo(() => {
    if (!lead) return null;

    return normalizePrefillLead(lead);
  }, [lead]);

  const handleInputChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleNumberChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: sanitizePositiveInteger(event.target.value),
    }));
  };

  const handleReset = () => {
    setFormData(
      lead
        ? { ...getDefaultFormData(), ...normalizePrefillLead(lead) }
        : getDefaultFormData(),
    );
    setResult(null);
  };

  const validatePayload = () => {
    const email = formData.email.trim();
    const clientLimit = Number(formData.clientLimit);
    const stakeholderLimit = Number(formData.stakeholderLimit);
    const months = Number(formData.months);

    if (!email) {
      toast.error("Please enter email.");
      return null;
    }

    if (!clientLimit || clientLimit < 1) {
      toast.error("Client limit must be at least 1.");
      return null;
    }

    if (!stakeholderLimit || stakeholderLimit < 1) {
      toast.error("Stakeholder limit must be at least 1.");
      return null;
    }

    if (!months || months < 1) {
      toast.error("Months must be at least 1.");
      return null;
    }

    return {
      email,
      fullName: formData.fullName.trim(),
      phoneNumber: formData.phoneNumber.trim(),
      clientLimit,
      stakeholderLimit,
      months,
      notes: formData.notes.trim(),
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = validatePayload();
    if (!payload) return;

    try {
      setSubmitting(true);

      const { response, error } = await assignCustomSubscription(payload);

      if (error) {
        toast.error(error || "Failed to assign custom subscription.");
        return;
      }

      if (isSuccessResponse(response?.data?.status)) {
        const responseData = response.data.data || null;

        persistSubscriptionOverride(responseData);
        setResult(responseData);
        toast.success(
          response.data.message || "Custom subscription assigned successfully.",
        );

        if (responseData?.user) {
          navigate("/bcba", {
            state: { subscriptionUpdate: responseData },
          });
          return;
        }
      } else {
        toast.error(
          response?.data?.message || "Failed to assign custom subscription.",
        );
      }
    } catch (err) {
      console.error("Custom subscription error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="subscriptionPage">
      <CRow
        className="align-items-center justify-content-between mb-3"
      >
        <CCol className="d-flex align-items-center gap-2">
          <CButton
            color="link"
            onClick={() => navigate(-1)}
            className="backbtn p-0"
          >
            <CIcon icon={cilArrowLeft} size="lg" />
          </CButton>
          <div>
            <h4 className="heading m-0">Custom Subscription</h4>
            <small className="text-body-secondary">
              Assign or extend a manual subscription for a lead or existing user.
            </small>
          </div>
        </CCol>
      </CRow>

      <CRow>
        <CCol lg={7}>
          <CCard className="user-card mb-3">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilNotes} />
              </span>
              <span>Subscription Details</span>
            </CCardHeader>
            <CCardBody>
              <CAlert color="info" className="mb-4">
                This flow sends the request to the custom subscription API, forces
                plan <strong>tier-4</strong>, and creates a lead automatically if
                the email does not already exist.
              </CAlert>

              {leadSummary && (
                <CAlert color="light" className="border mb-4">
                  Prefilled from BCBA: {leadSummary.fullName || "N/A"} ({leadSummary.email || "No email"})
                </CAlert>
              )}

              <form onSubmit={handleSubmit}>
                <CRow>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Email Address *</CFormLabel>
                    <CFormInput
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange("email")}
                      placeholder="name@example.com"
                      disabled={submitting}
                    />
                  </CCol>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Full Name</CFormLabel>
                    <CFormInput
                      type="text"
                      value={formData.fullName}
                      onChange={handleInputChange("fullName")}
                      placeholder="Enter full name"
                      disabled={submitting}
                    />
                  </CCol>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Phone Number</CFormLabel>
                    <CFormInput
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={handleInputChange("phoneNumber")}
                      placeholder="Enter phone number"
                      disabled={submitting}
                    />
                  </CCol>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Duration (Months) *</CFormLabel>
                    <CFormInput
                      type="text"
                      inputMode="numeric"
                      value={formData.months}
                      onChange={handleNumberChange("months")}
                      placeholder="1"
                      disabled={submitting}
                    />
                  </CCol>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Client Limit *</CFormLabel>
                    <CFormInput
                      type="text"
                      inputMode="numeric"
                      value={formData.clientLimit}
                      onChange={handleNumberChange("clientLimit")}
                      placeholder="Enter allowed clients"
                      disabled={submitting}
                    />
                  </CCol>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Stakeholder Limit *</CFormLabel>
                    <CFormInput
                      type="text"
                      inputMode="numeric"
                      value={formData.stakeholderLimit}
                      onChange={handleNumberChange("stakeholderLimit")}
                      placeholder="Enter allowed stakeholders"
                      disabled={submitting}
                    />
                  </CCol>
                  <CCol xs={12} className="mb-3">
                    <CFormLabel>Notes</CFormLabel>
                    <CFormTextarea
                      rows={4}
                      value={formData.notes}
                      onChange={handleInputChange("notes")}
                      placeholder="Optional internal notes"
                      disabled={submitting}
                    />
                  </CCol>
                </CRow>

                <div className="d-flex gap-2 flex-wrap">
                  <CButton type="submit" color="primary" disabled={submitting}>
                    {submitting ? (
                      <>
                        <CSpinner size="sm" className="me-2" />
                        Assigning...
                      </>
                    ) : (
                      "Assign Custom Subscription"
                    )}
                  </CButton>
                  <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    onClick={handleReset}
                    disabled={submitting}
                  >
                    Reset
                  </CButton>
                </div>
              </form>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol lg={5}>
          <CCard className="user-card mb-3">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilDescription} />
              </span>
              <span>Latest Result</span>
            </CCardHeader>
            <CCardBody>
              {result?.user || result?.subscription ? (
                <>
                  <p>
                    <strong>User:</strong> {result.user?.fullName || "N/A"}
                  </p>
                  <p>
                    <strong>Email:</strong> {result.user?.email || "N/A"}
                  </p>
                  <p>
                    <strong>Plan:</strong>{" "}
                    {result.subscription?.plan || result.user?.subscriptionPlan || "tier-4"}
                  </p>
                  <p>
                    <strong>Expires At:</strong>{" "}
                    {formatDateTime(
                      result.subscription?.expiresAt ||
                        result.user?.subscriptionExpiry,
                    )}
                  </p>
                  <p>
                    <strong>Client Limit:</strong>{" "}
                    {result.user?.customClientLimit || "N/A"}
                  </p>
                  <p>
                    <strong>Stakeholder Limit:</strong>{" "}
                    {result.user?.customStakeholderLimit || "N/A"}
                  </p>
                  <p className="mb-0">
                    <strong>Status:</strong>{" "}
                    {result.subscription?.status || "active"}
                  </p>
                </>
              ) : (
                <p className="mb-0 text-body-secondary">
                  Submit the form to assign or extend a custom subscription and
                  the latest response summary will appear here.
                </p>
              )}
            </CCardBody>
          </CCard>

          <CCard className="user-card">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilUser} />
              </span>
              <span>Payload Preview</span>
            </CCardHeader>
            <CCardBody>
              <p>
                <strong>Email:</strong> {formData.email || "N/A"}
              </p>
              <p>
                <strong>Phone:</strong> {formData.phoneNumber || "N/A"}
              </p>
              <p>
                <strong>Plan:</strong> tier-4
              </p>
              <p>
                <strong>Months:</strong> {formData.months || "N/A"}
              </p>
              <p>
                <strong>Client Limit:</strong> {formData.clientLimit || "N/A"}
              </p>
              <p className="mb-0">
                <strong>Stakeholder Limit:</strong>{" "}
                {formData.stakeholderLimit || "N/A"}
              </p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  );
};

export default CustomSubscription;
