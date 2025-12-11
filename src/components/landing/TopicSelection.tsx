import { topics, type Topic } from '@/lib/topics';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '../ui/card';
import { Button } from '../ui/button';

type TopicSelectionProps = {
  onSelectTopic: (topic: string) => void;
};

export default function TopicSelection({ onSelectTopic }: TopicSelectionProps) {
  return (
    <section id="practice" className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Choose Your Arena
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Select a topic to begin your debate. Each topic offers a unique
            challenge to test your skills.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {topics.map((topic) => (
            <Card
              key={topic.id}
              className="flex flex-col justify-between transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer"
              onClick={() => onSelectTopic(topic.title)}
            >
              <CardHeader>
                <CardTitle>{topic.title}</CardTitle>
                <CardDescription>{topic.description}</CardDescription>
              </CardHeader>
              <CardFooter>
                 <Button variant="link" className="p-0 h-auto">Start Debating &rarr;</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
