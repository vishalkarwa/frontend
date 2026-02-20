import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'

const DRUGS = [
  { name: 'CODEINE', gene: 'CYP2D6' },
  { name: 'CLOPIDOGREL', gene: 'CYP2C19' },
  { name: 'WARFARIN', gene: 'CYP2C9' },
  { name: 'SIMVASTATIN', gene: 'SLCO1B1' },
  { name: 'AZATHIOPRINE', gene: 'TPMT' },
  { name: 'FLUOROURACIL', gene: 'DPYD' }
]

function Home() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [selectedDrugs, setSelectedDrugs] = useState([])
  const [patientId, setPatientId] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isLoaded, setIsLoaded] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setMousePos({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2
        })
      }
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
      setError('')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/vcf': ['.vcf'], 'text/plain': ['.vcf'] },
    maxSize: 5 * 1024 * 1024,
    multiple: false
  })

  const toggleDrug = (drugName) => {
    setSelectedDrugs(prev => 
      prev.includes(drugName)
        ? prev.filter(d => d !== drugName)
        : [...prev, drugName]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!file) {
      setError('Please upload a VCF file')
      return
    }

    if (selectedDrugs.length === 0) {
      setError('Please select at least one drug')
      return
    }

    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('drugs', selectedDrugs.join(','))
      if (patientId) {
        formData.append('patient_id', patientId)
      }

      const response = await fetch('http://localhost:8000/api/analyze', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Analysis failed')
      }

      const result = await response.json()
      navigate('/results', { state: { result, source: 'backend' } })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #cbd5e1 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }} />
      </div>

      {/* Floating orbs */}
      <div 
        className="absolute top-20 -left-20 w-96 h-96 rounded-full opacity-20 pointer-events-none transition-all duration-700"
        style={{
          background: 'radial-gradient(circle, rgba(15, 23, 42, 0.1) 0%, transparent 70%)',
          transform: `translate(${mousePos.x * -30}px, ${mousePos.y * -30}px)`
        }}
      />
      <div 
        className="absolute bottom-20 -right-20 w-80 h-80 rounded-full opacity-15 pointer-events-none transition-all duration-700"
        style={{
          background: 'radial-gradient(circle, rgba(71, 85, 105, 0.1) 0%, transparent 70%)',
          transform: `translate(${mousePos.x * 25}px, ${mousePos.y * 25}px)`
        }}
      />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setShowUpload(false)}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center transform group-hover:scale-105 transition-transform duration-300 shadow-lg shadow-green-500/25">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">PharmaGuard</span>
        </div>
        <div className="flex items-center gap-8">
          <a href="#" onClick={() => setShowUpload(false)} className="text-sm text-slate-600 hover:text-slate-800 transition-all duration-300 relative group">
            Home
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-slate-800 transition-all duration-300 group-hover:w-full"></span>
          </a>
          <a href="/about" className="text-sm text-slate-600 hover:text-slate-800 transition-all duration-300 relative group">
            About
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-slate-800 transition-all duration-300 group-hover:w-full"></span>
          </a>
          <a href="/faq" className="text-sm text-slate-600 hover:text-slate-800 transition-all duration-300 relative group">
            FAQ
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-slate-800 transition-all duration-300 group-hover:w-full"></span>
          </a>
        </div>
      </nav>

      {!showUpload ? (
        /* LANDING PAGE */
        <div className="relative z-10 max-w-6xl mx-auto px-8 py-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[70vh]">
            {/* Left - Content */}
            <div className={`transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="inline-block px-4 py-1.5 bg-slate-100 border border-slate-200 rounded-full mb-6">
                <span className="text-xs font-medium text-slate-600">AI-Powered Pharmacogenomics</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Precision Medicine
                <span className="block text-slate-600">Powered by AI</span>
              </h1>
              
              <p className="text-slate-600 text-lg mb-8 max-w-lg">
                Analyze genetic data to predict drug responses. Reduce adverse reactions. Make smarter decisions.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <button
                  onClick={() => setShowUpload(true)}
                  className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 hover:-translate-y-1 active:translate-y-0 transition-all duration-300"
                >
                  Start Analysis
                </button>
                <button
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-300"
                >
                  Learn More
                </button>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white"></div>
                  ))}
                </div>
                <p className="text-sm text-slate-500">Trusted by researchers</p>
              </div>
            </div>

            {/* Right - DNA Visual */}
            <div 
              className={`relative transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}
              style={{ transform: `translate(${mousePos.x * -15}px, ${mousePos.y * -15}px)` }}
            >
              <div className="relative w-full aspect-square max-w-md mx-auto">
                {/* Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-200 via-slate-100 to-amber-100 rounded-3xl blur-2xl" />
                
                {/* Main Card */}
                <div className="relative bg-white rounded-3xl border border-slate-200 p-8 shadow-xl">
                  {/* DNA Helix */}
                  <svg viewBox="0 0 200 300" className="w-full h-full">
                    <defs>
                      <linearGradient id="dnaGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#475569" />
                        <stop offset="50%" stopColor="#64748b" />
                        <stop offset="100%" stopColor="#475569" />
                      </linearGradient>
                    </defs>
                    
                    <g className="animate-pulse">
                      <path 
                        d="M 70 0 Q 50 40 70 80 Q 90 120 70 160 Q 50 200 70 240 Q 90 280 70 300" 
                        stroke="url(#dnaGrad2)" 
                        strokeWidth="2" 
                        fill="none"
                        className="opacity-50"
                      />
                      <path 
                        d="M 130 0 Q 150 40 130 80 Q 110 120 130 160 Q 150 200 130 240 Q 110 280 130 300" 
                        stroke="url(#dnaGrad2)" 
                        strokeWidth="2" 
                        fill="none"
                        className="opacity-50"
                      />
                      
                      {[0,1,2,3,4,5].map(i => (
                        <g key={i}>
                          <line 
                            x1={75 + Math.sin(i * Math.PI / 3) * 25} 
                            y1={i * 50 + 25} 
                            x2={125 - Math.sin(i * Math.PI / 3) * 25} 
                            y2={i * 50 + 25} 
                            stroke="#cbd5e1" 
                            strokeWidth="1"
                          />
                          <circle cx={75 + Math.sin(i * Math.PI / 3) * 25} cy={i * 50 + 25} r="3" fill="#475569" />
                          <circle cx={125 - Math.sin(i * Math.PI / 3) * 25} cy={i * 50 + 25} r="3" fill="#64748b" />
                        </g>
                      ))}
                    </g>
                  </svg>

                  {/* Floating badges */}
                  <div className="absolute -top-3 -right-3 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-md transform hover:scale-105 transition-transform duration-300">
                    <span className="text-xs font-mono text-slate-600">VCF</span>
                  </div>
                  <div className="absolute top-1/3 -left-4 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-md transform hover:scale-105 transition-transform duration-300">
                    <span className="text-xs font-mono text-slate-600">CPIC</span>
                  </div>
                  <div className="absolute bottom-1/3 -right-3 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-md transform hover:scale-105 transition-transform duration-300">
                    <span className="text-xs font-mono text-slate-600">AI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div id="how-it-works" className="mt-24">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">How It Works</h2>
              <p className="text-slate-500">Three simple steps</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: '1', title: 'Upload VCF', desc: 'Drop your VCF file' },
                { icon: '2', title: 'AI Analysis', desc: 'We analyze variants' },
                { icon: '3', title: 'Get Results', desc: 'Risk predictions' }
              ].map((step, i) => (
                <div key={i} className="group bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-bold mb-4 group-hover:scale-110 group-hover:shadow-lg shadow-green-500/25 transition-all duration-300">
                    {step.icon}
                  </div>
                  <h3 className="text-slate-800 font-semibold mb-1">{step.title}</h3>
                  <p className="text-slate-500 text-sm">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* UPLOAD PAGE */
        <div className="relative z-10 max-w-5xl mx-auto px-8 py-8">
          <button
            onClick={() => setShowUpload(false)}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors mb-8"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </button>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Left Panel */}
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-800 mb-6">Upload VCF File</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">VCF File</label>
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                      isDragActive
                        ? 'border-green-500 bg-green-50'
                        : file
                          ? 'border-green-400 bg-green-50'
                          : 'border-slate-200 hover:border-green-300 hover:bg-green-50/50'
                    }`}
                  >
                    <input {...getInputProps()} />
                    {file ? (
                      <div>
                        <svg className="w-10 h-10 mx-auto text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-slate-800 font-medium">{file.name}</p>
                        <p className="text-slate-500 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setFile(null); }}
                          className="mt-4 text-sm text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div>
                        <svg className="w-10 h-10 mx-auto text-slate-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-slate-600">
                          {isDragActive ? 'Drop here' : 'Drag & drop or click'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Select Drug</label>
                  <div className="grid grid-cols-2 gap-3">
                    {DRUGS.map(drug => (
                      <button
                        key={drug.name}
                        type="button"
                        onClick={() => toggleDrug(drug.name)}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
                          selectedDrugs.includes(drug.name)
                            ? 'border-green-400 bg-green-50 text-green-700'
                            : 'border-slate-200 text-slate-600 hover:border-green-300 hover:bg-green-50/50'
                        }`}
                      >
                        {drug.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Patient ID</label>
                  <input
                    type="text"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
                  />
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing...
                    </>
                  ) : 'Analyze'}
                </button>
              </form>
            </div>

            {/* Right Panel */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-800 mb-4">Supported Genes</h3>
                <div className="space-y-2">
                  {DRUGS.map(drug => (
                    <div key={drug.name} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                      <span className="font-mono text-sm text-slate-700">{drug.gene}</span>
                      <span className="text-sm text-slate-500">{drug.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-800 mb-4">Phenotypes</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">PM</span>
                    <span className="text-slate-600">Poor Metabolizer</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs font-medium">IM</span>
                    <span className="text-slate-600">Intermediate</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">NM</span>
                    <span className="text-slate-600">Normal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 py-6 text-center bg-white">
        <p className="text-slate-500 text-sm">© 2026 PharmaGuard • Precision Medicine</p>
      </footer>
    </div>
  )
}

export default Home
