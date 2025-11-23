moduleexports = {
  darkMode: "class", // <--- important: toggling the "dark" class controls theme
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    // add other paths as needed
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};