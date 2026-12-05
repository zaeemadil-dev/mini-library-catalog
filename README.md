# Mini Library Catalog

### About the Project

Mini Library Catalog is a web application developed as part of the Advanced Database Management System course.

The purpose of this project is to provide a simple digital platform where users can browse books and manage their loan requests. Users can create an account, log in, explore the available book collection, and keep track of their own requests.

The application is built using HTML, CSS, JavaScript, and Firebase.

### Features

**User Account**
- Create a new account and log in using email and password.
- Sign out from the application.
- View a personalized user profile.

**Book Catalog**
- Browse the available collection of books.
- View book details, including title, author, category, and description.
- Search books by title or author.
- Filter books by category.
- Check book availability.

**Loan Requests**
- Submit a request for an available book.
- View personal loan requests and their status.
- Add or edit a note to a pending request.
- Cancel a pending request.

**Dashboard**
- View library statistics.
- Explore book categories.
- Keep track of personal loan activity.

### Technologies Used

- HTML5
- CSS3
- JavaScript
- Firebase Authentication
- Cloud Firestore

### Database Structure

The application uses Cloud Firestore with two main collections:

**Books**

Contains the book catalog, including book titles, authors, categories, descriptions, cover images, and availability.

**Loans**

Stores loan requests along with the related book information, user ID, request date, status, and optional notes.

### Database Operations

The project includes the following CRUD operations:

| Operation | Functionality |
|---|---|
| Create | Submit a loan request |
| Read | Display books and personal loan requests |
| Update | Edit a loan request note |
| Delete | Cancel a pending loan request |

### Security

Firebase Authentication is used to manage user accounts. Firestore Security Rules restrict access to authenticated users and ensure that users can access and manage only their own loan requests.

Book records are available for authenticated users, while changes to the seeded book collection are restricted.

### Firebase Plan

The project uses the Firebase Spark (Free) Plan.

### Project Files

- `index.html` – Main structure of the application.
- `style.css` – Styling and layout.
- `script.js` – JavaScript functionality and Firebase integration.

### Project Links

**GitHub Repository:**  
https://github.com/zaeemadil-dev/mini-library-catalog

**LinkedIn:**
www.linkedin.com/in/zaeem-adil-a02603433

**Live Website:**  
https://mini-library-catalog.vercel.app

### Developed By

**Ahmad Zaeem Adil**  
BS Computer Science  
The Islamia University of Bahawalpur
S25BDOCS1M01149

**Course:** Advanced Database Management System
**Instructor** Muhammad Ibrar Bashir