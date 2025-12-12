// StatusAlert component for success/error notifications

const StatusAlert = ({ type, message, onClose }) => {
  const getAlertStyle = () => {
    const baseStyle = {
      padding: '15px',
      margin: '20px 0',
      borderRadius: '4px',
      position: 'relative',
      border: '1px solid'
    }

    switch (type) {
      case 'success':
        return {
          ...baseStyle,
          backgroundColor: '#d4edda',
          borderColor: '#c3e6cb',
          color: '#155724'
        }
      case 'error':
        return {
          ...baseStyle,
          backgroundColor: '#f8d7da',
          borderColor: '#f5c6cb',
          color: '#721c24'
        }
      case 'info':
        return {
          ...baseStyle,
          backgroundColor: '#d1ecf1',
          borderColor: '#bee5eb',
          color: '#0c5460'
        }
      default:
        return baseStyle
    }
  }

  return (
    <div style={getAlertStyle()}>
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '10px',
            right: '15px',
            background: 'none',
            border: 'none',
            fontSize: '18px',
            cursor: 'pointer',
            padding: '0',
            color: 'inherit'
          }}
        >
          ×
        </button>
      )}
    </div>
  )
}

export default StatusAlert