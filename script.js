// MockAPI endpoint (resource name: bookings)
const API_URL = "https://6b225db341ba3cb43e905bd6.mockapi.io/bookings";

// Get the HTML elements
const usernameInput = document.getElementById("username");
const seatInput = document.getElementById("seatNumber");
const searchInput = document.getElementById("searchSeat");
const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");
const bookingList = document.getElementById("bookingList");
const totalBookings = document.getElementById("totalBookings");

let bookings = []; // all bookings from the API
let editId = null; // id of the booking being edited (null = adding new)

// GET: load all bookings from the API
async function getBookings() {
    const response = await axios.get(API_URL);
    bookings = response.data;
    displayBookings();
}

// Show bookings on the page (filtered by the search box)
function displayBookings() {
    bookingList.innerHTML = "";
    totalBookings.textContent = bookings.length;

    const search = searchInput.value.trim();
    const filtered = bookings.filter(
        b => search === "" || String(b.seatNumber) === search
    );

    if (filtered.length === 0) {
        bookingList.innerHTML = '<li class="empty">No bookings found.</li>';
        return;
    }

    filtered.forEach(booking => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div class="booking-info">
                <strong>Name: ${booking.username}</strong>
                <div>Seat Number: ${booking.seatNumber}</div>
            </div>
            <div class="actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>`;

        li.querySelector(".edit-btn").onclick = () => editBooking(booking);
        li.querySelector(".delete-btn").onclick = () => deleteBooking(booking.id);

        bookingList.appendChild(li);
    });
}

// POST (add) or PUT (update) a booking
addBtn.addEventListener("click", async () => {
    const username = usernameInput.value.trim();
    const seatNumber = Number(seatInput.value);

    if (!username || !seatNumber) {
        alert("Please enter username and seat number.");
        return;
    }

    // Seat already taken by someone else?
    const taken = bookings.some(
        b => b.seatNumber === seatNumber && b.id !== editId
    );
    if (taken) {
        alert("This seat is already booked!");
        return;
    }

    const data = { username, seatNumber };

    if (editId) {
        await axios.put(`${API_URL}/${editId}`, data);
    } else {
        await axios.post(API_URL, data);
    }

    resetForm();
    getBookings();
});

// Fill the form with the booking to edit
function editBooking(booking) {
    usernameInput.value = booking.username;
    seatInput.value = booking.seatNumber;
    editId = booking.id;
    addBtn.textContent = "Update Booking";
    cancelBtn.hidden = false;
}

// DELETE a booking
async function deleteBooking(id) {
    if (!confirm("Delete this booking?")) return;
    await axios.delete(`${API_URL}/${id}`);
    getBookings();
}

// Clear the form and go back to "add" mode
function resetForm() {
    usernameInput.value = "";
    seatInput.value = "";
    editId = null;
    addBtn.textContent = "Add Booking";
    cancelBtn.hidden = true;
}

searchInput.addEventListener("input", displayBookings);
cancelBtn.addEventListener("click", resetForm);

getBookings();
