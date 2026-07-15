import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CSpinner,
  CBadge,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilCode,
  cilArrowLeft,
  cilInfo,
} from "@coreui/icons";

const BehaviorCodeProfile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const behaviorCode = location.state?.behaviorCodeData;

  if (!behaviorCode) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>No behavior code data available.</p>
          <CButton className="medium" onClick={() => navigate("/behavior-codes")}>
            <CIcon icon={cilArrowLeft} className="me-2" />
            Back to Behavior Codes
          </CButton>
        </CCol>
      </CRow>
    );
  }

  const getStatusBadge = (isDeleted) => {
    if (!isDeleted) {
      return <CBadge className="medium">Active</CBadge>;
    } else {
      return <CBadge className="high">Inactive</CBadge>;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString();
  };

  return (
    <CRow className="userDetailsPage">
      <CCol
        xs={12}
        className="d-flex justify-content-between align-items-center mb-3"
      >
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="link"
            onClick={() => navigate("/behavior-codes")}
            className="backbtn p-0"
          >
            <CIcon icon={cilArrowLeft} size="lg" />
          </CButton>
          <h4 className="heading m-0">Behavior Code Details</h4>
        </div>
      </CCol>

      {/* Behavior Code Info */}
      <CCol lg={8}>
        <CCard className="mb-3 user-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilCode} />
            </span>
            <span>Behavior Code Information</span>
          </CCardHeader>
          <CCardBody>
            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                style={{
                  width: "45px",
                  height: "45px",
                  borderRadius: "8px",
                  backgroundColor: "#e9ecef",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              >
                {behaviorCode.code?.charAt(0) || "N/A"}
              </div>
              <div>
                <strong className="name" style={{ fontSize: "18px" }}>
                  {behaviorCode.code || "N/A"}
                </strong>
              </div>
            </div>
            <p>
              <CIcon icon={cilInfo} className="me-2 text-muted" />
              <strong>Type:</strong> {behaviorCode.type || "N/A"}
            </p>
            <p>
              <strong>Short Description:</strong>{" "}
              {behaviorCode.smallDescription || "N/A"}
            </p>
            <p>
              <strong>Full Form:</strong>{" "}
              {behaviorCode.fullForm || "N/A"}
            </p>
            <p>
              <strong>Long Description:</strong>{" "}
              {behaviorCode.bigDescription || "N/A"}
            </p>
            <p>
              <CIcon icon={cilArrowLeft} className="me-2 text-muted" /> Created:{" "}
              {formatDate(behaviorCode.createdAt)}
            </p>
            <p>
              <CIcon icon={cilArrowLeft} className="me-2 text-muted" /> Updated:{" "}
              {formatDate(behaviorCode.updatedAt)}
            </p>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol lg={4}>
        <CCard className="user-card mb-3 ">
          <CCardHeader className="section-header">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-badge">
                <CIcon icon={cilCode} />
              </span>
              <span>Status</span>
            </div>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Active:</strong> {behaviorCode.isDeleted === false ? "Yes" : "No"}
            </p>
            <p>
              <strong>Status:</strong> {getStatusBadge(behaviorCode.isDeleted)}
            </p>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default BehaviorCodeProfile;
