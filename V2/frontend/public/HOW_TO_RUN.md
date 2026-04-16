# How to Run GladME Studio V2

This document provides instructions on how to start both the backend and frontend servers for GladME Studio V2.

## Prerequisites
- Node.js (for the frontend)
- Python 3.8+ (for the backend)

## 1. Starting the Backend Server

The backend is a Python application built with FastAPI and SQLite.

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd i:\projects\research\GladMe-Studio\V2\backend
   ```
2. (Optional but recommended) Create and activate a virtual environment.
3. Install the required dependencies (if not already installed):
   ```bash
   pip install fastapi uvicorn sqlalchemy
   ```
4. Start the server:
   ```bash
   uvicorn main:app --reload --port 8001
   ```
   The backend will run on `http://localhost:8001`.

## 2. Starting the Frontend Server

The frontend is a React application built with Vite.

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd i:\projects\research\GladMe-Studio\V2\frontend
   ```
2. Install the necessary Node modules:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The terminal will output a URL (usually `http://localhost:5173/`) where you can view the application in your browser.
