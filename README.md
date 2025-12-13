# FormBuilder - Make Your Form

A modern, full-stack MERN application that allows users to create, customize, and share dynamic forms with ease. Built with React.js, TailwindCSS (v4), and Supabase.

## 🚀 Features

### for Users
- **Dynamic Form Builder**: Drag-and-drop interface to create forms with various input types (Text, Checkbox, Radio, Date, etc.).
- **Live Preview**: See how your form looks in real-time.
- **Customizable Themes**: Change backgrounds, fonts, and primary colors to match your brand.
- **Response Management**: View collected responses in a clean, responsive data table.
- **CSV Export**: easy one-click export of form responses.

### for Security & UX
- **Authentication**: Secure Login/Signup via Supabase Auth (Magic Link & Password).
- **Responsive Design**: Works seamlessly on Mobile, Tablet, and Desktop.
- **Toast Notifications**: Professional feedback for actions (Success, Error, Loading).

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, TailwindCSS
- **Backend/DB**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Drag & Drop**: dnd-kit

## ⚙️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/aniljasel/make-your-form
   cd Make-Your-Form
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment Variables**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the Development Server**
   ```bash
   npm run dev
   ```

## 📦 Deployment

The project includes a `vercel.json` configuration for easy deployment on [Vercel](https://vercel.com).
