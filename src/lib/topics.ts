export type Topic = {
  id: string;
  title: string;
  description: string;
};

export const topics: Topic[] = [
  {
    id: 'topic-1',
    title: 'Artificial Intelligence',
    description: 'Will AI create more jobs than it destroys?',
  },
  {
    id: 'topic-2',
    title: 'Climate Change',
    description: 'Is a carbon tax the most effective way to combat climate change?',
  },
  {
    id: 'topic-3',
    title: 'Social Media',
    description: 'Does social media have a net positive or negative impact on society?',
  },
  {
    id: 'topic-4',
    title: 'Space Exploration',
    description: 'Should governments prioritize funding space exploration over domestic issues?',
  },
  {
    id: 'topic-5',
    title: 'Universal Basic Income',
    description: 'Is UBI a viable solution for poverty and unemployment?',
  },
  {
    id: 'topic-6',
    title: 'Vegetarianism',
    description: 'Is a vegetarian diet healthier and more ethical than an omnivorous one?',
  },
];
