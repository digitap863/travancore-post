import Footer from "@/components/client/Footer";
import Navbar from "@/components/client/Navbar";
import VideoProductionContent from "@/components/client/video-production/VideoProductionContent";
import VideoServicesSection from "@/components/client/video-production/VideoServicesSection";

export const metadata = {
    title: "Video Production – Travancore Post",
    description: "Professional video production services by Travancore Post – News 24×7.",
};

export default function Page() {
    return (
        <>
            <VideoProductionContent />
            <VideoServicesSection />
        </>
    )
}