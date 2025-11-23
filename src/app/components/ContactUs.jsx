import React from 'react';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { ContactItem } from './smaller components/ContactItem';
import Image from 'next/image';

/**
 * ContactSection.jsx
 * - Responsive "Contact Us" section built with Tailwind CSS.
 * - Icons replaced with react-icons (Feather pack) for smaller bundle and consistent look.
 * - Usage:
 *    <ContactSection mapEmbedUrl="https://www.google.com/maps/embed?...." />
 */



export default function ContactSection({
  email = 'support@fruitbasket.co.za',
  phone = '+27 11 123 4567',
  officeAddress = '123 Fresh Street, Johannesburg, South Africa',
  mapUrl = "/map.png"
}) {
  return (
    <section className="py-12 px-6 max-w-6xl mx-auto"
      
    >
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Contact us</h2>
      <p className="text-sm text-gray-600 mb-8">We're here to help with any questions about our produce</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left column: contact list */}
        <div className="space-y-8">
          <ContactItem Icon={FiMail} heading="Email">
            <div className="text-sm text-gray-600">Customer support hours</div>
            <a href={`mailto:${email}`} className="mt-2 block text-sm text-yellow-700 hover:underline">{email}</a>
          </ContactItem>

          <ContactItem Icon={FiPhone} heading="Phone">
            <div className="text-sm text-gray-600">Available Monday to Sunday from 8am - 5pm</div>
            <a href={`tel:${phone.replaceAll(' ', '')}`} className="mt-2 block text-sm text-yellow-700 hover:underline">{phone}</a>
          </ContactItem>

          <ContactItem Icon={FiMapPin} heading="Office">
            <div className="text-sm text-gray-700">{officeAddress}</div>
            <a
              href={`https://www.google.com/maps/dir//Johannesburg+Rd,+Lyndhurst,+Johannesburg,+2000/@-26.1308639,28.0163837,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x1e950d6fbc97670d:0xa363b13092e36727!2m2!1d28.0987852!2d-26.1308873?entry=ttu&g_ep=EgoyMDI1MDkxMC4wIKXMDSoASAFQAw%3D%3D`}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-sm text-yellow-700 hover:underline"
            >
              Get directions
            </a>
          </ContactItem>
        </div>

        {/* Right column: map or placeholder */}
        <div className="w-full h-60 bg-gray-100 rounded-lg overflow-hidden">
          {mapUrl ? (
            <Image
                src={mapUrl}
                alt={"Google Maps location of The Fruit Basket"}
                height={400}
                width={700}
                className="object-cover object-fit"
                priority={false} // set true for hero images, false for lists
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg width="140" height="100" viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <rect width="140" height="100" rx="6" fill="#F3F4F6" />
                <g transform="translate(24,20)">
                  <rect x="0" y="0" width="92" height="60" rx="4" fill="#E5E7EB" />
                  <path d="M10 36L28 18l20 28 20-14 14 20" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </g>
              </svg>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
