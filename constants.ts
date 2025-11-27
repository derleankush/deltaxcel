
import { Course, TeamMember, Testimonial } from './types';

export const COURSES: Course[] = [
  {
    id: 'ai-101',
    title: 'AI Fundamentals',
    description: 'Master the basics of Artificial Intelligence. Understand neural networks, history, and future implications.',
    level: 'Beginner',
    duration: '4 Weeks',
    price: '$199',
    image: 'https://picsum.photos/800/600?random=1',
    features: ['Introduction to Neural Networks', 'Python for AI', 'Basic Computer Vision'],
    instructorId: 'tm1'
  },
  {
    id: 'ml-201',
    title: 'Machine Learning Mastery',
    description: 'Deep dive into supervised and unsupervised learning algorithms using Scikit-Learn and TensorFlow.',
    level: 'Intermediate',
    duration: '8 Weeks',
    price: '$399',
    image: 'https://picsum.photos/800/600?random=2',
    features: ['Regression & Classification', 'Decision Trees', 'Model Evaluation'],
    instructorId: 'tm1'
  },
  {
    id: 'nlp-301',
    title: 'Natural Language Processing',
    description: 'Build advanced chatbots and language models. Learn about Transformers, BERT, and GPT architectures.',
    level: 'Advanced',
    duration: '10 Weeks',
    price: '$499',
    image: 'https://picsum.photos/800/600?random=3',
    features: ['Sentiment Analysis', 'Transformers', 'Large Language Models'],
    instructorId: 'tm2'
  },
  {
    id: 'cv-301',
    title: 'Computer Vision Architect',
    description: 'Teach machines to see. Work with object detection, segmentation, and facial recognition technologies.',
    level: 'Advanced',
    duration: '10 Weeks',
    price: '$499',
    image: 'https://picsum.photos/800/600?random=4',
    features: ['OpenCV', 'CNN Architectures', 'Real-time Object Detection'],
    instructorId: 'tm2'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Sarah Jin',
    role: 'Data Scientist at TechFlow',
    content: "DeltaXcel transformed my career. The curriculum is rigorous, but the support is unmatched. I went from zero to AI hero in 6 months.",
    avatar: 'https://picsum.photos/100/100?random=10'
  },
  {
    id: 't2',
    name: 'Michael Chen',
    role: 'AI Researcher',
    content: "The practical approach to teaching complex algorithms made all the difference. Highly recommended for anyone serious about AI.",
    avatar: 'https://picsum.photos/100/100?random=11'
  }
];

export const TEAM: TeamMember[] = [
  {
    id: 'tm1',
    name: 'Dr. Elena Rostova',
    role: 'Chief Instructor',
    image: 'https://picsum.photos/400/400?random=20',
    bio: 'Former lead researcher at DeepMind with 15+ years of experience in Reinforcement Learning.'
  },
  {
    id: 'tm2',
    name: 'James Holloway',
    role: 'Head of Curriculum',
    image: 'https://picsum.photos/400/400?random=21',
    bio: 'Best-selling author of "The AI Revolution" and passionate educator committed to democratizing AI education.'
  }
];