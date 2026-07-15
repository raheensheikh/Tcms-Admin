import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
  CBadge,
  CSpinner,
  CPagination,
  CPaginationItem,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilSearch, cilTrash, cilPlus } from "@coreui/icons";
import { getBcbaList, deleteBcba } from "../../services";
import { toast } from "react-toastify";
import chat4 from "src/assets/images/chat4.png";

const CUSTOM_SUBSCRIPTION_STORAGE_KEY = "tcms-custom-subscription-overrides";

const Bcba = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bcbaList, setBcbaList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBcba, setSelectedBcba] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const ITEMS_PER_PAGE = 10;
  const subscriptionUpdate = location.state?.subscriptionUpdate || null;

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

  const isBcbaInactive = (bcba = {}) => {
    const suspended = parseBooleanFlag(findNestedValue(bcba, ["suspended"]));
    const isActive = parseBooleanFlag(findNestedValue(bcba, ["isActive"]));

    return suspended === true || isActive === false;
  };

  const hasActiveSubscription = (bcba = {}) => {
    const directSubscribed = parseBooleanFlag(
      findNestedValue(bcba, ["isSubscribed"]),
    );

    if (directSubscribed !== undefined) {
      return directSubscribed;
    }

    const subscriptionRecord = findNestedValue(bcba, [
      "subscription",
      "activeSubscription",
    ]);
    const subscriptionStatus = subscriptionRecord?.status;
    const subscriptionPlan =
      findNestedValue(bcba, ["subscriptionPlan"]) || subscriptionRecord?.plan;
    const subscriptionExpiry =
      findNestedValue(bcba, ["subscriptionExpiry"]) ||
      subscriptionRecord?.expiresAt;
    const activeSubscriptionId = findNestedValue(bcba, [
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

  const getBcbaIdentifier = (bcba = {}) => ({
    id: findNestedValue(bcba, ["_id"]),
    email: findNestedValue(bcba, ["email"])?.toLowerCase?.() || "",
  });

  const applySubscriptionUpdate = (bcbaList = [], updatedSubscription) => {
    const updatedUser = updatedSubscription?.user;

    if (!updatedUser) {
      return bcbaList;
    }

    const updatedId = updatedUser._id || updatedSubscription?.subscription?.userId;
    const updatedEmail = updatedUser.email?.toLowerCase?.() || "";

    return bcbaList.map((bcba) => {
      const { id, email } = getBcbaIdentifier(bcba);
      const isMatch =
        (updatedId && id === updatedId) ||
        (updatedEmail && email === updatedEmail);

      if (!isMatch) {
        return bcba;
      }

      return {
        ...bcba,
        ...updatedUser,
        subscription: updatedSubscription.subscription || bcba.subscription,
        activeSubscriptionId:
          updatedUser.activeSubscriptionId ||
          updatedSubscription.subscription?._id ||
          bcba.activeSubscriptionId,
      };
    });
  };

  const applyStoredSubscriptionOverrides = (bcbaList = []) => {
    const storedOverrides = readStoredSubscriptionOverrides();

    if (!Object.keys(storedOverrides).length) {
      return bcbaList;
    }

    return bcbaList.map((bcba) => {
      const { id, email } = getBcbaIdentifier(bcba);
      const matchedOverride =
        (id && storedOverrides[`id:${id}`]) ||
        (email && storedOverrides[`email:${email}`]);

      if (!matchedOverride?.user && !matchedOverride?.subscription) {
        return bcba;
      }

      return {
        ...bcba,
        isSubscribed:
          matchedOverride.user?.isSubscribed ?? bcba.isSubscribed,
        subscriptionPlan:
          matchedOverride.user?.subscriptionPlan ?? bcba.subscriptionPlan,
        subscriptionExpiry:
          matchedOverride.user?.subscriptionExpiry ?? bcba.subscriptionExpiry,
        activeSubscriptionId:
          matchedOverride.user?.activeSubscriptionId ||
          matchedOverride.subscription?._id ||
          bcba.activeSubscriptionId,
        customClientLimit:
          matchedOverride.user?.customClientLimit ?? bcba.customClientLimit,
        customStakeholderLimit:
          matchedOverride.user?.customStakeholderLimit ??
          bcba.customStakeholderLimit,
        subscription: matchedOverride.subscription || bcba.subscription,
      };
    });
  };

  const fetchBcbaList = async (page = 1, search = "", status = "all", isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setTableLoading(true);
    }

    try {
      const { response, error } = await getBcbaList();
      
      if (response?.data?.status === true) {
        let bcbaData = applySubscriptionUpdate(
          applyStoredSubscriptionOverrides(response.data.data.bcbaList || []),
          subscriptionUpdate,
        );
        
        // Apply search filter
        if (search) {
          bcbaData = bcbaData.filter(bcba => 
            bcba.fullName?.toLowerCase().includes(search.toLowerCase()) ||
            bcba.email?.toLowerCase().includes(search.toLowerCase()) ||
            bcba.phoneNumber?.includes(search)
          );
        }
        
        // Apply status filter
        if (status === "active") {
          bcbaData = bcbaData.filter((bcba) => !isBcbaInactive(bcba));
        } else if (status === "inactive") {
          bcbaData = bcbaData.filter((bcba) => isBcbaInactive(bcba));
        }
        
        // Calculate pagination
        const totalItems = bcbaData.length;
        const totalPagesCount = Math.ceil(totalItems / ITEMS_PER_PAGE);
        
        // Slice data for current page
        const startIndex = (page - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedData = bcbaData.slice(startIndex, endIndex);
        
        setBcbaList(paginatedData);
        setTotalPages(totalPagesCount);
        setCurrentPage(page);
      } else {
        toast.error(error || "Failed to fetch BCBA list");
        setBcbaList([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Error fetching BCBA list:", err);
      toast.error("Something went wrong");
      setBcbaList([]);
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
    fetchBcbaList(1, "", "all", true);
  }, []);

  useEffect(() => {
    if (!subscriptionUpdate?.user) {
      return;
    }

    setBcbaList((prevBcbaList) =>
      applySubscriptionUpdate(prevBcbaList, subscriptionUpdate),
    );
  }, [subscriptionUpdate]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const statusMap = {
        "": "all",
        Active: "active",
        Inactive: "inactive",
      };
      fetchBcbaList(1, searchTerm, statusMap[statusFilter] || "all");
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, statusFilter]);

  const getStatusBadge = (bcba) => {
    if (isBcbaInactive(bcba)) {
      return <CBadge className="high">Inactive</CBadge>;
    }

    return <CBadge className="medium">Active</CBadge>;
  };

  const getSubscriptionBadge = (bcba) => {
    if (hasActiveSubscription(bcba)) {
      return <CBadge className="medium">Subscribed</CBadge>;
    }

    return <CBadge className="unknown">Not Subscribed</CBadge>;
  };

  const handleRowClick = (bcba) => {
    navigate("/bcba/profile", { state: { bcbaData: bcba } });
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
    fetchBcbaList(page, searchTerm, statusMap[statusFilter] || "all");
  };

  const handleDelete = (bcba) => {
    setSelectedBcba(bcba);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedBcba?._id) return;

    try {
      setDeleteLoading(true);
      
      const { response, error } = await deleteBcba(selectedBcba._id);
      
      if (error) {
        toast.error(error || "Failed to delete BCBA.");
        setDeleteLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        setBcbaList((prevBcba) =>
          prevBcba.filter((bcba) => bcba._id !== selectedBcba._id)
        );
        toast.success(response.data.message || "BCBA deleted successfully.");
        setShowDeleteModal(false);
        setSelectedBcba(null);
      } else {
        toast.error(response?.data?.message || "Failed to delete BCBA.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="reportsPage">
        <h4 className="heading mb-3">BCBA Management</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="usersPage">
      <h4 className="heading mb-3">BCBA Management</h4>
      <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
        <CInputGroup className="searchfield">
          <CFormInput
            placeholder="Search BCBA..."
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
        <CButton
          color="primary"
          onClick={() => navigate("/subscriptions/custom")}
        >
          <CIcon icon={cilPlus} className="me-2" />
          Assign Custom Subscription
        </CButton>
      </div>

      <CTable hover responsive className="customTables">
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>Name</CTableHeaderCell>
            <CTableHeaderCell>Email</CTableHeaderCell>
            <CTableHeaderCell className="d-none d-md-table-cell">
              Contact Number
            </CTableHeaderCell>
            <CTableHeaderCell className="d-none d-lg-table-cell">
              Clients
            </CTableHeaderCell>
            <CTableHeaderCell>Status</CTableHeaderCell>
            <CTableHeaderCell className="d-none d-lg-table-cell">
              Subscription
            </CTableHeaderCell>
            <CTableHeaderCell>Actions</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {tableLoading ? (
            <CTableRow>
              <CTableDataCell colSpan={7} className="text-center">
                <CSpinner size="sm" />
              </CTableDataCell>
            </CTableRow>
          ) : bcbaList.length > 0 ? (
            bcbaList.map((bcba) => (
              <CTableRow
                key={bcba._id}
                onClick={() => handleRowClick(bcba)}
                style={{ cursor: "pointer" }}
              >
                <CTableDataCell className="d-flex align-items-center">
                  <img
                    src={bcba.profilePicture || chat4}
                    alt="BCBA Avatar"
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
                    {bcba?.fullName || "N/A"}
                  </span>
                </CTableDataCell>

                <CTableDataCell>{bcba.email}</CTableDataCell>
                <CTableDataCell className="d-none d-md-table-cell">
                  {bcba.phoneNumber || "N/A"}
                </CTableDataCell>
                <CTableDataCell className="d-none d-lg-table-cell">
                  {bcba.clients?.length || 0}
                </CTableDataCell>
                <CTableDataCell>{getStatusBadge(bcba)}</CTableDataCell>
                <CTableDataCell className="d-none d-lg-table-cell">
                  {getSubscriptionBadge(bcba)}
                </CTableDataCell>
                <CTableDataCell>
                  {/* Commented out edit button
                  <CButton
                    size="sm"
                    className="medium me-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRowClick(bcba);
                    }}
                  >
                    <CIcon icon={cilPencil} className="me-1" />
                  </CButton>
                  */}
                  <CButton
                    className="high"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(bcba);
                    }}
                  >
                    <CIcon icon={cilTrash} className="me-1" />
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={7} className="text-center">
                No BCBA found
              </CTableDataCell>
            </CTableRow>
          )}
        </CTableBody>
      </CTable>

      {totalPages >= 1 && (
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
              style={{ cursor: 'pointer' }}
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

      {/* Delete Modal */}
      <CModal visible={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <CModalHeader>
          <CModalTitle>Delete BCBA</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this BCBA? This action cannot be undone.
        </CModalBody>
        <CModalFooter>
          <CButton className="cta cta2" color="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </CButton>
          <CButton className="low" color="" onClick={handleDeleteConfirm} disabled={deleteLoading}>
            {deleteLoading ? "Deleting..." : "Delete"}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default Bcba;
