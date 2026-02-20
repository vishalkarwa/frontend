import React from 'react';

function About() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-sm font-medium">Back</span>
        </button>

        <h1 className="text-3xl font-bold text-white mb-3">About PharmaGuard</h1>
        <p className="text-gray-500 mb-12">AI-powered pharmacogenomic analysis</p>

        <div className="space-y-6">
          <section className="bg-gray-900 border border-white/10 rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-white mb-4">What is PharmaGuard?</h2>
            <p className="text-gray-400 leading-relaxed">
              PharmaGuard is an AI-powered pharmacogenomic interpretation platform. It analyzes VCF files to detect clinically relevant variants and predicts drug-specific risk categories aligned with CPIC guidelines.
            </p>
          </section>

          <section className="bg-gray-900 border border-white/10 rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-white mb-6">Key Features</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { title: 'Explainable AI', desc: 'Clear mechanism explanations' },
                { title: 'CPIC Aligned', desc: 'Clinical guidelines' },
                { title: 'VCF Support', desc: 'Standard file format' },
                { title: 'JSON Export', desc: 'Research-ready data' }
              ].map((f, i) => (
                <div key={i} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <h3 className="font-medium text-white mb-1">{f.title}</h3>
                  <p className="text-sm text-gray-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-gray-900 border border-white/10 rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-white mb-6">Supported Genes</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { gene: 'CYP2D6', drug: 'Codeine' },
                { gene: 'CYP2C19', drug: 'Clopidogrel' },
                { gene: 'CYP2C9', drug: 'Warfarin' },
                { gene: 'VKORC1', drug: 'Warfarin' },
                { gene: 'SLCO1B1', drug: 'Simvastatin' },
                { gene: 'TPMT', drug: 'Azathioprine' },
                { gene: 'DPYD', drug: 'Fluorouracil' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="font-mono text-sm text-cyan-400">{item.gene}</span>
                  <span className="text-sm text-gray-400">{item.drug}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6">
            <p className="text-amber-400 text-sm">
              For research and educational purposes. Verify results with healthcare professionals.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default About;
