import ContactSection from "@/components/client/contact/ContactSection";
import GetConnectedForm from "@/components/client/contact/GetConnectedForm";

export const metadata = {
    title: "Contact Us – Travancore Post",
    description: "Contact Travancore Post – News 24×7: head office, customer support, news desk and advertising.",
};

export default function Page() {
    return (
        <>
            <ContactSection />
            <GetConnectedForm />
        </>
    );
}