import FinanceCard from "./FinanceCard";
 
const cards = [
  
  // {
  //   title: "Wealth-Backed Financing",
  //   text:
  //     "Solutions structured against financial assets, with appropriate safeguards and ongoing monitoring.",
  // },
{
  title: "Lending Against Financial Assets",
  text:
    "Unlock the value of your investments  with our Loan Against Securities. Access  structured financing against shares,  mutual funds, and bonds, designed with  clarity, discipline, and appropriate  safeguards.",
},
];
const [card] = cards;
 
const FinancingSection = () => {
  return (
    <section
      id="finance"
      className="relative w-full bg-white md:py-16 lg:py-24 overflow-hidden snap-start"
    >
      {/* glow */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-[#FFF7E3] to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-[#FFF8E6] to-transparent" />
 
      <div className="relative z-10 grid w-full grid-cols-1 items-center md:gap-12 px-4 md:px-10 lg:grid-cols-2 lg:pl-20 lg:pr-0">
        {/* LEFT CONTENT */}
        <div>
          <h2 className="font-instrument leading-tight text-4xl lg:text-[42px] xl:text-[64px] text-[#1c1b3a] mb-5 md:mt-0 mt-10">
 Our Products
</h2>
 
          <p className="text-gray-600  text-[12px] md:text-[12px] lg:text-[16px]  xl:text-[18px] leading-relaxed max-w-md mb-6 font-montserrat">
            Financing needs rarely arise in isolation. At Arvesta, we always
            design lending solutions with an understanding of the broader
            financial context and aligned with client goals.
          </p>
 
          
        </div>
 
        {/* RIGHT CARD */}
        <div className="relative mx-auto w-full max-w-[340px] md:max-w-none lg:w-[744px] md:mb-0 mb-10">
          <div className="mx-auto flex w-[280px] justify-center md:w-full lg:justify-start">
            <FinanceCard
              title={card.title}
              text={card.text}
              isActive
            />
          </div>
        </div>
      </div>
    </section>
  );
};
 
export default FinancingSection;
