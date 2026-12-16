
// MockAPI endpoint
const API_URL =
    "https://6b225db341ba3cb43e905bd6.mockapi.io/bookings";

// HTML elements
const usernameInput = document.getElementById("username");
const seatInput = document.getElementById("seatNumber");
const searchInput = document.getElementById("searchSeat");

const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");

const bookingList = document.getElementById("bookingList");
const totalBookings = document.getElementById("totalBookings");

// Store bookings
let bookings = [];
let editId = null;

// GET: Fetch all bookings
async function getBookings() {
    try {
        const response = await axios.get(API_URL);

        bookings = response.data;

        displayBookings();

    } catch (error) {
        console.error("Error fetching bookings:", error);

        bookingList.innerHTML =
            '<li class="empty">Unable to load bookings. Please try again.</li>';
    }
}

// Display bookings
function displayBookings() {
    bookingList.innerHTML = "";

    totalBookings.textContent = bookings.length;

    const searchValue = searchInput.value.trim();

    const filteredBookings = bookings.filter(booking =>
        searchValue === "" ||
        String(booking.seatNumber) === searchValue
    );

    if (filteredBookings.length === 0) {
        const message = document.createElement("li");

        message.className = "empty";
        message.textContent = "No bookings found.";

        bookingList.appendChild(message);
        return;
    }

    filteredBookings.forEach(booking => {
        const li = document.createElement("li");

        const info = document.createElement("div");
        info.className = "booking-info";

        const name = document.createElement("strong");
        name.textContent = "Name: " + booking.username;

        const seat = document.createElement("div");
        seat.textContent = "Seat Number: " + booking.seatNumber;

        info.append(name, seat);

        const actions = document.createElement("div");
        actions.className = "actions";

        // Edit button
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            editBooking(booking);
        });

        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteBooking(booking.id);
        });

        actions.append(editBtn, deleteBtn);

        li.append(info, actions);

        bookingList.appendChild(li);
    });
}

// POST / PUT: Add or update booking
addBtn.addEventListener("click", async () => {
    const username = usernameInput.value.trim();
    const seatValue = seatInput.value.trim();
    const seatNumber = Number(seatValue);

    // Validate inputs
    if (!username || !seatValue) {
        alert("Please enter username and seat number.");
        return;
    }

    if (!Number.isInteger(seatNumber) || seatNumber < 1) {
        alert("Please enter a valid seat number.");
        return;
    }

    // Check duplicate seats
    const duplicateSeat = bookings.some(booking =>
        Number(booking.seatNumber) === seatNumber &&
        String(booking.id) !== String(editId)
    );

    if (duplicateSeat) {
        alert("This seat is already booked!");
        return;
    }

    const userDetails = {
        username: username,
        seatNumber: seatNumber
    };

    addBtn.disabled = true;

    try {
        if (editId !== null) {

            // PUT: Update booking
            await axios.put(
                `${API_URL}/${editId}`,
                userDetails
            );

            alert("Booking updated successfully!");

        } else {

            // POST: Add booking
            await axios.post(API_URL, userDetails);

            alert("Booking added successfully!");
        }

        resetForm();

        await getBookings();

    } catch (error) {
        console.error("Error saving booking:", error);

        alert("Unable to save booking. Please try again.");

    } finally {
        addBtn.disabled = false;
    }
});

// Edit booking
function editBooking(booking) {
    usernameInput.value = booking.username;
    seatInput.value = booking.seatNumber;

    editId = booking.id;

    addBtn.textContent = "Update Booking";
    cancelBtn.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// DELETE: Delete booking
async function deleteBooking(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this booking?"
    );

    if (!confirmDelete) return;

    try {
        await axios.delete(`${API_URL}/${id}`);

        alert("Booking deleted successfully!");

        if (String(editId) === String(id)) {
            resetForm();
        }

        await getBookings();

    } catch (error) {
        console.error("Error deleting booking:", error);

        alert("Unable to delete booking.");
    }
}

// Reset form
function resetForm() {
    usernameInput.value = "";
    seatInput.value = "";

    editId = null;

    addBtn.textContent = "Add Booking";
    cancelBtn.hidden = true;
}

// Search by seat number
searchInput.addEventListener("input", displayBookings);

// Cancel editing
cancelBtn.addEventListener("click", resetForm);

// Load bookings when page opens
getBookings();
