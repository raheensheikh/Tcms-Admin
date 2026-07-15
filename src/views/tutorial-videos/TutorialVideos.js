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
  CFormSelect,
  CBadge,
  CSpinner,
  CInputGroup,
  CPagination,
  CPaginationItem,
  CCard,
  CCardBody,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash, cilSearch, cilVideo } from '@coreui/icons'
import { apiHelper } from '../../services'
import { toast } from 'react-toastify'

const TutorialVideos = () => {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedVideo, setSelectedVideo] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editStatus, setEditStatus] = useState('active')
  const [createTitle, setCreateTitle] = useState('')
  const [createDescription, setCreateDescription] = useState('')
  const [createVideoUrl, setCreateVideoUrl] = useState('')
  const [createStatus, setCreateStatus] = useState('active')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const fetchVideos = async (page = 1, search = '', status = '') => {
    setLoading(true)
    try {
      const searchParam = search ? `&search=${search}` : ''
      const statusParam = status ? `&status=${status}` : ''
      const { response, error } = await apiHelper('GET', `/admin/content/tutorial-videos?page=${page}&limit=25${searchParam}${statusParam}`)

      if (response?.data?.status === 1) {
        setVideos(response.data.data.items || [])
        setTotalPages(response.data.data.meta.pages || 1)
      } else {
        toast.error(response?.data?.message || error || 'Failed to fetch tutorial videos.')
      }
    } catch (err) {
      console.error('Catch Error:', err)
      toast.error(err?.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVideos(1, '', '')
  }, [])

  const getStatusBadge = (status) => {
    if (status === 'active') {
      return <CBadge className="medium">Active</CBadge>
    } else {
      return <CBadge className="high">Inactive</CBadge>
    }
  }

  const handleCreateVideo = async () => {
    if (!createTitle.trim() || !createVideoUrl.trim()) {
      toast.error('Please fill in title and video URL.')
      return
    }

    try {
      setLoading(true)
      const { response, error } = await apiHelper(
        'POST',
        '/admin/content/tutorial-videos',
        {},
        {
          title: createTitle,
          description: createDescription,
          videoUrl: createVideoUrl,
          status: createStatus,
        },
      )

      if (error) {
        toast.error(error || 'Failed to create tutorial video.')
        return
      }

      if (response?.data?.status === 1) {
        toast.success(response.data.message || 'Tutorial video created successfully.')
        fetchVideos(currentPage, searchTerm, statusFilter)
        setShowCreateModal(false)
        setCreateTitle('')
        setCreateDescription('')
        setCreateVideoUrl('')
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

  const handleEdit = (video) => {
    setSelectedVideo(video)
    setEditTitle(video.title)
    setEditDescription(video.description || '')
    setEditStatus(video.status)
    setShowEditModal(true)
  }

  const handleDelete = (video) => {
    setSelectedVideo(video)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedVideo?._id) return

    try {
      setLoading(true)
      const { response, error } = await apiHelper('DELETE', `/admin/content/tutorial-videos/${selectedVideo._id}`)

      if (error) {
        toast.error(error || 'Failed to delete tutorial video.')
        return
      }

      if (response?.data?.status === 1) {
        toast.success(response.data.message || 'Tutorial video deleted successfully.')
        fetchVideos(currentPage, searchTerm, statusFilter)
        setShowDeleteModal(false)
        setSelectedVideo(null)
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
    if (!selectedVideo?._id) return

    try {
      setLoading(true)
      const { response, error } = await apiHelper(
        'PATCH',
        `/admin/content/tutorial-videos/${selectedVideo._id}`,
        {},
        {
          title: editTitle,
          description: editDescription,
          status: editStatus,
        },
      )

      if (error) {
        toast.error(error || 'Failed to update tutorial video.')
        return
      }

      if (response?.data?.status === 1) {
        toast.success(response.data.message || 'Tutorial video updated successfully.')
        fetchVideos(currentPage, searchTerm, statusFilter)
        setShowEditModal(false)
        setSelectedVideo(null)
        setEditTitle('')
        setEditDescription('')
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
        <h4 className="heading">Tutorial Videos</h4>
        <CButton color="cta" className="cta cta2" onClick={() => setShowCreateModal(true)}>
          <CIcon icon={cilPlus} className="me-2" />
          Add Video
        </CButton>
      </div>
      <CCol xs={12}>
        <CRow className="mb-3">
          <CCol md={6}>
            <CInputGroup className="searchfield">
              <CFormInput
                placeholder="Search videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <CButton type="button" color="secondary" variant="outline" onClick={() => fetchVideos(1, searchTerm, statusFilter)}>
                <CIcon icon={cilSearch} />
              </CButton>
            </CInputGroup>
          </CCol>
          <CCol md={4}>
            <CFormSelect
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                fetchVideos(1, searchTerm, e.target.value)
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
          <CRow>
            {videos.map((video) => (
              <CCol key={video._id} md={6} lg={4} className="mb-4">
                <CCard>
                  <div className="video-thumbnail position-relative" style={{ height: '200px', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CIcon icon={cilVideo} size="xxl" className="text-muted" />
                    {video.videoUrl && (
                      <a href={video.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary position-absolute" style={{ bottom: '10px', right: '10px' }}>
                        Watch
                      </a>
                    )}
                  </div>
                  <CCardBody>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="card-title mb-0" style={{ wordBreak: 'break-word' }}>{video.title}</h5>
                      {getStatusBadge(video.status)}
                    </div>
                    {video.description && (
                      <p className="text-muted small mb-2">{video.description}</p>
                    )}
                    <div className="d-flex justify-content-end gap-2">
                      <CButton size="sm" className="medium" onClick={() => handleEdit(video)}>
                        <CIcon icon={cilPencil} />
                      </CButton>
                      <CButton className="high" size="sm" onClick={() => handleDelete(video)}>
                        <CIcon icon={cilTrash} />
                      </CButton>
                    </div>
                  </CCardBody>
                </CCard>
              </CCol>
            ))}
          </CRow>
        )}
        {!loading && videos.length === 0 && searchTerm && (
          <div className="text-center">No videos match your search</div>
        )}
        {!loading && videos.length === 0 && <div className="text-center">No tutorial videos found</div>}
        {!loading && totalPages > 1 && (
          <CPagination align="center" className="mt-3">
            <CPaginationItem
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage(currentPage - 1)
                fetchVideos(currentPage - 1, searchTerm, statusFilter)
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
                  fetchVideos(page, searchTerm, statusFilter)
                }}
              >
                {page}
              </CPaginationItem>
            ))}
            <CPaginationItem
              disabled={currentPage === totalPages}
              onClick={() => {
                setCurrentPage(currentPage + 1)
                fetchVideos(currentPage + 1, searchTerm, statusFilter)
              }}
            >
              Next
            </CPaginationItem>
          </CPagination>
        )}
      </CCol>

      {/* Create Video Modal */}
      <CModal visible={showCreateModal} onClose={() => setShowCreateModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Add Tutorial Video</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormLabel htmlFor="videoTitle">Title</CFormLabel>
              <CFormInput
                type="text"
                id="videoTitle"
                value={createTitle}
                onChange={(e) => setCreateTitle(e.target.value)}
                placeholder="Enter video title"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="videoDescription">Description</CFormLabel>
              <CFormInput
                type="text"
                id="videoDescription"
                value={createDescription}
                onChange={(e) => setCreateDescription(e.target.value)}
                placeholder="Enter video description"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="videoUrl">Video URL</CFormLabel>
              <CFormInput
                type="url"
                id="videoUrl"
                value={createVideoUrl}
                onChange={(e) => setCreateVideoUrl(e.target.value)}
                placeholder="Enter video URL (YouTube, Vimeo, etc.)"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="videoStatus">Status</CFormLabel>
              <CFormSelect
                id="videoStatus"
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
          <CButton className="cta cta2" color="cta" onClick={handleCreateVideo} disabled={loading}>
            {loading ? <CSpinner size="sm" /> : 'Create'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Edit Video Modal */}
      <CModal visible={showEditModal} onClose={() => setShowEditModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Edit Tutorial Video</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3">
              <CFormLabel htmlFor="editTitle">Title</CFormLabel>
              <CFormInput
                type="text"
                id="editTitle"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Enter video title"
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="editDescription">Description</CFormLabel>
              <CFormInput
                type="text"
                id="editDescription"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Enter video description"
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

      {/* Delete Video Modal */}
      <CModal visible={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <CModalHeader>
          <CModalTitle>Delete Tutorial Video</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this tutorial video: "{selectedVideo?.title}"?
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

export default TutorialVideos
