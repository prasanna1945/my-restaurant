# Restaurant Website Project

## Overview

This project is a **full-stack restaurant website** that allows users to browse menu items, place orders, leave ratings and reviews, and track their orders. It also includes admin functionality to manage orders. The backend uses **Firebase Firestore**, and menu images are fetched from the **Spoonacular API**.  

### Key Features

- Browse dishes with **price, description, ingredients, and instructions**.
- **Add to cart** and **place orders** (authenticated users only).
- Dish details page with **ratings and reviews** (purchasers only).
- **Admin panel** to mark orders as delivered.
- Authentication via **Firebase Auth** (Email/Password & Google login).

### Tech Stack

- **Frontend:** HTML, CSS, JavaScript  
- **Backend:** Firebase Firestore, Firebase Auth  
- **APIs:** Spoonacular API  
- **Hosting:** Firebase Hosting / any static hosting  

### Setup Instructions

1. **Clone the repository**:

```bash
git clone https://github.com/your-username/restaurant-website.git
cd restaurant-website
```

2. **Configure Firebase**:

- Create a Firebase project.
- Enable **Firestore** and **Authentication** (Email/Password & Google).
- Replace the config in `firebase.js` with your project credentials.

3. **Seed Menu Data**:

- Use Spoonacular API to fetch dishes.
- Each dish document must include:  
  `title`, `description`/`summary`, `price`, `image`, `ingredients`, `instructions`, `rating` (default 0).

4. **Run Locally**:

- Open `index.html` in your browser.  
- Or use a local server (e.g., VS Code Live Server).

---

### File Structure

```
restaurant-website/
├─ index.html           # Home page / menu
├─ dish.html            # Dish details page
├─ cart.html            # Cart page
├─ orders.html          # Orders page
├─ login.html           # Login page
├─ signup.html          # Signup page
├─ firebase.js          # Firebase configuration
├─ script.js            # Main JS for all pages
├─ style.css            # Optional CSS file
```

---

### Screenshots

![alt text](<Screenshot 2025-09-29 141820.png>)

![alt text](<Screenshot 2025-09-29 141844.png>)

![alt text](<Screenshot 2025-09-29 165033.png>)

![alt text](<Screenshot 2025-09-29 165312.png>)

![alt text](<Screenshot 2025-09-29 145801.png>)

![alt text](<Screenshot 2025-09-29 154626.png>)

---

### Notes

- Only users who purchased a dish can leave a review.
- Average rating is calculated dynamically after each review.
- Admin role is stored in Firestore (`role: "admin"`).
- Cart and orders are linked to the authenticated user.

---

### Future Improvements

- Pagination and filters for menu.
- Enhanced UI/UX with React/Vue.
- Payment gateway integration.
- Push notifications for order status.



