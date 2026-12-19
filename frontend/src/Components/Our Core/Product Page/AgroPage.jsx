import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import ContactForm from "../ContactForm";

export default function AgroVehicles() {
    const [activeText, setActiveText] = useState(0);
    const [openCategory, setOpenCategory] = useState(null);
    const [lightbox, setLightbox] = useState(null); // for fullscreen image
    const [contactOpen, setContactOpen] = useState(false);

    const headings = [
        "Driving Excellence in Every Mile",
        "Innovating for a Greener Tomorrow",
        "Precision Engineered for Performance",
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveText((prev) => (prev + 1) % headings.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const categories = [
        {
            name: "ASSEMBLY PARTS",
            products: [
                {
                    title: "ADAPTOR ASSY",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346331/ADAPTOR_ASSY_iom16c.webp",
                },
                {
                    title: "AIR INTAKE ASSY EDGE",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346332/AIR_INTAKE_ASSY_EDGE_nukobr.webp",
                },
                {
                    title: "Assy Air Intake Grill",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346332/Assy_Air_Intake_Grill_skcuej.webp",
                },
                {
                    title: "ASSY ANTENA DUMMY CAP",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346332/ASSY_ANTENA_DUMMY_CAP_pk71q1.webp",
                },
                {
                    title: "ASSY FUSE BOX",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346332/ASSY_FUSE_BOX_yc4oxf.webp",
                },
                {
                    title: "HEAD LAMP COVER FACELIFT",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346332/ASSY_HEAD_LAMP_COVER_FACELIFT_lop5vm.webp",
                },
                {
                    title: "GEAR SHIFT LEVER KNOB",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761715630/GEAR_SHIFT_LEVER_KNOB_vos8gy.webp",
                },
            ],
        },
        {
            name: "ENGINE",
            products: [
                {
                    title: "COVER ASSY THERMOSTAT",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346956/COVER_ASSY_THERMOSTAT_g6kb52.webp",
                },
                {
                    title: "ADAPTOR ETB",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760346952/ADAPTOR_ETB_ljp5dd.webp",
                },
                {
                    title: "COVER TIMING BELT FRONT",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761716215/COVER_TIMING_BELT_FRONT_u9a5ho.webp",
                },
                {
                    title: "TIMING COVERS FRONT",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761716860/TIMING_COVERS_FRONT_tsvib7.webp",
                },
                {
                    title: "TIMING COVERS REAR LEFT",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761716556/TIMING_COVERS_REAR_LEFT_nrntlr.webp",
                },
                {
                    title: "TIMING COVERS REAR",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761716508/TIMING_COVERS_REAR_db4qni.webp",
                },
            ],
        },
        {
            name: "EXTERIOR PARTS",
            products: [
                {
                    title: "GOLD AND INTRA HOUSING",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761717142/ACE_GOLD_AND_INTRA_HOUSING_khh6ak.webp",
                },
                {
                    title: "Inner cover Assy ORVM",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761717037/Inner_cover_Assy_ORVM_m0lpvu.webp",
                },
                {
                    title: "Mudguard",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760348001/Mudguard_jg4ssn.webp",
                },
                {
                    title: "ORVM BASE",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760347578/ORVM_BASE_xyspsl.webp",
                },
            ],
        },
        {
            name: "INTERIOR PARTS",
            products: [
                {
                    title: "BATTERY COVER",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761717246/BATTERY_COVER_v0upse.webp",
                },
                {
                    title: "JACK HANDLE",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760347564/CLAMP_JACK_HANDLE_kkitnh.webp",
                },
                {
                    title: "UREA TANK COVER",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761717393/COVER_UREA_TANK_shfa9k.webp",
                },
                {
                    title: "ECU COVER",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1761717468/ECU_COVER_ob81f6.webp",
                },
            ],
        },
        {
            name: "RUBBER PARTS",
            products: [
                {
                    title: "RUBBER BUSH",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760347579/RUBBER_BUSH_cwo5fo.webp",
                },
                {
                    title: "RUBBER GASKET",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760347576/RUBBER_GASKET_fsvjwl.webp",
                },
                {
                    title: "RUBBER GROMMET",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760347571/RUBBER_GROMMET_flt6nt.webp",
                },
                {
                    title: "RUBBER STOPPER",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760347572/RUBBER_STOPPER_rntl5l.webp",
                },
            ],
        },
        {
            name: "MACHINING PARTS",
            products: [
                {
                    title: "MACHINING PARTS",
                    img: "https://res.cloudinary.com/digibird/image/upload/v1760348001/Mudguard_jg4ssn.webp",
                },
            ],
        },
    ];


    return (
        <div>
            {/* HERO SECTION */}
            <div className="relative w-full h-[50vh] sm:h-[110vh] bg-slate-300 rounded-md overflow-hidden">
                <img
                    src="https://res.cloudinary.com/digibird/image/upload/v1761649090/Agro_Vehicle_qkuscn.webp"
                    alt="Agro Vehicles"
                    className="w-full h-[90%] object-contain"
                />
                <div className="absolute inset-0 flex flex-col justify-center items-start pl-8 sm::pl-16">
                    {headings.map((text, index) => (
                        <motion.h2
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{
                                opacity: activeText === index ? 1 : 0,
                                y: activeText === index ? 0 : 20,
                            }}
                            transition={{ duration: 0.8 }}
                            className="text-slate-100 mt-16 text-4xl md:text-5xl font-semibold absolute"
                        >
                            {text}
                        </motion.h2>
                    ))}
                </div>
            </div>

            {/* PRODUCT CATEGORIES - Horizontal Accordion */}
            <section className="py-16 px-4 md:px-8 overflow-x-auto">
                <h2 className="text-left text-3xl font-semibold mb-10 text-gray-800">
                    Agro Vehicle Strenghts
                </h2>

                <div className="space-y-20">
                    {categories.map((category, index) => (
                        <div key={index}>
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                className="text-left"
                            >
                                {/* Heading */}
                                <h3 className="text-2xl font-semibold text-blue-900 mb-3">
                                    {category.name}
                                </h3>

                                {/* Description */}
                                <p className="text-gray-600 text-base leading-relaxed max-w-5xl mb-8">
                                    Explore our high-performance {category.name.toLowerCase()} crafted for
                                    strength, efficiency, and durability — built to power the future of
                                    commercial mobility.
                                </p>

                                {/* Product Grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center">
                                    {category.products.map((product, i) => (
                                        <motion.div
                                            key={i}
                                            whileHover={{ scale: 1.05 }}
                                            className="bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition overflow-hidden cursor-pointer md:w-full w-[160px]"
                                            onClick={() => setLightbox(product)}
                                        >
                                            <img
                                                src={product.img}
                                                alt={product.title}
                                                className="w-full h-44 object-contain bg-white"
                                            />
                                            <p className="text-center p-3 text-gray-800 text-sm font-medium">
                                                {product.title}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                            {/* Divider line — only if not the last category */}
                            {index !== categories.length - 1 && (
                                <div className="h-1 bg-gradient-to-r from-slate-800 via-slate-400 to-slate-50 mt-12 rounded-full w-full" />
                            )}
                        </div>
                    ))}
                </div>

                <div className="border-gray-800 border-b-4 mt-12 rounded-full" />

                {/* Contact CTA */}
                <div className="mt-12 text-center">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-2xl font-semibold mb-6 text-gray-800"
                    >
                        Interested in our Agro Vehicle Components?
                    </motion.h2>
                    <motion.button
                        onClick={() => setContactOpen(true)}
                        whileTap={{ scale: 0.95 }}
                        className="px-8 py-3 border border-gray-900 rounded-full bg-transparent hover:bg-gray-900 hover:text-white transition-all duration-300"
                    >
                        Contact Us
                    </motion.button>
                </div>
            </section>

            {/* LIGHTBOX MODAL */}
            <AnimatePresence>
                {lightbox && (
                    <motion.div
                        className="fixed inset-0 bg-black/70 flex justify-center items-center z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightbox(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.8 }}
                            transition={{ duration: 0.3 }}
                            className="relative max-w-4xl w-full mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={lightbox.img}
                                alt={lightbox.title}
                                className="w-full h-[70vh] object-contain rounded-lg"
                            />
                            <p className="text-center mt-4 text-white text-lg font-semibold">
                                {lightbox.title}
                            </p>
                            <button
                                className="absolute top-4 right-4 text-black text-3xl font-bold"
                                onClick={() => setLightbox(null)}
                            >
                                <FiX />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <ContactForm isOpen={contactOpen} onClose={() => setContactOpen(false)} />
        </div>
    );
}
