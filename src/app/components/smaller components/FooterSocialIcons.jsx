import React from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { FiX } from "react-icons/fi";

export const FooterSocialIcons = () => (
  <div className="flex items-center gap-3 text-gray-300">
    <a href="#" aria-label="Facebook" className="hover:text-white">
      <FaFacebookF size={20} />
    </a>

    <a href="#" aria-label="Instagram" className="hover:text-white">
      <FaInstagram size={20} />
    </a>

    <a href="#" aria-label="X" className="hover:text-white">
      <FiX size={20} />
    </a>

    <a href="#" aria-label="LinkedIn" className="hover:text-white">
      <FaLinkedinIn size={20} />
    </a>

    <a href="#" aria-label="YouTube" className="hover:text-white">
      <FaYoutube size={20} />
    </a>
  </div>
);
