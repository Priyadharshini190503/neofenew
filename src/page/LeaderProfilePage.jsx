import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Layout from "../components/Layout";
import SignedImage from "../components/SignedImage.jsx";
import { fetchLeader } from "../services/policyApi.js";
import border from "../assets/border.png";
import mandala from "../assets/off.png";
import avard from "../assets/avard.png";
import avardmandala from "../assets/mandala.png";
import quoteIcon from "../assets/quate.png";


const LeaderProfilePage = () => {
  const { slug } = useParams();
  const [leader, setLeader] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLeader(slug)
      .then(setLeader)
      .catch((apiError) => setError(apiError.message));
  }, [slug]);

  if (error) {
    return (
    
        <main className="flex min-h-[70vh] items-center justify-center bg-[#FFFEFB] px-5 text-center">
          <div>
            <p className="font-montserrat text-sm text-[#8D2D2D]">{error}</p>
            <Link to="/" className="mt-4 inline-flex items-center gap-2 font-montserrat text-sm font-semibold text-[#AC8A38]">
              <ArrowLeft size={16} />
              Back to home
            </Link>
          </div>
        </main>
    
    );
  }

  if (!leader) {
    return (
      
        <main className="flex min-h-[70vh] items-center justify-center bg-[#FFFEFB] font-montserrat text-sm text-[#6B6577]">
          Loading profile...
        </main>
  
    );
  }

  return (
    
      <main className="bg-[#FFFEFB] text-[#231A3D]">
        <section className="relative min-h-[520px] lg:min-h-screen overflow-hidden bg-[#FFFEFB]">
  {/* Background Image */}
  <SignedImage
    source={
      leader.images?.banner?.publicId ||
      leader.images?.banner?.url ||
      leader.images?.cardFront?.publicId ||
      leader.images?.cardFront?.url
    }
    alt={leader.fullName}
    className="absolute inset-0 h-full w-full object-cover"
  />



  {/* Content */}
  <div className="relative z-10 h-full min-h-[520px] lg:min-h-screen max-w-[1280px] mx-auto ">

    {/* Quote - Top Right */}
    {leader.quote && (
      <div className="absolute top-10 right-5 md:right-10 lg:right-8 xl:-right-4 max-w-[230px] md:max-w-[250px] lg:max-w-lg xl:max-w-lg text-right">
        <p className="font-instrument text-4xl lg:text-[42px] xl:text-[64px] italic leading-tight text-white ">
           &ldquo;{leader.quote}&rdquo;
        </p>
      </div>
    )}

    {/* Name & Details - Bottom Left */}
    <div className="absolute bottom-10 pl-6 md:pl-10 xl:-left-16">
      <h1 className="font-instrument italic leading-tight text-white text-4xl lg:text-[42px] xl:text-[64px]">
        {leader.fullName}
      </h1>

      <p className="mt-3 max-w-sm font-montserrat text-sm leading-relaxed text-white/80 md:text-base">
        {leader.designation}
        <br />
        {leader.companyName}
      </p>
    </div>

  </div>
</section>

        <section className="relative mx-auto max-w-full bg-[#FFFEFB] md:py-6 text-center">
  {/* Top Decorative Border */}
  <img
    src={border}
    alt=""
    className="absolute top-0 left-0 w-full h-auto"
  />

  {/* Content */}
  <p className="mx-auto max-w-4xl px-6 pt-6 xl:pt-20 pb-16 font-montserrat text-[12px] md:text-[12px] lg:text-[16px]  xl:text-[18px] leading-relaxed text-[#2B2832] md:text-base">
    {leader.biography}
  </p>

  {/* Bottom Decorative Design */}
  <div className="relative w-full h-20">
    {/* Top Border */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-50 md:w-80 border-t border-[#BD8B0E]" />

    {/* Mandala Image */}
    <img
      src={mandala}
      alt=""
      className="absolute top-0 left-1/2 -translate-x-1/2 h-16 md:h-20 w-auto"
    />
  </div>
</section>

        <section className="relative overflow-hidden bg-[#FFFEFB] pt-2 pb-28 lg:pb-25 xl:pt-10 xl:pb-42 xl:pl-10">
  {/* Left Mandala */}
  <img
    src={avardmandala}
    alt=""
    className="
      absolute
      md:bottom-0 md:left-1/2 -left-10 md:-translate-x-1/2 w-52 
      md:left-[-40px] md:top-0 md:bottom-auto md:translate-x-0 md:w-auto
      xl:w-80
    "
    style={{
      WebkitMaskImage:
        "linear-gradient(to bottom, rgba(0,0,0,1) 70%, rgba(0,0,0,0))",
      maskImage:
        "linear-gradient(to bottom, rgba(0,0,0,1) 50%, rgba(0,0,0,0))",
    }}
  />

  {/* Right Bottom Mandala */}
  <img
    src={avardmandala}
    alt=""
    className="absolute bottom-0 -right-10 xl:bottom-6 xl:-right-8 xl:w-85 opacity-90"
  />

  <div className="relative z-10 mx-auto flex max-w-7xl flex-col md:flex-row items-center lg:gap-4 xl:gap-10 px-6">
    
    {/* Left Heading */}
    <div className="flex w-full justify-center text-center md:text-left md:justify-start  md:w-[240px] xl:w-[320px] md:min-h-[200px] lg:min-h-[370px] xl:items-center xl:pt-0 lg:pt-33 md:pt-20 md:pl-10 lg:pl-10 xl:pl-0 pt-20">
      <h2 className="font-instrument text-4xl lg:text-[42px] xl:text-[64px] italic leading-[1.15] text-[#1E1B20]">
        Lorem Ipsum
        <br />
        Dolor Amet
      </h2>
    </div>

    {/* Cards */}
    <div className="hide-scrollbar flex flex-1 gap-6 md:gap-2 lg:gap-6 mt-10 md:mt-0 w-[280px] md:w-full overflow-x-auto pb-6 md:pl-14 pl-3">
      {leader.achievements?.map((achievement, index) => (
        <article
          key={index}
          className="relative min-h-[180px] lg:min-h-[330px] xl:min-h-[370px] w-[280px] shrink-0 md:w-auto md:basis-[32%] lg:basis-[31%] bg-white px-4 xl:px-8 pt-6 lg:pt-10 pb-10 text-center shadow-[0_20px_40px_rgba(0,0,0,0.12)]"
        >
          {/* Icon */}
          <div className="mb-2 lg:mb-8 flex justify-center">
            <img src={avard} alt="" className="h-16 lg:h-24 w-auto" />
          </div>

          {/* Description */}
          <p className="font-instrument text-[12px] md:text-[12px] lg:text-[16px] xl:text-[18px] italic xl:leading-[2] text-[#6E5D2E]">
            {achievement.description}
          </p>

          {/* Gold Line */}
          <div className="absolute bottom-7 left-0 h-[2px] w-full bg-[#BD8B0E]" />
        </article>
      ))}
    </div>
  </div>
</section>

        <section className="mx-auto grid max-w-[1100px] gap-10 px-5 py-3 md:pb-40 lg:pb-50 md:grid-cols-[0.9fr_1fr] md:items-center relative overflow-hidden bg-[#FFFEFB]">
  {/* Left Image */}
  {leader.images?.quote && (
    <div className="relative mx-auto w-fit">
      <SignedImage
        source={leader.images.quote.publicId || leader.images.quote.url}
        alt={`${leader.fullName} portrait`}
        className="w-full max-w-[460px] h-[400px] md:h-[300px] lg:h-[400px] xl:h-[600px] object-cover"
      />

      {/* Bottom Mandala */}
      <img
        src={avardmandala}
        alt=""
        className="pointer-events-none absolute md:-bottom-32 md:-right-30 -right-20 -bottom-22 w-44 md:w-56 lg:w-64"
      />
    </div>
  )}

  {/* Right Content */}
 <div className="flex h-full max-w-md flex-col pt-10 md:pt-0">
  {/* Quote Icon - Top */}
  <img
    src={quoteIcon}
    alt="Quote"
    className=" w-12 lg:w-14 mb-10 md:mb-0"
  />

  {/* Content - Vertically Centered */}
  <div className="flex flex-1 flex-col justify-center">
    {/* {leader.supportLine && (
      <p className="font-montserrat text-sm leading-7 text-[#2B2832]">
        {leader.supportLine}
      </p>
    )} */}

    {leader.secondQuote && (
      <p className="font-instrument text-[12px] md:text-[12px] lg:text-[16px] xl:text-[18px] italic leading-relaxed text-[#2B2832]">
        {leader.secondQuote}
      </p>
    )}
  </div>
</div>
</section>
      </main>
    
  );
};

export default LeaderProfilePage;
