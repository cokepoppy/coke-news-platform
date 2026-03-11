import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Trends } from './components/Trends';
import { TopicSelection } from './components/TopicSelection';
import { ArticleDrafting } from './components/ArticleDrafting';
import { Calendar } from './components/Calendar';
import { Publishing } from './components/Publishing';
import { Interaction } from './components/Interaction';
import { History } from './components/History';
import { Settings } from './components/Settings';
import { OneClickModal } from './components/OneClickModal';
import { KnowledgeBase } from './components/KnowledgeBase';
import type { AutomationRun } from './services/automation';

export type Tab = 'dashboard' | 'trends' | 'topics' | 'drafting' | 'calendar' | 'publishing' | 'interaction' | 'knowledge' | 'history' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [draftContent, setDraftContent] = useState<string | null>(null);
  const [showOneClick, setShowOneClick] = useState(false);
  const [latestRun, setLatestRun] = useState<AutomationRun | null>(null);

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOneClick={() => setShowOneClick(true)}
      />
      <main className="flex-1 overflow-y-auto p-8">
        {activeTab === 'dashboard' && (
          <Dashboard />
        )}
        {activeTab === 'trends' && (
          <Trends />
        )}
        {activeTab === 'topics' && (
          <TopicSelection 
            onSelectTopic={(topic) => {
              setSelectedTopic(topic);
              setActiveTab('drafting');
            }} 
          />
        )}
        {activeTab === 'drafting' && (
          <ArticleDrafting 
            topic={selectedTopic} 
            onDraftComplete={(content) => {
              setDraftContent(content);
              setActiveTab('publishing');
            }}
          />
        )}
        {activeTab === 'calendar' && (
          <Calendar />
        )}
        {activeTab === 'publishing' && (
          <Publishing draftContent={draftContent} automationRun={latestRun} />
        )}
        {activeTab === 'interaction' && (
          <Interaction />
        )}
        {activeTab === 'knowledge' && (
          <KnowledgeBase />
        )}
        {activeTab === 'history' && (
          <History />
        )}
        {activeTab === 'settings' && (
          <Settings />
        )}
      </main>

      {showOneClick && (
        <OneClickModal
          onClose={() => setShowOneClick(false)}
          onComplete={(run) => {
            setLatestRun(run);
            setSelectedTopic(run.generatedTitle || run.selectedTitle);
            setDraftContent(run.markdownContent);
          }}
        />
      )}
    </div>
  );
}
