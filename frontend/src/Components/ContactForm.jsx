import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import emailjs from "@emailjs/browser";

const ContactForm = ({ isOpen, onClose }) => {

  const BASE_URL = import.meta.env.VITE_BASE_URL

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => (document.body.style.overflow = "auto");
  }, [isOpen]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitSuccessful },
    reset,
  } = useForm();

  // const onSubmit = async (data) => {
  //   try {
  //     await emailjs.send(
  //       import.meta.env.VITE_EMAILJS_SERVICE_ID,
  //       import.meta.env.VITE_EMAILJS_CONTACTFORM_TEMPLATE_1,
  //       {
  //         name: data.name,
  //         email: data.email,
  //         phone: data.phone,
  //         message: data.message,
  //         time: new Date().toLocaleString(),
  //       },
  //       import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  //     );

  //     alert("Message sent successfully!");
  //     reset();
  //     onClose();
  //   } catch (error) {
  //     console.error("EmailJS Error:", error);
  //     alert("Failed to send message. Try again.");
  //   }
  // };

  const onSubmit = async (data) => {
    try {
      const res = await fetch(`${BASE_URL}/api/v1/content/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          message: data.message,
        }),
      });

      const result = await res.json();
      if (!result.success) throw new Error(result.message);

      // MAIL TO ADMIN
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_CONTACTFORM_TEMPLATE_2,
        {
          name: data.name,
          email: data.email,
          phone: data.phone,
          message: data.message,
          time: new Date().toLocaleString(),
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      // confirmation email to user
      // make a user confirmation templete on Emailjs

      // await emailjs.send(
      //     import.meta.env.VITE_EMAILJS_SERVICE_ID,
      //     import.meta.env.VITE_EMAILJS_CONTACTFORM_TEMPLATE_3,  // add new template ID
      //     {
      //         name: data.name,
      //         email: data.email,
      //         time: new Date().toLocaleString(),
      //     },
      //     import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      // );

      alert("Message sent successfully!");
      reset();
      onClose();
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to send message. Try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div role="dialog" aria-label="Contact us" aria-modal="true" onKeyDown={e=>{if(e.key==="Escape") onClose()}}
        className="fixed min-h-screen inset-0 bg-black/80 backdrop-blur-lg flex items-center justify-center z-[9999] p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="bg-gray-900 border-t-4 border-pink-600 max-h-full overflow-y-auto p-6 w-[95%] md:w-full max-w-lg text-white shadow-2xl relative"
        >
          <button autoFocus aria-label="Close contact form"
            onClick={onClose}
            className="absolute top-5 right-4 text-gray-300 hover:text-white text-xl"
          >
            <FiX size={24} />
          </button>

          <h2 className="text-2xl font-semibold text-center mb-6">
            Get in Touch
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input
                {...register("name", { required: "Name is required" })}
                aria-label="Your Name" placeholder="Your Name"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
              {errors.name && (
                <p className="text-red-300 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value:
                      /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
                aria-label="Email Address" placeholder="Email Address"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
              {errors.email && (
                <p className="text-red-300 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <input
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: "Enter a valid 10-digit number",
                  },
                })}
                aria-label="Contact Number" placeholder="Contact Number"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
              {errors.phone && (
                <p className="text-red-300 text-sm mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <textarea
                {...register("message", { required: "Message is required" })}
                rows="4"
                aria-label="Your Message / Other Details" placeholder="Your Message / Other Details"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none resize-none"
              ></textarea>
              {errors.message && (
                <p className="text-red-300 text-sm mt-1">{errors.message.message}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-2 bg-pink-700 text-white rounded-lg font-semibold hover:scale-[1.02] transition-all shadow-lg"
            >
              Submit Message
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ContactForm;
