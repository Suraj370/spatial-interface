"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis } from "lenis/react";
import { type RefObject, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

// Types
interface AnimationRefs {
  heroContent: RefObject<HTMLDivElement | null>;
  heroImg: RefObject<HTMLDivElement | null>;
  heroImgElement: RefObject<HTMLImageElement | null>;
  heroMask: RefObject<HTMLDivElement | null>;
  heroGridOverlay: RefObject<HTMLDivElement | null>;
  marker1: RefObject<HTMLDivElement | null>;
  marker2: RefObject<HTMLDivElement | null>;
  progressBar: RefObject<HTMLDivElement | null>;
}

interface AnimationDimensions {
  heroContentHeight: number;
  viewportHeight: number;
  heroContentMoveDistance: number;
  heroImgHeight: number;
  heroImgDistance: number;
}

// Easing function
const ease = (x: number): number => x * x * (3 - 2 * x);

// Animation calculation functions
const calculateHeroImgProgress = (progress: number): number => {
  if (progress <= 0.45) {
    return ease(progress / 0.45) * 0.65;
  } else if (progress <= 0.75) {
    return 0.65;
  } else {
    return 0.65 + ease((progress - 0.75) / 0.25) * 0.35;
  }
};

const calculateMaskAndImageEffects = (progress: number) => {
  let heroMaskScale: number;
  let heroImgSaturation: number;
  let heroImgOverlayOpacity: number;

  if (progress <= 0.4) {
    heroMaskScale = 2.5;
    heroImgSaturation = 1;
    heroImgOverlayOpacity = 0.35;
  } else if (progress <= 0.5) {
    const phaseProgress = ease((progress - 0.4) / 0.1);
    heroMaskScale = 2.5 - phaseProgress * 1.5;
    heroImgSaturation = 1 - phaseProgress;
    heroImgOverlayOpacity = 0.35 + phaseProgress * 0.35;
  } else if (progress <= 0.75) {
    heroMaskScale = 1;
    heroImgSaturation = 0;
    heroImgOverlayOpacity = 0.7;
  } else if (progress <= 0.85) {
    const phaseProgress = ease((progress - 0.75) / 0.1);
    heroMaskScale = 1 + phaseProgress * 1.5;
    heroImgSaturation = phaseProgress;
    heroImgOverlayOpacity = 0.7 - phaseProgress * 0.35;
  } else {
    heroMaskScale = 2.5;
    heroImgSaturation = 1;
    heroImgOverlayOpacity = 0.35;
  }

  return { heroMaskScale, heroImgSaturation, heroImgOverlayOpacity };
};

const calculateGridOpacity = (progress: number): number => {
  if (progress <= 0.475) {
    return 0;
  } else if (progress <= 0.5) {
    return ease((progress - 0.475) / 0.025);
  } else if (progress <= 0.75) {
    return 1;
  } else if (progress <= 0.775) {
    return 1 - ease((progress - 0.75) / 0.025);
  } else {
    return 0;
  }
};

const calculateMarker1Opacity = (progress: number): number => {
  if (progress <= 0.5) {
    return 0;
  } else if (progress <= 0.525) {
    return ease((progress - 0.5) / 0.025);
  } else if (progress <= 0.7) {
    return 1;
  } else if (progress <= 0.75) {
    return 1 - ease((progress - 0.7) / 0.05);
  } else {
    return 0;
  }
};

const calculateMarker2Opacity = (progress: number): number => {
  if (progress <= 0.55) {
    return 0;
  } else if (progress <= 0.575) {
    return ease((progress - 0.55) / 0.025);
  } else if (progress <= 0.7) {
    return 1;
  } else if (progress <= 0.75) {
    return 1 - ease((progress - 0.7) / 0.05);
  } else {
    return 0;
  }
};

// Content data
const heroContentBlocks = [
  {
    title: "Location Framework",
    description: null,
    isH1: true,
  },
  {
    title: "Coordinate Mapping",
    description:
      "Terrain data is interpreted through directional vectors. Movement responds to relative position rather than absolute distance.",
    isH1: false,
  },
  {
    title: "Active Locations",
    description:
      "Key points are indexed within the field. Each location functions as a reference for spatial alignment and transition logic.",
    isH1: false,
  },
  {
    title: "Spatial Center",
    description:
      "The system converges towards a balanced focal region. Motion decelerates as positional variance reaches equilibrium.",
    isH1: false,
  },
] as const;

export default function Home() {
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLDivElement>(null);
  const heroImgElementRef = useRef<HTMLImageElement>(null);
  const heroMaskRef = useRef<HTMLDivElement>(null);
  const heroGridOverlayRef = useRef<HTMLDivElement>(null);
  const marker1Ref = useRef<HTMLDivElement>(null);
  const marker2Ref = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Get all elements
      const refs: AnimationRefs = {
        heroContent: heroContentRef,
        heroImg: heroImgRef,
        heroImgElement: heroImgElementRef,
        heroMask: heroMaskRef,
        heroGridOverlay: heroGridOverlayRef,
        marker1: marker1Ref,
        marker2: marker2Ref,
        progressBar: progressBarRef,
      };

      // Validate refs
      if (
        !refs.heroContent.current ||
        !refs.heroImg.current ||
        !refs.heroImgElement.current ||
        !refs.heroMask.current ||
        !refs.heroGridOverlay.current ||
        !refs.marker1.current ||
        !refs.marker2.current ||
        !refs.progressBar.current
      ) {
        console.error("Required refs not found");
        return;
      }

      // Calculate dimensions
      const dimensions: AnimationDimensions = {
        heroContentHeight: refs.heroContent.current.offsetHeight,
        viewportHeight: window.innerHeight,
        heroContentMoveDistance:
          refs.heroContent.current.offsetHeight - window.innerHeight,
        heroImgHeight: refs.heroImg.current.offsetHeight,
        heroImgDistance: refs.heroImg.current.offsetHeight - window.innerHeight,
      };

      // Create ScrollTrigger
      ScrollTrigger.create({
        trigger: ".hero",
        start: "top top",
        end: `+=${window.innerHeight * 4}px`,
        pin: true,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;

          // Update progress bar
          gsap.set(refs.progressBar.current, {
            "--progress": progress,
          });

          // Update hero content position
          gsap.set(refs.heroContent.current, {
            y: -progress * dimensions.heroContentMoveDistance,
          });

          // Update hero image position
          const heroImgProgress = calculateHeroImgProgress(progress);
          gsap.set(refs.heroImg.current, {
            y: heroImgProgress * dimensions.heroImgDistance,
          });

          // Update mask scale and image effects
          const { heroMaskScale, heroImgSaturation, heroImgOverlayOpacity } =
            calculateMaskAndImageEffects(progress);

          gsap.set(refs.heroMask.current, {
            scale: heroMaskScale,
          });

          gsap.set(refs.heroImgElement.current, {
            filter: `saturate(${heroImgSaturation})`,
          });

          gsap.set(refs.heroImg.current, {
            "--overlay-opacity": heroImgOverlayOpacity,
          });

          // Update grid overlay opacity
          const heroGridOpacity = calculateGridOpacity(progress);
          gsap.set(refs.heroGridOverlay.current, {
            opacity: heroGridOpacity,
          });

          // Update marker opacities
          const marker1Opacity = calculateMarker1Opacity(progress);
          gsap.set(refs.marker1.current, { opacity: marker1Opacity });

          const marker2Opacity = calculateMarker2Opacity(progress);
          gsap.set(refs.marker2.current, { opacity: marker2Opacity });
        },
      });
    },
    { scope: containerRef }
  );

  return (
    <>
      <ReactLenis root />
      <div className="container" ref={containerRef}>
        <section className="hero">
          {/* Hero Image */}
          <div className="hero-img" ref={heroImgRef}>
            <img ref={heroImgElementRef} src="/hero-img.jpg" alt="Hero" />
          </div>

          {/* Mask */}
          <div className="hero-mask" ref={heroMaskRef} />

          {/* Grid Overlay */}
          <div className="hero-grid-overlay" ref={heroGridOverlayRef}>
            <img src="/overlay.svg" alt="Grid overlay" />
          </div>

          {/* Markers */}
          <div className="marker marker-1" ref={marker1Ref}>
            <span className="marker-icon" />
            <p className="marker-label">Anchor Field</p>
          </div>

          <div className="marker marker-2" ref={marker2Ref}>
            <span className="marker-icon" />
            <p className="marker-label">Drift Field</p>
          </div>

          {/* Hero Content */}
          <div className="hero-content" ref={heroContentRef}>
            {heroContentBlocks.map((block, index) => (
              <div key={index} className="hero-content-block">
                <div className="hero-content-copy">
                  {block.isH1 ? (
                    <h1>{block.title}</h1>
                  ) : (
                    <>
                      <h2>{block.title}</h2>
                      {block.description && <p>{block.description}</p>}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Progress Bar */}
          <div className="hero-scroll-progress-bar" ref={progressBarRef} />
        </section>

        {/* Outro */}
        <section className="outro">
          <p>The system has reached its final spatial state</p>
        </section>
      </div>
    </>
  );
}
