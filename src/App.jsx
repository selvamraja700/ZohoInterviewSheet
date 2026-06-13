import React, { useState } from 'react';
import { TrackingProvider } from './context/TrackingContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { QuestionsView } from './pages/QuestionsView';
import { Analytics } from './pages/Analytics';
import { RevisionDash } from './pages/RevisionDash';
import { QuestionPopup } from './components/QuestionPopup';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('unsolved');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [platform, setPlatform] = useState('all');

  return (
    <div className="app-container">
      <Navbar currentPage={currentPage} setPage={setCurrentPage} selectedPlatform={platform} setSelectedPlatform={setPlatform} />
      <div className="scroll-area" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        {currentPage === 'unsolved' && <QuestionsView filterType="unsolved" onQuestionClick={setSelectedQuestion} platform={platform} setPlatform={setPlatform} />}
        {currentPage === 'all' && <QuestionsView filterType="all" onQuestionClick={setSelectedQuestion} platform={platform} setPlatform={setPlatform} />}
        {currentPage === 'completed' && <QuestionsView filterType="completed" onQuestionClick={setSelectedQuestion} platform={platform} setPlatform={setPlatform} />}
        {currentPage === 'bookmarks' && <QuestionsView filterType="bookmarks" onQuestionClick={setSelectedQuestion} platform={platform} setPlatform={setPlatform} />}
        {currentPage === 'revision' && <RevisionDash onQuestionClick={setSelectedQuestion} platform={platform} />}
        {currentPage === 'analytics' && <Analytics />}
      </div>
      {selectedQuestion && (
        <QuestionPopup question={selectedQuestion} onClose={() => setSelectedQuestion(null)} />
      )}
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <TrackingProvider>
        <AppContent />
      </TrackingProvider>
    </ToastProvider>
  );
}

export default App;
