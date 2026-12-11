import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { StoryNav } from '../components/story/StoryNav';
import { Scene01Hero } from '../components/story/Scene01Hero';
import { Scene02Problem } from '../components/story/Scene02Problem';
import { Scene03Realization } from '../components/story/Scene03Realization';
import { Scene04Infrastructure } from '../components/story/Scene04Infrastructure';
import { Scene05InteractiveDemo } from '../components/story/Scene05InteractiveDemo';
import { Scene06Developers } from '../components/story/Scene06Developers';
import { Scene07Possibilities } from '../components/story/Scene07Possibilities';
import { Scene08Ecosystem } from '../components/story/Scene08Ecosystem';
import { Scene09Closing } from '../components/story/Scene09Closing';

export function LandingPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#202124] selection:bg-[#1A73E8]/15 selection:text-[#202124]">
        <StoryNav />
        <main>
          <Scene01Hero />
          <Scene06Developers />
          <Scene03Realization />
          <Scene04Infrastructure />
          <Scene05InteractiveDemo />
          <Scene02Problem />
          <Scene07Possibilities />
          <Scene08Ecosystem />
          <Scene09Closing />
        </main>
      </div>
    </MotionConfig>
  );
}
