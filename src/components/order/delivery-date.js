"use client";

import { useSyncExternalStore } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { promotions } from "@/data/promotions";
import { LIMITED, formatDate, isBlockedDate } from "@/lib/order";
import { contactInfo } from "@/data/contact";

export default function DeliveryDate({ value, onChange, blockedDates = {} }) {
  // The calendar depends on today's date, which differs between the server (UTC) and the
  // customer's browser, so only render it in the browser
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true, // in the browser
    () => false // on the server
  );

  if (!isMounted) {
    // Same height as the calendar (always six weeks) so the page doesn't jump when it appears
    return <div className="h-[434px]" aria-hidden="true" />;
  }

  const promotion = promotions[formatDate(value)];
  const today = formatDate(new Date());
  const upcoming = Object.entries(blockedDates).filter(([date]) => date >= today);
  const hasUpcomingBlockedDates = upcoming.some(([, status]) => status !== LIMITED);
  const hasUpcomingLimitedDates = upcoming.some(([, status]) => status === LIMITED);
  const isLimited = blockedDates[formatDate(value)] === LIMITED;
  const whatsAppLink = (
    <a
      href={contactInfo.phone.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-rose hover:underline"
    >
      WhatsApp us
    </a>
  );

  return (
    <div>
      <Calendar
        onChange={onChange}
        value={value}
        minDate={new Date()}
        showFixedNumberOfWeeks
        className="custom-calendar"
        tileDisabled={({ date, view }) => view === "month" && isBlockedDate(blockedDates, date)}
        tileContent={({ date, view }) => {
          if (view !== "month") return null;
          const status = blockedDates[formatDate(date)];
          if (status) {
            return (
              <p
                className={`whitespace-nowrap text-[8px] font-semibold leading-tight tracking-tight sm:text-xs ${
                  status === LIMITED ? "text-amber-700" : "text-cocoa-soft"
                }`}
              >
                {status}
              </p>
            );
          }
          return promotions[formatDate(date)] ? (
            <p className="text-[9px] font-semibold leading-tight text-rose sm:text-xs">{promotions[formatDate(date)]}</p>
          ) : null;
        }}
      />
      {isLimited && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Only a few delivery slots are left on this day. {whatsAppLink} to check the timing before you order.
        </p>
      )}
      {hasUpcomingBlockedDates && (
        <p className="mt-3 text-sm text-cocoa-soft">
          Dates marked Full or Holiday can&apos;t be booked online. Need one of them? {whatsAppLink} and we&apos;ll
          check.
        </p>
      )}
      {hasUpcomingLimitedDates && !isLimited && (
        <p className="mt-2 text-sm text-cocoa-soft">Dates marked Limited have only a few delivery slots left.</p>
      )}
      {promotion && <p className="mt-2 text-sm font-semibold text-rose sm:text-lg">{promotion}</p>}
    </div>
  );
}
