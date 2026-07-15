import React, { useState, useEffect } from "react";
import {
  CCol,
  CRow,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormLabel,
  CFormInput,
  CFormTextarea,
  CTable,
  CTableHead,
  CTableHeaderCell,
  CTableBody,
  CTableRow,
  CSpinner,
  CTableDataCell,
  CFormCheck,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilPlus } from "@coreui/icons";
import { apiHelper } from "../../services";
import { toast } from "react-toastify";

const Notifications = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10,
  });
  const [createFormData, setCreateFormData] = useState({
    title: "",
    message: "",
    targetRoles: [],
    data: { type: "notification" },
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [sendToUsers, setSendToUsers] = useState(false);
  const [sendToDrivers, setSendToDrivers] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { error: apiError, response } = await apiHelper(
        "GET",
        "admin/notifications?page=1&limit=25"
      );
      if (apiError) {
        toast.error(apiError);
      } else {
        setNotifications(response.data.data.items);
        setPagination({
          totalRecords: response.data.data.meta.total,
          totalPages: response.data.data.meta.pages,
          currentPage: response.data.data.meta.page,
          pageSize: response.data.data.meta.limit,
        });
      }
    } catch (err) {
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleCreateNotification = async () => {
    const targetRoles = [];
    if (sendToUsers) targetRoles.push("user");
    if (sendToDrivers) targetRoles.push("driver");

    const requestBody = {
      title: createFormData.title,
      message: createFormData.message,
      targetRoles,
      data: createFormData.data,
    };
    setCreateLoading(true);
    try {
      const { error: apiError, response } = await apiHelper(
        "POST",
        "admin/notifications/send",
        {},
        requestBody
      );

      if (apiError) {
        toast.error(apiError);
      } else {
        await fetchNotifications();
        setShowCreateModal(false);
        setCreateFormData({
          title: "",
          message: "",
          targetRoles: [],
          data: { type: "notification" },
        });
        setSendToUsers(false);
        setSendToDrivers(false);
      }
    } catch (err) {
      toast.error("Failed to create notification");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEdit = (notification) => {
    setSelectedNotification(notification);
    setShowEditModal(true);
  };

  const handleEditSubmit = () => {
    setShowEditModal(false);
  };

  const handleDelete = (notification) => {
    setSelectedNotification(notification);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedNotification?._id) return;

    try {
      const { error: apiError } = await apiHelper(
        "DELETE",
        `admin/notifications/${selectedNotification._id}`
      );

      if (apiError) {
        toast.error(apiError);
      } else {
        await fetchNotifications();
        setShowDeleteModal(false);
        setSelectedNotification(null);
      }
    } catch (err) {
      toast.error("Failed to delete notification");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <CRow className="notificationsPage">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="heading">Notifications</h4>
        <CButton
          color="cta"
          className="cta cta2"
          onClick={() => setShowCreateModal(true)}
        >
          <CIcon icon={cilPlus} className="me-2" />
          Create Notification
        </CButton>
      </div>

      {/* Table */}

      <CCol xs={12}>
        {loading ? (
          <div className="text-center">
            <CSpinner />
          </div>
        ) : (
          <CTable hover responsive className="customTables">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Reciever</CTableHeaderCell>
                <CTableHeaderCell>Message Type</CTableHeaderCell>
                <CTableHeaderCell>Message</CTableHeaderCell>
                <CTableHeaderCell>Date</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {notifications.map((notification) => (
                <CTableRow key={notification._id}>
                  <CTableDataCell>
                    {notification.receiverId?.fullName || notification.receiverId?.email}
                  </CTableDataCell>
                  <CTableDataCell>{notification.data?.type}</CTableDataCell>

                  <CTableDataCell>{notification.message}</CTableDataCell>
                  <CTableDataCell>
                    {formatDate(notification.createdAt)}
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        )}
      </CCol>
      {/* Create Notification Modal */}
      <CModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      >
        <CModalHeader>
          <CModalTitle>Create Notification</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormLabel htmlFor="notificationTitle">Title</CFormLabel>
              <CFormInput
                type="text"
                id="notificationTitle"
                placeholder="Enter notification title"
                value={createFormData.title}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    title: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-3">
              <CFormLabel htmlFor="notificationMessage">Message</CFormLabel>
              <CFormTextarea
                id="notificationMessage"
                rows={3}
                placeholder="Enter notification message"
                value={createFormData.message}
                onChange={(e) =>
                  setCreateFormData({ ...createFormData, message: e.target.value })
                }
              />
            </div>

            <div className="mb-3">
              <CFormLabel>Send to:</CFormLabel>
              <div>
                <CFormCheck
                  id="sendToUsers"
                  label="Users"
                  checked={sendToUsers}
                  onChange={(e) => setSendToUsers(e.target.checked)}
                />
                <CFormCheck
                  id="sendToDrivers"
                  label="Drivers"
                  checked={sendToDrivers}
                  onChange={(e) => setSendToDrivers(e.target.checked)}
                />
              </div>
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowCreateModal(false)}  style={{borderRadius:"32px"}}>
            Cancel
          </CButton>
          <CButton
            color="cta"
            className="cta cta2"
            onClick={handleCreateNotification}
            disabled={createLoading}
          >
            {createLoading ? <CSpinner size="sm" /> : "Create"}
          </CButton>
        </CModalFooter>
      </CModal>
      {/* Delete Notification Modal */}
      <CModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      >
        <CModalHeader>
          <CModalTitle>Delete Notification</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this notification?
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowDeleteModal(false)} style={{borderRadius:"32px"}}>
            Cancel
          </CButton>
          <CButton
            color="cta"
            className="cta cta2"
            onClick={handleDeleteConfirm}
          >
            Delete
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  );
};

export default Notifications;
