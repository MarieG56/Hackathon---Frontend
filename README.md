# CGV Analyzer - Frontend

This project is the web interface for the **CGV Analyzer** application, developed as part of the Hackathon. The application allows users to analyze, understand, and track the history of changes in Terms and Conditions (CGV) from various websites.

## 🚀 Technologies Used

This project was initialized with [Next.js](https://nextjs.org) and uses the following technologies:

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Form Management**: [Formik](https://formik.org/) & [Yup](https://github.com/jquense/yup)
- **Drag-and-drop**: [@hello-pangea/dnd](https://github.com/hello-pangea/dnd) for preferences reordering
- **Authentication**: JWT management via `chrome.storage.local` (priority) with fallback to `localStorage` for development.

## 📁 Project Structure

The main project structure is located in the `src/` folder:

- `app/`: Contains application routes (Next.js App Router).
  - `/login`: Login page.
  - `/register`: Account creation page.
  - `/dashboard`: Main dashboard (home page after login).
  - `/report`: Latest analysis report page.
  - `/history`: List of analysis history.
  - `/history/[id]`: History details for a specific site.
  - `/preferences`: Clause display preferences management.
  - `/settings`: User data modification (email, password).
- `components/`: Reusable React components (Navbar, AuthForm, History, etc.).
- `services/`: Services for API calls (authentication, reports).
- `utils/`: Utility functions (e.g., `auth.ts` for JWT token management, `preferences.ts` for user preferences).
- `styles/`: Global CSS files.

## 🛠️ Installation and Setup

1. **Clone the repository** (if not already done):
   ```bash
   git clone https://github.com/MarieG56/Hackathon---Frontend.git
   cd Hackathon---Frontend
   ```

   This repository is the public **GitHub** copy. The hackathon **GitLab** frontend (same codebase, private to the event org) is:  
   `https://git.hackathon26.alt-tech.bzh/niji/front.git` — clone into `front` if you use that remote.

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env.local` file at the project root:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```
   This variable points to the backend API URL.

4. **Launch the backend server** (required):
   Make sure the backend server is running. The backend API still lives on the hackathon GitLab: [backend repository](https://git.hackathon26.alt-tech.bzh/niji/back).

   With Docker (from a clone of that backend repo, typically as a sibling folder named `back`):
   ```bash
   cd ../back
   docker compose up
   ```

5. **Launch the development server**:
   ```bash
   npm run dev
   ```

6. **Access the application**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📊 Clause Categories

The application analyzes Terms and Conditions according to 5 standardized categories:

- **`personal_data`**: Collection and use of personal data
- **`third_party`**: Resale or sharing with third parties
- **`abusive`**: Potentially abusive clauses
- **`retention`**: Data retention period
- **`recourse`**: Rights of recourse and withdrawal

Each category receives a score and severity level (low, medium, high) that contribute to the site's overall score.

## 🔒 Authentication

The application uses the backend API for authentication:
- **Registration**: Create an account on `/register` with an email address and password (min. 8 characters).
- **Login**: Log in on `/login` to obtain a JWT token.
- The username is automatically derived from the email address during registration.

### API Endpoints Used
- `POST /auth/register`: Create a new account
- `POST /auth/login`: Login and obtain JWT token

### Token Storage
- **In production / with extension**: The token is stored in `chrome.storage.local` so the Chrome extension can access it and verify user authentication.
- **In development**: If `chrome.storage.local` is not available, the token is automatically stored in `localStorage` (with a warning in the console). This allows development and testing in a standard browser.

### Error Handling
- Error 401: Incorrect credentials
- Error 409: Email already in use (registration only)

## ⚙️ User Preferences

Users can customize their experience via the `/preferences` page:
- Selection of clauses to display in reports
- Drag-and-drop reordering by priority
- Automatic saving to `chrome.storage.local`
- Preferences are applied to all analysis reports

## 🔌 Chrome Extension Integration

The web application is designed to integrate with the Chrome extension:

### Authentication Flow
1. The extension checks if the user is logged in by consulting `chrome.storage.local`
2. If not logged in, the extension redirects to `/login?returnTo=<original_url>`
3. After successful login, the user is redirected to the original URL

### Protected Routes
- Protected routes (dashboard, history, report, etc.) automatically verify authentication
- In case of unauthorized access, redirect to `/login` with the `returnTo` parameter

### Data Sharing
- The JWT token is stored in `chrome.storage.local` to be accessible by the extension
- User preferences are also shared via `chrome.storage.local`

## 🔗 API Integration

### ✅ Integrated Features

The following components use the backend API in real-time:

1. **Authentication** (`src/services/authService.ts`)
   - Registration and login with backend API
   - Automatic JWT token management
   - Post-login redirection with extension support

2. **Reports** (`src/services/reportService.ts`)
   - `GET /reports`: Retrieve all reports
   - `GET /reports/:id`: Retrieve a specific report
   - `POST /reports/text`: Analyze Terms and Conditions from text
   - `POST /reports/pdf`: Analyze Terms and Conditions from PDF
   - `DELETE /reports/:id`: Delete a report

3. **Updated Components**
   - `Dashboard`: Displays statistics and recent analyses from the API
   - `History`: Lists all reports with filtering and sorting
   - `HistoryDetail`: Displays complete version history for a specific site
   - `Report`: Displays the latest analyzed report with user preferences

### Advanced Features

- **Intelligent Deduplication**: Sites appear only once in history and dashboard (most recent analysis)
- **Missing Clause Handling**: All 5 standard clause types are always displayed, with visual indicators for missing data
- **Version History**: Each site maintains a complete history of its analyses with automatic change detection (global score, new/removed clauses, severity changes)

## Continuous integration

Pushes and pull requests to `main` or `master` run [GitHub Actions](https://docs.github.com/en/actions) (`.github/workflows/ci.yml`): `npm ci` and `npm run build`. Dependency update PRs can be opened by Dependabot (`.github/dependabot.yml`).

## 🧪 Development and Testing

### Available Scripts
```bash
npm run dev       # Launch development server
npm run build     # Compile application for production
npm run start     # Launch application in production mode
npm run lint      # Check code with ESLint
```

### Testing the Application

1. **With local backend**:
   - Make sure the backend is running on `http://localhost:8080`
   - Create an account via `/register`
   - Test Terms and Conditions analysis (requires a report created from the backend)

2. **Without backend**:
   - The application will display connection errors
   - Authentication pages will work but requests will fail
   - Use mocked data in `HistoryDetail` to test the UI

### Application States

Each main component manages three states:
- **Loading**: Display a spinner during loading
- **Error**: Error message with "Retry" button
- **Empty**: Informative message when no data is available

## 📝 Important Notes

- **CORS**: The backend must allow requests from `http://localhost:3000`
- **JWT Token**: The token is sent in the `Authorization: Bearer <token>` header
- **Data Format**: Dates are in ISO 8601 format from the API and converted to French DD/MM/YYYY format for display
- **Scores**: Scores are out of 100 with color thresholds:
  - 🔴 Red: 0-49
  - 🟠 Orange: 50-75
  - 🟢 Green: 76-100

---

*Project generated with `create-next-app`.*
