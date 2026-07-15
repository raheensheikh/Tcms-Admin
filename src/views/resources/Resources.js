import React, { useEffect, useRef, useState } from "react";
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
  CFormTextarea,
  CSpinner,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormLabel,
  CPagination,
  CPaginationItem,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilSearch,
  cilPlus,
  cilPencil,
  cilTrash,
  cilDescription,
} from "@coreui/icons";
import {
  createResource,
  deleteResource,
  getResourcesList,
  updateResource,
} from "../../services";
import { toast } from "react-toastify";

const ITEMS_PER_PAGE = 10;

const defaultFormState = {
  title: "",
  description: "",
  document: null,
  existingDocument: "",
};

const Resources = () => {
  const navigate = useNavigate();
  const createFileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formData, setFormData] = useState(defaultFormState);

  const fetchResources = async (page = 1, search = "", isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setTableLoading(true);
    }

    try {
      const { response, error } = await getResourcesList();

      if (response?.data?.status === true) {
        let resourceData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        if (search) {
          const normalizedSearch = search.toLowerCase();
          resourceData = resourceData.filter(
            (resource) =>
              resource.title?.toLowerCase().includes(normalizedSearch) ||
              resource.description?.toLowerCase().includes(normalizedSearch),
          );
        }

        const totalItems = resourceData.length;
        const totalPagesCount = Math.ceil(totalItems / ITEMS_PER_PAGE);
        const safePage = Math.min(page, Math.max(totalPagesCount, 1));
        const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;

        setResources(resourceData.slice(startIndex, endIndex));
        setCurrentPage(safePage);
        setTotalPages(Math.max(totalPagesCount, 1));
      } else {
        toast.error(error || "Failed to fetch resources");
        setResources([]);
        setCurrentPage(1);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Error fetching resources:", err);
      toast.error("Something went wrong");
      setResources([]);
      setCurrentPage(1);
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
    fetchResources(1, "", true);
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchResources(1, searchTerm);
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const resetForm = () => {
    setFormData(defaultFormState);
    if (createFileInputRef.current) createFileInputRef.current.value = "";
    if (editFileInputRef.current) editFileInputRef.current.value = "";
  };

  const handlePageChange = (page) => {
    fetchResources(page, searchTerm);
  };

  const handleRowClick = (resource) => {
    navigate(`/resources/profile/${resource._id}`, {
      state: { resourceData: resource },
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, document: file }));
  };

  const buildResourceFormData = ({ requireDocument }) => {
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Please fill in title and description.");
      return null;
    }

    if (
      requireDocument &&
      (!(formData.document instanceof File) || !formData.document)
    ) {
      toast.error("Please select a document file.");
      return null;
    }

    if (
      !requireDocument &&
      !formData.existingDocument &&
      !(formData.document instanceof File)
    ) {
      toast.error("Please select a document file.");
      return null;
    }

    const data = new FormData();
    data.append("title", formData.title.trim());
    data.append("description", formData.description.trim());

    if (formData.document instanceof File) {
      data.append("document", formData.document);
    }

    return data;
  };

  const handleCreateSubmit = async () => {
    const data = buildResourceFormData({ requireDocument: true });

    if (!data) return;

    try {
      setSubmitLoading(true);
      const { response, error } = await createResource(data);

      if (error) {
        toast.error(error || "Failed to create resource.");
        return;
      }

      if (response?.data?.status === true) {
        toast.success(response.data.message || "Resource created successfully.");
        setShowCreateModal(false);
        resetForm();
        fetchResources(1, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to create resource.");
      }
    } catch (err) {
      console.error("Create resource error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const openEditModal = (resource) => {
    setSelectedResource(resource);
    setFormData({
      title: resource.title || "",
      description: resource.description || "",
      document: null,
      existingDocument: resource.document || "",
    });
    if (editFileInputRef.current) editFileInputRef.current.value = "";
    setShowEditModal(true);
  };

  const handleEditSubmit = async () => {
    if (!selectedResource?._id) return;

    const data = buildResourceFormData({ requireDocument: false });

    if (!data) return;

    try {
      setSubmitLoading(true);
      const { response, error } = await updateResource(selectedResource._id, data);

      if (error) {
        toast.error(error || "Failed to update resource.");
        return;
      }

      if (response?.data?.status === true) {
        toast.success(response.data.message || "Resource updated successfully.");
        setShowEditModal(false);
        setSelectedResource(null);
        resetForm();
        fetchResources(currentPage, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to update resource.");
      }
    } catch (err) {
      console.error("Update resource error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteClick = (resource) => {
    setSelectedResource(resource);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedResource?._id) return;

    try {
      setDeleteLoading(true);
      const { response, error } = await deleteResource(selectedResource._id);

      if (error) {
        toast.error(error || "Failed to delete resource.");
        return;
      }

      if (response?.data?.status === true) {
        toast.success(response.data.message || "Resource deleted successfully.");
        setShowDeleteModal(false);
        setSelectedResource(null);
        fetchResources(currentPage, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to delete resource.");
      }
    } catch (err) {
      console.error("Delete resource error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";

    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getFileName = (url) => {
    if (!url) return "View Document";

    try {
      return decodeURIComponent(url.split("/").pop() || "View Document");
    } catch (error) {
      return url.split("/").pop() || "View Document";
    }
  };

  if (loading) {
    return (
      <div className="reportsPage">
        <h4 className="heading mb-3">Resources Management</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="usersPage">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h4 className="heading mb-0">Resources Management</h4>
        <CButton
          color="primary"
          onClick={() => {
            resetForm();
            setShowCreateModal(true);
          }}
        >
          <CIcon icon={cilPlus} className="me-2" />
          Add Resource
        </CButton>
      </div>

      <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
        <CInputGroup className="searchfield">
          <CFormInput
            placeholder="Search resources..."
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
            <CTableHeaderCell>Title</CTableHeaderCell>
            <CTableHeaderCell>Description</CTableHeaderCell>
            <CTableHeaderCell>Created At</CTableHeaderCell>
            <CTableHeaderCell>Document</CTableHeaderCell>
            <CTableHeaderCell>Actions</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {tableLoading ? (
            <CTableRow>
              <CTableDataCell colSpan={5} className="text-center">
                <CSpinner size="sm" />
              </CTableDataCell>
            </CTableRow>
          ) : resources.length > 0 ? (
            resources.map((resource) => (
              <CTableRow
                key={resource._id}
                onClick={() => handleRowClick(resource)}
                style={{ cursor: "pointer" }}
              >
                <CTableDataCell>{resource.title || "N/A"}</CTableDataCell>
                <CTableDataCell
                  style={{
                    maxWidth: "320px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={resource.description}
                >
                  {resource.description || "N/A"}
                </CTableDataCell>
                <CTableDataCell>{formatDate(resource.createdAt)}</CTableDataCell>
                <CTableDataCell>
                  {resource.document ? (
                    <a
                      href={resource.document}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-decoration-none"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <CIcon icon={cilDescription} className="me-1" />
                      View Document
                    </a>
                  ) : (
                    "N/A"
                  )}
                </CTableDataCell>
                <CTableDataCell>
                  <div className="d-flex gap-2">
                    <CButton
                      size="sm"
                      className="medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(resource);
                      }}
                    >
                      <CIcon icon={cilPencil} className="me-1" />
                    </CButton>
                    <CButton
                      size="sm"
                      className="high"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(resource);
                      }}
                    >
                      <CIcon icon={cilTrash} className="me-1" />
                    </CButton>
                  </div>
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={5} className="text-center">
                No resources found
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
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (page) => (
              <CPaginationItem
                key={page}
                active={page === currentPage}
                onClick={() => handlePageChange(page)}
                style={{ cursor: "pointer" }}
              >
                {page}
              </CPaginationItem>
            ),
          )}
          <CPaginationItem
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </CPaginationItem>
        </CPagination>
      )}

      <CModal
        visible={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
      >
        <CModalHeader>
          <CModalTitle>Add Resource</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <CFormLabel>Title</CFormLabel>
            <CFormInput
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter resource title"
            />
          </div>
          <div className="mb-3">
            <CFormLabel>Description</CFormLabel>
            <CFormTextarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter resource description"
              rows={4}
            />
          </div>
          <div className="mb-3">
            <CFormLabel>Document File</CFormLabel>
            <CFormInput
              type="file"
              ref={createFileInputRef}
              onChange={handleFileChange}
            />
            {formData.document instanceof File && (
              <small className="text-muted d-block mt-1">
                Selected: {formData.document.name}
              </small>
            )}
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            onClick={() => {
              setShowCreateModal(false);
              resetForm();
            }}
          >
            Cancel
          </CButton>
          <CButton
            color="primary"
            onClick={handleCreateSubmit}
            disabled={submitLoading}
          >
            {submitLoading ? "Creating..." : "Create"}
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedResource(null);
          resetForm();
        }}
      >
        <CModalHeader>
          <CModalTitle>Edit Resource</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <CFormLabel>Title</CFormLabel>
            <CFormInput
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter resource title"
            />
          </div>
          <div className="mb-3">
            <CFormLabel>Description</CFormLabel>
            <CFormTextarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter resource description"
              rows={4}
            />
          </div>
          <div className="mb-3">
            <CFormLabel>Document File</CFormLabel>
            <CFormInput
              type="file"
              ref={editFileInputRef}
              onChange={handleFileChange}
            />
            {formData.document instanceof File ? (
              <small className="text-muted d-block mt-1">
                Selected: {formData.document.name}
              </small>
            ) : formData.existingDocument ? (
              <small className="text-muted d-block mt-1">
                Current:{" "}
                <a
                  href={formData.existingDocument}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {getFileName(formData.existingDocument)}
                </a>
              </small>
            ) : null}
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            onClick={() => {
              setShowEditModal(false);
              setSelectedResource(null);
              resetForm();
            }}
          >
            Cancel
          </CButton>
          <CButton
            color="primary"
            onClick={handleEditSubmit}
            disabled={submitLoading}
          >
            {submitLoading ? "Updating..." : "Update"}
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal
        visible={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedResource(null);
        }}
      >
        <CModalHeader>
          <CModalTitle>Delete Resource</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this resource? This action cannot be
          undone.
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            onClick={() => {
              setShowDeleteModal(false);
              setSelectedResource(null);
            }}
          >
            Cancel
          </CButton>
          <CButton
            className="high"
            color=""
            onClick={handleDeleteConfirm}
            disabled={deleteLoading}
          >
            {deleteLoading ? "Deleting..." : "Delete"}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default Resources;
