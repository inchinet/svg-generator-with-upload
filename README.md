# VectorCraft AI (Local Version)

An AI-powered SVG generation tool using Google's Gemini 3 Pro model. This application allows you to generate and refine SVG graphics using text prompts and image uploads.

## Prerequisites
- VPN to USA for some countries

- [Node.js](https://nodejs.org/) (Version 18 or higher is recommended)
- [npm](https://www.npmjs.com/) (Included with Node.js)

## Installation

1.  **Download the source code** to your local machine.
2.  Open your terminal or command prompt in the project directory.
3.  **Install dependencies**:
    ```bash
    npm install
    ```

## Configuration

1.  Create a file named `.env` in the root directory of the project.
2.  Add your Google Gemini API key to the file in the following format:
    ```env
    API_KEY=your_actual_api_key_here
    ```
    *Note: You can obtain an API key from [Google AI Studio](https://aistudio.google.com/).*

## Running the App

1.  **Start the development server**:
    ```bash
    npm run dev
    ```
2.  Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`).

## Building for Production

To create a production-ready build:

```bash
npm run build
```
