const API_URL = "https://6b225db341ba3cb43e905bd6.mockapi.io/bookings";

// 1. Get HTML elements
const usernameInput = document.getElementById("username");
const seatInput = document.getElementById("seatNumber");
const searchInput = document.getElementById("searchSeat");
const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");
const bookingList = document.getElementById("bookingList");
const totalBookings = document.getElementById("totalBookings");

// 2. Variables
let bookings = [];  // list of all bookings
let editId = null;  // null = adding, otherwise = id of booking being edited

// 3. GET: fetch bookings from API
async function getBookings() {
    try {
        const response = await axios.get(API_URL);
        bookings = response.data;
        showBookings();
    } catch (error) {
        bookingList.innerHTML = '<li class="empty">Unable to load bookings.</li>';
    }
}

// 4. Show bookings on screen
function showBookings() {
    bookingList.innerHTML = "";               // clear old list
    totalBookings.textContent = bookings.length;

    const search = searchInput.value.trim();
    let found = false;

    for (const booking of bookings) {
        // if user typed a seat number, skip other seats
        if (search !== "" && Number(booking.seatNumber) !== Number(search)) {
            continue;
        }

        found = true;

        const li = document.createElement("li");
        li.innerHTML = `
            <div class="booking-info">
                <strong class="name"></strong>
                <div class="seat"></div>
            </div>
            <div class="actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>`;

        // textContent (not innerHTML) so typed names can never run as code
        li.querySelector(".name").textContent = "Name: " + booking.username;
        li.querySelector(".seat").textContent = "Seat Number: " + booking.seatNumber;

        li.querySelector(".edit-btn").onclick = function () {
            editBooking(booking);
        };
        li.querySelector(".delete-btn").onclick = function () {
            deleteBooking(booking.id);
        };

        bookingList.appendChild(li);
    }

    if (found === false) {
        bookingList.innerHTML = '<li class="empty">No bookings found.</li>';
    }
}

// 5. Add or update a booking
addBtn.addEventListener("click", async function () {
    const username = usernameInput.value.trim();
    const seatNumber = Number(seatInput.value);

    // check empty name, and seat must be a whole number 1 or more
    if (username === "" || !Number.isInteger(seatNumber) || seatNumber < 1) {
        alert("Please enter a username and a valid seat number (1, 2, 3...).");
        return;
    }

    addBtn.disabled = true;  // stop double-clicks

    try {
        // load the latest bookings so the seat check is up to date
        const response = await axios.get(API_URL);
        bookings = response.data;

        // check if seat is already booked by someone else
        for (const booking of bookings) {
            if (Number(booking.seatNumber) === seatNumber && booking.id !== editId) {
                alert("This seat is already booked!");
                showBookings();
                return;
            }
        }

        const data = { username: username, seatNumber: seatNumber };

        if (editId === null) {
            await axios.post(API_URL, data);                  // POST = add
        } else {
            await axios.put(API_URL + "/" + editId, data);    // PUT = update
        }

        resetForm();
        getBookings();
    } catch (error) {
        alert("Something went wrong. Please try again.");
    } finally {
        addBtn.disabled = false;
    }
});

// 6. Edit: put booking details back into the form
function editBooking(booking) {
    usernameInput.value = booking.username;
    seatInput.value = booking.seatNumber;
    editId = booking.id;
    addBtn.textContent = "Update Booking";
    cancelBtn.hidden = false;
}

// 7. DELETE a booking
async function deleteBooking(id) {
    if (!confirm("Delete this booking?")) {
        return;
    }

    try {
        await axios.delete(API_URL + "/" + id);

        // if we were editing this booking, clear the form
        if (editId === id) {
            resetForm();
        }

        getBookings();
    } catch (error) {
        alert("Unable to delete booking.");
    }
}

// 8. Reset form back to "add" mode
function resetForm() {
    usernameInput.value = "";
    seatInput.value = "";
    editId = null;
    addBtn.textContent = "Add Booking";
    cancelBtn.hidden = true;
}

// 9. Events and first load
searchInput.addEventListener("input", showBookings);
cancelBtn.addEventListener("click", resetForm);
getBookings();
