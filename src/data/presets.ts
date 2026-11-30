export type PixelPresetKey = 'cross' | 'diag' | 'box' | 'seven' | 'clear';

export const PIXEL_PRESETS: Record<PixelPresetKey, number[][]> = {
  cross: [
    [0, 0, 0, 220, 220, 0, 0, 0],
    [0, 0, 0, 220, 220, 0, 0, 0],
    [0, 0, 0, 220, 220, 0, 0, 0],
    [220, 220, 220, 255, 255, 220, 220, 220],
    [220, 220, 220, 255, 255, 220, 220, 220],
    [0, 0, 0, 220, 220, 0, 0, 0],
    [0, 0, 0, 220, 220, 0, 0, 0],
    [0, 0, 0, 220, 220, 0, 0, 0],
  ],
  diag: [
    [240, 200, 80, 0, 0, 0, 0, 0],
    [200, 240, 200, 80, 0, 0, 0, 0],
    [80, 200, 240, 200, 80, 0, 0, 0],
    [0, 80, 200, 240, 200, 80, 0, 0],
    [0, 0, 80, 200, 240, 200, 80, 0],
    [0, 0, 0, 80, 200, 240, 200, 80],
    [0, 0, 0, 0, 80, 200, 240, 200],
    [0, 0, 0, 0, 0, 80, 200, 240],
  ],
  box: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 230, 230, 230, 230, 230, 230, 0],
    [0, 230, 40, 40, 40, 40, 230, 0],
    [0, 230, 40, 40, 40, 40, 230, 0],
    [0, 230, 40, 40, 40, 40, 230, 0],
    [0, 230, 40, 40, 40, 40, 230, 0],
    [0, 230, 230, 230, 230, 230, 230, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  seven: [
    [0, 230, 230, 230, 230, 230, 230, 0],
    [0, 0, 0, 0, 0, 210, 230, 0],
    [0, 0, 0, 0, 210, 230, 0, 0],
    [0, 0, 0, 210, 230, 0, 0, 0],
    [0, 0, 210, 230, 0, 0, 0, 0],
    [0, 0, 230, 0, 0, 0, 0, 0],
    [0, 0, 230, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  clear: Array.from({ length: 8 }, () => Array(8).fill(0)),
};

export type KernelPresetKey = 'vert' | 'horiz' | 'outline' | 'sharpen' | 'blur';

export const KERNEL_PRESETS: Record<KernelPresetKey, { label: string; matrix: number[][] }> = {
  vert: { label: 'Vertical Edge', matrix: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  horiz: { label: 'Horizontal Edge', matrix: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
  outline: { label: 'Outline', matrix: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]] },
  sharpen: { label: 'Sharpen', matrix: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
  blur: { label: 'Blur (÷9)', matrix: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
};

export type SceneKey = 'house' | 'cat' | 'checker';
export type VisualFilterKey = 'vert' | 'horiz' | 'laplace' | 'emboss' | 'sharpen' | 'blur';

export const VISUAL_FILTERS: Record<
  VisualFilterKey,
  { label: string; buttonLabel: string; k: number[][]; div: number; abs: boolean }
> = {
  vert: { label: 'Vertical Sobel', buttonLabel: 'Vertical Edges', k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], div: 1, abs: true },
  horiz: { label: 'Horizontal Sobel', buttonLabel: 'Horizontal Edges', k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], div: 1, abs: true },
  laplace: { label: 'Laplacian Edges', buttonLabel: 'All Edges (Laplacian)', k: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], div: 1, abs: true },
  emboss: { label: 'Emboss', buttonLabel: 'Emboss', k: [[-2, -1, 0], [-1, 1, 1], [0, 1, 2]], div: 1, abs: false },
  sharpen: { label: 'Sharpen', buttonLabel: 'Sharpen', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], div: 1, abs: false },
  blur: { label: 'Box Blur (3×3)', buttonLabel: 'Box Blur', k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], div: 9, abs: false },
};

export interface PipelineStage {
  id: number;
  tag: string;
  shortTitle: string;
  shortShape: string;
  rfShort: string;
  name: string;
  rf: string;
  desc: string;
  resolution?: string;
  note?: string;
  isSoftmax?: boolean;
  accent: 'sky' | 'amber' | 'violet' | 'rose' | 'emerald';
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 0,
    tag: 'Input',
    shortTitle: 'Raw Image',
    shortShape: '224×224×3 RGB pixels',
    rfShort: 'RF: 1×1',
    name: 'Input: Raw Image Tensor',
    rf: 'Receptive Field: 1×1 px',
    desc: 'Every pixel holds raw Red, Green, and Blue intensity values. At this stage, there is no semantic understanding—changing lighting shifts every number.',
    resolution: '224 × 224 × 3',
    note: 'Pure spatial color intensities.',
    accent: 'sky',
  },
  {
    id: 1,
    tag: 'Conv 1',
    shortTitle: 'Edges & Colors',
    shortShape: '112×112×64 feature maps',
    rfShort: 'RF: 7×7',
    name: 'Conv 1: Oriented Edges & Color Blobs',
    rf: 'Receptive Field: 7×7 px',
    desc: 'Early filters learn Gabor-like edge detectors (horizontal, vertical, diagonal) and color-opponent blobs, ignoring smooth flat areas.',
    resolution: '112 × 112 × 64',
    note: '64 distinct feature maps scanning for basic edges.',
    accent: 'amber',
  },
  {
    id: 2,
    tag: 'Conv 2–3',
    shortTitle: 'Textures & Corners',
    shortShape: '28×28×128 patterns',
    rfShort: 'RF: 35×35',
    name: 'Conv 2–3: Corners, Curves & Textures',
    rf: 'Receptive Field: 35×35 px',
    desc: 'By combining edge activations across a wider receptive field, middle layers detect corners, fur or brick textures, circles, and repeated motifs.',
    resolution: '28 × 28 × 128',
    note: 'Spatial grid shrinks while pattern invariance grows.',
    accent: 'violet',
  },
  {
    id: 3,
    tag: 'Conv 4–5',
    shortTitle: 'Object Parts',
    shortShape: '7×7×512 ears, eyes, wheels',
    rfShort: 'RF: 180×180',
    name: 'Conv 4–5: High-Level Object Parts',
    rf: 'Receptive Field: 180×180 px',
    desc: 'Deep convolutional channels activate selectively for whole semantic parts: cat ears, eyes, bicycle wheels, or house roofs.',
    resolution: '7 × 7 × 512',
    note: 'Almost the entire image fits inside each neuron’s view.',
    accent: 'rose',
  },
  {
    id: 4,
    tag: 'GAP + Softmax',
    shortTitle: 'Prediction',
    shortShape: 'Class probabilities',
    rfShort: 'Global View',
    name: 'Global Avg Pool + Softmax Classifier',
    rf: 'Receptive Field: Global (Full Image)',
    desc: 'Each 7×7 channel is averaged into a single score (512 numbers total), then a linear layer + Softmax outputs final class probabilities.',
    isSoftmax: true,
    accent: 'emerald',
  },
];
