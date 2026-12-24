import { type FunctionalComponent } from "preact";

import { Competences } from "./Competences";
import { ExperienceTimeline } from "./ExperienceTimeline";
import { HeroSection } from "./HeroSection";
import { LatestWriting } from "./LatestWriting";
import { MoreInfo } from "./MoreInfo";

const HomePage: FunctionalComponent = () => (
  <>
    <HeroSection />
    <ExperienceTimeline />
    <Competences />
    <LatestWriting />
    <MoreInfo />
  </>
);

export default HomePage;
