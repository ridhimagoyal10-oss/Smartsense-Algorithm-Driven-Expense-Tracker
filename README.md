# Smartsense Expense Tracker

A modern web application built to help you track your personal finances efficiently. Smartsense provides a clear dashboard to monitor your spending habits, manage your expenses, and stay on top of your financial goals.

## 🚀 Overview

Smartsense Expense Tracker is a full-stack application that provides users with a reliable way to record, categorize, and review their daily expenses. It features a clean, responsive user interface and utilizes a Node.js backend with local JSON storage for quick setup and lightweight data persistence.

## ✨ Features

- **User Authentication:** Secure login system to keep your financial data private.
- **Expense Tracking:** Easily add, categorize, and view your daily expenses.
- **JSON Data Storage:** Lightweight and fast local storage mechanism using JSON files—perfect for personal use and simple deployment.
- **Responsive Design:** Clean and modern interface accessible on both desktop and mobile devices.

## 🛠 Tech Stack

- **Frontend:** HTML5, Vanilla CSS, JavaScript
- **Backend:** Node.js
- **Database/Storage:** Local JSON file storage

## 📦 Installation

To get a local copy up and running, follow these simple steps.

### Prerequisites

- [Node.js](https://nodejs.org/) installed on your machine.

### Setup

1. **Clone the repository** (if applicable)
   ```sh
   git clone https://github.com/your-username/smartsense-expense-tracker.git
   ```

2. **Navigate into the project directory**
   ```sh
   cd smartsense-expense-tracker
   ```

3. **Install NPM packages**
   ```sh
   npm install
   ```

4. **Start the development server**
   ```sh
   node server.js
   ```

## 💻 Usage

1. Open your web browser and navigate to `http://localhost:3000` (or the port specified in your console).
2. Register for a new account or log in with your existing credentials.
3. Use the dashboard to **add new expenses**, select categories, and track your history.
4. Your data will be automatically saved to the local JSON file and persistent across sessions.

## 🚀 Deployment

When you are ready to deploy Smartsense Expense Tracker to a production environment:

1. **Hosting Platform:** You can deploy this Node.js application on platforms like [Render](https://render.com/), [Heroku](https://www.heroku.com/), [Railway](https://railway.app/), or a traditional VPS (like DigitalOcean).
2. **Note on JSON Storage:** Because the app uses local JSON files for storage, serverless environments (like Vercel or AWS Lambda) or ephemeral file systems may reset the data file on each deployment or sleep cycle. For production deployment on those specific types of platforms, you might need to eventually upgrade the JSON storage to a hosted database service (like MongoDB Atlas or a managed SQL database). However, for a standard VM or basic container deployment with persistent volumes, the current JSON storage will work perfectly!
3. **Start Command:** Make sure your `package.json` has a `"start": "node server.js"` script defined for hosting platforms to know how to run your app.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
