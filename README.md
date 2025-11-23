# FinWise - Expense Tracker Application

A full-stack MERN (MongoDB, Express, React, Node.js) expense tracker application for managing budgets and tracking expenses.

## Features

- **User Authentication**: Secure login and registration
- **Dashboard**: Visual overview with charts showing spending by category and budget vs expense comparison
- **Budget Management**: Set monthly income and allocate budgets across categories (Food, Utilities, Transport, Personal, Entertainment)
- **Expense Tracking**: Log expenses with date, category, and description
- **Reports**: Monthly budget reports with detailed breakdowns
- **Profile Management**: Customize currency, savings goals, and account settings

## Tech Stack

### Backend

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend

- React
- React Router for navigation
- Recharts for data visualization
- Axios for API calls

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)

### Backend Setup

1. Navigate to the server directory:

```bash
cd server
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

   - Update `.env` file with your MongoDB connection string
   - Change JWT_SECRET to a secure random string

4. Start the server:

```bash
npm run dev
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:

```bash
cd client
```

2. Install dependencies:

```bash
npm install
```

3. Start the React application:

```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## Usage

1. **Register**: Create a new account with your name, email, and password
2. **Login**: Sign in with your credentials
3. **Set Budget**: Go to the Budgets page to set your monthly income and allocate budgets
4. **Log Expenses**: Track your daily expenses in the Expenses page
5. **View Dashboard**: See visual representations of your spending on the Home page
6. **Generate Reports**: Check detailed budget reports in the Report page
7. **Manage Profile**: Update settings, currency preferences, and savings goals

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Budgets

- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create/update budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Expenses

- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/summary` - Get expense summary by category

### Users

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/change-password` - Change password
- `DELETE /api/users/reset-data` - Delete all user data

## Design

The application follows the FinWise design with:

- Blue gradient header with white "FinWise" branding
- Light blue stat cards for key metrics
- Pie charts and bar charts for visual data representation
- Color-coded alerts and warnings
- Responsive design for mobile and desktop

## License

MIT
