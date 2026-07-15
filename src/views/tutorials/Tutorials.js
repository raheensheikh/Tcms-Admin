import React, { useEffect, useState, useRef } from "react";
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
  CFormSwitch,
  CBadge,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilSearch, cilPlus, cilVideo, cilTrash } from "@coreui/icons";
import { getTutorials, createTutorial, deleteTutorial } from "../../services";
import { toast } from "react-toastify";

const Tutorials = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTutorialId, setDeleteTutorialId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    video: "",
    isSpanish: false,
  });
  const videoInputRef = useRef(null);

  const ITEMS_PER_PAGE = 10;

  const fetchTutorials = async (page = 1, search = "", isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setTableLoading(true);
    }

    try {
      const { response, error } = await getTutorials();

      if (response?.data?.status === true) {
        let tutorialsData = response.data.data.tutorials || [];

        if (search) {
          tutorialsData = tutorialsData.filter(
            (tutorial) =>
              tutorial.title?.toLowerCase().includes(search.toLowerCase()) ||
              tutorial.description
                ?.toLowerCase()
                .includes(search.toLowerCase()),
          );
        }

        const totalItems = tutorialsData.length;
        const totalPagesCount = Math.ceil(totalItems / ITEMS_PER_PAGE);

        const startIndex = (page - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedData = tutorialsData.slice(startIndex, endIndex);

        setTutorials(paginatedData);
      } else {
        toast.error(error || "Failed to fetch tutorials");
        setTutorials([]);
      }
    } catch (err) {
      console.error("Error fetching tutorials:", err);
      toast.error("Something went wrong");
      setTutorials([]);
    } finally {
      if (isInitial) {
        setLoading(false);
      } else {
        setTableLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchTutorials(1, "", true);
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchTutorials(1, searchTerm);
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, video: file }));
    }
  };

  const handleLanguageToggle = (e) => {
    setFormData((prev) => ({ ...prev, isSpanish: e.target.checked }));
  };

  const handleDeleteTutorial = async () => {
    if (!deleteTutorialId) return;

    try {
      setDeleteLoading(true);
      const { response, error } = await deleteTutorial(deleteTutorialId);

      if (response?.data?.status === true) {
        toast.success(response.data.message || "Tutorial deleted successfully");
        setShowDeleteModal(false);
        setDeleteTutorialId(null);
        fetchTutorials(1, searchTerm);
      } else {
        toast.error(error || "Failed to delete tutorial");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description || !formData.video) {
      toast.error("Please fill in all fields");
      return;
    }

    if (
      typeof formData.video === "string" ||
      !(formData.video instanceof File)
    ) {
      toast.error("Please select a video file");
      return;
    }

    try {
      setSubmitLoading(true);

      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("video", formData.video);
      data.append("isSpanish", String(formData.isSpanish));

      const { response, error } = await createTutorial(data);

      if (error) {
        toast.error(error || "Failed to create tutorial");
        setSubmitLoading(false);
        return;
      }

      if (response?.data?.status === true) {
        toast.success(response.data.message || "Tutorial created successfully");
        setShowModal(false);
        setFormData({
          title: "",
          description: "",
          video: "",
          isSpanish: false,
        });
        if (videoInputRef.current) {
          videoInputRef.current.value = "";
        }
        fetchTutorials(1, searchTerm);
      } else {
        toast.error(response?.data?.message || "Failed to create tutorial");
      }
    } catch (err) {
      console.error("Create error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="reportsPage">
        <h4 className="heading mb-3">Tutorials</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="usersPage">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="heading mb-0">Tutorials</h4>
        <CButton color="primary" onClick={() => setShowModal(true)}>
          <CIcon icon={cilPlus} className="me-2" />
          Add Tutorial
        </CButton>
      </div>

      <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
        <CInputGroup className="searchfield">
          <CFormInput
            placeholder="Search tutorials..."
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
            <CTableHeaderCell>Created At</CTableHeaderCell>
            <CTableHeaderCell>Language</CTableHeaderCell>
            <CTableHeaderCell>Video</CTableHeaderCell>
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
          ) : tutorials.length > 0 ? (
            tutorials.map((tutorial) => (
              <CTableRow key={tutorial._id}>
                <CTableDataCell
                  style={{
                    maxWidth: "250px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={tutorial.title}
                >
                  {tutorial.title || "N/A"}
                </CTableDataCell>
                <CTableDataCell>
                  {tutorial.createdAt
                    ? new Date(tutorial.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                    : "N/A"}
                </CTableDataCell>
                <CTableDataCell>
                  <CBadge className={tutorial.isSpanish ? "low" : "medium"}>
                    {tutorial.isSpanish ? "Spanish" : "English"}
                  </CBadge>
                </CTableDataCell>
                <CTableDataCell>
                  {tutorial.url ? (
                    <a
                      href={tutorial.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-decoration-none"
                    >
                      <CIcon icon={cilVideo} className="me-1" />
                      View Video
                    </a>
                  ) : (
                    "N/A"
                  )}
                </CTableDataCell>
                <CTableDataCell>
                  <CButton
                    size="sm"
                    className="high"
                    onClick={() => {
                      setDeleteTutorialId(tutorial._id);
                      setShowDeleteModal(true);
                    }}
                  >
                    <CIcon icon={cilTrash} className="me-1" />
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={5} className="text-center">
                No tutorials found
              </CTableDataCell>
            </CTableRow>
          )}
        </CTableBody>
      </CTable>

      <CModal visible={showModal} onClose={() => setShowModal(false)}>
        <CModalHeader>
          <CModalTitle>Add Tutorial</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <CFormInput
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter tutorial title"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Description</label>
            <CFormTextarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter tutorial description"
              rows={3}
            />
          </div>
          <div className="mb-3">
            <CFormLabel>Video File</CFormLabel>
            <CFormInput
              type="file"
              accept="video/*"
              ref={videoInputRef}
              onChange={handleVideoChange}
            />
            {formData.video && typeof formData.video !== "string" && (
              <small className="text-muted">
                Selected: {formData.video.name}
              </small>
            )}
          </div>
          <div className="mb-2">
            <CFormSwitch
              id="tutorialLanguageToggle"
              label={formData.isSpanish ? "Spanish Video" : "English Video"}
              checked={formData.isSpanish}
              onChange={handleLanguageToggle}
            />
           
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </CButton>
          <CButton
            color="primary"
            onClick={handleSubmit}
            disabled={submitLoading}
          >
            {submitLoading ? "Creating..." : "Create"}
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      >
        <CModalHeader>
          <CModalTitle>Delete Tutorial</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this tutorial? This action cannot be
          undone.
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </CButton>
          <CButton
            className="high"
            color=""
            onClick={handleDeleteTutorial}
            disabled={deleteLoading}
          >
            {deleteLoading ? "Deleting..." : "Delete"}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default Tutorials;
