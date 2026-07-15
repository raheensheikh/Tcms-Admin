import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CBadge,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilUser,
  cilEnvelopeClosed,
  cilPhone,
  cilCalendar,
  cilArrowLeft,
  cilLocationPin,
  cilBriefcase,
} from "@coreui/icons";
import { toast } from "react-toastify";
import { suspendBcba, activateBcba, getBcbaList } from "../../services";
import chat4 from "src/assets/images/chat4.png";

const CUSTOM_SUBSCRIPTION_STORAGE_KEY = "tcms-custom-subscription-overrides";

const BcbaProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [bcba, setBcba] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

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

  const findNestedValue = (source, targetKeys, visited = new Set()) => {
    if (!source || typeof source !== "object" || visited.has(source)) {
      return undefined;
    }

    visited.add(source);

    for (const key of targetKeys) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        const value = source[key];

        if (value !== undefined && value !== null) {
          return value;
        }
      }
    }

    const values = Array.isArray(source) ? source : Object.values(source);

    for (const value of values) {
      const nestedValue = findNestedValue(value, targetKeys, visited);

      if (nestedValue !== undefined && nestedValue !== null) {
        return nestedValue;
      }
    }

    return undefined;
  };

  const parseBooleanFlag = (value) => {
    if (typeof value === "boolean") {
      return value;
    }

    if (typeof value === "string") {
      const normalizedValue = value.toLowerCase();

      if (normalizedValue === "true") {
        return true;
      }

      if (normalizedValue === "false") {
        return false;
      }
    }

    if (typeof value === "number") {
      return value === 1 ? true : value === 0 ? false : undefined;
    }

    return undefined;
  };

  const isBcbaInactive = (bcbaData = {}) => {
    const suspended = parseBooleanFlag(findNestedValue(bcbaData, ["suspended"]));
    const isActive = parseBooleanFlag(findNestedValue(bcbaData, ["isActive"]));

    return suspended === true || isActive === false;
  };

  const hasActiveSubscription = (bcbaData = {}) => {
    const directSubscribed = parseBooleanFlag(
      findNestedValue(bcbaData, ["isSubscribed"]),
    );

    if (directSubscribed !== undefined) {
      return directSubscribed;
    }

    const subscriptionRecord = findNestedValue(bcbaData, [
      "subscription",
      "activeSubscription",
    ]);
    const subscriptionStatus = subscriptionRecord?.status;
    const subscriptionPlan =
      findNestedValue(bcbaData, ["subscriptionPlan"]) ||
      subscriptionRecord?.plan;
    const subscriptionExpiry =
      findNestedValue(bcbaData, ["subscriptionExpiry"]) ||
      subscriptionRecord?.expiresAt;
    const activeSubscriptionId = findNestedValue(bcbaData, [
      "activeSubscriptionId",
    ]);

    if (
      typeof subscriptionStatus === "string" &&
      subscriptionStatus.toLowerCase() === "active"
    ) {
      return true;
    }

    if (subscriptionExpiry) {
      const expiryDate = new Date(subscriptionExpiry);

      if (!Number.isNaN(expiryDate.getTime()) && expiryDate > new Date()) {
        return true;
      }
    }

    return Boolean(subscriptionPlan || activeSubscriptionId);
  };

  const getBcbaIdentifier = (bcbaData = {}) => ({
    id: findNestedValue(bcbaData, ["_id"]),
    email: findNestedValue(bcbaData, ["email"])?.toLowerCase?.() || "",
  });

  const applyStoredSubscriptionOverride = (bcbaData) => {
    if (!bcbaData) {
      return bcbaData;
    }

    const storedOverrides = readStoredSubscriptionOverrides();
    const { id, email } = getBcbaIdentifier(bcbaData);
    const matchedOverride =
      (id && storedOverrides[`id:${id}`]) ||
      (email && storedOverrides[`email:${email}`]);

    if (!matchedOverride?.user && !matchedOverride?.subscription) {
      return bcbaData;
    }

    return {
      ...bcbaData,
      ...matchedOverride.user,
      subscription: matchedOverride.subscription || bcbaData.subscription,
      activeSubscriptionId:
        matchedOverride.user?.activeSubscriptionId ||
        matchedOverride.subscription?._id ||
        bcbaData.activeSubscriptionId,
    };
  };

  // Fetch BCBA data on mount - always get fresh data
  useEffect(() => {
    const fetchBcbaData = async () => {
      // First try to get from location state
      let bcbaData = applyStoredSubscriptionOverride(location.state?.bcbaData);
      
      // Then try to get fresh data from the list API
      try {
        const { response } = await getBcbaList();
        if (response?.data?.status === true) {
          const bcbaList = (response.data.data.bcbaList || []).map(
            applyStoredSubscriptionOverride,
          );
          // If we have an ID in location state, find the BCBA in the list
          if (bcbaData?._id) {
            const freshData = bcbaList.find(b => b._id === bcbaData._id);
            if (freshData) {
              bcbaData = freshData;
            }
          }
        }
      } catch (err) {
        console.error("Error fetching BCBA list:", err);
      }
      
      if (bcbaData) {
        const isActive = !isBcbaInactive(bcbaData);
        setBcba({ ...bcbaData, isActive });
        setLoading(false);
      } else {
        toast.error("Invalid request. Please select a BCBA from the list.");
        navigate("/bcba");
      }
    };
    
    fetchBcbaData();
  }, [location, navigate]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString();
  };

  const handleSuspend = async () => {
    if (!bcba?._id) return;

    try {
      setActionLoading(true);
      const { response, error } = await suspendBcba(bcba._id);
      
      if (error) {
        toast.error(error || "Failed to suspend BCBA.");
        setActionLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        toast.success(response.data.message || "BCBA suspended successfully.");
        // Update local state immediately using response data
        setBcba((prev) => ({ ...prev, ...response.data.data, suspended: true }));
        // Also try to refresh from list
        const { response: listResponse } = await getBcbaList().catch(() => ({}));
        if (listResponse?.data?.status === true) {
          const updatedBcba = listResponse.data.data.bcbaList?.find(b => b._id === bcba._id);
          if (updatedBcba && updatedBcba.suspended === true) {
            setBcba(updatedBcba);
          }
        }
      } else {
        toast.error(response?.data?.message || "Failed to suspend BCBA.");
      }
    } catch (err) {
      console.error("Suspend error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivate = async () => {
    if (!bcba?._id) return;

    try {
      setActionLoading(true);
      const { response, error } = await activateBcba(bcba._id);
      
      if (error) {
        toast.error(error || "Failed to activate BCBA.");
        setActionLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        toast.success(response.data.message || "BCBA activated successfully.");
        // Update local state immediately using response data
        setBcba((prev) => ({ ...prev, ...response.data.data, suspended: false }));
        // Also try to refresh from list
        const { response: listResponse } = await getBcbaList().catch(() => ({}));
        if (listResponse?.data?.status === true) {
          const updatedBcba = listResponse.data.data.bcbaList?.find(b => b._id === bcba._id);
          if (updatedBcba && updatedBcba.suspended === false) {
            setBcba(updatedBcba);
          }
        }
      } else {
        toast.error(response?.data?.message || "Failed to activate BCBA.");
      }
    } catch (err) {
      console.error("Activate error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const isSubscribed = hasActiveSubscription(bcba);

  if (loading) {
    return (
      <CRow>
        <CCol className="text-center">
          <CSpinner />
          <p className="mt-2">Loading BCBA details...</p>
        </CCol>
      </CRow>
    );
  }

  if (!bcba) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>
            BCBA data not found. Please go back to the BCBA list and try again.
          </p>
        </CCol>
      </CRow>
    );
  }

  return (
    <CRow className="userDetailsPage">
      <CCol
        xs={12}
        className="d-flex justify-content-between align-items-center mb-3"
      >
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="link"
            onClick={() => navigate("/bcba")}
            className="backbtn p-0"
          >
            <CIcon icon={cilArrowLeft} size="lg" />
          </CButton>
          <h4 className="heading m-0">BCBA Details</h4>
        </div>
      </CCol>

      {/* Personal Info */}
      <CCol lg={8}>
        <CCard className="mb-3 user-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilUser} />
            </span>
            <span>Personal Information</span>
          </CCardHeader>
          <CCardBody>
            <div className="d-flex align-items-center gap-3 mb-2">
              <img
                src={bcba.profilePicture || chat4}
                alt="BCBA Avatar"
                style={{
                  width: "45px",
                  border: "1px solid #ddd",
                  height: "45px",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = chat4;
                }}
              />
              <div>
                <strong className="name">{bcba.fullName || "N/A"}</strong>
              </div>
            </div>
            <p>
              <CIcon icon={cilEnvelopeClosed} className="me-2 text-muted" />
              {bcba.email || "N/A"}
            </p>
            <p>
              <CIcon icon={cilPhone} className="me-2 text-muted" />{" "}
              {bcba.phoneNumber || "N/A"}
            </p>
            <p>
              <CIcon icon={cilCalendar} className="me-2 text-muted" /> Joined:
              {formatDate(bcba.createdAt)}
            </p>
            {bcba.location?.coordinates?.length > 0 && (
              <p>
                <CIcon icon={cilLocationPin} className="me-2 text-muted" />
                {bcba.location.coordinates.join(", ")}
              </p>
            )}
          </CCardBody>
        </CCard>

        {/* Clients Section */}
        {bcba.clients && bcba.clients.length > 0 && (
          <CCard className="mb-3 user-card">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilBriefcase} />
              </span>
              <span>Clients ({bcba.clients.length})</span>
            </CCardHeader>
            <CCardBody>
              <CTable hover responsive>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Profile</CTableHeaderCell>
                    <CTableHeaderCell>Client Name</CTableHeaderCell>
                    <CTableHeaderCell>Created At</CTableHeaderCell>
                    <CTableHeaderCell>Observations</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {bcba.clients.map((client) => (
                    <CTableRow key={client._id}>
                      <CTableDataCell>
                        <img
                          src={client.profilePicture || chat4}
                          alt={client.clientName}
                          style={{
                            width: "35px",
                            height: "35px",
                            borderRadius: "50%",
                            objectFit: "cover",
                          }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = chat4;
                          }}
                        />
                      </CTableDataCell>
                      <CTableDataCell>{client.clientName || "N/A"}</CTableDataCell>
                      <CTableDataCell>{formatDate(client.createdAt)}</CTableDataCell>
                      <CTableDataCell>
                        {client.observationIds?.length || 0} observations
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        )}

        {/* Stakeholders Section */}
        {bcba.stakeholders && bcba.stakeholders.length > 0 && (
          <CCard className="mb-3 user-card">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilBriefcase} />
              </span>
              <span>Stakeholders ({bcba.stakeholders.length})</span>
            </CCardHeader>
            <CCardBody>
              <CTable hover responsive>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Profile</CTableHeaderCell>
                    <CTableHeaderCell>Name</CTableHeaderCell>
                    <CTableHeaderCell>Email</CTableHeaderCell>
                    <CTableHeaderCell>Created At</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {bcba.stakeholders.map((stakeholder) => (
                    <CTableRow key={stakeholder._id}>
                      <CTableDataCell>
                        <img
                          src={stakeholder.profilePicture || chat4}
                          alt={stakeholder.stakeHolderName}
                          style={{
                            width: "35px",
                            height: "35px",
                            borderRadius: "50%",
                            objectFit: "cover",
                          }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = chat4;
                          }}
                        />
                      </CTableDataCell>
                      <CTableDataCell>{stakeholder.stakeHolderName || "N/A"}</CTableDataCell>
                      <CTableDataCell>{stakeholder.email || "N/A"}</CTableDataCell>
                      <CTableDataCell>{formatDate(stakeholder.createdAt)}</CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        )}
      </CCol>

      <CCol lg={4}>
        <CCard className="user-card mb-3 ">
          <CCardHeader className="section-header">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-badge">
                <CIcon icon={cilUser} />
              </span>
              <span>Account Status</span>
            </div>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Active:</strong> {isBcbaInactive(bcba) ? "No" : "Yes"}
            </p>
            <p>
              <strong>Verified:</strong> {bcba.isVerified ? "Yes" : "No"}
            </p>
            <p className="d-flex align-items-center gap-2">
              <strong>Subscription:</strong>
              <CBadge className={isSubscribed ? "medium" : "unknown"}>
                {isSubscribed ? "Subscribed" : "Not Subscribed"}
              </CBadge>
            </p>
            <div className="d-flex gap-2 mt-3">
              <CButton
                size="sm"
                className="medium"
                onClick={handleSuspend}
                disabled={actionLoading || bcba?.suspended === true || bcba?.isActive === false}
              >
                {actionLoading ? "..." : "Suspend"}
              </CButton>
              <CButton
                size="sm"
                className="high"
                onClick={handleActivate}
                disabled={actionLoading || (bcba?.suspended === false && bcba?.isActive !== false)}
              >
                {actionLoading ? "..." : "Activate"}
              </CButton>
            </div>
            {!isSubscribed && (
              <CButton
                color="primary"
                variant="outline"
                className="mt-3"
                onClick={() =>
                  navigate("/subscriptions/custom", {
                    state: { lead: bcba },
                  })
                }
              >
                Assign Custom Plan
              </CButton>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default BcbaProfile;
