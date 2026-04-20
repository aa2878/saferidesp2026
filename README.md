# SafeRide - College Shuttle Service

A modern React-based booking platform for SafeRide, a shared shuttle service for college students traveling between Cornell, Colgate, Syracuse, and major cities.

## Features

- **Accurate Location Search**: Integrated Google Maps Places API for precise location autocomplete
- **Real-time Distance Calculation**: Google Maps Distance Matrix API for accurate pricing and duration estimates
- **Flexible Payment Options**: 
  - Pay with card online (secure Square integration)
  - Pay with cash in person
  - Pay with card in person
- **Multi-step Booking Flow**: Quote → Schedule → Payment Method → Confirmation
- **Responsive Design**: Mobile-friendly interface with SafeRide branding

## Tech Stack

- **Frontend**: React 19, React Router
- **Maps Integration**: Google Maps JavaScript API, Places API, Distance Matrix API
- **Payment Processing**: Square Payment API (mock implementation)
- **Styling**: CSS with responsive design
- **Build Tool**: Create React App

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Google Maps API Key with the following APIs enabled:
  - Maps JavaScript API
  - Places API
  - Distance Matrix API

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/saferide-sp26.git
   cd saferide-sp26
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Google Maps API**
   
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_GOOGLE_MAPS_API_KEY=your_actual_google_maps_api_key_here
   ```
   
   Replace `your_actual_google_maps_api_key_here` with your real Google Maps API key.

4. **Start the development server**
   ```bash
   npm start
   ```
   
   The app will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

## Google Maps API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Places API
   - Distance Matrix API
4. Create credentials (API Key)
5. Optionally restrict the API key to your domain for security

## Project Structure

```
src/
├── App.js                 # Main app component
├── App.css               # Global styles
├── BookingCalculator.js  # Main booking component
├── LocationSearch.js     # Google Maps location search component
├── mapsUtils.js          # Google Maps utility functions
├── index.js              # App entry point
└── index.css            # Base styles
```

## Key Components

### LocationSearch
- Google Maps Places API integration
- Autocomplete location suggestions
- US-only location restriction for SafeRide

### BookingCalculator
- Multi-step booking flow
- Real-time quote calculation
- Payment method selection
- Integration with Square payment processing

### mapsUtils
- Distance calculation using Google Maps Distance Matrix API
- Fallback calculation using Haversine formula
- Location validation utilities

## Deployment

### Netlify (Recommended)
1. Build the project: `npm run build`
2. Upload the `build/` folder to Netlify
3. Set environment variables in Netlify dashboard:
   - `REACT_APP_GOOGLE_MAPS_API_KEY`

### Other Platforms
The app can be deployed to any static hosting service:
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting

## API Keys Required

For full functionality, you'll need:

1. **Google Maps API Key** - For location search and distance calculation
2. **Square Application ID & Location ID** - For payment processing (currently using mock values)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary to SafeRide. All rights reserved.

## Support

For questions or support, contact the SafeRide development team.
