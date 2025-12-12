// Main App component
import XMLUploadPage from './components/XMLUploadPage'
import './App.css'

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>XML Person Uploader</h1>
      </header>
      <main>
        <XMLUploadPage />
      </main>
    </div>
  )
}

export default App