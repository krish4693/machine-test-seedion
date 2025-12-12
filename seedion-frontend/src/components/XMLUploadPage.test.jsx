import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import XMLUploadPage from './XMLUploadPage'

// Mock the API service
vi.mock('../services/api', () => ({
  uploadXML: vi.fn(),
  confirmUpdate: vi.fn()
}))

describe('XMLUploadPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    cleanup()
  })

  it('renders the upload page with file input and upload button', () => {
    render(<XMLUploadPage />)
    
    expect(screen.getByText('Upload XML File')).toBeInTheDocument()
    expect(screen.getByLabelText('Select XML File:')).toBeInTheDocument()
    expect(screen.getByText('Upload XML')).toBeInTheDocument()
    expect(screen.getByText('Accepted formats: XML files only (max 10MB)')).toBeInTheDocument()
  })

  it('enables upload button when valid XML file is selected', () => {
    render(<XMLUploadPage />)
    
    const uploadButton = screen.getByRole('button', { name: 'Upload XML' })
    expect(uploadButton).toBeDisabled()
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File(['<xml>test</xml>'], 'test.xml', { type: 'text/xml' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    expect(uploadButton).not.toBeDisabled()
    expect(screen.getByText('Selected file:')).toBeInTheDocument()
  })

  it('shows validation error for non-XML files', () => {
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File(['test content'], 'test.txt', { type: 'text/plain' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    expect(screen.getByText('Please select a valid XML file (.xml extension required)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload XML' })).toBeDisabled()
  })

  it('shows validation error for files larger than 10MB', () => {
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    // Create a file larger than 10MB
    const largeContent = 'x'.repeat(11 * 1024 * 1024) // 11MB
    const file = new File([largeContent], 'large.xml', { type: 'text/xml' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    expect(screen.getByText('File size must be less than 10MB')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload XML' })).toBeDisabled()
  })

  it('shows validation error for empty files', () => {
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File([''], 'empty.xml', { type: 'text/xml' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    expect(screen.getByText('Please select a non-empty file')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload XML' })).toBeDisabled()
  })

  it('shows loading state during upload', async () => {
    const { uploadXML } = await import('../services/api')
    uploadXML.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File(['<xml>test</xml>'], 'test.xml', { type: 'text/xml' })
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    const uploadButton = screen.getByRole('button', { name: 'Upload XML' })
    fireEvent.click(uploadButton)
    
    expect(screen.getByText('Uploading...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Uploading...' })).toBeDisabled()
  })

  it('shows clear button when file is selected', () => {
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File(['<xml>test</xml>'], 'test.xml', { type: 'text/xml' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    expect(screen.getByText('Clear')).toBeInTheDocument()
  })

  it('resets form when clear button is clicked', () => {
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File(['<xml>test</xml>'], 'test.xml', { type: 'text/xml' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    expect(screen.getByText('Selected file:')).toBeInTheDocument()
    
    const clearButton = screen.getByRole('button', { name: 'Clear' })
    fireEvent.click(clearButton)
    
    expect(screen.queryByText('Selected file:')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload XML' })).toBeDisabled()
  })

  it('resets form after successful upload', async () => {
    const { uploadXML } = await import('../services/api')
    uploadXML.mockResolvedValue({
      success: true,
      message: 'Person created successfully!'
    })
    
    render(<XMLUploadPage />)
    
    const fileInput = screen.getByLabelText('Select XML File:')
    const file = new File(['<xml>test</xml>'], 'test.xml', { type: 'text/xml' })
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    const uploadButton = screen.getByRole('button', { name: 'Upload XML' })
    fireEvent.click(uploadButton)
    
    await waitFor(() => {
      expect(screen.getByText('Person created successfully!')).toBeInTheDocument()
    })
    
    // Form should be reset
    expect(screen.queryByText('Selected file:')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upload XML' })).toBeDisabled()
  })
})