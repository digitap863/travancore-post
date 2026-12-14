import AboutSection from "@/components/client/aboutus/AboutSection";
import HeroSection from "@/components/client/aboutus/HeroSection";
import MissionVisionSection from "@/components/client/aboutus/MissionVisionSection";
import TeamSection from "@/components/client/aboutus/TeamSection";
import Footer from "@/components/client/Footer";

const page = () => {
    return (
        <>
            <AboutSection />
            <MissionVisionSection />
            <TeamSection />
        </>
    )
}

export default page;