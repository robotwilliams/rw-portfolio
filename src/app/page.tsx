import { getFeaturedProjects, getPageData } from "@/lib/markdown";
import Link from "next/link";
import VintageButton from "@/components/VintageButton";

// Force dynamic rendering to ensure admin updates are immediately visible
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Never shown. ConditionalLayout draws the desktop instead.
export default function HomePage() {
  // Load page data from markdown CMS
  const homeData = getPageData("home");

  // Get featured projects for showcase
  const featuredProjects = getFeaturedProjects();

  return (
    <div className="p-4">
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-3xl font-bold">{homeData.hero_title}</h1>
        <p className="text-lg mb-5">{homeData.hero_subtitle}</p>
        <Link href={String(homeData.cta_link)}>
          <VintageButton variant="teal">
            {homeData.cta_text}
          </VintageButton>
        </Link>
      </div>

      {/* Featured Work Section */}
      <div>
        <h2 className="text-2xl font-bold text-center">Featured Work</h2>
        <p className="text-center mb-5">
          A selection of my recent projects that showcase my skills and approach
          to creative development.
        </p>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md-grid-cols-2 gap-4">
          {featuredProjects.map((project) => (
            <div key={project.slug} className="retro-window p-4">
              <h3 className="text-lg font-bold mb-2">{project.title}</h3>
              <p className="mb-3">{project.description}</p>

              {/* Technology Tags */}
              <div className="flex flex-wrap gap-1 mb-3">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 bg-blue-600 text-white text-xs"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Project Link */}
              <Link href={`/work/${project.slug}`} className="retro-link">
                View Project →
              </Link>
            </div>
          ))}
        </div>

        {/* View All Work Button */}
        <div className="text-center mt-6">
          <Link href="/work">
            <VintageButton variant="purple">
              View All Work
            </VintageButton>
          </Link>
        </div>
      </div>

      {/* About Preview Section */}
      <div>
        <h2 className="text-2xl font-bold text-center">About Me</h2>
        <p className="mb-5 text-center">
          I&apos;m a passionate creative developer and designer with over 5
          years of experience crafting digital experiences that make a
          difference. I specialize in modern web development, UI/UX design, and
          creating solutions that bridge the gap between creativity and
          functionality.
        </p>

        {/* Skills Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <h4 className="font-bold">Web Development</h4>
            <p className="text-sm">Full-stack with modern technologies</p>
          </div>
          <div>
            <h4 className="font-bold">UI/UX Design</h4>
            <p className="text-sm">
              User-centered design that drives engagement
            </p>
          </div>
          <div>
            <h4 className="font-bold">Brand Identity</h4>
            <p className="text-sm">Creating memorable brand experiences</p>
          </div>
          <div>
            <h4 className="font-bold">Mobile Development</h4>
            <p className="text-sm">Cross-platform mobile applications</p>
          </div>
        </div>

        {/* About Link */}
        <div className="text-center">
          <Link href="/about">
            <VintageButton variant="teal">
              Learn More About Me
            </VintageButton>
          </Link>
        </div>
      </div>

      {/* Final Call-to-Action Section */}
      <div className="text-center">
        <h2 className="text-2xl font-bold">
          Ready to Start Your Project?
        </h2>
        <p className="mb-5">
          Let&apos;s work together to bring your vision to life. I&apos;m always
          excited to hear about new projects and opportunities.
        </p>
        <Link href="/contact">
          <VintageButton variant="purple">
            Get In Touch
          </VintageButton>
        </Link>
      </div>
    </div>
  );
}
