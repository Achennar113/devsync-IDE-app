"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
  Github,
  Linkedin,
  Mail,
  ArrowRight,
  Code2,
  Brain,
  Server,
  Database,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import React from "react";

// Animation Presets
const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-white text-black font-sans">
      {/* ================= HEADER NAV ================= */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-gray-200 z-50">
        <nav className="max-w-6xl mx-auto flex justify-between items-center py-4 px-6">
          <h1 className="text-xl font-bold tracking-tight">Ajay Kumar</h1>

          <div className="hidden md:flex gap-8 text-sm font-medium">
            <a href="#about" className="hover:text-blue-600 transition">About</a>
            <a href="#skills" className="hover:text-blue-600 transition">Skills</a>
            <a href="#projects" className="hover:text-blue-600 transition">Projects</a>
            <a href="#experience" className="hover:text-blue-600 transition">Experience</a>
            <a href="#education" className="hover:text-blue-600 transition">Education</a>
            <a href="#contact" className="hover:text-blue-600 transition">Contact</a>
          </div>
        </nav>
      </header>

      <main className="pt-28 max-w-6xl mx-auto px-6">

        {/* ================= HERO ================= */}
        <section id="about" className="flex flex-col md:flex-row items-center gap-12 pb-28">
          {/* Text */}
          <motion.div
            {...fadeUp}
            className="flex-1 space-y-6"
          >
            <h2 className="text-5xl md:text-6xl font-bold leading-tight">
              Building Scalable  
              <span className="text-blue-600"> AI & Web Systems</span>
            </h2>

            <p className="text-gray-600 text-lg max-w-lg">
              I’m Ajay Kumar — Full-Stack AI Engineer specializing in 
              distributed backend systems, intelligent retrieval pipelines, 
              and modern frontend engineering.
            </p>

            <div className="flex gap-4">
              <a
                href="mailto:chajaykumar113@gmail.com"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition"
              >
                Contact Me
              </a>
              <a
                href="#projects"
                className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition"
              >
                View Projects
              </a>
            </div>

            {/* Social Icons */}
            <div className="flex gap-6 pt-3">
              <a href="https://github.com/Achennar113"><Github className="w-6 h-6 hover:text-blue-600" /></a>
              <a href="https://linkedin.com/in/ajay-kumar"><Linkedin className="w-6 h-6 hover:text-blue-600" /></a>
              <a href="mailto:chajaykumar113@gmail.com"><Mail className="w-6 h-6 hover:text-blue-600" /></a>
            </div>
          </motion.div>

          {/* Profile Image */}
          <motion.div
            {...fadeUp}
            className="relative w-64 h-64 rounded-2xl overflow-hidden shadow-xl"
          >
            <Image src="/profile.jpg" alt="Ajay Kumar" fill className="object-cover" />
          </motion.div>
        </section>

        {/* ================= SKILLS ================= */}
        <section id="skills" className="pb-28">
          <motion.h2 {...fadeUp} className="text-3xl font-bold mb-10">Skills</motion.h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <Code2 />, text: "Next.js / React" },
              { icon: <Brain />, text: "AI / ML / RAG" },
              { icon: <Server />, text: "Node.js Backend" },
              { icon: <Database />, text: "MongoDB / SQL" },
            ].map((skill, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                className="border border-gray-200 p-6 rounded-xl text-center hover:shadow-md transition"
              >
                <div className="text-blue-600 mx-auto">{skill.icon}</div>
                <p className="mt-3 text-sm font-medium">{skill.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ================= PROJECTS ================= */}
        <section id="projects" className="pb-28">
          <motion.h2 {...fadeUp} className="text-3xl font-bold mb-10">Projects</motion.h2>

          <div className="space-y-8">
            {[
              {
                title: "AI Legal Document Analyzer",
                desc: "80%+ accurate multimodal retrieval system using LangChain + OpenCV + FAISS.",
                tags: ["RAG", "OpenCV", "LangChain"],
              },
              {
                title: "Imagino — Text-to-Image SaaS",
                desc: "Full MERN + OpenAI system with JWT auth, memberships & real-time rendering.",
                tags: ["MERN", "OpenAI", "SaaS"],
              },
              {
                title: "SmartPDF QA",
                desc: "Semantic QA engine outperforming keyword search by 40%.",
                tags: ["ChromaDB", "HF Models"],
              },
            ].map((p, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                className="border border-gray-200 p-6 rounded-2xl hover:shadow-lg transition"
              >
                <h3 className="text-xl font-semibold">{p.title}</h3>
                <p className="text-gray-600 mt-2">{p.desc}</p>
                <div className="flex gap-2 mt-4">
                  {p.tags.map((t, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 text-xs bg-gray-100 border border-gray-200 rounded-full"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ================= EXPERIENCE ================= */}
        <section id="experience" className="pb-28">
          <motion.h2 {...fadeUp} className="text-3xl font-bold mb-10 flex items-center gap-2">
            <Briefcase /> Experience
          </motion.h2>

          <div className="space-y-6">
            {[
              {
                role: "Backend Developer Intern",
                company: "AYU Health — Yelluri & Arvantis",
                date: "Jan 2025 – Present",
                desc: "Built microservices, secure RBAC APIs, refined infrastructure, reduced latency.",
              },
              {
                role: "Software Developer Intern",
                company: "Murti Labs",
                date: "May 2024 – July 2024",
                desc: "Developed in-car voice assistants using NLP + Python.",
              },
            ].map((exp, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                className="border border-gray-200 p-6 rounded-xl hover:shadow-md transition"
              >
                <p className="text-xs text-blue-600 font-medium">{exp.date}</p>
                <h3 className="text-lg font-semibold mt-1">{exp.role}</h3>
                <p className="text-gray-600">{exp.company}</p>
                <p className="text-gray-500 text-sm mt-2">{exp.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ================= EDUCATION ================= */}
        <section id="education" className="pb-28">
          <motion.h2 {...fadeUp} className="text-3xl font-bold mb-10 flex items-center gap-2">
            <GraduationCap /> Education
          </motion.h2>

          <motion.div
            {...fadeUp}
            className="border border-gray-200 p-6 rounded-xl"
          >
            <h3 className="text-lg font-semibold">B.Tech CSE — AI & ML</h3>
            <p className="text-gray-600">GITAM University</p>
            <p className="text-gray-500 text-sm mt-1">GPA: 8.38</p>
          </motion.div>
        </section>

        {/* ================= CONTACT ================= */}
        <section id="contact" className="pb-32 text-center">
          <motion.h2 {...fadeUp} className="text-3xl font-bold mb-4">
            Let’s Work Together
          </motion.h2>
          <motion.p {...fadeUp} className="text-gray-600 mb-6">
            I’m open for full-time roles, freelance work, and collaborations.
          </motion.p>

          <motion.a
            {...fadeUp}
            href="mailto:chajaykumar113@gmail.com"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 transition"
          >
            <Mail /> Send Email
          </motion.a>
        </section>

      </main>
    </div>
  );
}
