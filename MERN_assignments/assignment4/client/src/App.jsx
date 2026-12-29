// Assignment 4 (Frontend): FSD Notes Portal
// Allows students to search available PDF notes and download them from the Express backend.

import { useState } from 'react';

const documents = [
  'FSD-Node.pdf',
  'React-Notes.pdf',
  'JavaScript-Notes.pdf',
];

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter PDF filenames dynamically based on user input (case-insensitive)
  const filteredDocuments = documents.filter((file) =>
    file.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="page">
      <div className="portal-card">
        <header className="portal-header">
          <h1>FSD Notes Portal</h1>
          <p>Search and download Full Stack Development PDF notes.</p>
        </header>

        <div className="search-box">
          <label htmlFor="notes-search" className="sr-only">
            Search PDF notes
          </label>
          <input
            id="notes-search"
            type="text"
            placeholder="Search notes (e.g., Node, React, JavaScript)..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => setSearchTerm('')}
            >
              Clear
            </button>
          )}
        </div>

        <p className="results-info">
          Showing {filteredDocuments.length} of {documents.length} notes
        </p>

        {filteredDocuments.length > 0 ? (
          <ul className="notes-list">
            {filteredDocuments.map((file) => {
              const downloadUrl = `http://localhost:5000/files/${encodeURIComponent(file)}`;

              return (
                <li key={file} className="note-item">
                  <div className="note-info">
                    <span className="pdf-badge">PDF</span>
                    <span className="note-name">{file}</span>
                  </div>
                  <a
                    href={downloadUrl}
                    className="download-btn"
                    download={file}
                  >
                    Download
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="empty-state">
            No notes match &ldquo;{searchTerm}&rdquo;. Try another keyword.
          </div>
        )}
      </div>
    </div>
  );
}
