"use client";

import { useEffect, useState } from "react";
import Intro from "@/components/Intro";
import Atmosphere from "@/components/Atmosphere";
import Hero from "@/components/Hero";
import Sponsors from "@/components/Sponsors";
import ManagedBy from "@/components/ManagedBy";
import RegistrationForm from "@/components/RegistrationForm";
import Footer from "@/components/Footer";

interface Sponsor {
  id: string;
  label: string;
  url: string;
  custom: boolean;
}

const FALLBACK_TITLE_SPONSOR: Sponsor = {
  id: "devadhiraj",
  label: "DEVADHIRAJ YUVA MANDAL",
  url: "/logos/devadhiraj.jpg",
  custom: false,
};

const FALLBACK_SPONSORS: Sponsor[] = [
  {
    id: "rupali-creation",
    label: "RUPLAI CREATION",
    url: "/logos/rupali-creation.jpg",
    custom: false,
  },
  {
    id: "korian-chemical",
    label: "KORIAN CHEMICAL",
    url: "/logos/korian-chemical.jpg",
    custom: false,
  },
  {
    id: "rasayano-bond",
    label: "RASAYANO BOND WITH CHEMISTRY",
    url: "/logos/rasayano-bond.jpg",
    custom: false,
  },
  {
    id: "pm-warriors",
    label: "PM WARRIOR",
    url: "/logos/pm-warriors.jpg",
    custom: false,
  },
];

export default function HomePage() {
  const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(null);
  const [titleSponsor, setTitleSponsor] = useState< Sponsor >(FALLBACK_TITLE_SPONSOR);
  const [teamSponsors, setTeamSponsors] = useState<Sponsor[]>(FALLBACK_SPONSORS);

  useEffect(() => {
    // Check registration status
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setRegistrationOpen(Boolean(d.registrationOpen)))
      .catch(() => setRegistrationOpen(null));

    // Fetch customized sponsor logos from admin API
    fetch("/api/admin/sponsors")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.sponsors)) {
          setTitleSponsor(
            d.sponsors.find((s: Sponsor) => s.id === "devadhiraj") ??
              FALLBACK_TITLE_SPONSOR
          );
          setTeamSponsors(d.sponsors.filter((s: Sponsor) => s.id !== "devadhiraj"));
        }
      })
      .catch(() => {});
  }, []);

  function scrollToRegister() {
    document.getElementById("register")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="relative min-h-screen bg-[#030305]">
      {/* Cinematic intro (plays once per session) */}
      <Intro logoUrl="/logos/dpl-logo.jpg" />

      {/* Atmospheric canvas: floodlights, smoke, particles, cricket ball */}
      <Atmosphere />

      <Hero
        registrationOpen={registrationOpen}
        onRegisterClick={scrollToRegister}
      />

      <Sponsors titleSponsor={titleSponsor} teamSponsors={teamSponsors} />

      <ManagedBy
        managedBy="DEVADHIRAJ YUVA MANDAL"
        organizationStatement={
          "DPL Season 2 is managed and presented by Devadhiraj Yuva Mandal — a dedicated community committed to organizing professional, inclusive, and premium cricket events. We foster local talent, celebrate sporting excellence, and provide players with a genuine platform to shine on the auction stage."
        }
      />

      <RegistrationForm />

      <Footer />
    </main>
  );
}
