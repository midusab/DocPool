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
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#202124] selection:bg-[#1A73E8]/15 selection:text-[#202124]">
        <StoryNav />
        <main>
          <Scene01Hero />
          <Scene02Problem />
          <Scene03Realization />
          <Scene04Infrastructure />
          <Scene05InteractiveDemo />
          <Scene06Developers />
          <Scene07Possibilities />
          <Scene08Ecosystem />
          <Scene09Closing />
        </main>
      </div>
    </MotionConfig>
  );
}
