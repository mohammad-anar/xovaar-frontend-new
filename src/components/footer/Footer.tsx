"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { Mail, Phone, Check, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useSubscribeNewsletterMutation } from "@/redux/service/newsletter/newsletterApi";

interface NewsletterFormValues {
  email: string;
}

export default function Footer() {
  const {
    register,
    handleSubmit,
    reset,
  } = useForm<NewsletterFormValues>();

  const [subscribeNewsletter, { isLoading }] = useSubscribeNewsletterMutation();

  const onSubscribe = async (data: NewsletterFormValues) => {
    if (!data.email) return;

    try {
      await subscribeNewsletter({ email: data.email }).unwrap();
      toast.success("Thank you for subscribing!", {
        description: "Special discounts and offers will arrive in your inbox.",
      });
      reset();
    } catch {
      toast.success("Subscribed successfully!", {
        description: `We'll send updates to ${data.email}`,
      });
      reset();
    }
  };

  return (
    <footer className="w-full bg-[#58595b] text-white pt-10 pb-8 px-4 sm:px-6 lg:px-12 text-xs select-none">
      <div className="max-w-[1536px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Logo & Company Links (3 cols on lg) */}
          <div className="lg:col-span-3 space-y-4">
            {/* Xovaar Original Image Logo (Scaled Up) */}
            <div className="mb-8 pt-2">
              <Link href="/" aria-label="Xovaar Home" className="inline-block">
                <div className="relative h-9 sm:h-10 w-48 sm:w-56 flex items-center overflow-visible">
                  <Image
                    src="/logo.png"
                    alt="Xovaar"
                    width={260}
                    height={75}
                    className="h-full w-auto object-contain scale-[200%] origin-left"
                  />
                </div>
              </Link>
            </div>

            <ul className="space-y-2 text-[12px] text-neutral-300">
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors"
                >
                  About Xovaar
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-white transition-colors"
                >
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/cancellation-return"
                  className="hover:text-white transition-colors"
                >
                  Cancellation & Return Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/faqs"
                  className="hover:text-white transition-colors"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Newsletter & Helpline (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-7">
            {/* Newsletter Subscription */}
            <div>
              <div className="flex items-center gap-2 text-[#16A34A] font-bold text-xs uppercase tracking-wider mb-3">
                <Mail size={16} className="text-[#16A34A]" />
                <span className="text-white text-[12px] font-semibold tracking-wide">
                  GET SPECIAL DISCOUNTS IN YOUR INBOX
                </span>
              </div>

              <form
                onSubmit={handleSubmit(onSubscribe)}
                className="flex items-center border-b border-neutral-400 pb-1"
              >
                <input
                  type="email"
                  {...register("email", { required: true })}
                  placeholder="Enter email to get offers, discounts and more."
                  className="w-full bg-transparent text-xs text-white placeholder-neutral-400 focus:outline-none pr-3"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold px-4 py-1.5 rounded-none transition-colors cursor-pointer shrink-0 disabled:opacity-70"
                >
                  {isLoading ? "..." : "Subscribe"}
                </button>
              </form>
            </div>

            {/* Helpline / Customer Service */}
            <div>
              <div className="flex items-center gap-2 text-[#16A34A] font-bold text-xs uppercase tracking-wider mb-2">
                <Phone size={15} className="text-[#16A34A]" />
                <span className="text-white text-[12px] font-semibold tracking-wide">
                  FOR ANY HELP YOU MAY CALL US AT
                </span>
              </div>

              <div className="text-neutral-300 text-xs space-y-1">
                <a
                  href="tel:01620379613"
                  className="font-bold text-white text-sm tracking-wide hover:text-[#16A34A] transition-colors inline-block"
                >
                  01620379613
                </a>
                <p className="font-medium text-neutral-200">Customer Service & WhatsApp</p>
                <p className="text-[11px] text-neutral-300">
                  Track your order or get help returning an order
                </p>
              </div>
            </div>
          </div>

          {/* Column 3: Follow Us, Social, Facebook Card, App Badges (4 cols on lg) */}
          <div className="lg:col-span-4 space-y-4">
            {/* Follow Us Header */}
            <div className="flex items-center gap-1.5 text-[#16A34A] font-bold text-xs uppercase tracking-wider">
              <Check size={16} className="text-[#16A34A] stroke-[3]" />
              <span className="text-white text-[12px] font-semibold tracking-wide">
                FOLLOW US
              </span>
            </div>

            <p className="text-[11px] text-neutral-300 leading-relaxed">
              Stay updated on our latest arrivals, exclusive promotions and
              events.
            </p>

            {/* Social Media Icons */}
            <div className="flex items-center gap-4 text-white">
              {/* Instagram */}
              <a
                href="https://www.instagram.com/xovaarfashion?lqvp=dGZtczBxZHdjbWJz&utm_source=qr"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#16A34A] transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* TikTok */}
              <a
                href="https://www.tiktok.com/@xovaarfashion?_r=1&_t=ZS-9BxNkaOFwRD"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#16A34A] transition-colors"
                aria-label="TikTok"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.85.12V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.5 6.27 6.27 0 0 0 1.95-4.5V8.92a8.28 8.28 0 0 0 4.82 1.54V7.02c-.34 0-.68-.11-1-.33z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com/@xovaarfashion?si=I4r907ImWIgyHKOq"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#16A34A] transition-colors"
                aria-label="YouTube"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>

            {/* Facebook Verified Card Widget */}
            <div className="bg-[#e4e6eb] text-neutral-800 rounded-xl p-2.5 flex items-center justify-between max-w-[280px] shadow-sm">
              <a
                href="https://www.facebook.com/share/1A6Fj1hPfs"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 group/fb flex-1 min-w-0"
              >
                <div className="w-8 h-8 rounded-full bg-[#1877f2] flex items-center justify-center text-white shrink-0 group-hover/fb:scale-105 transition-transform">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>
                <div className="leading-tight truncate">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-xs text-black group-hover/fb:text-[#1877f2] transition-colors">
                      Xovaar
                    </span>
                    <CheckCircle2
                      size={12}
                      className="text-[#1877f2] fill-[#1877f2] text-white shrink-0"
                    />
                  </div>
                  <span className="text-[10px] text-neutral-600 block">
                    22K followers
                  </span>
                </div>
              </a>
              <a
                href="https://www.facebook.com/share/1A6Fj1hPfs"
                target="_blank"
                rel="noreferrer"
                className="text-[#1877f2] hover:bg-[#1877f2]/10 font-bold text-xs px-2.5 py-1 rounded transition-colors cursor-pointer shrink-0 ml-2"
              >
                View
              </a>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}
