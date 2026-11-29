import { useEffect } from "react";
import Hero from "../components/Hero";
import Skills from "../components/Skills";
import Experience from "../components/Experience";
import Education from "../components/Education";
import ScholasticAchievements from "../components/ScholasticAchievements";
import GitHubContributions from "../components/GitHubContributions";
import Reading from "../components/Reading";
import FeaturedProjects from "../components/FeaturedProjects";
import Inertial from "../components/Inertial";
import VisitorCounter from "../components/VisitorCounter";

function Home() {
  // Deep links like /#skills or /#education need a manual scroll: the target
  // section only exists after React has rendered the page.
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!id) return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="home">
      <Hero />
      <Experience />
      <FeaturedProjects />
      <Skills />
      <Education />
      <ScholasticAchievements />
      <GitHubContributions />
      <Reading />

      <VisitorCounter />
    </div>
  );
}

export default Home;
