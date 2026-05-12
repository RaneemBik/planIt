import React from 'react';
import { Navbar } from '../components/Navbar';
import { LandingHero } from '../components/LandingHero';
import { HowItWorks } from '../components/HowItWorks';
import { AIFeatures } from '../components/AIFeatures';
import { Gallery } from '../components/Gallery';
import { Footer } from '../components/Footer';
export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <LandingHero />
        <HowItWorks />
        <AIFeatures />
        <Gallery />
      </main>
      <Footer />
    </div>);

};