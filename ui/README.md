# Hospital Private Cloud Dashboard

A modern React-based visualization dashboard for the CloudSim Hospital Management Simulation project.

## Overview

This dashboard provides a real-time visualization of:
- **Physical Hosts** - Computing infrastructure (2 hosts with multiple cores)
- **Virtual Machines** - 5 specialized VMs for different hospital functions
- **Cloudlets** - 10 hospital tasks being executed
- **Live Metrics** - Execution times, utilization rates, and task completion timeline

## Features

- Interactive simulation controls (Run/Reset)
- Real-time progress tracking
- Multi-tab results display (Table, Charts, Timeline)
- VM utilization metrics
- Cloudlet execution queue visualization
- Professional dark theme with color-coded components

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- (Optional) To connect with Java backend: Your CloudSim simulation running

### Installation

1. **Install dependencies**
   ```bash
   cd ui
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```
   The dashboard will open at `http://localhost:3000`

3. **Build for production**
   ```bash
   npm run build
   ```
   Output files will be in the `dist/` directory.

## Project Structure

```
ui/
├── src/
│   ├── App.tsx           # Main dashboard component
│   ├── main.tsx          # React entry point
│   └── index.css         # Tailwind CSS setup
├── index.html            # HTML template
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── vite.config.ts        # Vite build config
└── tailwind.config.js    # Tailwind CSS config
```

## Configuration

### Simulation Parameters

Edit values in [App.tsx](src/App.tsx):

- `HOSTS` - Physical machine specifications
- `VMS` - Virtual machine configurations
- `CLOUDLETS_DEF` - Hospital task definitions
- `SIM_DURATION_MS` - Real-time duration (default: 8 seconds)

### Theme Customization

Modify colors in `tailwind.config.js` and color assignments in the component data objects.

## Integration with Java Backend

The dashboard currently uses pre-computed simulation data. To integrate with your CloudSim Java application:

1. **Option A: REST API**
   - Modify the Java code to expose simulation results via REST
   - Update React component to fetch data from `http://localhost:8080/api/simulation`

2. **Option B: WebSocket**
   - Stream live simulation data in real-time
   - Update React to connect via WebSocket

3. **Option C: Pre-computation**
   - Run Java simulation, export results as JSON
   - Import JSON data into the React component

## Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Lucide React** - Icon library
- **Vite** - Fast build tool

## License

Part of the Cloud Simulation project
