import { useState, useRef } from 'react'
import FileInput from './FileInput'
import ConfirmationModal from './ConfirmationModal'
import StatusAlert from './StatusAlert'
import { uploadXML, confirmUpdate } from '../services/api'

const XMLUploadPage = () => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [existingPerson, setExistingPerson] = useState(null)
  const [pendingUpload, setPendingUpload] = useState(null)
  const [validationError, setValidationError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileSelect = (file) => {
    setSelectedFile(file)
    setUploadStatus(null)
    setValidationError(null) // Clear any previous validation errors
  }

  const handleValidationError = (errorMessage) => {
    setValidationError(errorMessage)
    setSelectedFile(null)
    setUploadStatus({
      type: 'error',
      message: errorMessage
    })
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    // Additional client-side validation before upload
    if (validationError) {
      setUploadStatus({
        type: 'error',
        message: validationError
      })
      return
    }

    setIsUploading(true)
    setUploadStatus(null)

    try {
      const result = await uploadXML(selectedFile)
      
      if (result.success) {
        // Successful upload (new person created)
        setUploadStatus({
          type: 'success',
          message: result.message || 'Person created successfully!'
        })
        resetForm()
      } else if (result.status === 'duplicate') {
        // Duplicate found - show confirmation modal
        setExistingPerson(result.existingPerson)
        setPendingUpload(result.newPersonData)
        setShowConfirmModal(true)
      } else {
        // Handle other non-success responses
        setUploadStatus({
          type: 'error',
          message: result.message || 'Upload failed. Please try again.'
        })
      }
    } catch (error) {
      // Handle upload errors with improved error messages
      let errorMessage = 'Upload failed. Please try again.'
      
      if (error.type === 'network') {
        errorMessage = 'Network error. Please check your connection and try again.'
      } else if (error.type === 'timeout') {
        errorMessage = 'Upload timeout. Please try again with a smaller file.'
      } else if (error.type === 'validation') {
        errorMessage = error.message
      } else if (error.message) {
        errorMessage = error.message
      }
      
      setUploadStatus({
        type: 'error',
        message: errorMessage
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleConfirmOverwrite = async () => {
    if (!existingPerson || !pendingUpload) return

    setIsUploading(true)
    setShowConfirmModal(false)

    try {
      const result = await confirmUpdate(existingPerson._id, pendingUpload)
      
      if (result.success) {
        setUploadStatus({
          type: 'success',
          message: result.message || 'Person updated successfully!'
        })
        resetForm()
      } else {
        // Handle non-success responses
        setUploadStatus({
          type: 'error',
          message: result.message || 'Update failed. Please try again.'
        })
        setExistingPerson(null)
        setPendingUpload(null)
      }
    } catch (error) {
      // Handle update errors with improved error messages
      let errorMessage = 'Update failed. Please try again.'
      
      if (error.type === 'network') {
        errorMessage = 'Network error. Please check your connection and try again.'
      } else if (error.type === 'timeout') {
        errorMessage = 'Update timeout. Please try again.'
      } else if (error.type === 'validation') {
        errorMessage = error.message
      } else if (error.message) {
        errorMessage = error.message
      }
      
      setUploadStatus({
        type: 'error',
        message: errorMessage
      })
      setExistingPerson(null)
      setPendingUpload(null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleCancelOverwrite = () => {
    setShowConfirmModal(false)
    setExistingPerson(null)
    setPendingUpload(null)
  }

  const resetForm = () => {
    setSelectedFile(null)
    setIsUploading(false)
    setShowConfirmModal(false)
    setExistingPerson(null)
    setPendingUpload(null)
    setValidationError(null)
    
    // Reset the file input element
    if (fileInputRef.current) {
      fileInputRef.current.reset()
    }
    
    // Keep uploadStatus to show success/error message
  }

  const clearAllMessages = () => {
    setUploadStatus(null)
    setValidationError(null)
  }

  return (
    <div className="xml-upload-page">
      <h2>Upload XML File</h2>
      
      <FileInput 
        ref={fileInputRef}
        onFileSelect={handleFileSelect}
        onValidationError={handleValidationError}
        disabled={isUploading}
      />
      
      <div className="upload-controls" style={{ marginTop: '20px' }}>
        <button 
          onClick={handleUpload}
          disabled={!selectedFile || isUploading || validationError}
          className="upload-button"
          style={{
            padding: '12px 24px',
            backgroundColor: (!selectedFile || isUploading || validationError) ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: (!selectedFile || isUploading || validationError) ? 'not-allowed' : 'pointer',
            fontSize: '16px',
            marginRight: '10px'
          }}
        >
          {isUploading ? 'Uploading...' : 'Upload XML'}
        </button>
        
        {(selectedFile || uploadStatus) && !isUploading && (
          <button 
            onClick={() => {
              resetForm()
              clearAllMessages()
            }}
            className="reset-button"
            style={{
              padding: '12px 24px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Clear
          </button>
        )}
      </div>

      {uploadStatus && (
        <StatusAlert 
          type={uploadStatus.type}
          message={uploadStatus.message}
          onClose={clearAllMessages}
        />
      )}

      {selectedFile && !uploadStatus && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          backgroundColor: '#f8f9fa', 
          border: '1px solid #dee2e6', 
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          <strong>Selected file:</strong> {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
        </div>
      )}

      <ConfirmationModal 
        isOpen={showConfirmModal}
        existingPerson={existingPerson}
        newPersonData={pendingUpload}
        onConfirm={handleConfirmOverwrite}
        onCancel={handleCancelOverwrite}
      />
    </div>
  )
}

export default XMLUploadPage