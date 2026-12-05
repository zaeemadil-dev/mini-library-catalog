
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    getDoc,
    addDoc,
    setDoc,
    doc,
    query,
    where,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBe4WYTc698E5DTvAD1ZllxDXPLtufjeOk",
  authDomain: "mini-library-catalog.firebaseapp.com",
  projectId: "mini-library-catalog",
  storageBucket: "mini-library-catalog.firebasestorage.app",
  messagingSenderId: "267370523755",
  appId: "1:267370523755:web:e725c6a152b5c4837e952e"
};

const firebaseApp = initializeApp(firebaseConfig);

const auth = getAuth(firebaseApp);

const db = getFirestore(firebaseApp);

console.log("Firebase connected successfully!");


let books = [
    {
        id: 1,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Business",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
        description: "An easy and practical guide to building good habits, breaking bad ones, and making small changes that lead to remarkable results.",
        available: true
    },
    {
        id: 2,
        title: "The Psychology of Money",
        author: "Morgan Housel",
        category: "Business",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",
        description: "A guide to understanding the psychological aspects of money and investing.",
        available: true
    },
    {
        id: 3,
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Technology",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
        description: "A handbook of agile software craftsmanship that will help you write better code.",
        available: true
    },
    {
        id: 4,
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        category: "Technology",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780262046305-L.jpg",
        description: "A comprehensive introduction to algorithms and their applications.",
        available: false
    },
    {
        id: 5,
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
        description: "A novel about a young shepherd who journeys to the Egyptian desert in search of a worldly treasure.",
        available: true
    },
    {
        id: 6,
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Science",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg",
        description: "A survey of the universe's history and future, from the Big Bang to black holes.",
        available: true
    },
    {
        id: 7,
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        category: "Business",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
        description: "A guide to financial independence and wealth building.",
        available: true
    },
    {
        id: 8,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        category: "Fiction",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
        description: "A classic American novel about the Jazz Age.",
        available: false
    },
    {
        id: 9,
        title: "Sapiens",
        author: "Yuval Noah Harari",
        category: "History",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
        description: "A brief history of humankind.",
        available: true
    }
];

async function seedBooks() {
    try {
        for (const book of books) {
            const bookId = book.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

            const bookRef = doc(db, "books", bookId);
            const bookSnapshot = await getDoc(bookRef);

            if (!bookSnapshot.exists()) {
                await setDoc(bookRef, book);
            }
        }

        console.log("All books saved to Firestore!");
    } catch (error) {
        console.error("Error saving books:", error);
    }
}

async function loadBooksFromFirestore() {
    try {
        const booksSnapshot = await getDocs(collection(db, "books"));

        books = booksSnapshot.docs.map((document) => ({
            ...document.data(),
            firestoreId: document.id
        }));

        console.log("Books loaded from Firestore:", books.length);

    } catch (error) {
        console.error("Error loading books:", error);
    }
}

async function loadUserLoans() {
    try {
        const user = auth.currentUser;

        if (!user) return;

        const loansQuery = query(
            collection(db, "loans"),
            where("userId", "==", user.uid)
        );

        const loansSnapshot = await getDocs(loansQuery);

        loans = loansSnapshot.docs.map(document => ({
            ...document.data(),
            id: document.id
        }));

        console.log("User loans loaded:", loans.length);

    } catch (error) {
        console.error("Error loading loans:", error);
    }
}


const booksContainer = document.getElementById("books-container");
const loansContainer = document.getElementById("loans-container");
const searchInput = document.getElementById("book-search");
const categoryFilter = document.getElementById("category-filter");
const emptyState = document.getElementById("books-empty");
const selectedBookPanel = document.getElementById("selected-book-content");
const detailsPlaceholder = document.getElementById("details-placeholder");

const selectedBookCover = document.getElementById("selected-book-cover");
const selectedBookTitle = document.getElementById("selected-book-title");
const selectedBookAuthor = document.getElementById("selected-book-author");
const selectedBookCategory = document.getElementById("selected-book-category");
const selectedBookDescription = document.getElementById("selected-book-description");
const selectedBookAvailability = document.getElementById("selected-book-availability");
const selectedRequestButton = document.getElementById("selected-request-button");

let selectedBookId = null;

let loans = JSON.parse(localStorage.getItem("libraryLoans")) || [];

function saveLoans() {
    localStorage.setItem("libraryLoans", JSON.stringify(loans));
}

function getBook(bookId) {
    return books.find(book =>
        book.id === Number(bookId) ||
        book.firestoreId === bookId
    );
}

function selectBook(bookId) {
    const book = getBook(bookId);

    if (!book) return;

    selectedBookId = book.id;

    selectedBookCover.src = book.coverUrl;
    selectedBookCover.alt = book.title + " book cover";

    selectedBookTitle.textContent = book.title;
    selectedBookAuthor.textContent = book.author;
    selectedBookCategory.textContent = book.category;
    selectedBookDescription.textContent = book.description;

    selectedBookAvailability.textContent =
        book.available ? "Available for loan" : "Currently unavailable";

    const existingLoan = loans.find(
        loan => loan.bookId === book.id &&
        (loan.status === "Pending" || loan.status === "Approved")
    );

    selectedRequestButton.disabled = !book.available || Boolean(existingLoan);

    if (!book.available) {
        selectedRequestButton.textContent = "Unavailable";
    } else if (existingLoan) {
        selectedRequestButton.textContent =
            existingLoan.status === "Pending" ? "Requested" : "Already Borrowed";
    } else {
        selectedRequestButton.textContent = "Request Loan";
    }

    detailsPlaceholder.hidden = true;
    selectedBookPanel.hidden = false;
}

function renderBooks() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredBooks = books.filter(book => {
        const matchesSearch =
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    booksContainer.innerHTML = filteredBooks.map(book => {
        const existingLoan = loans.find(
            loan => loan.bookId === book.id &&
            (loan.status === "Pending" || loan.status === "Approved")
        );

        let buttonText = "Request Loan";
        let buttonDisabled = false;

        if (existingLoan) {
            buttonText = existingLoan.status === "Pending"
                ? "Requested"
                : "Already Borrowed";

            buttonDisabled = true;
        } else if (!book.available) {
            buttonText = "Unavailable";
            buttonDisabled = true;
        }

        return `
            <article class="book-card" data-select-book="${book.id}">
            <div class="book-cover">
         <img
            src="${book.coverUrl}"
            alt="${book.title} book cover"
            loading="lazy"
            onerror="this.style.display='none'"
         >
            </div>

                <div class="book-details">
                    <span class="book-category">
                        ${book.category}
                    </span>

                    <h3>${book.title}</h3>
                    <p>${book.author}</p>

                    <div class="book-card-footer">
                        <span class="availability ${book.available ? "available" : ""}">
                            ${book.available ? "Available" : "Unavailable"}
                        </span>

                        <button
                            class="request-button"
                            data-book-id="${book.id}"
                            ${buttonDisabled ? "disabled" : ""}
                        >
                            ${buttonText}
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    emptyState.hidden = filteredBooks.length !== 0;
}

booksContainer.addEventListener("click", function(event) {
    if (event.target.closest("button")) return;

    const card = event.target.closest("[data-select-book]");

    if (!card) return;

    selectBook(card.dataset.selectBook);
});


function renderLoans() {
    if (loans.length === 0) {
        loansContainer.innerHTML = `
            <tr>
                <td colspan="4" class="table-empty">
                    No loan requests yet. Explore books to get started.
                </td>
            </tr>
        `;

        return;
    }

    loansContainer.innerHTML = loans.map(loan => {
        const book = getBook(loan.bookId) || {
    title: loan.bookTitle || "Unknown Book",
    author: loan.author || "Unknown Author"
};

        if (!book) return "";

        return `
            <tr>
                <td>
                    <strong>${book.title}</strong>
                    <br>
                    <span style="color: #89939B; font-size: 11px;">
                        ${book.author}
                    </span>
                    <br>
                    <span style="color: #89939B; font-size: 11px;">
                        Note: ${loan.note || "No note added"}
                    </span>
                </td>

                <td>${loan.requestDate}</td>

                <td>
                    <span class="loan-status ${loan.status.toLowerCase()}">
                        ${loan.status}
                    </span>
                </td>

                <td>
                    ${
                        loan.status === "Pending"
                        ? `
                            <button class="request-button edit-note-button" data-loan-id="${loan.id}">Edit Note</button>
                            <button class="request-button cancel-button" data-loan-id="${loan.id}">Cancel</button>
                        `
                        : "—"
                    }
                </td>
            </tr>
        `;
    }).join("");
}

loansContainer.addEventListener("click", async function(event) {
    const editButton = event.target.closest(".edit-note-button");

    if (!editButton) return;

    const loanId = editButton.dataset.loanId;

    const loan = loans.find(item => item.id === loanId);

    if (!loan) return;

    const newNote = prompt("Enter your loan request note:", loan.note || "");

    if (newNote === null) return;

    try {
        await updateDoc(doc(db, "loans", loanId), {
            note: newNote.trim(),
            updatedAt: serverTimestamp()
        });

        await loadUserLoans();

        renderApp();

        alert("Loan note updated successfully!");

    } catch (error) {
        console.error("Update error:", error);
        alert("Unable to update loan note.");
    }
});

loansContainer.addEventListener("click", async function(event) {
    const cancelButton = event.target.closest(".cancel-button");

    if (!cancelButton) return;

    const loanId = cancelButton.dataset.loanId;

    if (!confirm("Are you sure you want to cancel this loan request?")) {
        return;
    }

    try {
        await deleteDoc(doc(db, "loans", loanId));

        await loadUserLoans();

        renderApp();

        alert("Loan request cancelled successfully!");

    } catch (error) {
        console.error("Loan cancellation error:", error);
        alert("Unable to cancel loan request. Please try again.");
    }
});

function updateDashboard() {
    const activeLoans = loans.filter(
        loan => loan.status === "Approved"
    ).length;

    const pendingRequests = loans.filter(
        loan => loan.status === "Pending"
    ).length;

    document.getElementById("total-books").textContent = books.length;

    document.getElementById("available-books").textContent =
        books.filter(book => book.available).length;

    document.getElementById("active-loans").textContent = activeLoans;

    document.getElementById("pending-requests").textContent = pendingRequests;
}


function renderApp() {
    renderBooks();
    renderLoans();
    updateDashboard();
}

booksContainer.addEventListener("click", async function(event) {
    const button = event.target.closest("[data-book-id]");

    if (!button || button.disabled) return;

    const bookId = Number(button.dataset.bookId);
    const book = getBook(bookId);
    const user = auth.currentUser;

    if (!book || !book.available || !user) return;

    const alreadyRequested = loans.some(
        loan => loan.bookId === bookId &&
        (loan.status === "Pending" || loan.status === "Approved")
    );

    if (alreadyRequested) return;

    button.disabled = true;
    button.textContent = "Submitting...";

    try {
        await addDoc(collection(db, "loans"), {
            bookId: book.id,
            bookTitle: book.title,
            author: book.author,
            requestDate: new Date().toLocaleDateString(),
            status: "Pending",
            userId: user.uid,
            createdAt: serverTimestamp()
        });

        await loadUserLoans();
        renderApp();

        alert("Your loan request has been submitted successfully!");

    } catch (error) {
        console.error("Loan request error:", error);
        alert("Unable to submit loan request. Please try again.");
        renderApp();
    }
});


searchInput.addEventListener("input", renderBooks);

categoryFilter.addEventListener("change", renderBooks);

renderApp();

selectedRequestButton.addEventListener("click", async function() {
    if (selectedBookId === null || selectedRequestButton.disabled) return;

    const book = getBook(selectedBookId);
    const user = auth.currentUser;

    if (!book || !book.available || !user) return;

    const existingLoan = loans.find(
        loan => loan.bookId === book.id &&
        (loan.status === "Pending" || loan.status === "Approved")
    );

    if (existingLoan) return;

    selectedRequestButton.disabled = true;
    selectedRequestButton.textContent = "Submitting...";

    try {
        await addDoc(collection(db, "loans"), {
            bookId: book.id,
            bookTitle: book.title,
            author: book.author,
            requestDate: new Date().toLocaleDateString(),
            status: "Pending",
            userId: user.uid,
            createdAt: serverTimestamp()
        });

        await loadUserLoans();

        renderApp();
        selectBook(selectedBookId);

        alert("Your loan request has been submitted successfully!");

    } catch (error) {
        console.error("Loan request error:", error);

        selectedRequestButton.disabled = false;
        selectedRequestButton.textContent = "Request Loan";

        alert("Unable to submit your loan request. Please try again.");
    }
});



const authScreen = document.getElementById("auth-screen");
const appContainer = document.querySelector(".app-container");

const authForm = document.getElementById("auth-form");
const loginTab = document.getElementById("show-login");
const signupTab = document.getElementById("show-signup");

const nameField = document.getElementById("name-field");
const nameInput = document.getElementById("auth-name");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");

const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");

const profileName = document.querySelector(".user-info strong");

let authMode = "login";

loginTab.addEventListener("click", function () {
    authMode = "login";

    nameField.hidden = true;
    nameInput.required = false;

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    authSubmit.textContent = "Login";
    authMessage.textContent = "";
});

signupTab.addEventListener("click", function () {
    authMode = "signup";

    nameField.hidden = false;
    nameInput.required = true;

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    authSubmit.textContent = "Create Account";
    authMessage.textContent = "";
});

authForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const fullName = nameInput.value.trim();

    authSubmit.disabled = true;
    authMessage.textContent = "Please wait...";
    authMessage.style.color = "#657080";

    try {
        if (authMode === "signup") {
            if (!fullName) {
                throw new Error("Please enter your full name.");
            }

            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await updateProfile(result.user, {
                displayName: fullName
            });

            authMessage.textContent = "Account created successfully!";
        } else {
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            authMessage.textContent = "Login successful!";
        }

    } catch (error) {
        authMessage.textContent = error.message;
        authMessage.style.color = "#D14343";
    } finally {
        authSubmit.disabled = false;
    }
});

onAuthStateChanged(auth, async function(user) {
    if (user) {
        authScreen.hidden = true;
        appContainer.hidden = false;

        profileName.textContent = user.displayName || user.email;

        await seedBooks();

        await loadBooksFromFirestore();

        await loadUserLoans();

        renderApp();

    } else {
        authScreen.hidden = false;
        appContainer.hidden = true;
    }
});


const signoutButton = document.getElementById("signout-button");

signoutButton.addEventListener("click", async function() {
    try {
        await signOut(auth);
        alert("You have signed out successfully!");
    } catch (error) {
        console.error("Sign out error:", error);
        alert("Unable to sign out. Please try again.");
    }
});


document.addEventListener("click", function(event) {
    const clickedLink = event.target.closest(
        'a[href="#dashboard"], a[href="#books"], a[href="#my-loans"]'
    );

    if (!clickedLink) return;

    const target = clickedLink.getAttribute("href");

    document.querySelectorAll(".sidebar-nav .nav-link").forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === target);
    });
});

lucide.createIcons();


