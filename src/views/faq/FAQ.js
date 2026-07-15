import React, { useState, useEffect } from 'react'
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
  CFormSelect,
  CAccordion,
  CAccordionItem,
  CAccordionHeader,
  CAccordionBody,
  CBadge,
  CSpinner,
  CInputGroup,
  CPagination,
  CPaginationItem,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash, cilSearch } from '@coreui/icons'
import { apiHelper } from '../../services'
import { toast } from 'react-toastify'

const FAQ = () => {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [faqs, setFaqs] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedFaq, setSelectedFaq] = useState(null)
  const [editQuestion, setEditQuestion] = useState('')
  const [editAnswer, setEditAnswer] = useState('')
  const [editStatus, setEditStatus] = useState('active')
  const [createQuestion, setCreateQuestion] = useState('')
  const [createAnswer, setCreateAnswer] = useState('')
  const [createStatus, setCreateStatus] = useState('active')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const fetchFAQs = async (page = 1, search = '', status = '') => {
    setLoading(true)
    try {
      const searchParam = search ? `&search=${search}` : ''
      const statusParam = status ? `&status=${status}` : ''
      const { response, error } = await apiHelper('GET', `/admin/content/faqs?page=${page}&limit=25${searchParam}${statusParam}`)

      if (response?.data?.status === 1) {
        setFaqs(response.data.data.items || [])
        setTotalPages(response.data.data.meta.pages || 1)
      } else {
        toast.error(response?.data?.message || error || 'Failed to fetch FAQs.')
      }
    } catch (err) {
      console.error('Catch Error:', err)
      toast.error(err?.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFAQs(1, '', '')
  }, [])

  const getStatusBadge = (status) => {
    if (status === 'active') {
      return <CBadge className="medium">Active</CBadge>
    } else {
      return <CBadge className="high">Inactive</CBadge>
    }
  }



  const handleCreateFAQ = async () => {
    if (!createQuestion.trim() || !createAnswer.trim()) {
      toast.error('Please fill in both question and answer.')
      return
    }

    try {
      setLoading(true)
      const { response, error } = await apiHelper(
        'POST',
        '/admin/content/faqs',
        {},
        {
          question: createQuestion,
          answer: createAnswer,
          status: createStatus,
        },
      )

      if (error) {
        toast.error(error || 'Failed to create FAQ.')
        return
      }

      if (response?.data?.status === 1) {
        toast.success(response.data.message || 'FAQ created successfully.')
        fetchFAQs(currentPage, searchTerm, statusFilter)
        setShowCreateModal(false)
        setCreateQuestion('')
        setCreateAnswer('')
        setCreateStatus('active')
      } else {
        toast.error(response?.data?.message || 'Create failed.')
      }
    } catch (err) {
      console.error('Create error:', err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (faq) => {
    setSelectedFaq(faq)
    setEditQuestion(faq.question)
    setEditAnswer(faq.answer)
    setEditStatus(faq.status)
    setShowEditModal(true)
  }

  const handleDelete = (faq) => {
    setSelectedFaq(faq)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedFaq?._id) return

    try {
      setLoading(true)
      const { response, error } = await apiHelper('DELETE', `/admin/content/faqs/${selectedFaq._id}`)

      if (error) {
        toast.error(error || 'Failed to delete FAQ.')
        return
      }

      if (response?.data?.status === 1) {
        toast.success(response.data.message || 'FAQ deleted successfully.')
        fetchFAQs(currentPage, searchTerm, statusFilter)
        setShowDeleteModal(false)
        setSelectedFaq(null)
      } else {
        toast.error(response?.data?.message || 'Delete failed.')
      }
    } catch (err) {
      console.error('Delete error:', err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEditSubmit = async () => {
    if (!selectedFaq?._id) return

    try {
      setLoading(true)
      const { response, error } = await apiHelper(
        'PATCH',
        `/admin/content/faqs/${selectedFaq._id}`,
        {},
        {
          question: editQuestion,
          answer: editAnswer,
          status: editStatus,
        },
      )

      if (error) {
        toast.error(error || 'Failed to update FAQ.')
        return
      }

      if (response?.data?.status === 1) {
        toast.success(response.data.message || 'FAQ updated successfully.')
        fetchFAQs(currentPage, searchTerm, statusFilter)
        setShowEditModal(false)
        setSelectedFaq(null)
        setEditQuestion('')
        setEditAnswer('')
        setEditStatus('active')
      } else {
        toast.error(response?.data?.message || 'Update failed.')
      }
    } catch (err) {
      console.error('Update error:', err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <CRow>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="heading">FAQ's</h4>
        <CButton color="cta" className="cta cta2" onClick={() => setShowCreateModal(true)}>
          <CIcon icon={cilPlus} className="me-2" />
          Create FAQ
        </CButton>
      </div>
      <CCol xs={12}>
        <CRow className="mb-3">
          <CCol md={6}>
            <CInputGroup className="searchfield">
              <CFormInput
                placeholder="Search FAQs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <CButton type="button" color="secondary" variant="outline" onClick={() => fetchFAQs(1, searchTerm, statusFilter)}>
                <CIcon icon={cilSearch} />
              </CButton>
            </CInputGroup>
          </CCol>
          <CCol md={4}>
            <CFormSelect
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                fetchFAQs(1, searchTerm, e.target.value)
              }}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </CFormSelect>
          </CCol>
        </CRow>

        {loading ? (
          <div className="text-center">
            <CSpinner />
          </div>
        ) : (
          <CAccordion>
            {faqs.map((faq) => (
              <CAccordionItem key={faq._id} itemKey={faq._id}>
                <CAccordionHeader>
                  <div className="d-flex justify-content-between align-items-center w-100">
                    <span className="flex-grow-1 me-2" style={{ wordBreak: 'break-word' }}>{faq.question}</span>
                    <span className='px-2 flex-shrink-0'>{getStatusBadge(faq.status)}</span>
                  </div>
                </CAccordionHeader>
                <CAccordionBody>
                  {faq.answer}
                  <div className="mt-3 d-flex justify-content-end flex-wrap gap-2">
                    <CButton size="sm" className="medium" onClick={() => handleEdit(faq)}>
                      <CIcon icon={cilPencil} />
                    </CButton>
                    <CButton className="high" size="sm" onClick={() => handleDelete(faq)}>
                      <CIcon icon={cilTrash} />
                    </CButton>
                  </div>
                </CAccordionBody>
              </CAccordionItem>
            ))}
          </CAccordion>
        )}
        {!loading && faqs.length === 0 && searchTerm && (
          <div className="text-center">No FAQs match your search</div>
        )}
        {!loading && faqs.length === 0 && <div className="text-center">No FAQs found</div>}
        {!loading && totalPages > 1 && (
          <CPagination align="center" className="mt-3">
            <CPaginationItem
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage(currentPage - 1)
                fetchFAQs(currentPage - 1, searchTerm, statusFilter)
              }}
            >
              Previous
            </CPaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <CPaginationItem
                key={page}
                active={page === currentPage}
                onClick={() => {
                  setCurrentPage(page)
                  fetchFAQs(page, searchTerm, statusFilter)
                }}
              >
                {page}
              </CPaginationItem>
            ))}
            <CPaginationItem
              disabled={currentPage === totalPages}
              onClick={() => {
                setCurrentPage(currentPage + 1)
                fetchFAQs(currentPage + 1, searchTerm, statusFilter)
              }}
            >
              Next
            </CPaginationItem>
          </CPagination>
        )}
      </CCol>

      {/* Create FAQ Modal */}
      <CModal visible={showCreateModal} onClose={() => setShowCreateModal(false)}>
        <CModalHeader>
          <CModalTitle>Create FAQ</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormLabel htmlFor="faqQuestion">Question</CFormLabel>
              <CFormInput
                type="text"
                id="faqQuestion"
                value={createQuestion}
                onChange={(e) => setCreateQuestion(e.target.value)}
                placeholder="Enter FAQ question"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="faqAnswer">Answer</CFormLabel>
              <CFormTextarea
                id="faqAnswer"
                rows={4}
                value={createAnswer}
                onChange={(e) => setCreateAnswer(e.target.value)}
                placeholder="Enter FAQ answer"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="faqStatus">Status</CFormLabel>
              <CFormSelect
                id="faqStatus"
                value={createStatus}
                onChange={(e) => setCreateStatus(e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </CFormSelect>
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </CButton>
          <CButton className="cta cta2" color="cta" onClick={handleCreateFAQ} disabled={loading}>
            {loading ? <CSpinner size="sm" /> : 'Create'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Edit FAQ Modal */}
      <CModal visible={showEditModal} onClose={() => setShowEditModal(false)}>
        <CModalHeader>
          <CModalTitle>Edit FAQ</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormLabel htmlFor="editQuestion">Question</CFormLabel>
              <CFormInput
                type="text"
                id="editQuestion"
                value={editQuestion}
                onChange={(e) => setEditQuestion(e.target.value)}
                placeholder="Enter FAQ question"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="editAnswer">Answer</CFormLabel>
              <CFormTextarea
                id="editAnswer"
                rows={4}
                value={editAnswer}
                onChange={(e) => setEditAnswer(e.target.value)}
                placeholder="Enter FAQ answer"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="editStatus">Status</CFormLabel>
              <CFormSelect
                id="editStatus"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </CFormSelect>
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </CButton>
          <CButton className="cta cta2" color="cta" onClick={handleEditSubmit} disabled={loading}>
            {loading ? <CSpinner size="sm" /> : 'Update'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete FAQ Modal */}
      <CModal visible={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <CModalHeader>
          <CModalTitle>Delete FAQ</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this FAQ: "{selectedFaq?.question}"?
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </CButton>
          <CButton color="cta" className="cta cta2" onClick={handleDeleteConfirm} disabled={loading}>
            {loading ? <CSpinner size="sm" /> : 'Delete'}
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  )
}

export default FAQ
