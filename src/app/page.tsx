'use client';

import React, { useState } from 'react';
import Header from '@/components/landing/Header';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import TopicSelection from '@/components/landing/TopicSelection';
import Resources from '@/components/landing/Resources';
import Footer from '@/components/landing/Footer';
import DebateArena from '@/components/debate/DebateArena';

export default function Home() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const handleSelectTopic = (topic: string) => {
    setSelectedTopic(topic);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEndDebate = () => {
    setSelectedTopic(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {selectedTopic ? (
          <DebateArena topic={selectedTopic} onEndDebate={handleEndDebate} />
        ) : (
          <>
            <Hero />
            <Features />
            <TopicSelection onSelectTopic={handleSelectTopic} />
            <Resources />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
