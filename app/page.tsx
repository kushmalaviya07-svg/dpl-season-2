"use client";

import { useEffect, useState } from "react";
import Intro from "@/components/Intro";
import Atmosphere from "@/components/Atmosphere";
import Hero from "@/components/Hero";
import RegistrationForm from "@/components/RegistrationForm";
import Sponsors from "@/components/Sponsors";
import Footer from "@/components/Footer";

interface Sponsor {
  id: string;
  label: string;
  url: string;
  custom: boolean;
}

const FALLBACK_SPONSORS: Sponsor[] = [
  { id: "devadhiraj", label: "DEVADHIRAJ YUVA MANDAL", url: "/logos/devadhiraj.jpg", custom: false },
  { id: "rupali-creation", label: "RUPLAI CREATION", url: "/logos/rupali-creation.jpg", custom: false },
  { id: "korian-chemical", label: "KORIAN CHEMICAL", url: "/logos/korian-chemical.jpg", custom: false },
  { id: "rasayano-bond", label: "RASAYANO BOND WITH CHEMISTRY", url: "/logos/rasayano-bond.jpg", custom: false },
  { id: "pm-warriors", label: "PM WARRIOR", url: "/logos/pm-warriors.jpg", custom: false },
];

export default function HomePage() {
  const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(null);
  const [sponsors, setSponsors] = useState<Sponsor[]>(FALLBACK_SPONSORS);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setRegistrationOpen(Boolean(d.registrationOpen)))
      .catch(() => setRegistrationOpen(null));

    fetch("/api/admin/sponsors")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.sponsors) && d.sponsors.length) {
          setSponsors(d.sponsors);
        }
      })
      .catch(() => {});
  }, []);

  function scrollToRegister() {
    document.getElementById("register")?.scrollIntoView({ behavior: "smooth" });
  }

  const titleSponsor = sponsors.find((s) => s.id === "devadhiraj") ?? FALLBACK_SPONSORS[0];
  const teamSponsors = sponsors.filter((s) => s.id !== "devadhiraj");

  return (
    <main className="relative min-h-screen bg-night-950">
      {/* cinematic intro (plays once per session) */}
      <Intro logoUrl="/logos/dpl-logo.jpg" />

      {/* atmospheric canvas: floodlights, smoke, particles, cricket ball */}
      <Atmosphere />

      <Hero
        logoUrl="/logos/dpl-logo.jpg"
        registrationOpen={registrationOpen}
        onRegisterClick={scrollToRegister}
      />

      <RegistrationForm />

      <Sponsors titleSponsor={titleSponsor} teamSponsors={teamSponsors} />

      <Footer />
    </main>
  );
}
