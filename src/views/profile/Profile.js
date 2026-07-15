import React, { useState, useEffect } from "react";
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilUser,
  cilEnvelopeClosed,
  cilPhone,
  cilCalendar,
  cilPencil,
} from "@coreui/icons";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../../services";
import { toast } from "react-toastify";
import chat4 from "../../assets/images/chat4.png";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const result = await getProfile();
      if (result.error) {
        toast.error(result.error);
      } else {
        setProfile(result.response.data.data);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>Loading profile...</p>
        </CCol>
      </CRow>
    );
  }

  if (!profile) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>Profile data not found.</p>
        </CCol>
      </CRow>
    );
  }

  return (
    <CRow className="profilePage">
      <CCol xs={12} className="mb-3 d-flex justify-content-between align-items-center">
        <h4 className="heading m-0">My Profile</h4>
        <CButton color="cta" onClick={() => navigate('/edit-profile')} style={{width:"fit-content"}}>
          <CIcon icon={cilPencil} className="me-2" />
          Edit Profile
        </CButton>
      </CCol>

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
              {profile.profileImageUrl ? (
                <img
                  src={profile.profileImageUrl}
                  alt="Profile Avatar"
                  style={{
                    width: "60px",
                    border: "1px solid #ddd",
                    height: "60px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = chat4;
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    backgroundColor: "#f8f9fa",
                    border: "1px solid #ddd",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CIcon icon={cilUser} size="xl" style={{ color: "#6c757d" }} />
                </div>
              )}
              <div>
                <strong className="name">{profile.fullName || "N/A"}</strong>
              </div>
            </div>
            <p>
              <CIcon icon={cilEnvelopeClosed} className="me-2 text-muted" />
              {profile.email || "N/A"}
            </p>
            <p>
              <CIcon icon={cilPhone} className="me-2 text-muted" />{" "}
              {profile.phone || "N/A"}
            </p>
            <p>
              <CIcon icon={cilCalendar} className="me-2 text-muted" /> Joined:
              {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "N/A"}
            </p>
            {profile.bio && (
              <p>
                <strong>Bio:</strong> {profile.bio}
              </p>
            )}
            {profile.gender && (
              <p>
                <strong>Gender:</strong> {profile.gender}
              </p>
            )}
          </CCardBody>
        </CCard>
      </CCol>

      <CCol lg={4}>
        <CCard className="user-card mb-3">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilUser} />
            </span>
            <span>Account Details</span>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Role:</strong> {profile.role || "Admin"}
            </p>
            <p>
              <strong>Status:</strong> {profile.isActive ? "Active" : "Inactive"}
            </p>
            <p>
              <strong>Verified:</strong> {profile.isVerified ? "Yes" : "No"}
            </p>
            <p>
              <strong>Profile Completed:</strong> {profile.profileCompleted ? "Yes" : "No"}
            </p>
            <p>
              <strong>Push Notifications:</strong> {profile.pushNotification ? "Enabled" : "Disabled"}
            </p>
            <p>
              <strong>Vehicle Details:</strong> {profile.vehicleDetails ? "Available" : "Not Available"}
            </p>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default Profile;