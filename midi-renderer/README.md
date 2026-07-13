# MIDI Track Renderer

A 3D MIDI track renderer built with Three.js and TypeScript, featuring dynamic camera control via external TypeScript configuration files.

## Features

- **3D Visualization**: Render MIDI tracks as colorful 3D objects in a virtual space
- **TypeScript Camera Control**: Import TypeScript/JavaScript files to control:
  - Camera position (X, Y, Z coordinates)
  - Camera pitch (vertical rotation)
  - Camera yaw (horizontal rotation)
  - Field of View (FOV)
- **File Selection Window**: Click the "Load TypeScript Config" button to import configuration files
- **Real-time Updates**: Camera settings update in real-time when config is loaded
- **Animation Support**: Use the `updateCamera(time)` function for animated camera movements

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd midi-renderer
npm install
```

### Development

```bash
npm run dev
```

This will start a development server at `http://localhost:3000`.

### Build

```bash
npm run build
```

Build output will be in the `dist` folder.

## Camera Configuration

Create a TypeScript file with the following structure:

```typescript
export interface CameraConfig {
  position?: [number, number, number];  // [x, y, z]
  pitch?: number;    // Vertical rotation in radians
  yaw?: number;      // Horizontal rotation in radians
  fov?: number;      // Field of view in degrees
  x?: number;        // Individual X coordinate
  y?: number;        // Individual Y coordinate
  z?: number;        // Individual Z coordinate
}

export const defaultConfig: CameraConfig = {
  position: [0, 5, 10],
  pitch: -0.3,
  yaw: 0,
  fov: 75,
};

// Optional: Animated camera movement
export function updateCamera(time: number): CameraConfig {
  return {
    x: Math.sin(time * 0.5) * 15,
    z: Math.cos(time * 0.5) * 15,
    y: 5 + Math.sin(time * 0.3) * 3,
    pitch: -0.3,
    yaw: time * 0.1,
    fov: 75,
  };
}
```

### Example Configuration Files

#### Static Camera Position

```typescript
export const defaultConfig = {
  position: [10, 8, 10],
  pitch: -0.5,
  yaw: 0.5,
  fov: 60,
};
```

#### Orbiting Camera

```typescript
export function updateCamera(time: number) {
  return {
    x: Math.sin(time * 0.3) * 20,
    z: Math.cos(time * 0.3) * 20,
    y: 10,
    pitch: -0.4,
    yaw: time * 0.1,
    fov: 75,
  };
}
```

## GitHub Actions

The project includes a GitHub Actions workflow (`.github/workflows/build.yml`) that:

1. **Builds** the project on every push or pull request to main/master
2. **Deploys** to GitHub Pages when code is pushed to main/master

### Setup GitHub Pages Deployment

1. Go to your repository Settings → Pages
2. Set Source to "GitHub Actions"
3. Push to main branch to trigger automatic deployment

## Project Structure

```
midi-renderer/
├── .github/
│   └── workflows/
│       └── build.yml      # GitHub Actions CI/CD
├── public/
│   └── index.html         # HTML entry point
├── src/
│   ├── main.ts            # Main application logic
│   └── cameraConfig.ts    # Default camera configuration template
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite bundler configuration
```

## License

MIT
