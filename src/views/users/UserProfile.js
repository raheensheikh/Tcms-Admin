import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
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
  CInputGroup,
  CFormInput,
  CBadge,
  CPagination,
  CPaginationItem,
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
  cilNotes,
  cilSearch,
  cilCarAlt,
} from "@coreui/icons";
import chat4 from "src/assets/images/chat4.png";

import { apiHelper } from "src/services";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const convertTo24Hour = (timeStr) => {
    if (!timeStr) return "N/A";
    if (timeStr.includes("T")) {
      const time = timeStr.split("T")[1].split(".")[0];
      return time.split(":").slice(0, 2).join(":");
    } else {
      const [time, period] = timeStr.split(" ");
      let [hours, minutes] = time.split(":");
      hours = parseInt(hours);
      if (period === "PM" && hours !== 12) hours += 12;
      if (period === "AM" && hours === 12) hours = 0;
      return `${hours.toString().padStart(2, "0")}:${minutes}`;
    }
  };
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear().toString().slice(-2);
    return `${day}/${month}/${year}`;
  };

  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [rides, setRides] = useState([]);
  const [ridesSearchTerm, setRidesSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [ridesLoading, setRidesLoading] = useState(false);
  const ridesFetchedRef = useRef(false);

  const fetchUserDetails = async () => {
    if (!id) return;

    try {
      setFetchLoading(true);
      const { response, error } = await apiHelper(
        "GET",
        `admin/users/${id}`,
        {},
        null
      );

      if (response?.data?.status === 1) {
        const userData = response.data.data;
        const mappedUser = {
          ...userData,
          profilePicture: userData.profileImageUrl,
          phoneNumber: userData.phone,
          isNotification: userData.pushNotification,
          isBlocked: !userData.isActive,
          avatar: userData.profileImageUrl,
          totalRides: 0,
          earning: 0,
          points: 0,
          ssn: null,
          countryCode: null,
          language: null,
          username: null,
          bankDetails: [],
          charges: {
            perMile: 0,
            perMinute: 0,
            service: 0,
          },
          primaryVendor: null,
          secondaryVendor: null,
        };
        setUser(mappedUser);
      } else {
        toast.error(
          response?.data?.message || error || "Failed to fetch user details."
        );
        navigate(-1);
      }
    } catch (err) {
      console.error("Fetch user details error:", err);
      toast.error("Something went wrong. Please try again.");
      navigate(-1);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  useEffect(() => {
    if (user && currentPage !== 1) {
      ridesFetchedRef.current = false;
      fetchUserRides(currentPage, ridesSearchTerm);
    }
  }, [user, currentPage]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (user) {
        ridesFetchedRef.current = false;
        fetchUserRides(1, ridesSearchTerm);
        setCurrentPage(1);
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [ridesSearchTerm, user]);

  const getRideStatusBadge = (status) => {
    const customClasses = {
      accepted: "low",
      pending: "pending",
      cancelled: "high",
      completed: "medium",
    };

    const defaultColors = {
      ongoing: "info",
    };

    const appliedClass =
      customClasses[status] || defaultColors[status] || "secondary";

    return <CBadge className={appliedClass}>{status}</CBadge>;
  };

  const fetchUserRides = async (page = 1, search = "") => {
    if (!id || ridesFetchedRef.current) return;

    ridesFetchedRef.current = true;

    try {
      setRidesLoading(true);
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      });
      if (search) {
        queryParams.append("search", search);
      }

      const endpoint = `admin/users/${id}/rides?${queryParams.toString()}`;

      const { response, error } = await apiHelper("GET", endpoint, {}, null);

      if (response?.data?.status === 1) {
        setRides(response.data.data.items || []);
        const meta = response.data.data.meta;
        if (meta) {
          setTotalPages(meta.pages || 1);
          setCurrentPage(meta.page || 1);
        }
      } else {
        toast.error(
          response?.data?.message || error || "Failed to fetch user rides."
        );
        setRides([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Fetch user rides error:", err);
      toast.error("Something went wrong. Please try again.");
      setRides([]);
      setTotalPages(1);
    } finally {
      setRidesLoading(false);
    }
  };

  const handleStatusToggle = async () => {
    try {
      setLoading(true);
      const action = user.isBlocked ? "unblock" : "block";
      const { response, error } = await apiHelper(
        "POST",
        `admin/users/${id}/block`,
        {},
        { action }
      );

      if (error) {
        toast.error(error || "Failed to toggle user status.");
        return;
      }
      if (response?.data?.status === 1) {
        setUser((prev) => ({
          ...prev,
          isBlocked: !prev.isBlocked,
        }));
        toast.success(
          response.data.message || `User ${action} successful.`
        );
      } else {
        toast.error(response?.data?.message || "Failed to toggle user status.");
      }
    } catch (err) {
      console.error("Toggle status error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  if (fetchLoading) {
    return (
      <CRow>
        <CCol className="text-center">
          <CSpinner />
          <p className="mt-2">Loading user details...</p>
        </CCol>
      </CRow>
    );
  }

  if (!user) {
    return (
      <CRow>
        <CCol className="text-center">
          <p>
            User data not found. Please go back to the users list and try again.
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
            onClick={() => navigate(-1)}
            className="backbtn p-0"
          >
            <CIcon icon={cilArrowLeft} size="lg" />
          </CButton>
          <h4 className="heading m-0">User Details</h4>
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
                src={user.profilePicture || chat4}
                alt="User Avatar"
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
                <strong className="name">{user.fullName || "N/A"}</strong>
              </div>
            </div>
            <p>
              <CIcon icon={cilEnvelopeClosed} className="me-2 text-muted" />
              {user.email || "N/A"}
            </p>
            <p>
              <CIcon icon={cilPhone} className="me-2 text-muted" />{" "}
              {user.phoneNumber || "N/A"}
            </p>
            <p>
              <CIcon icon={cilCalendar} className="me-2 text-muted" /> Joined:
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
            <p>
              <CIcon icon={cilLocationPin} className="me-2 text-muted" />
              {user.location?.address || "N/A"}
            </p>
          </CCardBody>
        </CCard>

        {/* User Details */}
        <CCard className="mb-3 user-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilBriefcase} />
            </span>
            <span>User Details</span>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Role:</strong> {user.role || "N/A"}
            </p>
            <p>
              <strong>Bio:</strong> {user.bio || "N/A"}
            </p>
            <p>
              <strong>Gender:</strong> {user.gender || "N/A"}
            </p>
            <p>
              <strong>Device Type:</strong> {user.deviceType || "N/A"}
            </p>
            {user.socialType && (
              <p>
                <strong>Social Login:</strong> {user.socialType}
              </p>
            )}
            <p>
              <strong>Vehicle Details:</strong>{" "}
              {user.vehicleDetails ? "Yes" : "No"}
            </p>
            <p>
              <strong>Admin Approved:</strong>{" "}
              {user.isAdminApproved ? "Yes" : "No"}
            </p>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol lg={4}>
        <CCard className="user-card mb-3 ">
          <CCardHeader className="section-header d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-badge">
                <CIcon icon={cilUser} />
              </span>
              <span>Account Status</span>
            </div>
            <CButton
              size="sm"
              onClick={handleStatusToggle}
              disabled={loading}
              className={user.isBlocked ? "medium" : "high"}
            >
              {loading ? (
                <CSpinner size="sm" />
              ) : user.isBlocked ? (
                "Unblock"
              ) : (
                "Block"
              )}
            </CButton>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Active:</strong> {user.isActive ? "Yes" : "No"}
            </p>
            <p>
              <strong>Verified:</strong> {user.isVerified ? "Yes" : "No"}
            </p>
            <p>
              <strong>Profile Completed:</strong>{" "}
              {user.profileCompleted ? "Yes" : "No"}
            </p>
            <p>
              <strong>Push Notification:</strong>{" "}
              {user.pushNotification ? "Yes" : "No"}
            </p>
            <p>
              <strong>Deleted:</strong> {user.isDeleted ? "Yes" : "No"}
            </p>
          </CCardBody>
        </CCard>
        {/* Stripe Account */}
        <CCard className="user-card mb-3">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilNotes} />
            </span>
            <span>Stripe Account</span>
          </CCardHeader>
          <CCardBody>
            <p>
              <strong>Stripe Customer ID:</strong>{" "}
              {user.stripeCustomerId || "N/A"}
            </p>
            <p>
              <strong>Stripe Account ID:</strong>{" "}
              {user.stripeAccountId || "N/A"}
            </p>
          </CCardBody>
        </CCard>
      </CCol>

      {/* User Rides Table */}
      <CCol xs={12} className="mt-4">
        <CCard className="user-card">
          <CCardHeader className="section-header">
            <span className="icon-badge">
              <CIcon icon={cilCarAlt} />
            </span>
            <span>User Rides</span>
          </CCardHeader>
          <CCardBody>
            <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
              <CInputGroup className="searchfield">
                <CFormInput
                  placeholder="Search rides..."
                  value={ridesSearchTerm}
                  onChange={(e) => setRidesSearchTerm(e.target.value)}
                />
                <CButton type="button" color="secondary" variant="outline">
                  <CIcon icon={cilSearch} />
                </CButton>
              </CInputGroup>
            </div>

            <CTable hover responsive className="customTables">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Ride Type</CTableHeaderCell>
                  <CTableHeaderCell>From</CTableHeaderCell>
                  <CTableHeaderCell>To</CTableHeaderCell>
                  <CTableHeaderCell>Distance</CTableHeaderCell>
                  <CTableHeaderCell>Fare</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Date</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {ridesLoading ? (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center">
                      <CSpinner size="sm" />
                    </CTableDataCell>
                  </CTableRow>
                ) : rides.length > 0 ? (
                  rides.map((ride) => (
                    <CTableRow key={ride._id}>
                      <CTableDataCell>
                        <CBadge className="low">{ride.rideType}</CBadge>
                      </CTableDataCell>
                      <CTableDataCell>
                        {ride.from?.address || "N/A"}
                      </CTableDataCell>
                      <CTableDataCell>
                        {ride.to?.address || "N/A"}
                      </CTableDataCell>
                      <CTableDataCell>{ride.distanceMiles?.toFixed(2) || 0} miles</CTableDataCell>
                      <CTableDataCell>${ride.fareUSD?.toFixed(2) || 0}</CTableDataCell>
                      <CTableDataCell>
                        {getRideStatusBadge(ride.status)}
                      </CTableDataCell>
                      <CTableDataCell>
                        {new Date(ride.createdAt).toLocaleDateString()}
                      </CTableDataCell>
                    </CTableRow>
                  ))
                ) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center">
                      No rides found
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>

            {totalPages > 1 && (
              <CPagination align="center" className="mt-3">
                <CPaginationItem
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </CPaginationItem>
                {(() => {
                  const pages = [];

                  if (totalPages <= 7) {
                    for (let i = 1; i <= totalPages; i++) {
                      pages.push(i);
                    }
                  } else {
                    pages.push(1);

                    if (currentPage > 4) {
                      pages.push("...");
                    }

                    const start = Math.max(2, currentPage - 1);
                    const end = Math.min(totalPages - 1, currentPage + 1);

                    for (let i = start; i <= end; i++) {
                      pages.push(i);
                    }

                    if (currentPage < totalPages - 3) {
                      pages.push("...");
                    }

                    if (totalPages > 1) {
                      pages.push(totalPages);
                    }
                  }

                  return pages.map((page, index) => (
                    <CPaginationItem
                      key={index}
                      active={page === currentPage}
                      disabled={page === "..."}
                      onClick={() => page !== "..." && setCurrentPage(page)}
                    >
                      {page}
                    </CPaginationItem>
                  ));
                })()}
                <CPaginationItem
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </CPaginationItem>
              </CPagination>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};
export default UserProfile;
