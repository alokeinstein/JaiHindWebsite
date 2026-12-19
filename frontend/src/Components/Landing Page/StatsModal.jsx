import { useEffect, useRef, useState } from "react";
import { motion, useAnimation, useMotionValue, animate, useInView } from "framer-motion";
import { AiOutlineStar } from "react-icons/ai";
import { LiaIndustrySolid } from "react-icons/lia";
import { BsBoxes } from "react-icons/bs";
import { FaPeopleGroup } from "react-icons/fa6";

// Counter component using framer-motion
const Counter = ({ target, suffix, onInView }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });
  const count = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (isInView) {
      onInView?.(); // trigger spinner start
      count.set(0);
      animate(count, target, {
        duration: 2,
        ease: "easeOut",
        onUpdate: (latest) => setDisplay(Math.round(latest)),
      });
    }
  }, [isInView, target, count, onInView]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
};

const facts = [
  { id: 1, icon: AiOutlineStar, value: 25, label: "Years of Experience" },
  { id: 2, icon: LiaIndustrySolid, value: 3, label: "Manufacturing Plants" },
  { id: 3, icon: BsBoxes, value: 50, label: "Product Models" },
  { id: 4, icon: FaPeopleGroup, value: 25, label: "Valuable Customers" },
];

export default function StatsModal() {
  const containerRef = useRef(null);
  const spinnerControlsArray = facts.map(() => useAnimation());

  return (
    <section className="py-20 items-center min-h-screen relative" ref={containerRef}>
      <div className="max-w-6xl mx-auto px-6 text-center">
        <motion.h2
          className="text-3xl md:text-4xl font-bold mb-12 text-gray-900"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Nationwide Presence, Trusted By Global Customers
        </motion.h2>

        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          {facts.map((fact, i) => {
            const Icon = fact.icon;

            // function to start spinner when in view
            const startSpinner = () => {
              spinnerControlsArray[i].set({ rotate: 0 });
              spinnerControlsArray[i].start({
                rotate: 360,
                transition: { duration: 2, ease: "easeOut" },
              });
            };

            return (
              <li key={fact.id} className="relative flex flex-col items-center gap-4">
                {/* Spinner around icon */}
                <motion.div
                  className="absolute w-24 h-24 rounded-full border-4 border-t-cyan-500 border-r-transparent border-b-cyan-500 border-l-transparent"
                  animate={spinnerControlsArray[i]}
                  style={{ zIndex: 0 }}
                />

                {/* Icon container */}
                <motion.div
                  className="relative z-10 w-20 h-20 rounded-full flex items-center justify-center bg-white shadow-lg cursor-pointer mt-2"
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Icon size={50} className="text-cyan-600" />
                </motion.div>

                {/* Counter with gradient text */}
                <h3 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
                  <Counter
                    target={fact.value}
                    suffix={fact.value > 50 ? "+" : ""}
                    onInView={startSpinner}
                  />
                </h3>

                {/* Label */}
                <p className="mt-2 text-gray-800 font-medium">{fact.label}</p>

                {/* Vertical divider except last */}
                {i !== facts.length - 1 && (
                  <div className="hidden md:block absolute top-4 right-0 h-24 w-[2px] bg-gray-700"></div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
