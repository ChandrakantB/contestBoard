import React from 'react'
import Header from './components/Header'
import ContestList from './components/ContestList'

function App() {
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      {/* <Header /> */}
      <main className="container mx-auto px-4 py-6">
        <ContestList />
      </main>
    </div>
  )
}

export default App
