import FlightSearchForm from "@/components/FlightSearchForm";
import FlightTestimonials from "@/components/FlightTestimonials";
import AirlinePartners from "@/components/AirlinePartners";

export const metadata = {
  title: "Tìm vé máy bay - Mixivivu",
  description: "Đặt vé máy bay giá rẻ cùng Mixivivu",
};

export default function FlightPage() {
  return (
    <>
      <FlightSearchForm />
      <FlightTestimonials />
      <AirlinePartners />
    </>
  );
}
