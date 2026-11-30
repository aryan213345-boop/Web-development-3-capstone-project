# ER Diagram

```mermaid
erDiagram
    USER ||--o{ SHOW : schedules
    USER ||--o{ BOOKING : makes
    MOVIE ||--o{ SHOW : "is screened in"
    MOVIE ||--o{ BOOKING : "is booked for"
    SHOW ||--o{ BOOKING : has

    USER {
        ObjectId _id
        string name
        string email
        string password
        string role
        string refreshToken
    }

    MOVIE {
        ObjectId _id
        string title
        string description
        string genre
        string language
        number duration
        string poster
        date releaseDate
    }

    SHOW {
        ObjectId _id
        ObjectId movie
        object theatre
        object screen
        date startTime
        number price
        array bookedSeats
        ObjectId theatreAdmin
    }

    BOOKING {
        ObjectId _id
        ObjectId user
        ObjectId show
        ObjectId movie
        ObjectId theatreAdmin
        array seats
        number totalAmount
        string ticketCode
        string status
    }
```

The theatre (name, city) and the screen (name, rows, seatsPerRow) are embedded inside the Show document, so there are four collections: User, Movie, Show and Booking.

To get an image for submission, paste the code block (without the backticks) into https://mermaid.live and export it as PNG.
