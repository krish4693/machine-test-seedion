// ConfirmationModal component for overwrite confirmation

const ConfirmationModal = ({ isOpen, existingPerson, newPersonData, onConfirm, onCancel }) => {
  if (!isOpen) return null

  return (
    <div className="modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div className="modal-content" style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        maxWidth: '600px',
        width: '90%',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h3>Record Already Exists</h3>
        <p>A person with similar information already exists in the database.</p>
        
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
          {existingPerson && (
            <div style={{ flex: 1, padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px', border: '1px solid #dee2e6' }}>
              <strong>Existing Record:</strong>
              <p><strong>Name:</strong> {existingPerson.name} {existingPerson.lname}</p>
              <p><strong>Gender:</strong> {existingPerson.gender}</p>
              {existingPerson.email && <p><strong>Email:</strong> {existingPerson.email}</p>}
              {existingPerson.ifid && <p><strong>IFId:</strong> {existingPerson.ifid}</p>}
              {existingPerson.date_of_birth && <p><strong>Birth Date:</strong> {new Date(existingPerson.date_of_birth).toLocaleDateString()}</p>}
            </div>
          )}
          
          {newPersonData && (
            <div style={{ flex: 1, padding: '15px', backgroundColor: '#e8f5e8', borderRadius: '4px', border: '1px solid #c3e6cb' }}>
              <strong>New Data from XML:</strong>
              <p><strong>Name:</strong> {newPersonData.name} {newPersonData.lname}</p>
              <p><strong>Gender:</strong> {newPersonData.gender}</p>
              {newPersonData.email && <p><strong>Email:</strong> {newPersonData.email}</p>}
              {newPersonData.ifid && <p><strong>IFId:</strong> {newPersonData.ifid}</p>}
              {newPersonData.date_of_birth && <p><strong>Birth Date:</strong> {new Date(newPersonData.date_of_birth).toLocaleDateString()}</p>}
            </div>
          )}
        </div>
        
        <p><strong>Do you want to rewrite the existing record?</strong></p>
        
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
          <button 
            onClick={onConfirm}
            style={{ 
              backgroundColor: '#dc3545', 
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Yes → Rewrite
          </button>
          <button 
            onClick={onCancel}
            style={{ 
              backgroundColor: '#6c757d', 
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            No → Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal