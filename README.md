# AI Chatbot – Full-Stack AI Assistant

A full-stack AI chatbot application that allows users to interact with an AI assistant, manage conversations, and access their chat history. Built with HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and the Groq API.

## Features

- **AI-Powered Conversations:** Generate AI responses using the Groq API.
- **User Authentication:** Secure registration and login using JWT authentication.
- **Password Security:** Passwords are hashed using bcrypt before being stored.
- **Chat Management:** Create, view, and delete conversations.
- **Persistent Chat History:** Store conversations and messages in MongoDB.
- **Automatic Chat Titles:** Generate conversation titles from the first user message.
- **User Profile Management:** View and update profile information.
- **Password Management:** Change the account password securely.
- **Responsive Interface:** Clean chat interface designed for desktop and mobile devices.
- **Interactive Chat UI:** Typing area, auto-resizing textarea, and keyboard-based message submission.
- **Secure API Handling:** Keep API credentials on the backend rather than exposing them in frontend code.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI Integration | Groq API |
| AI Model | `openai/gpt-oss-120b` |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| Libraries | dotenv, cors |

## Project Structure

```text
ai-chatbot/
├── middleware/
│   └── auth.js
├── models/
│   ├── Chat.js
│   └── User.js
├── public/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── script.js
│   └── styles.css
├── routes/
│   ├── auth.js
│   ├── chat.js
│   └── user.js
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── vercel.json
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-chatbot.git
```

Navigate to the project directory:

```bash
cd ai-chatbot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
JWT_SECRET=your_secure_jwt_secret
```

Replace the placeholder values with your actual MongoDB connection string, Groq API key, and a strong JWT secret.

You can obtain a Groq API key from [Groq Console](https://console.groq.com/).

### 4. Start the application

```bash
npm start
```

Open the application in your browser:

```text
http://localhost:3000
```

Register an account to start chatting with the AI assistant.

## How It Works

1. A user registers or logs in to the application.
2. The backend verifies the user's credentials and generates a JWT.
3. The authenticated user creates a conversation or selects an existing chat.
4. The frontend sends the message to the Express backend.
5. The backend forwards the message to the Groq API.
6. The AI-generated response is returned to the frontend.
7. User messages and AI responses are saved in MongoDB for future access.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in to an existing account |

### Chat Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat` | Send a message to the AI assistant |
| GET | `/api/chats` | Retrieve all conversations |
| POST | `/api/chats` | Create a new conversation |
| GET | `/api/chats/:id` | Retrieve a conversation with messages |
| POST | `/api/chats/:id/messages` | Add a message to a conversation |
| DELETE | `/api/chats/:id` | Delete a conversation |

### User Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/user/me` | Retrieve the current user's profile |
| PUT | `/api/user/me` | Update profile information |
| PUT | `/api/user/password` | Change account password |

Protected endpoints require a valid JWT in the request's `Authorization` header:

```text
Authorization: Bearer <your_jwt_token>
```

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Port on which the server runs |
| `MONGODB_URI` | MongoDB database connection string |
| `GROQ_API_KEY` | API key for Groq AI |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens |

**Important:** Never commit your `.env` file or expose your API keys in frontend code.

## Future Improvements

- Support multiple AI models.
- Add streaming AI responses.
- Implement conversation search.
- Add chat renaming functionality.
- Improve error handling and loading states.
- Add message editing and regeneration.
- Introduce rate limiting and additional security measures.

## Author

**Hiten Prasad**

- GitHub: [Your GitHub Profile](https://github.com/Hiten372)
- LinkedIn: [Your LinkedIn Profile](https://www.linkedin.com/in/hitenprasad/)

---

If you found this project useful, consider giving it a ⭐ on GitHub!
