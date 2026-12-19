import React from "react";
import { motion } from "framer-motion";
import { FaEye, FaBullseye } from "react-icons/fa";

export default function SystemsInMotionModal() {
  return (
    <section className="relative w-full bg-slate-100 py-24 overflow-hidden">
      {/* Decorative dots */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 bg-slate-100 p-4 rounded-r-3xl z-0 pointer-events-none">
        <img
          src="https://res.cloudinary.com/digibird/image/upload/v1759993989/dot-hm-motion_xyfcby.webp"
          alt="Dot Left"
          className="w-24 sm:w-28 md:w-60 md:h-68 opacity-90"
        />
      </div>

      <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-slate-100 p-4 rounded-l-3xl z-0 pointer-events-none">
        <img
          src="https://res.cloudinary.com/digibird/image/upload/v1759993989/dot-hm-motion_xyfcby.webp"
          alt="Dot Right"
          className="w-24 sm:w-28 md:w-60 md:h-68 opacity-90 rotate-180"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto text-center max-w-4xl -translate-y-8 flex flex-col items-center gap-5">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-3xl md:text-4xl font-bold mb-2 tracking-wide text-blue-950"
        >
          Vision & Mission
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-blue-900 text-lg leading-relaxed mb-1"
        >
          At Jai Hind Auto Industries, our purpose is to drive excellence through innovation, quality, and sustainability —
          transforming every process into an opportunity for progress.
        </motion.p>

        {/* Cards Container */}
        <div className="flex flex-col items-center gap-10 w-full">

          {/* Vision */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-white w-[90%] md:w-[100%] text-left shadow-xl rounded-3xl p-8 border border-gray-100 hover:shadow-2xl transition-all duration-500"
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <FaEye className="text-blue-700 w-8 h-8" />
              <h3 className="text-2xl font-semibold text-blue-900">Our Vision</h3>
            </div>

            <p className="text-gray-700 leading-relaxed">
              To become India’s leading supplier of plastic parts with global standards in terms of
              <span className="font-semibold text-blue-700"> quality, delivery, and price</span> —
              using environment-friendly technologies to serve all segments of the industry by the year 2024.
            </p>
          </motion.div>

          {/* Mission */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="bg-white w-[90%] md:w-[100%] text-left shadow-xl rounded-3xl p-8 border border-gray-100 hover:shadow-2xl transition-all duration-500"
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <FaBullseye className="text-blue-700 w-8 h-8" />
              <h3 className="text-2xl font-semibold text-blue-900">Our Mission</h3>
            </div>

            <p className="text-gray-700 leading-relaxed">
              To exceed customers’ expectations by offering
              <span className="font-semibold text-blue-700"> world-class products and services</span>
              at competitive prices — achieving continuous improvement through waste reduction and optimal
              utilization of resources within a safe working environment.
            </p>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
