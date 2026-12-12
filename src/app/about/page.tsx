import { getPageContent, markdownToHtml } from "@/lib/markdown";
import { Metadata } from "next";
import VintageButton from "@/components/VintageButton";
import Image from "next/image";

// Force dynamic rendering to ensure admin updates are immediately visible
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn more about Rob Williams, Frontend Maker and creative developer.",
};

// Never shown. ConditionalLayout draws the desktop instead.
export default async function AboutPage() {
  // Load page content from markdown CMS
  const content = getPageContent("about");
  const htmlContent = await markdownToHtml(content);

  return (
    <div className="min-h-screen bg-[#c0c0c0] p-4">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="bg-[#c0c0c0] border-2 border-[#dfdfdf] border-t-[#808080] border-l-[#808080] p-4">
          <div className="flex items-center gap-3 mb-5">
            <Image
              src="/images/rw-site-icon-folder-close.png"
              alt="About folder"
              width={32}
              height={32}
              className="object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold">
                About Robot Williams 🤖
              </h1>
              <p className="text-sm" style={{ color: '#2F4F4F' }}>
                Frontend Maker and creative developer
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg-grid-cols-3 gap-6">
          {/* Main Content Column */}
          <div className="lg-col-span-2">
            <div className="bg-[#c0c0c0] border-2 border-[#dfdfdf] border-t-[#808080] border-l-[#808080] p-4">
              <h2 className="text-lg font-bold">
                📄 About Me
              </h2>
              <div
                className="prose prose-sm max-w-none"
                style={
                  {
                    "--tw-prose-body": "#0077AA",
                    "--tw-prose-headings": "#000080",
                    "--tw-prose-links": "#000080",
                  } as React.CSSProperties
                }
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            {/* Profile Image */}
            <div className="bg-[#c0c0c0] border-2 border-[#dfdfdf] border-t-[#808080] border-l-[#808080] p-4">
              <h3 className="text-sm font-bold">
                🖼️ Profile
              </h3>
              <div className="bg-[#ffffff] border border-[#808080] h-48 flex items-center justify-center">
                <span className="text-[#808080] text-sm">Profile Image</span>
              </div>
            </div>

            {/* Quick Info Section */}
            <div className="bg-[#c0c0c0] border-2 border-[#dfdfdf] border-t-[#808080] border-l-[#808080] p-4">
              <h3 className="text-sm font-bold">
                ℹ️ Quick Info
              </h3>
              <div className="space-y-3">
                <div className="bg-[#ffffff] border border-[#808080] p-2">
                  <span className="text-xs text-[#808080]">Focus</span>
                  <p className="font-medium text-sm">Frontend Development</p>
                </div>
                <div className="bg-[#ffffff] border border-[#808080] p-2">
                  <span className="text-xs text-[#808080]">Specialty</span>
                  <p className="font-medium text-sm">
                    Web Design & Development
                  </p>
                </div>
                <div className="bg-[#ffffff] border border-[#808080] p-2">
                  <span className="text-xs text-[#808080]">Email</span>
                  <a
                    href="mailto:robwilliamsdeveloper@gmail.com"
                    className="font-medium text-sm text-[#000080] hover:text-[#0000ff]"
                  >
                    robwilliamsdeveloper@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Social Links Section */}
            <div className="bg-[#c0c0c0] border-2 border-[#dfdfdf] border-t-[#808080] border-l-[#808080] p-4">
              <h3 className="text-sm font-bold">
                🔗 Connect
              </h3>
              <div className="space-y-2">
                <a
                  href="https://github.com/robotwilliams"
                  className="block text-[#000080] hover:text-[#0000ff] font-medium text-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <a
                  href="https://codepen.io/robotwilliams"
                  className="block text-[#000080] hover:text-[#0000ff] font-medium text-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CodePen
                </a>
                <a
                  href="https://www.linkedin.com/pub/robert-williams/30/80b/5b0"
                  className="block text-[#000080] hover:text-[#0000ff] font-medium text-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Call-to-Action Section */}
        <div className="text-center">
          <div className="bg-[#c0c0c0] border-2 border-[#dfdfdf] border-t-[#808080] border-l-[#808080] p-6">
            <h2 className="text-lg font-bold">
              💼 Let&apos;s Work Together
            </h2>
            <p className="text-sm mb-5 max-w-2xl mx-auto" style={{ color: '#2F4F4F' }}>
              Whether you need a complete website redesign, a custom web
              application, or help improving your existing digital presence,
              I&apos;m here to help.
            </p>
            <a href="/contact">
              <VintageButton variant="teal">
                Get In Touch
              </VintageButton>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
