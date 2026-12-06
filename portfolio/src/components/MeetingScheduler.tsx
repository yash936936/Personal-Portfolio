import "./MeetingScheduler.css";

const bookingUrl = import.meta.env.VITE_BOOKING_URL as string | undefined;
const requestUrl = "mailto:yashsunilmalik@gmail.com?subject=" + encodeURIComponent("Meeting request") + "&body=" + encodeURIComponent("Hi Yash,\n\nI'd like to schedule a conversation.\n\nMy timezone:\nPreferred dates and times:\nMeeting topic:\n\nThanks.");
export function MeetingScheduler() {
  return <section className="meeting-scheduler" aria-labelledby="meeting-scheduler-title">
    <span>LET'S FIND A TIME</span><h2 id="meeting-scheduler-title">Schedule a conversation</h2>
    <p>{bookingUrl ? "Choose an available slot using the scheduling page." : "A booking calendar is not connected yet. Send a meeting request with your timezone and preferred time windows."}</p>
    <a href={bookingUrl || requestUrl} target={bookingUrl ? "_blank" : undefined} rel={bookingUrl ? "noopener noreferrer" : undefined}>{bookingUrl ? "View available times" : "Request a meeting"}</a>
  </section>;
}
