import React, { useEffect, useState } from "react";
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
  CBadge,
  CSpinner,
  CPagination,
  CPaginationItem,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormSelect,
  CNav,
  CNavItem,
  CNavLink,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilSearch, cilPencil, cilTrash } from "@coreui/icons";
import { getBehaviorCodes, deleteBehaviorCode, createBehaviorCode, createBulkBehaviorCodes, updateBehaviorCode } from "../../services";
import { toast } from "react-toastify";

const BehaviorCodes = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [behaviorCodesList, setBehaviorCodesList] = useState([]);
  const [allBehaviorCodes, setAllBehaviorCodes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddBulkModal, setShowAddBulkModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCode, setSelectedCode] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [bulkCodes, setBulkCodes] = useState([{ type: "Behavior", code: "", smallDescription: "", bigDescription: "", fullForm: "" }]);
  const [formData, setFormData] = useState({
    code: "",
    smallDescription: "",
    bigDescription: "",
    fullForm: "",
    type: "Behavior"
  });
  const [selectedTab, setSelectedTab] = useState("all");

  const TABS = [
    { key: "all", label: "All" },
    { key: "Behavior", label: "Behavior" },
    { key: "antecedent", label: "Antecedent" },
    { key: "consequence", label: "Consequence" },
    { key: "domain", label: "Domain" },
    { key: "function", label: "Function" },
    { key: "intervention", label: "Intervention" },
    { key: "magnitude", label: "Magnitude" },
    { key: "prompt", label: "Prompt" },
  ];

  const ITEMS_PER_PAGE = 10;

  const fetchBehaviorCodes = async (page = 1, search = "", isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setTableLoading(true);
    }

    try {
      const { response, error } = await getBehaviorCodes();
      
      if (response?.data?.status === true) {
        let data = response.data.data.behaviorCodes || [];
        
        // Store all data for tab filtering
        setAllBehaviorCodes(data);
        
        // Apply type filter based on selected tab
        let filteredData = data;
        if (selectedTab !== "all") {
          filteredData = data.filter(item => item.type === selectedTab);
        }
        
        // Apply search filter
        if (search) {
          filteredData = filteredData.filter(item => 
            item.code?.toLowerCase().includes(search.toLowerCase()) ||
            item.smallDescription?.toLowerCase().includes(search.toLowerCase()) ||
            item.type?.toLowerCase().includes(search.toLowerCase())
          );
        }
        
        const totalItems = filteredData.length;
        const totalPagesCount = Math.ceil(totalItems / ITEMS_PER_PAGE);
        
        const startIndex = (page - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedData = filteredData.slice(startIndex, endIndex);
        
        setBehaviorCodesList(paginatedData);
        setTotalPages(totalPagesCount);
        setCurrentPage(page);
      } else {
        toast.error(error || "Failed to fetch behavior codes");
        setBehaviorCodesList([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Error fetching behavior codes:", err);
      toast.error("Something went wrong");
      setBehaviorCodesList([]);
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
    fetchBehaviorCodes(1, "", true);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchBehaviorCodes(1, searchTerm);
  }, [selectedTab]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchBehaviorCodes(1, searchTerm);
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchBehaviorCodes(page, searchTerm);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleRowClick = (code) => {
    navigate("/behavior-codes/profile", { state: { behaviorCodeData: code } });
  };

  const handleEdit = (code, e) => {
    e.stopPropagation();
    setSelectedCode(code);
    setFormData({
      code: code.code || "",
      smallDescription: code.smallDescription || "",
      bigDescription: code.bigDescription || "",
      fullForm: code.fullForm || "",
      type: code.type || "Behavior"
    });
    setShowEditModal(true);
  };

  const handleDeleteClick = (code, e) => {
    e.stopPropagation();
    setSelectedCode(code);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCode?._id) return;

    try {
      setDeleteLoading(true);
      const { response, error } = await deleteBehaviorCode(selectedCode._id);
      
      if (error) {
        toast.error(error || "Failed to delete behavior code.");
        setDeleteLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        toast.success(response.data.message || "Behavior code deleted successfully.");
        setShowDeleteModal(false);
        setSelectedCode(null);
        fetchBehaviorCodes(1, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to delete behavior code.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleAddSubmit = async () => {
    try {
      setSaveLoading(true);
      const { response, error } = await createBehaviorCode(formData);
      
      if (error) {
        toast.error(error || "Failed to create behavior code.");
        setSaveLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        toast.success(response.data.message || "Behavior code created successfully.");
        setShowAddModal(false);
        fetchBehaviorCodes(1, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to create behavior code.");
      }
    } catch (err) {
      console.error("Create error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!selectedCode?._id) return;

    try {
      setSaveLoading(true);
      const { response, error } = await updateBehaviorCode(selectedCode._id, formData);
      
      if (error) {
        toast.error(error || "Failed to update behavior code.");
        setSaveLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        toast.success(response.data.message || "Behavior code updated successfully.");
        setShowEditModal(false);
        fetchBehaviorCodes(1, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to update behavior code.");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddCode = () => {
    setFormData({
      code: "",
      smallDescription: "",
      bigDescription: "",
      fullForm: "",
      type: "Behavior"
    });
    setShowAddModal(true);
  };

  const handleAddBulkCodes = () => {
    setBulkCodes([{ type: "Behavior", code: "", smallDescription: "", bigDescription: "", fullForm: "" }]);
    setShowAddBulkModal(true);
  };

  const handleBulkSubmit = async () => {
    try {
      setSaveLoading(true);
      
      // Filter out empty rows
      const validCodes = bulkCodes.filter(c => c.code.trim() !== "");
      
      if (validCodes.length === 0) {
        toast.error("Please add at least one behavior code.");
        setSaveLoading(false);
        return;
      }
      
      const payload = { behaviorCodes: validCodes };
      
      const { response, error } = await createBulkBehaviorCodes(payload);
      
      if (error) {
        toast.error(error || "Failed to create bulk behavior codes.");
        setSaveLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        toast.success(response.data.message || "Behavior codes created successfully.");
        setShowAddBulkModal(false);
        fetchBehaviorCodes(1, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to create bulk behavior codes.");
      }
    } catch (err) {
      console.error("Bulk create error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddBulkRow = () => {
    setBulkCodes([...bulkCodes, { type: "Behavior", code: "", smallDescription: "", bigDescription: "", fullForm: "" }]);
  };

  const handleRemoveBulkRow = (index) => {
    if (bulkCodes.length > 1) {
      setBulkCodes(bulkCodes.filter((_, i) => i !== index));
    }
  };

  const handleBulkRowChange = (index, field, value) => {
    const updated = [...bulkCodes];
    updated[index][field] = value;
    setBulkCodes(updated);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="reportsPage">
        <h4 className="heading mb-3">Behavior Codes</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="usersPage">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="heading mb-0">Behavior Codes</h4>
        <div className="d-flex gap-2">
          <CButton className="low" onClick={handleAddBulkCodes}>
            Add Bulk Codes
          </CButton>
          <CButton className="low" onClick={handleAddCode}>
            Add Code
          </CButton>
        </div>
      </div>
      
      {/* Tabs for filtering by type */}
      <div className="mb-3">
        <CNav variant="tabs" role="tablist" className="flex-wrap">
          {TABS.map((tab) => (
            <CNavItem key={tab.key}>
              <CNavLink
                active={selectedTab === tab.key}
                onClick={() => setSelectedTab(tab.key)}
                style={{ cursor: 'pointer' }}
              >
                {tab.label}
              </CNavLink>
            </CNavItem>
          ))}
        </CNav>
      </div>
      
      <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
        <CInputGroup className="searchfield">
          <CFormInput
            placeholder="Search behavior codes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <CButton type="button" color="secondary" variant="outline">
            <CIcon icon={cilSearch} />
          </CButton>
        </CInputGroup>
      </div>

      <CTable hover responsive className="customTables">
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>Code</CTableHeaderCell>
            <CTableHeaderCell>Description</CTableHeaderCell>
            <CTableHeaderCell>Full Form</CTableHeaderCell>
            <CTableHeaderCell className="d-none d-md-table-cell">
              Type
            </CTableHeaderCell>
            <CTableHeaderCell className="d-none d-lg-table-cell">
              Created Date
            </CTableHeaderCell>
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
          ) : behaviorCodesList.length > 0 ? (
            behaviorCodesList.map((item, index) => (
              <CTableRow 
                key={item._id || index}
                onClick={() => handleRowClick(item)}
                style={{ cursor: "pointer" }}
              >
                <CTableDataCell>{item.code || "N/A"}</CTableDataCell>
                <CTableDataCell>{item.smallDescription || "N/A"}</CTableDataCell>
                <CTableDataCell>{item.fullForm || "N/A"}</CTableDataCell>
                <CTableDataCell className="d-none d-md-table-cell">
                  {item.type || "N/A"}
                </CTableDataCell>
                <CTableDataCell className="d-none d-lg-table-cell">
                  {formatDate(item.createdAt)}
                </CTableDataCell>
                <CTableDataCell>
                  <CButton
                    size="sm"
                    className="medium me-2"
                    onClick={(e) => handleEdit(item, e)}
                  >
                    <CIcon icon={cilPencil} className="me-1" />
                  </CButton>
                  <CButton
                    size="sm"
                    className="high"
                    onClick={(e) => handleDeleteClick(item, e)}
                  >
                    <CIcon icon={cilTrash} className="me-1" />
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={6} className="text-center">
                No behavior codes found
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

      {/* Add Bulk Modal */}
      <CModal visible={showAddBulkModal} onClose={() => setShowAddBulkModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Add Bulk Behavior Codes</CModalTitle>
        </CModalHeader>
        <CModalBody style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          {bulkCodes.map((bulkCode, index) => (
            <div key={index} className="mb-3 p-3 border rounded">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong>Code {index + 1}</strong>
                {bulkCodes.length > 1 && (
                  <CButton
                    color="high"
                    size="sm"
                    variant="ghost"
                    className="high"
                    onClick={() => handleRemoveBulkRow(index)}
                  >
                    Remove
                  </CButton>
                )}
              </div>
              <div className="row">
                <div className="col-md-6 mb-2">
                  <CFormSelect
                    label="Type"
                    value={bulkCode.type}
                    onChange={(e) => handleBulkRowChange(index, "type", e.target.value)}
                    options={[
                      { label: 'Behavior', value: 'Behavior' },
                      { label: 'Antecedent', value: 'antecedent' },
                      { label: 'Consequence', value: 'consequence' },
                      { label: 'Domain', value: 'domain' },
                      { label: 'Function', value: 'function' },
                      { label: 'Intervention', value: 'intervention' },
                      { label: 'Magnitude', value: 'magnitude' },
                      { label: 'Prompt', value: 'prompt' },
                    ]}
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <CFormInput
                    label="Code"
                    value={bulkCode.code}
                    onChange={(e) => handleBulkRowChange(index, "code", e.target.value)}
                    placeholder="Enter code"
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <CFormInput
                    label="Short Description"
                    value={bulkCode.smallDescription}
                    onChange={(e) => handleBulkRowChange(index, "smallDescription", e.target.value)}
                    placeholder="Enter short description"
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <CFormInput
                    label="Full Form"
                    value={bulkCode.fullForm || ""}
                    onChange={(e) => handleBulkRowChange(index, "fullForm", e.target.value)}
                    placeholder="Enter full form (e.g., 1 - Behavior)"
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <CFormInput
                    label="Long Description"
                    value={bulkCode.bigDescription}
                    onChange={(e) => handleBulkRowChange(index, "bigDescription", e.target.value)}
                    placeholder="Enter long description"
                  />
                </div>
              </div>
            </div>
          ))}
          <CButton 
            color="link" 
            onClick={handleAddBulkRow} 
            className="p-0 mt-2 text-decoration-none"
            style={{ fontSize: '14px' }}
          >
            + Add More
          </CButton>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowAddBulkModal(false)}>
            Cancel
          </CButton>
          <CButton className="medium" color="" onClick={handleBulkSubmit} disabled={saveLoading}>
            {saveLoading ? "Adding..." : "Add Bulk Codes"}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Add Single Modal */}
      <CModal visible={showAddModal} onClose={() => setShowAddModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Add Behavior Code</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormInput
                label="Code"
                name="code"
                value={formData.code}
                onChange={handleFormChange}
                placeholder="Enter code"
              />
            </div>
            <div className="mb-3">
              <CFormSelect
                label="Type"
                name="type"
                value={formData.type}
                onChange={handleFormChange}
                options={[
                  { label: 'Behavior', value: 'Behavior' },
                  { label: 'Antecedent', value: 'antecedent' },
                  { label: 'Consequence', value: 'consequence' },
                  { label: 'Domain', value: 'domain' },
                  { label: 'Function', value: 'function' },
                  { label: 'Intervention', value: 'intervention' },
                  { label: 'Magnitude', value: 'magnitude' },
                  { label: 'Prompt', value: 'prompt' },
                ]}
              />
            </div>
            <div className="mb-3">
              <CFormInput
                label="Short Description"
                name="smallDescription"
                value={formData.smallDescription}
                onChange={handleFormChange}
                placeholder="Enter short description"
              />
            </div>
            <div className="mb-3">
              <CFormInput
                label="Full Form"
                name="fullForm"
                value={formData.fullForm}
                onChange={handleFormChange}
                placeholder="Enter full form (e.g., 1 - Behavior)"
              />
            </div>
            <div className="mb-3">
              <CFormInput
                label="Long Description"
                name="bigDescription"
                value={formData.bigDescription}
                onChange={handleFormChange}
                placeholder="Enter long description"
                rows={4}
                text="Full description of the behavior code"
              />
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </CButton>
          <CButton className="medium" color="" onClick={handleAddSubmit} disabled={saveLoading}>
            {saveLoading ? "Adding..." : "Add"}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Edit Modal */}
      <CModal visible={showEditModal} onClose={() => setShowEditModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Edit Behavior Code</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormInput
                label="Code"
                name="code"
                value={formData.code}
                onChange={handleFormChange}
                placeholder="Enter code"
              />
            </div>
            <div className="mb-3">
              <CFormSelect
                label="Type"
                name="type"
                value={formData.type}
                onChange={handleFormChange}
                options={[
                  { label: 'Behavior', value: 'Behavior' },
                  { label: 'Antecedent', value: 'antecedent' },
                  { label: 'Consequence', value: 'consequence' },
                  { label: 'Domain', value: 'domain' },
                  { label: 'Function', value: 'function' },
                  { label: 'Intervention', value: 'intervention' },
                  { label: 'Magnitude', value: 'magnitude' },
                  { label: 'Prompt', value: 'prompt' },
                ]}
              />
            </div>
            <div className="mb-3">
              <CFormInput
                label="Short Description"
                name="smallDescription"
                value={formData.smallDescription}
                onChange={handleFormChange}
                placeholder="Enter short description"
              />
            </div>
            <div className="mb-3">
              <CFormInput
                label="Full Form"
                name="fullForm"
                value={formData.fullForm || ""}
                onChange={handleFormChange}
                placeholder="Enter full form (e.g., 1 - Behavior)"
              />
            </div>
            <div className="mb-3">
              <CFormInput
                label="Long Description"
                name="bigDescription"
                value={formData.bigDescription}
                onChange={handleFormChange}
                placeholder="Enter long description"
                rows={4}
                text="Full description of the behavior code"
              />
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </CButton>
          <CButton className="medium" color="" onClick={handleEditSubmit} disabled={saveLoading}>
            {saveLoading ? "Saving..." : "Save Changes"}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Modal */}
      <CModal visible={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <CModalHeader>
          <CModalTitle>Delete Behavior Code</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this behavior code? This action cannot be undone.
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </CButton>
          <CButton className="high" color="" onClick={handleDeleteConfirm} disabled={deleteLoading}>
            {deleteLoading ? "Deleting..." : "Delete"}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default BehaviorCodes;
