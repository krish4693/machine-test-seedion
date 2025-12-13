// FileInput component for XML file selection
import { useRef, useImperativeHandle, forwardRef } from 'react'

const FileInput = forwardRef(({ onFileSelect, disabled, accept = ".xml,.json,.txt,.png", onValidationError }, ref) => {
  const fileInputRef = useRef(null)

  // Expose reset method to parent component
  useImperativeHandle(ref, () => ({
    reset: () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }))

  const validateFile = (file) => {
    // Check file type
    if (!file.name.toLowerCase().endsWith('.xml')) {
      return 'Please select a valid XML file (.xml extension required)'
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024 // 10MB in bytes
    if (file.size > maxSize) {
      return 'File size must be less than 10MB'
    }

    // Check if file is empty
    if (file.size === 0) {
      return 'Please select a non-empty file'
    }

    return null // No validation errors
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      const validationError = validateFile(file)
      if (validationError) {
        // Clear the input
        event.target.value = ''
        // Notify parent of validation error
        if (onValidationError) {
          onValidationError(validationError)
        }
        return
      }
      onFileSelect(file)
    } else {
      // File was cleared
      onFileSelect(null)
    }
  }

  return (
    <div className="file-input-container">
      <label htmlFor="xml-file-input" style={{ display: 'block', marginBottom: '10px' }}>
        Select XML File:
      </label>
      <input
        ref={fileInputRef}
        id="xml-file-input"
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={disabled}
        style={{
          padding: '10px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          width: '100%',
          maxWidth: '400px'
        }}
      />
      <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
        Accepted formats: XML files only (max 10MB)
      </div>
    </div>
  )
})

export default FileInput