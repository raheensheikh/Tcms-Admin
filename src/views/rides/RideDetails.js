import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { apiHelper } from "../../services";
import { cilArrowLeft, cilUser, cilLocationPin, cilClock } from "@coreui/icons";

const RideDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRideDetails = async () => {
    setLoading(true);
    try {
      const { error, response } = await apiHelper("GET", `admin/rides/${id}`);
      if (error) {
        console.error("Error fetching ride details:", error);
        navigate(-1);
        return;
      }

      const data = response.data;
      if (data.status === 1) {
        setRide(data.data);
      } else {
        navigate(-1);
      }
    } catch (err) {
      console.error("Error fetching ride details:", err);
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchRideDetails();
    } else {
      navigate(-1);
    }
  }, [id, navigate]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return <CBadge className="medium">Completed</CBadge>;
      case "pending":
        return <CBadge className="pending">Pending</CBadge>;
      case "cancelled":
        return <CBadge className="high">Cancelled</CBadge>;
      default:
        return <CBadge>{status}</CBadge>;
    }
  };

  if (loading) {
    return (
      <CRow>
        <CCol className="text-center">
          <CSpinner />
          <p className="mt-2">Loading ride details...</p>
        </CCol>
      </CRow>
    );
  }

  if (!ride) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>
            Ride data not found. Please go back to the rides list and try again.
          </p>
        </CCol>
      </CRow>
    );
  }

  return (
    <CRow className="rideDetailsPage">
      <CCol
        xs={12}
        className="d-flex justify-content-between align-items-center mb-3"
      >
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="link"
            onClick={() => navigate(-1)}
            className="backbtn p-0"
          >
            <CIcon icon={cilArrowLeft} size="lg" />
          </CButton>
          <h4 className="heading m-0">Ride Details</h4>
        </div>
      </CCol>

      {/* Ride Information */}
      <CCol lg={8}>
        <CCard className="mb-3 ride-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilLocationPin} />
            </span>
            <span>Ride Information</span>
          </CCardHeader>
          <CCardBody>
            <div className="mb-3">
              <strong>Ride ID:</strong> {ride._id}
            </div>
            <div className="mb-3">
              <strong>Status:</strong> {getStatusBadge(ride.status)}
            </div>
            <div className="mb-3">
              <strong>Ride Type:</strong> {ride.rideType}
            </div>
            <div className="mb-3">
              <strong>Vehicle Type:</strong> {ride.vehicleType}
            </div>
            <div className="mb-3">
              <strong>Pickup Location:</strong> {ride.from?.address || "N/A"}
            </div>
            <div className="mb-3">
              <strong>Dropoff Location:</strong> {ride.to?.address || "N/A"}
            </div>
            <div className="mb-3">
              <strong>Distance:</strong> {ride.distanceMiles?.toFixed(2) || 0}{" "}
              miles
            </div>
            <div className="mb-3">
              <strong>Fare:</strong> ${ride.fareUSD?.toFixed(2) || "0.00"}
            </div>
            {ride.fareFoodUSD > 0 && (
              <div className="mb-3">
                <strong>Food Fare:</strong> ${ride.fareFoodUSD?.toFixed(2)}
              </div>
            )}
            {ride.farePackageUSD > 0 && (
              <div className="mb-3">
                <strong>Package Fare:</strong> $
                {ride.farePackageUSD?.toFixed(2)}
              </div>
            )}
            <div className="mb-3">
              <strong>Created At:</strong> {formatDate(ride.createdAt)}
            </div>
          </CCardBody>
        </CCard>

        {/* User Information */}
        {ride.user && (
          <CCard className="mb-3 ride-card">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilUser} />
              </span>
              <span>User Information</span>
            </CCardHeader>
            <CCardBody>
              <div className="mb-3">
                <strong>Name:</strong> {ride.user.fullName || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Email:</strong> {ride.user.email || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Phone:</strong> {ride.user.phone || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Role:</strong> {ride.user.role || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Gender:</strong> {ride.user.gender || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Active:</strong> {ride.user.isActive ? "Yes" : "No"}
              </div>
              <div className="mb-3">
                <strong>Verified:</strong> {ride.user.isVerified ? "Yes" : "No"}
              </div>
            </CCardBody>
          </CCard>
        )}
      </CCol>

      <CCol lg={4}>
        {/* Ride Events */}
        {ride.meta?.events && ride.meta.events.length > 0 && (
          <CCard className="ride-card mb-3">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilClock} />
              </span>
              <span>Ride Events</span>
            </CCardHeader>
            <CCardBody>
              {ride.meta.events.map((event, index) => (
                <div key={index} className="mb-3">
                  <div className="mb-1">
                    <strong>
                      {event.type
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                      :
                    </strong>
                  </div>
                  <div className="text-muted small">{formatDate(event.ts)}</div>
                </div>
              ))}
            </CCardBody>
          </CCard>
        )}
        {/* Driver Information */}
        {ride.driver && (
          <CCard className="mb-3 ride-card">
            <CCardHeader className="section-header">
              <span className="icon-badge">
                <CIcon icon={cilUser} />
              </span>
              <span>Driver Information</span>
            </CCardHeader>
            <CCardBody>
              <div className="mb-3">
                <strong>Name:</strong> {ride.driver.fullName || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Email:</strong> {ride.driver.email || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Phone:</strong> {ride.driver.phone || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Role:</strong> {ride.driver.role || "N/A"}
              </div>
              <div className="mb-3">
                <strong>Active:</strong> {ride.driver.isActive ? "Yes" : "No"}
              </div>
              <div className="mb-3">
                <strong>Verified:</strong>{" "}
                {ride.driver.isVerified ? "Yes" : "No"}
              </div>
            </CCardBody>
          </CCard>
        )}
      </CCol>
    </CRow>
  );
};

export default RideDetails;
