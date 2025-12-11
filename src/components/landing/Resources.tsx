import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const resources = [
  {
    title: 'The Art of Persuasion',
    description: 'Learn the foundational techniques of persuasive speaking from world-class orators.',
    link: '#',
  },
  {
    title: 'Structuring Your Argument',
    description: 'A step-by-step guide to building a logical and compelling case.',
    link: '#',
  },
  {
    title: 'Famous Debates in History',
    description: 'Watch and learn from the most impactful debates that shaped our world.',
    link: '#',
  },
];

export default function Resources() {
  return (
    <section id="resources" className="py-16 sm:py-24 bg-white dark:bg-gray-900">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Expand Your Knowledge
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Explore our curated collection of resources to take your debating skills to the next level.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {resources.map((resource, index) => (
            <a key={index} href={resource.link} target="_blank" rel="noopener noreferrer" className="block transform transition-transform duration-300 hover:scale-105">
              <Card className="h-full hover:shadow-xl">
                <CardHeader>
                  <CardTitle>{resource.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{resource.description}</p>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
