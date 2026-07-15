import React, { useState, useEffect } from "react";
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CForm,
  CFormInput,
  CFormSelect,
  CFormTextarea,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUser, cilSave, cilCamera } from "@coreui/icons";
import { useNavigate } from "react-router-dom";
import { getProfile, apiHelper } from "../../services";
import { toast } from "react-toastify";
import chat4 from "../../assets/images/chat4.png";

const EditProfile = () => {
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const handleInputChange = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const updateBody = {
      fullName: profile.fullName,
      phone: profile.phone,
      gender: profile.gender,
      bio: profile.bio,
      profileImage: profile.profileImage,
      location: profile.location, 
    };

    const result = await apiHelper(
      "PATCH",
      "admin/update-profile",
      {},
      updateBody
    );
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Profile updated successfully!");
      navigate("/profile");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>Loading profile...</p>
        </CCol>
      </CRow>
    );
  }

  return (
    <CRow className="editProfilePage">
      <CCol xs={12} className="mb-3">
        <h4 className="heading m-0">Edit Profile</h4>
      </CCol>

      <CCol lg={12}>
        <CCard className="mb-3 user-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilUser} />
            </span>
            <span>Edit Personal Information</span>
          </CCardHeader>
          <CCardBody>
            <CForm>
              {/* Profile Image Section */}
              <div className="text-center mb-4">
                <div className="position-relative d-inline-block mb-3">
                  {profile.profileImageUrl ? (
                    <img
                      src={profile.profileImageUrl}
                      alt="Profile"
                      style={{
                        width: "100px",
                        height: "100px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "2px solid #ddd",
                        cursor: "pointer",
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = chat4;
                      }}
                      onClick={() =>
                        document.getElementById("profileImageUpload").click()
                      }
                    />
                  ) : (
                    <div
                      style={{
                        width: "100px",
                        height: "100px",
                        borderRadius: "50%",
                        backgroundColor: "#f8f9fa",
                        border: "2px solid #ddd",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                      onClick={() =>
                        document.getElementById("profileImageUpload").click()
                      }
                    >
                      <CIcon
                        icon={cilUser}
                        size="3xl"
                        style={{ color: "#6c757d" }}
                      />
                    </div>
                  )}
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      backgroundColor: "#39c261",
                      borderRadius: "50%",
                      width: "30px",
                      height: "30px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      document.getElementById("profileImageUpload").click()
                    }
                  >
                    <CIcon
                      icon={cilCamera}
                      style={{
                        color: "white",
                        fontSize: "16px",
                      }}
                    />
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        handleInputChange("profileImage", event.target.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  style={{ display: "none" }}
                  id="profileImageUpload"
                />
              </div>

              <CRow>
                <CCol md={6} className="mb-3">
                  <CFormInput
                    type="text"
                    label="Full Name"
                    value={profile.fullName || ""}
                    onChange={(e) =>
                      handleInputChange("fullName", e.target.value)
                    }
                    placeholder="Enter full name"
                  />
                </CCol>
                <CCol md={6} className="mb-3">
                  <CFormInput
                    type="email"
                    label="Email"
                    value={profile.email || ""}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Enter email"
                    disabled
                  />
                </CCol>
                <CCol md={6} className="mb-3">
                  <CFormInput
                    type="tel"
                    label="Phone"
                    value={profile.phone || ""}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="Enter phone number"
                  />
                </CCol>
                <CCol md={6} className="mb-3">
                  <CFormSelect
                    label="Gender"
                    value={profile.gender || ""}
                    onChange={(e) =>
                      handleInputChange("gender", e.target.value)
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </CFormSelect>
                </CCol>
                <CCol md={12} className="mb-3">
                  <CFormTextarea
                    label="Bio"
                    value={profile.bio || ""}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                    placeholder="Enter bio"
                    rows={3}
                  />
                </CCol>
                <CCol md={12} className="mb-3">
                  <CFormInput
                    type="text"
                    label="Location"
                    value={profile.location?.address || ""}
                    onChange={(e) =>
                      handleInputChange("location", {
                        ...profile.location,
                        address: e.target.value,
                      })
                    }
                    placeholder="Enter location address"
                  />
                </CCol>
                <CCol md={12} className="d-flex gap-2">
                  <CButton
                    color="cta"
                    onClick={handleSave}
                    disabled={saving}
                    style={{ width: "fit-content" }}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </CButton>
                  <CButton
                    color="secondary"
                    variant="outline"
                    onClick={() => navigate("/profile")}
                    style={{ borderRadius: "32px" }}
                  >
                    Cancel
                  </CButton>
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default EditProfile;
