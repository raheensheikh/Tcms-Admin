import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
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
  cilArrowLeft,
  cilDescription,
  cilCalendar,
  cilFile,
} from "@coreui/icons";
import { toast } from "react-toastify";
import { getResourceById } from "../../services";

const ResourceProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResourceDetails = async () => {
      let resourceData = location.state?.resourceData || null;

      try {
        const { response, error } = await getResourceById(id);

        if (response?.data?.status === true && response?.data?.data) {
          resourceData = response.data.data;
        } else if (error && !resourceData) {
          toast.error(error || "Failed to fetch resource details.");
        }
      } catch (err) {
        console.error("Resource detail fetch error:", err);
        if (!resourceData) {
          toast.error("Something went wrong. Please try again.");
        }
      } finally {
        if (resourceData) {
          setResource(resourceData);
        } else {
          navigate("/resources");
        }
        setLoading(false);
      }
    };

    fetchResourceDetails();
  }, [id, location.state, navigate]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";

    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <CRow>
        <CCol className="text-center">
          <CSpinner />
          <p className="mt-2">Loading resource details...</p>
        </CCol>
      </CRow>
    );
  }

  if (!resource) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>Resource data not found. Please go back to the resources list.</p>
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
            onClick={() => navigate("/resources")}
            className="backbtn p-0"
          >
            <CIcon icon={cilArrowLeft} size="lg" />
          </CButton>
          <h4 className="heading m-0">Resource Details</h4>
        </div>
      </CCol>

      <CCol lg={8}>
        <CCard className="mb-3 user-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilDescription} />
            </span>
            <span>Resource Information</span>
          </CCardHeader>
          <CCardBody>
            <div className="mb-3">
              <strong className="name">{resource.title || "N/A"}</strong>
            </div>
            <p className="mb-3">
              {resource.description || "No description available."}
            </p>
            <p>
              <CIcon icon={cilCalendar} className="me-2 text-muted" />
              Created: {formatDate(resource.createdAt)}
            </p>
            <p>
              <CIcon icon={cilCalendar} className="me-2 text-muted" />
              Updated: {formatDate(resource.updatedAt)}
            </p>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol lg={4}>
        <CCard className="user-card mb-3">
          <CCardHeader className="section-header">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-badge">
                <CIcon icon={cilFile} />
              </span>
              <span>Document</span>
            </div>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Status:</strong>{" "}
              {resource.isDeleted ? (
                <CBadge className="high ms-2">Deleted</CBadge>
              ) : (
                <CBadge className="medium ms-2">Available</CBadge>
              )}
            </p>
            <p>
              <strong>Resource ID:</strong> {resource._id || "N/A"}
            </p>
            {resource.document ? (
              <CButton
                color="primary"
                component="a"
                href={resource.document}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Document
              </CButton>
            ) : (
              <p className="mb-0">No document attached.</p>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default ResourceProfile;
