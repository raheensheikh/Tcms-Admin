import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
  CInputGroup,
  CFormInput,
  CFormSelect,
  CFormTextarea,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CPagination,
  CPaginationItem,
  CBadge,
  CSpinner,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilSearch, cilPencil, cilTrash, cilCamera } from "@coreui/icons";
import { apiHelper } from "../../services";
import { toast } from "react-toastify";
import chat4 from "src/assets/images/chat4.png";

const Users = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [users, setUsers] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editFormData, setEditFormData] = useState({
    fullName: "",
    phone: "",
    bio: "",
    location: "",
    profileImage: "",
    gender: "",
  });

  const fetchUsers = async (
    page = 1,
    search = "",
    status = "all",
    isInitial = false
  ) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setTableLoading(true);
    }

    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search,
        status,
      });

      const endpoint = `admin/users?${queryParams.toString()}`;

      const { response, error } = await apiHelper("GET", endpoint, {}, null);

      if (response?.data?.status === 1) {
        const usersData = response.data.data.items || [];
        const meta = response.data.data.meta || {};

        const mappedUsers = usersData.map((user) => ({
          _id: user._id,
          firstName: user.fullName?.split(" ")[0] || "",
          lastName: user.fullName?.split(" ").slice(1).join(" ") || "",
          emailAddress: user.email,
          phoneNumber: user.phone,
          isActive: user.isActive,
          profilePicture: user.profileImageUrl,
          fullName: user.fullName,
          role: user.role,
          totalRides: 0, 
          earning: 0, 
          points: 0,
          isVerified: user.isVerified,
          isBlocked: !user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.createdAt,
        }));

        setUsers(mappedUsers);
        setTotalPages(meta.pages || 1);
        setCurrentPage(meta.page || 1);
      } else {
        toast.error(
          response?.data?.message || error || "Failed to fetch users."
        );
        setUsers([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Fetch users error:", err);
      toast.error("Something went wrong. Please try again.");
      setUsers([]);
      setTotalPages(1);
    } finally {
      if (isInitial) {
        setLoading(false);
      } else {
        setTableLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchUsers(1, "", "all", true);
  }, []);
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const statusMap = {
        "": "all",
        Active: "active",
        Inactive: "inactive",
      };
      fetchUsers(1, searchTerm, statusMap[statusFilter] || "all");
    }, 500); 

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, statusFilter]);

  const getStatusBadge = (isActive) => {
    if (isActive) {
      return <CBadge className="medium">Active</CBadge>;
    } else {
      return <CBadge className="high">Inactive</CBadge>;
    }
  };

  const handleRowClick = (user) => {
    navigate(`/users/${user._id}`, { state: { user } });
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditFormData({
      fullName: user.fullName || "",
      phone: user.phoneNumber || "",
      bio: user.bio || "",
      location: user.location?.address || "",
      profileImage: user.profilePicture || "",
      gender: user.gender || "",
    });
    setShowEditModal(true);
  };

  const handleDelete = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleEditSubmit = async () => {
    if (!selectedUser?._id) return;

    try {
      setEditLoading(true);
      const { response, error } = await apiHelper(
        "PATCH",
        `admin/users/${selectedUser._id}`,
        {},
        editFormData
      );

      if (error) {
        toast.error(error || "Failed to update user.");
        return;
      }

      if (response?.data?.status === 1 && response?.data?.data) {
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user._id === selectedUser._id
              ? {
                  ...user,
                  fullName: response.data.data.fullName,
                  phoneNumber: response.data.data.phone,
                  bio: response.data.data.bio,
                  gender: response.data.data.gender,
                  location: { address: response.data.data.location?.address },
                  profilePicture: response.data.data.profileImageUrl,
                }
              : user
          )
        );
        toast.success(response.data.message || "User updated successfully.");
        setShowEditModal(false);
        setSelectedUser(null);
      } else {
        toast.error(response?.data?.message || "Failed to update user.");
      }
    } catch (err) {
      console.error("Edit user error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setEditLoading(false);
    }
  };
  const handleStatusChange = (status) => {
    setStatusFilter(status);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    const statusMap = {
      "": "all",
      Active: "active",
      Inactive: "inactive",
    };
    fetchUsers(page, searchTerm, statusMap[statusFilter] || "all");
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser?._id) return;

    try {
      setDeleteLoading(true);
      setTimeout(() => {
        setUsers((prevUsers) =>
          prevUsers.filter((user) => user._id !== selectedUser._id)
        );
        toast.success("User deleted successfully.");
        setShowDeleteModal(false);
        setSelectedUser(null);
        setDeleteLoading(false);
      }, 1000);
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong. Please try again.");
      setDeleteLoading(false);
    }
  };
  if (loading) {
    return (
      <div className="reportsPage">
        <h4 className="heading mb-3">Users Management</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }
  return (
    <div className="usersPage">
      <h4 className="heading mb-3">Users Management</h4>
      <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
        <CInputGroup className="searchfield">
          <CFormInput
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <CButton type="button" color="secondary" variant="outline">
            <CIcon icon={cilSearch} />
          </CButton>
        </CInputGroup>
        <CDropdown>
          <CDropdownToggle className="dropdown">
            Status: {statusFilter || "All"}
          </CDropdownToggle>
          <CDropdownMenu>
            <CDropdownItem onClick={() => handleStatusChange("")}>
              All
            </CDropdownItem>
            <CDropdownItem onClick={() => handleStatusChange("Active")}>
              Active
            </CDropdownItem>
            <CDropdownItem onClick={() => handleStatusChange("Inactive")}>
              Inactive
            </CDropdownItem>
          </CDropdownMenu>
        </CDropdown>
      </div>

      {/* <CCol md={3} className="text-end">
            <CButton className="cta cta2 mb-3" color="cta">
              <CIcon icon={cilPlus} className="me-2" /> Add User
            </CButton>
          </CCol> */}

      <CTable hover responsive className="customTables">
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>Name</CTableHeaderCell>
            <CTableHeaderCell>Email</CTableHeaderCell>
            <CTableHeaderCell className="d-none d-md-table-cell">
              Contact Number
            </CTableHeaderCell>
            <CTableHeaderCell className="d-none d-lg-table-cell">
              Total Rides
            </CTableHeaderCell>
            <CTableHeaderCell>Status</CTableHeaderCell>
            <CTableHeaderCell>Actions</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {tableLoading ? (
            <CTableRow>
              <CTableDataCell colSpan={6} className="text-center">
                <CSpinner size="sm" />
              </CTableDataCell>
            </CTableRow>
          ) : users.length > 0 ? (
            users.map((user) => (
              <CTableRow
                key={user._id}
                onClick={() => handleRowClick(user)}
                style={{ cursor: "pointer" }}
              >
                <CTableDataCell className="d-flex align-items-center">
                  <img
                    src={user.profilePicture || chat4}
                    alt="User Avatar"
                    style={{
                      width: "35px",
                      height: "35px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      marginRight: "10px",
                      border: "1px solid #ddd",
                      flexShrink: 0,
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = chat4;
                    }}
                  />
                  <span style={{ wordBreak: "break-word" }}>
                    {user?.fullName || "N/A"}
                  </span>
                </CTableDataCell>

                <CTableDataCell>{user.emailAddress}</CTableDataCell>
                <CTableDataCell className="d-none d-md-table-cell">
                  {user.phoneNumber || "N/A"}
                </CTableDataCell>
                <CTableDataCell className="d-none d-lg-table-cell">
                  {user.totalRides || 0}
                </CTableDataCell>
                <CTableDataCell>{getStatusBadge(user.isActive)}</CTableDataCell>
                <CTableDataCell>
                  <CButton
                    size="sm"
                    className="medium me-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(user);
                    }}
                  >
                    <CIcon icon={cilPencil} className="me-1" />
                  </CButton>
                  <CButton
                    className="high"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(user);
                    }}
                  >
                    <CIcon icon={cilTrash} className="me-1" />
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={6} className="text-center">
                No users found
              </CTableDataCell>
            </CTableRow>
          )}
        </CTableBody>
      </CTable>

      {totalPages > 1 && (
        <CPagination align="center" className="mt-3">
          <CPaginationItem
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Previous
          </CPaginationItem>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <CPaginationItem
              key={page}
              active={page === currentPage}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </CPaginationItem>
          ))}
          <CPaginationItem
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </CPaginationItem>
        </CPagination>
      )}

      {/* Edit Modal */}
      <CModal visible={showEditModal} onClose={() => setShowEditModal(false)}>
        <CModalHeader>
          <CModalTitle>Edit User</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {/* Profile Image Section */}
          <div className="text-center mb-4">
            <div className="position-relative d-inline-block mb-3">
              <img
                src={editFormData.profileImage || chat4}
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
                    setEditFormData({
                      ...editFormData,
                      profileImage: event.target.result,
                    });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              style={{ display: "none" }}
              id="profileImageUpload"
            />
          </div>

          <div className="mb-3">
            <CFormInput
              type="text"
              label="Full Name"
              value={editFormData.fullName}
              onChange={(e) =>
                setEditFormData({ ...editFormData, fullName: e.target.value })
              }
              placeholder="Enter full name"
            />
          </div>
          <div className="mb-3">
            <CFormInput
              type="text"
              label="Phone"
              value={editFormData.phone}
              onChange={(e) =>
                setEditFormData({ ...editFormData, phone: e.target.value })
              }
              placeholder="Enter phone number"
            />
          </div>
          <div className="mb-3">
            <CFormTextarea
              label="Bio"
              value={editFormData.bio}
              onChange={(e) =>
                setEditFormData({ ...editFormData, bio: e.target.value })
              }
              placeholder="Enter bio"
              rows={3}
            />
          </div>
          <div className="mb-3">
            <CFormInput
              type="text"
              label="Location"
              value={editFormData.location}
              onChange={(e) =>
                setEditFormData({ ...editFormData, location: e.target.value })
              }
              placeholder="Enter location address"
            />
          </div>
          <div className="mb-3">
            <CFormSelect
              label="Gender"
              value={editFormData.gender}
              onChange={(e) =>
                setEditFormData({ ...editFormData, gender: e.target.value })
              }
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </CFormSelect>
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            onClick={() => setShowEditModal(false)}
            style={{ borderRadius: "32px" }}
          >
            Cancel
          </CButton>
          <CButton
            color="cta"
            className="cta cta2"
            onClick={handleEditSubmit}
            disabled={editLoading}
          >
            {editLoading ? <CSpinner size="sm" /> : "Save Changes"}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Modal */}
      <CModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      >
        <CModalHeader>
          <CModalTitle>Delete User</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete {selectedUser?.firstName}{" "}
          {selectedUser?.lastName}?
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </CButton>
          <CButton
            color="cta"
            className="cta cta2"
            onClick={handleDeleteConfirm}
            disabled={deleteLoading}
          >
            {deleteLoading ? <CSpinner size="sm" /> : "Delete"}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default Users;
