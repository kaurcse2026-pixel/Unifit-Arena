# UniFit Arena 🏟️

> **Your Campus. Your Game. Your Time.**

UniFit Arena is a front-end web app for booking campus sports facilities and borrowing equipment. Students pick a facility, choose a 45-minute slot, add equipment if they need it, and get a booking pass to show at the entrance. It is built with plain HTML, CSS and JavaScript, so there is no backend and nothing to install.

## ✨ Features     

- **Choose your arena:** Cardio Gym, Weight Training, Badminton Court, TT Room and Basketball Court.
- **45-minute slots** for morning (6–9 AM) and evening (4–8 PM) sessions, with places left shown for each slot.
- **Ground, equipment, or both:** book a facility, borrow gear (rackets, balls, TT bats and more), or do both in one booking.
- **Equipment tracker:** stock is counted per date and slot, so items can't be over-booked.
- **Booking pass:** enter your name and roll number to confirm and get a printable pass.
- **My Bookings page:** look up your bookings by roll number, view the pass, and print it.
- **Booking rules:** a maximum of 2 sessions per day, and no double-booking the same slot.
- **Animated golden-theme UI:** 3D card tilt, a page-flip facility deck, and a scroll-driven "How it works" timeline.
- **Mobile-first responsive layout:** hamburger menu, swipeable arena cards, and a sticky Back/Next bar on the booking form.

## 🛠️ Tech Stack

| Layer | Used |
|-------|------|
| Markup | HTML5 |
| Styling | CSS3 (custom properties, grid, flexbox, 3D transforms) |
| Logic | Vanilla JavaScript (ES5/ES6) |
| Storage | Browser `localStorage` (no server or database) |
| Fonts | Google Fonts: Cinzel |

## 📁 Project Structure

```
unifit-arena/
├── index.html          # Home: hero, arenas, facility deck, features, timings, footer
├── SportsBooking.html  # Booking form (4 steps)
├── MyBooking.html      # Look up, view and print your bookings
├── style.css           # Home page styles
├── SportsBooking.css   # Booking page styles
├── SportsBooking.js    # Booking logic: slots, capacity, equipment, validation, pass
├── script.js           # Home page animations (arena cards, page-flip deck)
├── mobile.css          # Mobile and responsive overrides (load last)
├── mobile.js           # Hamburger menu for all pages
└── Assets/
    └── images/         # Facility photos and Sports_equipment.mp4
```

> `new_index.html` and `new_style.css` are an alternative home-page version that uses the same classes.

## 🚀 Getting Started

No build step is needed.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/unifit-arena.git
cd unifit-arena

# 2. Open index.html in your browser
#    or serve it locally:
python -m http.server 8000
# then visit http://localhost:8000
```

Make sure the `Assets/images/` folder contains these files, or the cards will fall back to a gold gradient:
`Cardio GYM.jpg`, `Weight Training.jpg`, `Badminton.jpg`, `TT.jpg`, `Basketball.jpg`, `Sports_equipment.mp4`.

## 📖 How It Works

1. **Choose a facility:** Cardio Gym, Weight Training, Badminton, TT Room or Basketball.
2. **Pick a 45-minute slot:** see live capacity and tap a free slot.
3. **Add your equipment:** borrow rackets, balls or TT bats, with each item tracked.
4. **Get your booking pass:** enter your name and roll number, confirm, and show the pass at the entrance.

## 📱 Responsive Design

Every page includes `mobile.css` and `mobile.js`.

- Navigation collapses into a ☰ dropdown on screens up to 800px.
- Arena cards become a swipe carousel on phones.
- Inputs use a 16px font to prevent iOS zoom.
- The page-flip deck and features cube use dynamic viewport height (`dvh`) so they fit with mobile browser bars.

Tested widths: 360px, 390px, 768px and desktop.

## ⚠️ Limitations

- Bookings are stored in each browser's `localStorage`, so they are not shared between devices or users. This is a front-end prototype and not a production reservation system.
- Roll numbers are not verified against any student database.

## 🔮 Future Improvements

- Backend and database (Node/Express, Firebase or Supabase) for real shared bookings
- Student login and roll-number verification
- Admin dashboard to manage slots and equipment stock
- Email or SMS confirmations and QR-code passes
- Equipment return reminders

## 👤 Author

Made by Jasmeen Kaur as a student project.

## 📄 License

Released under the [MIT License](LICENSE). Add a `LICENSE` file if you want to use this license.
