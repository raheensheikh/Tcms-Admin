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
  CSpinner,
  CPagination,
  CPaginationItem,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilSearch, cilWarning } from "@coreui/icons";
import { getDisputes } from "../../services";
import { toast } from "react-toastify";

const Dispute = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [disputeList, setDisputeList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);

  const ITEMS_PER_PAGE = 10;

  const fetchDisputes = async (page = 1, search = "", isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setTableLoading(true);
    }

    try {
      const { response, error } = await getDisputes();
      
      if (response?.data?.status === true) {
        let data = response.data.data || [];
        
        // Apply search filter
        if (search) {
          data = data.filter(item => 
            item.title?.toLowerCase().includes(search.toLowerCase()) ||
            item.description?.toLowerCase().includes(search.toLowerCase()) ||
            item.status?.toLowerCase().includes(search.toLowerCase())
          );
        }
        
        const totalItems = data.length;
        const totalPagesCount = Math.ceil(totalItems / ITEMS_PER_PAGE);
        
        const startIndex = (page - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedData = data.slice(startIndex, endIndex);
        
        setDisputeList(paginatedData);
        setTotalPages(totalPagesCount);
        setCurrentPage(page);
      } else {
        toast.error(error || "Failed to fetch disputes");
        setDisputeList([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Error fetching disputes:", err);
      toast.error("Something went wrong");
      setDisputeList([]);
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
    fetchDisputes(1, "", true);
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchDisputes(1, searchTerm);
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchDisputes(page, searchTerm);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  if (loading) {
    return (
      <div className="reportsPage">
        <h4 className="heading mb-3">Dispute</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="usersPage">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="heading mb-0">Dispute</h4>
      </div>
      <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
        <CInputGroup className="searchfield">
          <CFormInput
            placeholder="Search disputes..."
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
            <CTableHeaderCell>ID</CTableHeaderCell>
            <CTableHeaderCell>User ID</CTableHeaderCell>
            <CTableHeaderCell>Title</CTableHeaderCell>
            <CTableHeaderCell>Description</CTableHeaderCell>
            <CTableHeaderCell className="d-none d-lg-table-cell">
              Created Date
            </CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {tableLoading ? (
            <CTableRow>
              <CTableDataCell colSpan={5} className="text-center">
                <CSpinner size="sm" />
              </CTableDataCell>
            </CTableRow>
          ) : disputeList.length > 0 ? (
            disputeList.map((item, index) => (
              <CTableRow 
                key={item._id || index}
                style={{ cursor: "pointer" }}
              >
                <CTableDataCell>{item._id ? item._id.slice(-6) : "N/A"}</CTableDataCell>
                <CTableDataCell>{item.userId ? item.userId.slice(-8) : "N/A"}</CTableDataCell>
                <CTableDataCell>{item.title || "N/A"}</CTableDataCell>
                <CTableDataCell>
                  {item.description?.length > 50 
                    ? `${item.description.slice(0, 50)}...` 
                    : item.description || "N/A"}
                </CTableDataCell>
                <CTableDataCell className="d-none d-lg-table-cell">
                  {formatDate(item.createdAt)}
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={5} className="text-center">
                No disputes found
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
    </div>
  );
};

export default Dispute;
