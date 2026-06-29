import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { MdArrowOutward } from "react-icons/md";
import SignedImage from "../../components/SignedImage.jsx";
import { fetchLeaders } from "../../services/policyApi.js";
import { getLeaderSlug } from "../../utils/leaderSlug.js"

const LeadershipSection = () => {
  const scrollerRef = useRef(null);
  const [cmsLeaders, setCmsLeaders] = useState([]);
  const [visibleCardCount, setVisibleCardCount] = useState(4);

  const visibleLeaders = cmsLeaders;
  const shouldScroll = visibleLeaders.length > visibleCardCount;

  const leaderCardClass =
    "group relative h-[390px] shrink-0 basis-full snap-start overflow-hidden rounded-md border border-transparent bg-black shadow-sm transition duration-500 hover:border-[#AC8A38] md:h-[430px] md:basis-[calc((100%_-_20px)_/_2)] lg:basis-[calc((100%_-_40px)_/_3)] xl:basis-[calc((100%_-_60px)_/_4)]";

  const scrollByCard = (direction) => {
    const scroller = scrollerRef.current;

    if (!scroller) return;

    const card = scroller.querySelector("[data-leader-card]");
    const cardWidth = card?.getBoundingClientRect().width || 280;

    scroller.scrollBy({
      left: direction * (cardWidth + 20),
      behavior: "smooth",
    });
  };

  const preloadLeaderProfileImages = (leader) => {
    const profileImageSource =
      leader.images?.banner?.publicId ||
      leader.images?.banner?.url ||
      leader.images?.cardFront?.publicId ||
      leader.images?.cardFront?.url;

    preloadSignedImage(profileImageSource).catch(() => {});
  };

  useEffect(() => {
    fetchLeaders()
      .then((data) => {
        setCmsLeaders(data || []);
      })
      .catch((err) => {
        console.error("Failed to fetch leaders:", err);
        setCmsLeaders([]);
      });
  }, []);

  useEffect(() => {
    const updateVisibleCardCount = () => {
      if (window.matchMedia("(min-width: 1280px)").matches) {
        setVisibleCardCount(4);
      } else if (window.matchMedia("(min-width: 1024px)").matches) {
        setVisibleCardCount(3);
      } else if (window.matchMedia("(min-width: 768px)").matches) {
        setVisibleCardCount(2);
      } else {
        setVisibleCardCount(1);
      }
    };

    updateVisibleCardCount();
    window.addEventListener("resize", updateVisibleCardCount);

    return () => window.removeEventListener("resize", updateVisibleCardCount);
  }, []);

  useEffect(() => {
    if (!shouldScroll) return;

    const scroller = scrollerRef.current;
    if (!scroller) return;

    const interval = window.setInterval(() => {
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;

      if (scroller.scrollLeft >= maxScroll - 8) {
        scroller.scrollTo({
          left: 0,
          behavior: "smooth",
        });
        return;
      }

      scrollByCard(1);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [shouldScroll]);

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#FFFBF0] via-white to-[#FFF1C8] px-4 pb-10 md:px-10 lg:px-16 xl:px-20">
      <div className="absolute top-0 left-0 h-40 w-full bg-gradient-to-b from-[#FFF7E3] to-transparent" />
      <div className="absolute bottom-0 left-0 h-40 w-full bg-gradient-to-t from-[#FFF8E6] to-transparent" />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <div className="text-center">
          <h2 className="font-instrument text-4xl leading-tight lg:text-[42px] xl:text-[64px]">
            Our Leadership
          </h2>

          <p className="mx-auto mt-4 max-w-[620px] font-montserrat text-[12px] leading-relaxed text-[#232323] lg:text-[16px] xl:text-[18px]">
            Guided by seasoned financial services professionals, Arvesta
            brings together credit judgement, governance discipline and
            client-first execution to deliver financing solutions with care
            and control.
          </p>
        </div>

        <div className="relative mt-12">
          {shouldScroll && (
            <div className="absolute -top-12 right-0 hidden gap-3 md:flex">
              <button
                onClick={() => scrollByCard(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#AC8A38] bg-white text-[#231A3D] transition hover:bg-[#AC8A38] hover:text-white"
              >
                <LuChevronLeft />
              </button>

              <button
                onClick={() => scrollByCard(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#AC8A38] bg-white text-[#231A3D] transition hover:bg-[#AC8A38] hover:text-white"
              >
                <LuChevronRight />
              </button>
            </div>
          )}

          <div
            ref={scrollerRef}
            className={`hide-scrollbar flex gap-5 overflow-x-auto pb-3 ${
              shouldScroll
                ? "snap-x snap-mandatory"
                : "snap-x snap-mandatory xl:justify-center"
            }`}
          >
            {visibleLeaders.length === 0 ? (
              <div className="w-full py-10 text-center text-gray-500">
                No leaders found.
              </div>
            ) : (
              visibleLeaders.map((leader) => {
                const name = leader.fullName || leader.name;
                const designation = leader.designation;

                const imageSource =
                  leader.images?.cardFront?.publicId ||
                  leader.images?.cardFront?.url;

                const hoverImageSource =
                  leader.images?.cardInner?.publicId ||
                  leader.images?.cardInner?.url;

                const profileSlug = getLeaderSlug(leader);

                const content = (
                  <>
                    {imageSource ? (
                      <SignedImage
                        source={imageSource}
                        alt={name}
                        className="absolute inset-0 block h-full w-full object-cover object-center grayscale transition duration-700 group-hover:grayscale-0"
                        loading="eager"
                        fetchPriority="high"
                        showLoadingPlaceholder={false}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gray-200">
                        No Image
                      </div>
                    )}

                    {hoverImageSource && (
                      <SignedImage
                        source={hoverImageSource}
                        alt={`${name} inner`}
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100"
                        loading="eager"
                        fetchPriority="low"
                        showLoadingPlaceholder={false}
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent opacity-45 transition duration-500 group-hover:opacity-80" />

                    <div className="absolute inset-3 border border-[#AC8A38] opacity-0 transition duration-500 group-hover:opacity-100" />

                    <div className="absolute bottom-8 left-7 right-7 translate-y-4 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <h3 className="flex items-center gap-2 font-instrument text-[30px] text-white">
                        {name}
                        <MdArrowOutward />
                      </h3>

                      <p className="mt-2 font-montserrat text-[11px] text-white/85">
                        {designation}
                      </p>
                    </div>
                  </>
                );

                return profileSlug ? (
                  <Link
                    key={leader.id || name}
                    to={`/leaders/${profileSlug}`}
                    state={{ leader }}
                    onMouseEnter={() => preloadLeaderProfileImages(leader)}
                    onFocus={() => preloadLeaderProfileImages(leader)}
                    data-leader-card
                    className={leaderCardClass}
                  >
                    {content}
                  </Link>
                ) : (
                  <article
                    key={leader.id || name}
                    data-leader-card
                    className={leaderCardClass}
                  >
                    {content}
                  </article>
                );
              })
            )}
          </div>

          {shouldScroll && (
            <div className="mt-6 flex justify-center gap-3 md:hidden">
              <button
                onClick={() => scrollByCard(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#AC8A38] bg-white"
              >
                <LuChevronLeft />
              </button>

              <button
                onClick={() => scrollByCard(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#AC8A38] bg-white"
              >
                <LuChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default LeadershipSection;
