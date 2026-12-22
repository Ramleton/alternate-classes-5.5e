export default interface Template {
  contiguous: boolean;
  count: number;
  dimensions: {
    size: string;
  };
  height?: number;
  label: string;
  labels: {
    description: string;
    size: string;
    statblock: string;
    type:
      | 'Cone'
      | 'Circle'
      | 'Cube'
      | 'Cylinder'
      | 'Line'
      | 'Sphere'
      | 'Emanation'
      | unknown;
  };
  size: number;
  stationary: boolean;
  type: 'radius' | unknown;
  units: string;
  width?: number;
}
