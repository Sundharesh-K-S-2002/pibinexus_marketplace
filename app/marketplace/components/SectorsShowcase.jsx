"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./SectorsShowcase.css";

const SECTORS = [
  {
    name: "Technology",
    icon: "tech",
    description:
      "Discover scalable tech platforms, enterprise software leaders, and IP-rich engineering teams open to strategic buyouts and investments.",
    focus: [
      [
        "Technology platforms",
        "Cloud services and developer tools that support growing applications.",
      ],
      [
        "Enterprise software",
        "Products that help companies manage customers, finances, and operations.",
      ],
      [
        "Engineering teams",
        "Specialists with proprietary software, patents, or product expertise.",
      ],
    ],
  },
  {
    name: "FinTech",
    icon: "finance",
    description:
      "Partner with regulated payment processors, digital banking pioneers, and wealth-tech platforms scaling across global markets.",
    focus: [
      [
        "Payment processing",
        "Companies that help merchants accept payments, reconcile transactions, and settle funds.",
      ],
      [
        "Digital banking",
        "Providers of account management, customer onboarding, and banking infrastructure.",
      ],
      [
        "Wealth technology",
        "Platforms that help advisers manage portfolios and report performance to clients.",
      ],
    ],
  },
  {
    name: "Real Estate",
    icon: "buildings",
    description:
      "Access institutional commercial portfolios, logistics parks, and mixed-use developments curated for private equity and family offices.",
    focus: [
      [
        "Commercial portfolios",
        "Office and retail properties with established tenants and lease agreements.",
      ],
      [
        "Logistics parks",
        "Warehouses and distribution facilities connected to major transport routes.",
      ],
      [
        "Mixed-use developments",
        "Projects that combine homes, offices, retail, and public spaces.",
      ],
    ],
  },
  {
    name: "Renewable Energy",
    icon: "sun",
    description:
      "Invest in utility-scale solar, wind assets, and clean power developers accelerating the global energy transition.",
    focus: [
      [
        "Utility-scale solar",
        "Large photovoltaic installations and developers building grid-connected plants.",
      ],
      [
        "Wind power",
        "Wind farms and operators responsible for maintaining their turbines.",
      ],
      [
        "Project development",
        "Teams that secure land, permits, grid connections, and power purchase agreements.",
      ],
    ],
  },
  {
    name: "Logistics",
    icon: "truck",
    description:
      "Acquire 3PL freight networks, cold-chain fleets, and smart warehousing operators powering cross-border commerce.",
    focus: [
      [
        "Third-party logistics",
        "Freight forwarders and carriers that manage shipments across transport modes.",
      ],
      [
        "Cold chain",
        "Operators of refrigerated facilities and fleets for temperature-sensitive goods.",
      ],
      [
        "Smart warehouses",
        "Fulfilment businesses that use inventory software and automated sorting systems.",
      ],
    ],
  },
  {
    name: "CleanTech",
    icon: "leaf",
    description:
      "Back carbon-capture innovators, battery recycling leaders, and grid-optimization technologies.",
    focus: [
      [
        "Carbon capture",
        "Companies that separate carbon dioxide from industrial emissions for storage or reuse.",
      ],
      [
        "Battery recycling",
        "Processors that recover lithium, nickel, and other materials from used batteries.",
      ],
      [
        "Grid optimization",
        "Software providers that help utilities forecast demand and manage power storage.",
      ],
    ],
  },
  {
    name: "Robotics",
    icon: "robot",
    description:
      "Partner with autonomous warehouse robotics, surgical automation, and industrial AI hardware builders.",
    focus: [
      [
        "Warehouse robotics",
        "Mobile robots and picking systems that move goods through warehouses.",
      ],
      [
        "Surgical automation",
        "Robotic instruments and controls that assist surgeons during procedures.",
      ],
      [
        "Industrial AI hardware",
        "Machine vision cameras, sensors, and processors used in automated inspection.",
      ],
    ],
  },
  {
    name: "Semiconductors",
    icon: "chip",
    description:
      "Acquire specialized chip design houses, wafer testing labs, and precision silicon supply-chain firms.",
    focus: [
      [
        "Chip design",
        "Engineering firms developing custom processors and reusable circuit components.",
      ],
      [
        "Wafer testing",
        "Labs that check the electrical performance of individual chips before packaging.",
      ],
      [
        "Silicon supply chain",
        "Specialists in silicon purification, wafer polishing, and precision fabrication tools.",
      ],
    ],
  },
  {
    name: "Transportation",
    icon: "car",
    description:
      "Invest in commercial transit fleets, maritime shipping operators, and smart mobility networks.",
    focus: [
      [
        "Commercial transit",
        "Operators of commercial fleets, commuter routes, and intercity services.",
      ],
      [
        "Maritime shipping",
        "Shipping lines and vessel operators that connect ports and regional trade routes.",
      ],
      [
        "Smart mobility",
        "Platforms for route planning, fleet management, and integrated ticketing.",
      ],
    ],
  },
  {
    name: "Infrastructure",
    icon: "civic",
    description:
      "Partner on public-private utility projects, smart-grid upgrades, and essential civic assets.",
    focus: [
      [
        "Utility partnerships",
        "Projects that bring public agencies and private operators together to deliver water or energy services.",
      ],
      [
        "Smart grids",
        "Metering, monitoring, and automation systems for electricity distribution networks.",
      ],
      [
        "Civic assets",
        "Teams that develop and maintain transport hubs, public buildings, and other shared facilities.",
      ],
    ],
  },
  {
    name: "Defense",
    icon: "shield",
    description:
      "Connect with mission-critical defense contractors, autonomous systems, and aerospace security suppliers.",
    focus: [
      [
        "Contractors",
        "Suppliers that support government procurement, logistics, and equipment maintenance.",
      ],
      [
        "Autonomous systems",
        "Companies providing remote inspection and monitoring services for industrial sites.",
      ],
      [
        "Aerospace security",
        "Specialists in aircraft component traceability, inspection, and quality assurance.",
      ],
    ],
  },
];

const SCENES = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
  [2, 0],
  [2, 1],
  [3, 0],
  [3, 1],
  [4, 0],
  [5, 0],
  [4, 1],
];

const ART = [
  "/assets/sectors/sector-0.webp",
  "/assets/sectors/sector-1.webp",
  "/assets/sectors/sector-2.webp",
  "/assets/sectors/sector-3.webp",
  "/assets/sectors/sector-4.webp",
  "/assets/sectors/sector-5.webp",
];

const OPENING_SECTOR = "Infrastructure";
const TOTAL = SECTORS.length;
const INITIAL_ACTIVE = SECTORS.findIndex((s) => s.name === OPENING_SECTOR);

function cyclic(i) {
  return ((i % TOTAL) + TOTAL) % TOTAL;
}

function SectorIcon({ name }) {
  switch (name) {
    case "tech":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8m-4-4v4m-3-8-3-3 3-3m6 0 3 3-3 3" />
        </svg>
      );
    case "finance":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="1.5" y="4.5" width="21" height="15" rx="2.5" />
          <path d="M2 9h20M5.5 15h4M17.5 15h1" />
        </svg>
      );
    case "buildings":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M1.5 21.5h21M4 21V5l10-3v19M14 9l6 2v10M8 9h2M8 13h2M8 17h2" />
        </svg>
      );
    case "sun":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M19.4 4.6 18 6M6 18l-1.4 1.4" />
        </svg>
      );
    case "truck":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 17.5H2V5h12v12.5H8m6-9h4.5l3.5 4v5h-1.7m-6.3 0h2" />
          <circle cx="6" cy="18" r="2.2" />
          <circle cx="18.1" cy="18" r="2.2" />
        </svg>
      );
    case "leaf":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.3 18.2C.7 11.8 6.4 5.8 12.8 5c3.6-.45 6.1-1.6 7.2-2.65 1.3 8.2.2 13.7-4.1 16.2-3.1 1.7-6.9 1.8-9.6-.35ZM3 22l11.4-11.5" />
        </svg>
      );
    case "robot":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="6.5" width="17" height="13.8" rx="4" />
          <path d="M12 6V3H9m-8 9v3m22-3v3m-14.6-3.9V13m7.2-1.9V13M10 16.6h4" />
        </svg>
      );
    case "chip":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4.5" y="4.5" width="15" height="15" rx="3" />
          <rect x="8.5" y="8.5" width="7" height="7" rx="1" />
          <path d="M8 1.5V4m4-2.5V4m4-2.5V4M8 20v2.5M12 20v2.5M16 20v2.5M1.5 8H4m-2.5 4H4m-2.5 4H4M20 8h2.5M20 12h2.5M20 16h2.5" />
        </svg>
      );
    case "car":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m4.5 10 1.7-4.3a1.7 1.7 0 0 1 1.6-1.1h8.4a1.7 1.7 0 0 1 1.6 1.1l1.7 4.3M3.5 17h17v-5.1a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2V17ZM5 17v2.5h2.5V17M16.5 17v2.5H19V17M6.4 13.5h1.5m8.2 0h1.5" />
        </svg>
      );
    case "civic":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 21h20M5 21V7l8-4v18m0-13 6 3v10" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2 3.8 5.4v6.1c0 5.1 3 8 8.2 10.5 5.2-2.5 8.2-5.4 8.2-10.5V5.4L12 2Z" />
          <path d="m8.6 11.9 2.3 2.3 4.8-5.1" />
        </svg>
      );
    case "move":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      );
    case "plus":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h16M12 4v16" />
        </svg>
      );
    default:
      return null;
  }
}

export function SectorsShowcase() {
  const topicId = useId();
  const [active, setActive] = useState(INITIAL_ACTIVE);
  const [highlighted, setHighlighted] = useState(INITIAL_ACTIVE);
  const [isSingle, setIsSingle] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [modalSector, setModalSector] = useState(null);

  const hostRef = useRef(null);
  const sectionRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const moreBtnRefs = useRef([]);
  const lastButtonRef = useRef(null);
  const lastPointerRef = useRef(null);
  const touchRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        sectionRef.current?.classList.add("ready");
      });
    });

    const observer = new ResizeObserver(() => {
      const nextSingle = host.clientWidth < 790;
      setIsSingle((prev) => (prev !== nextSingle ? nextSingle : prev));
    });
    observer.observe(host);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!modalSector || !dialog || dialog.open) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    closeBtnRef.current?.focus({ preventScroll: true });
  }, [modalSector]);

  function select(index) {
    const nextActive = cyclic(index);
    setActive(nextActive);
    setHighlighted(nextActive);
    setAnnouncement(`${SECTORS[nextActive].name}, ${nextActive + 1} of ${TOTAL}`);
  }

  function openDetails(sector, trigger) {
    lastButtonRef.current = trigger;
    setModalSector(sector);
  }

  function handleDialogClose() {
    const trigger = lastButtonRef.current;
    const target = trigger?.closest("article")?.inert
      ? nextBtnRef.current
      : trigger;
    setModalSector(null);
    target?.focus({ preventScroll: true });
  }

  return (
    <section
      ref={hostRef}
      id="sectorsSection"
      data-pibi-sectors=""
      className="pibi-sectors-host"
      aria-label="High-Growth Sectors"
      aria-roledescription="carousel"
    >
      <div ref={sectionRef} className="section">
        <div className="photos" aria-hidden="true">
          {SECTORS.map((sector, i) => {
            const [sheet, half] = SCENES[i];
            const d =
              cyclic(i - active + Math.floor(TOTAL / 2)) - Math.floor(TOTAL / 2);
            const isRoom = sheet === 5;
            const photoStyle = isRoom
              ? undefined
              : {
                  "--crop": half ? "-75%" : "-25%",
                  "--point": sheet === 4 ? "50%" : "70%",
                };

            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={sector.name}
                src={ART[sheet]}
                alt=""
                draggable={false}
                className={`${isRoom ? "room " : ""}${d === 0 ? "on" : ""}`.trim()}
                style={photoStyle}
              />
            );
          })}
        </div>

        <h2>High-Growth Sectors</h2>

        <div
          className="carousel"
          onKeyDown={(e) => {
            if (e.altKey || e.metaKey || e.ctrlKey) return;
            const arrow =
              e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
            if (!arrow) return;
            e.preventDefault();
            const inCard = Boolean(e.target.closest(".card"));
            const nextIndex = cyclic(active + arrow);
            select(nextIndex);
            if (inCard) {
              moreBtnRefs.current[nextIndex]?.focus({ preventScroll: true });
            }
          }}
        >
          <button
            type="button"
            className="arrow back"
            aria-label="Previous sector"
            onClick={() => select(active - 1)}
          >
            <SectorIcon name="move" />
          </button>

          <div
            className="window"
            onTouchStart={(e) => {
              touchRef.current =
                e.touches.length === 1
                  ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
                  : null;
            }}
            onTouchEnd={(e) => {
              const touch = touchRef.current;
              if (!touch) return;
              const delta = e.changedTouches[0].clientX - touch.x;
              const dy = e.changedTouches[0].clientY - touch.y;
              if (Math.abs(delta) > 40 && Math.abs(delta) > 1.45 * Math.abs(dy)) {
                select(active + (delta > 0 ? -1 : 1));
              }
              touchRef.current = null;
            }}
            onTouchCancel={() => {
              touchRef.current = null;
            }}
          >
            <div className="track">
              {SECTORS.map((sector, i) => {
                const d =
                  cyclic(i - active + Math.floor(TOTAL / 2)) -
                  Math.floor(TOTAL / 2);
                const step = Math.max(-2, Math.min(2, d));
                const shown = Math.abs(d) <= (isSingle ? 0 : 1);
                const isSelected = d === 0;
                const isHighlighted = highlighted === i;

                const cardClasses = [
                  "card",
                  !shown ? "outside" : "",
                  isSelected ? "selected" : "",
                  isHighlighted ? "highlight" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <article
                    key={sector.name}
                    className={cardClasses}
                    aria-label={sector.name}
                    aria-hidden={!shown}
                    inert={!shown}
                    style={{ "--pos": step }}
                    onPointerMove={(event) => {
                      if (event.pointerType !== "mouse" || event.buttons || !shown) {
                        return;
                      }
                      if (
                        lastPointerRef.current &&
                        event.clientX === lastPointerRef.current.x &&
                        event.clientY === lastPointerRef.current.y
                      ) {
                        return;
                      }
                      lastPointerRef.current = {
                        x: event.clientX,
                        y: event.clientY,
                      };
                      setHighlighted(i);
                    }}
                    onPointerDown={(event) => {
                      if (event.button !== 0) return;
                      lastPointerRef.current = {
                        x: event.clientX,
                        y: event.clientY,
                      };
                      setHighlighted(i);
                    }}
                    onPointerLeave={() => {
                      setHighlighted((prev) => (prev === i ? active : prev));
                    }}
                    onPointerCancel={() => setHighlighted(active)}
                    onClick={() => {
                      if (window.getSelection?.()?.isCollapsed === false) return;
                      if (i !== active) select(i);
                    }}
                  >
                    <div className="label">
                      <span className="tile">
                        <SectorIcon name={sector.icon} />
                      </span>
                      <h3>{sector.name}</h3>
                    </div>
                    <div className="line" />
                    <p>{sector.description}</p>
                    <button
                      ref={(el) => {
                        moreBtnRefs.current[i] = el;
                      }}
                      className="more"
                      aria-haspopup="dialog"
                      aria-label={`Read more about ${sector.name}`}
                      type="button"
                      onFocus={(e) => {
                        if (e.currentTarget.matches(":focus-visible")) {
                          setHighlighted(i);
                        }
                      }}
                      onBlur={() => setHighlighted(active)}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        openDetails(sector, ev.currentTarget);
                      }}
                    >
                      Read More <SectorIcon name="move" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          <button
            ref={nextBtnRef}
            type="button"
            className="arrow forward"
            aria-label="Next sector"
            onClick={() => select(active + 1)}
          >
            <SectorIcon name="move" />
          </button>
        </div>

        <div role="status" className="sr" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={topicId}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current?.close();
          }
        }}
        onClose={handleDialogClose}
      >
        {modalSector && (
          <div className="inner">
            <div className="top">
              <div className="tile">
                <SectorIcon name={modalSector.icon} />
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="close"
                aria-label="Close details"
                onClick={() => dialogRef.current?.close()}
              >
                <SectorIcon name="plus" />
              </button>
            </div>
            <h3 id={topicId}>{modalSector.name}</h3>
            <dl>
              {modalSector.focus.map(([area, text]) => (
                <div key={area}>
                  <dt>{area}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </dialog>
    </section>
  );
}
