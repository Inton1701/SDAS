# SDAS - Mobile Navigation App

A modern mobile navigation app built with Vue 3, Ionic Framework, Capacitor, and Tailwind CSS.

## Features

- 📱 Mobile-first design with Ionic Framework
- 🎨 Beautiful UI with Tailwind CSS utility classes
- 🚀 Fast development with Vite
- 📲 Native mobile capabilities with Capacitor
- 🧭 Bottom tab navigation with 3 pages (Home, Explore, Profile)

## Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **Ionic Vue** - Mobile UI components
- **Capacitor** - Native mobile runtime
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Next-generation build tool

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Building for Mobile

### Android

```bash
npx cap add android
npx cap sync
npx cap open android
```

### iOS

```bash
npx cap add ios
npx cap sync
npx cap open ios
```

## Project Structure

```
src/
├── views/          # Page components
│   ├── Home.vue    # Home page
│   ├── Explore.vue # Explore page
│   ├── Profile.vue # Profile page
│   └── Tabs.vue    # Tab navigation container
├── router/         # Vue Router configuration
├── App.vue         # Root component
├── main.js         # App entry point
└── style.css       # Global styles
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Customization

### Tailwind Configuration

Edit `tailwind.config.js` to customize your design system:

```javascript
export default {
  theme: {
    extend: {
      // Add custom colors, fonts, etc.
    },
  },
}
```

### Ionic Theme

Ionic styles are imported in `src/style.css`. You can customize the Ionic theme variables or selectively import only the CSS you need.

## Learn More

- [Vue 3 Documentation](https://vuejs.org/)
- [Ionic Vue Documentation](https://ionicframework.com/docs/vue/overview)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Vite Documentation](https://vite.dev/)

## License

MIT

