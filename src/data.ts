import { Drawing } from './types';

export const DRAWINGS: Drawing[] = [
  {
    id: 'C-Washer',
    name: 'C-Washer',
    category: 'Part Design',
    difficulty: 'Beginner',
    time: '5 min',
    image: '/FILES/C-Washer.jpg',
    description: 'A fundamental mechanical support bracket used in industrial assemblies. Focuses on Sketcher and Pad features.',
    tools: ['Sketcher', 'Pad', 'Mirror', 'Hole'],
    downloadUrl: '/FILES/C-Washer.jpg',
    catPartUrl: '/PARTS/C-Washer.CATPart'
  },
  {
    id: 'Sheet-Bracket',
    name: 'Sheet Bracket',
    category: 'Sheet Metal',
    difficulty: 'Intermediate',
    time: '12 min',
    image: '/FILES/C-Washer.jpg',
    description: 'A sheet metal support bracket with flanges and bends. Tutorial coming soon for sheet metal workflows.',
    tools: ['Wall', 'Flange', 'Edge Fillet'],
    downloadUrl: '/FILES/C-Washer.jpg',
    catPartUrl: '/PARTS/C-Washer.CATPart',
    isComingSoon: true
  },
  {
    id: 'Surface-Cowl',
    name: 'Surface Cowl',
    category: 'Surface Design',
    difficulty: 'Advanced',
    time: '18 min',
    image: '/FILES/C-Washer.jpg',
    description: 'An advanced cowl surface model for aerodynamic housing. The tutorial is on the roadmap.',
    tools: ['Generative Shape Design', 'Sweep', 'Blend'],
    downloadUrl: '/FILES/C-Washer.jpg',
    catPartUrl: '/PARTS/C-Washer.CATPart',
    isComingSoon: true
  },
];

export const CATEGORIES = [
  'All',
  'Part Design',
  'Assembly Design',
  'Surface Design',
  'Sheet Metal',
  'Drafting',
  'Kinematics'
];
