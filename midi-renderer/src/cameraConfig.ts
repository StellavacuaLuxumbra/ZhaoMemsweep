/**
 * Camera Configuration Interface
 * This interface defines the camera properties that can be controlled via TypeScript
 */
export interface CameraConfig {
  /** Camera position in 3D space [x, y, z] */
  position?: [number, number, number];
  
  /** Vertical rotation (pitch) in radians */
  pitch?: number;
  
  /** Horizontal rotation (yaw) in radians */
  yaw?: number;
  
  /** Field of view in degrees */
  fov?: number;
  
  /** Individual XYZ coordinates (alternative to position array) */
  x?: number;
  y?: number;
  z?: number;
}

/**
 * Default camera configuration
 */
export const defaultConfig: CameraConfig = {
  position: [0, 5, 10],
  pitch: -0.3,
  yaw: 0,
  fov: 75,
};

/**
 * Example camera animation function
 * Uncomment and modify to create custom camera movements
 */
export function updateCamera(_time: number): CameraConfig {
  return {
    // Example: circular orbit around origin
    // x: Math.sin(_time * 0.5) * 15,
    // z: Math.cos(_time * 0.5) * 15,
    // y: 5 + Math.sin(_time * 0.3) * 3,
    
    // Static config - modify these values
    position: [0, 5, 10],
    pitch: -0.3,
    yaw: 0,
    fov: 75,
  };
}
