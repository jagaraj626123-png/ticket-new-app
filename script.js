const movies = [
    {
        id: 1,
        name: "Leo",
        price: 180,
        genre: "Action",
        image: "https://image.tmdb.org/t/p/w500/9PqD3wSIjntyJDBzMNuxuKHwpUD.jpg"
    },
    {
        id: 2,
        name: "Vikram",
        price: 200,
        genre: "Action",
        image: "https://image.tmdb.org/t/p/w500/774UV1aCURzEL9p4tK2q2P6kKzJ.jpg"
    },
    {
        id: 3,
        name: "Jailer",
        price: 150,
        genre: "Drama",
        image: "https://image.tmdb.org/t/p/w500/3uVb0o3q8w6Y4l8q1d7G8h3b.jpg"
    },
    {
        id: 4,
        name: "Master",
        price: 170,
        genre: "Action",
        image: "https://image.tmdb.org/t/p/w500/6ZfiG4P7jivJV0wgcNMSiS2OwhX.jpg"
    }
];

let selectedSeats = [];

let bookedSeats = JSON.parse(
    localStorage.getItem("bookedSeats") || "{}"
);

const movieContainer = document.getElementById("movieContainer");
const movieSelect = document.getElementById("movieSelect");
const seatsContainer = document.getElementById("seats");

function displayMovies(list = movies) {
    movieContainer.innerHTML = "";

    list.forEach(movie => {
        movieContainer.innerHTML += `
            <div class="movie-card">
                <img src="${movie.image}" alt="${movie.name}">
                <h3>${movie.name}</h3>
                <p>${movie.genre}</p>
                <p>Ticket Price: ₹${movie.price}</p>
                <button onclick="selectMovie(${movie.id})">
                    Book Now
                </button>
            </div>
        `;
    });
}

function loadMovieOptions() {
    movies.forEach(movie => {
        movieSelect.innerHTML += `
            <option value="${movie.id}">
                ${movie.name} - ₹${movie.price}
            </option>
        `;
    });
}

function searchMovies() {
    const value = document.getElementById("search").value.toLowerCase();

    const filtered = movies.filter(movie =>
        movie.name.toLowerCase().includes(value)
    );

    displayMovies(filtered);
}

function selectMovie(id) {
    movieSelect.value = id;
    selectedSeats = [];
    updateSeats();
    updateTotal();

    document.getElementById("booking").scrollIntoView();
}

function getMovie() {
    return movies.find(movie =>
        movie.id === Number(movieSelect.value)
    );
}

function getBookingKey() {
    const movie = getMovie();
    const date = document.getElementById("date").value;
    const time = document.getElementById("showTime").value;
    const theatre = document.getElementById("theatre").value;

    if (!movie || !date) return "";

    return `${movie.id}_${date}_${time}_${theatre}`;
}

function updateSeats() {
    seatsContainer.innerHTML = "";
    selectedSeats = [];

    const key = getBookingKey();
    const booked = bookedSeats[key] || [];

    for (let i = 1; i <= 40; i++) {
        const seat = document.createElement("div");

        seat.className = "seat";
        seat.textContent = "S" + i;

        if (booked.includes("S" + i)) {
            seat.classList.add("booked");
        } else {
            seat.onclick = () => {
                if (selectedSeats.includes("S" + i)) {
                    selectedSeats = selectedSeats.filter(
                        item => item !== "S" + i
                    );
                } else {
                    selectedSeats.push("S" + i);
                }

                updateSeatsDisplay();
            };
        }

        seatsContainer.appendChild(seat);

        if (booked.includes("S" + i)) {
            seat.classList.add("booked");
        }

        seat.dataset.seat = "S" + i;
    }

    updateSeatsDisplay();
}

function updateSeatsDisplay() {
    document.querySelectorAll(".seat").forEach(seat => {
        seat.classList.toggle(
            "selected",
            selectedSeats.includes(seat.dataset.seat)
        );
    });

    document.getElementById("selectedSeats").textContent =
        selectedSeats.length ? selectedSeats.join(", ") : "None";

    updateTotal();
}

function updateTotal() {
    const movie = getMovie();
    const total = movie ? movie.price * selectedSeats.length : 0;

    document.getElementById("total").textContent = total;
}

function bookTickets() {
    const movie = getMovie();
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const date = document.getElementById("date").value;
    const time = document.getElementById("showTime").value;
    const theatre = document.getElementById("theatre").value;

    if (!movie || !date || !name || !phone || selectedSeats.length === 0) {
        alert("Please fill all details and select seats!");
        return;
    }

    if (!/^\d{10}$/.test(phone)) {
        alert("Enter a valid 10-digit mobile number");
        return;
    }

    if (date < getToday()) {
        alert("Please select today or a future date");
        return;
    }

    const key = getBookingKey();

    if (!bookedSeats[key]) {
        bookedSeats[key] = [];
    }

    const unavailable = selectedSeats.some(seat =>
        bookedSeats[key].includes(seat)
    );

    if (unavailable) {
        alert("One or more seats are already booked!");
        updateSeats();
        return;
    }

    bookedSeats[key].push(...selectedSeats);

    localStorage.setItem("bookedSeats", JSON.stringify(bookedSeats));

    const booking = {
        id: "CM" + Date.now(),
        name,
        phone,
        movie: movie.name,
        theatre,
        date,
        time,
        seats: [...selectedSeats],
        total: movie.price * selectedSeats.length
    };

    const allBookings = JSON.parse(
        localStorage.getItem("cinemaBookings") || "[]"
    );

    allBookings.push(booking);

    localStorage.setItem("cinemaBookings", JSON.stringify(allBookings));

    document.getElementById("ticketDetails").innerHTML = `
        <p><b>Booking ID:</b> ${booking.id}</p>
        <p><b>Name:</b> ${booking.name}</p>
        <p><b>Movie:</b> ${booking.movie}</p>
        <p><b>Theatre:</b> ${booking.theatre}</p>
        <p><b>Date:</b> ${booking.date}</p>
        <p><b>Time:</b> ${booking.time}</p>
        <p><b>Seats:</b> ${booking.seats.join(", ")}</p>
        <p><b>Total:</b> ₹${booking.total}</p>
    `;

    document.getElementById("confirmation").style.display = "flex";

    selectedSeats = [];
    updateSeats();
    updateTotal();
}

function showBookings() {
    const bookings = JSON.parse(
        localStorage.getItem("cinemaBookings") || "[]"
    );

    if (!bookings.length) {
        alert("No bookings found!");
        return;
    }

    alert(bookings.map(b =>
        `${b.movie} | ${b.date} | ${b.seats.join(", ")} | ₹${b.total}`
    ).join("\n\n"));
}

function closeModal() {
    document.getElementById("confirmation").style.display = "none";
}

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

document.getElementById("date").min = getToday();

movieSelect.addEventListener("change", updateSeats);
document.getElementById("date").addEventListener("change", updateSeats);
document.getElementById("showTime").addEventListener("change", updateSeats);
document.getElementById("theatre").addEventListener("change", updateSeats);

displayMovies();
loadMovieOptions();
updateSeats();