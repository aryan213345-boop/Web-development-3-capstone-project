# MovieTime

MovieTime is a cinema ticket booking website I built for my MERN capstone (project no. 19). People pick a movie, choose a show, click their seats on a seat map and get a ticket code. While someone is choosing seats, those seats are held for them, so two people cannot pick the same seat at the same time.

Name - Aryan Kumar Roll No: 2501730431, K.R. Mangalam University

## Roles

**User** browses movies, filters the shows by city and date, picks seats, books, sees their booking history and can cancel a booking up to an hour before the show.

**Theatre admin** schedules shows for the movies that already exist. Each show carries its own theatre name, city, screen name and seat layout (rows and seats per row). They can edit or delete their own shows and see the collection report for their own shows.

**Super admin** adds, edits and deletes movies, can see and delete every show, and sees the collection report for the whole system. A super admin cannot register from the website. The account is created by the seed script.

## Built with

- MongoDB and Mongoose
- Express and Node.js (bcrypt, jsonwebtoken, dotenv, cors, crypto, socket.io)
- React with Vite, React Router, Context API, Fetch API and socket.io-client

## Setup

You need Node.js and MongoDB. MongoDB should be running on the default port, or you can use an Atlas link.

### Backend

```
cd backend
npm install
```

Copy `.env.example` to `.env` and edit it if needed:

| Variable | What it is |
| --- | --- |
| PORT | Port for the API, 5000 by default |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret for access tokens |
| JWT_REFRESH_SECRET | Secret for refresh tokens |
| CLIENT_URL | Address of the frontend, used for CORS and Socket.IO (http://localhost:5173 locally) |
| ADMIN_EMAIL | Email of the super admin made by the seed script |
| ADMIN_PASSWORD | Password of that super admin |

Seed the database with a super admin, a theatre admin, 10 movies and upcoming shows:

```
npm run seed
```

The seed prints the logins. By default they are `superadmin@movietime.com` / `admin123` and `theatre@movietime.com` / `theatre123`. It can also be rerun against an existing database: missing seed movies and shows are added without duplicating existing users or shows.

Start the server:

```
npm run dev
```

You should see "MongoDB connected" and "Server running on port 5000".

### Frontend

In another terminal:

```
cd frontend
npm install
npm run dev
```

Open the link Vite prints, usually http://localhost:5173. The frontend talks to http://localhost:5000 by default. If your backend is somewhere else, copy `frontend/.env.example` to `frontend/.env` and change `VITE_API_URL`.

## Trying it out

1. Register a normal user account.
2. Open a movie from the home page, pick a show and click "Select Seats".
3. Open the same show in a second browser (or a private window) with a different user. Seats you select in one window turn yellow in the other one straight away.
4. Confirm the booking. You get a ticket code on the "My Bookings" page.
5. Log in as the theatre admin and open the dashboard to see the collection report. Log in as the super admin to see the report for all theatres.

## How the live seat locking works

The seat map uses Socket.IO. When someone opens a show, their browser joins a room for that show and gets the list of seats other people are holding. Clicking a seat sends a `lock-seat` event and the server either accepts it or says the seat is taken. A held seat is shown to everybody else in the room as "held". Holds are kept in memory on the server and are released when:

- the person clicks the seat again,
- they close the page or lose the connection,
- 5 minutes pass,
- or the booking is confirmed.

A user can hold at most 6 seats. The socket connection checks the JWT access token, and only the "user" role can connect.

The lock is only a courtesy to the other users. The real protection against double booking is in the database: when a booking is made, the server adds the seats to the show with a single update that only works if none of those seats is already booked. If two requests arrive together, only one of them goes through and the other gets a 409 error.

Socket events:

| Direction | Event | Meaning |
| --- | --- | --- |
| client to server | join-show | enter the room of a show |
| client to server | lock-seat, unlock-seat | hold or release a seat |
| server to client | locks | seats currently held by other people |
| server to client | seat-locked, seat-unlocked | someone held or released a seat |
| server to client | seat-booked, seat-freed | a seat was booked or a booking was cancelled |
| server to client | lock-expired | your 5 minute hold ran out |

## How I covered the assignment requirements

- **MVC structure:** `models`, `controllers`, `routes`, `middleware` and `config` folders in the backend, plus a small `sockets` folder for the seat locking.
- **Environment variables:** all secrets are in `.env`, which is listed in `.gitignore`.
- **Login and tokens:** passwords are hashed with bcrypt. Login returns an access token (15 minutes) and a refresh token (7 days). The frontend refreshes the access token on its own when it expires, and logout clears the refresh token on the server.
- **Protected and role based routes:** `protect` checks the token and `allowRoles` checks user, theatreAdmin or superAdmin. The React side has a `ProtectedRoute` component.
- **Mongoose validation and relationships:** every model has validation. Show refers to Movie and User, Booking refers to User, Show and Movie.
- **Aggregation:** the collection report in `reportController.js` groups bookings per movie and per show, with `$lookup` to get the movie and show details.
- **Indexes:** Show on (movie, startTime) and on theatreAdmin, Booking on (user, createdAt) and on (status, theatreAdmin), Movie on title, and a unique index on the ticket code.
- **Ticket codes:** generated with the Node `crypto` module.
- **Error handling:** one error middleware in `middleware/errorMiddleware.js` returns every error as JSON with the right status code.
- **Frontend:** React Router, controlled forms, Context API for the logged in user, protected pages.

## API

All paths start with `/api`. Routes marked "login" need the header `Authorization: Bearer <access token>`.

Auth
- POST /auth/register (role: user or theatreAdmin)
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout (login)
- GET /auth/me (login)

Movies
- GET /movies (query: search, genre)
- GET /movies/:id
- POST /movies (super admin)
- PUT /movies/:id (super admin)
- DELETE /movies/:id (super admin, not allowed while the movie has shows)

Shows
- GET /shows (upcoming shows; query: movieId, city, date as YYYY-MM-DD)
- GET /shows/mine (theatre admin: own shows, super admin: all shows)
- GET /shows/:id
- POST /shows (theatre admin)
- PUT /shows/:id (owner theatre admin or super admin)
- DELETE /shows/:id (owner theatre admin or super admin, not allowed while seats are booked)

Bookings (user)
- POST /bookings (body: showId and seats like ["A1","A2"])
- GET /bookings/mine
- PUT /bookings/:id/cancel

Reports
- GET /reports/collection (theatre admin: own shows, super admin: everything)

## Database

Four collections: User, Movie, Show and Booking. The theatre and screen details are stored inside the Show document. The ER diagram is in `docs/er-diagram.md`.

## Postman

Import `docs/MovieTime.postman_collection.json`. The folders are numbered in the order they should be run. Login requests save the tokens and the create requests save the ids, so nothing has to be copied by hand. Run `npm run seed` first, because the theatre admin and super admin logins come from the seed. The live seat locking uses Socket.IO, so it is tested from the website and not from the REST collection.

## Folder structure

```
movietime
  backend
    config        database connection
    controllers   auth, movie, show, booking, report
    middleware    auth checks, error handler
    models        User, Movie, Show, Booking
    routes
    sockets       seat locking with Socket.IO
    utils         seat id check
    seed.js
    server.js
  frontend
    src
      components  Navbar, ProtectedRoute, MovieCard, CollectionReport
      context     AuthContext
      pages       Home, MovieDetails, Book, MyBookings, dashboards, forms
      api.js
  docs
    er-diagram.md
    MovieTime.postman_collection.json
```

## Things I would add with more time

- Real payments instead of confirming a booking directly
- Keeping the seat holds in the database or Redis so they survive a server restart
- Pagination on the movie list
- Tests for the API
