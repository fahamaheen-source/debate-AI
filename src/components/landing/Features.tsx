import {
  Bot,
  BrainCircuit,
  LineChart,
  Mic,
  Sparkles,
  Swords,
  Timer,
} from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '../ui/card';

const features = [
  {
    icon: <Swords className="h-8 w-8 text-primary" />,
    title: 'Role Selection',
    description: 'Choose from a variety of roles and debate topics to practice.',
  },
  {
    icon: <Timer className="h-8 w-8 text-primary" />,
    title: 'Timed Rounds',
    description:
      'Engage in structured practice with timed rounds for realistic debate scenarios.',
  },
  {
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: 'AI Opponent',
    description:
      'Hone your skills against an intelligent AI that offers challenging rebuttals.',
  },
  {
    icon: <Mic className="h-8 w-8 text-primary" />,
    title: 'Record & Playback',
    description: 'Record your sessions to review and analyze your performance.',
  },
  {
    icon: <LineChart className="h-8 w-8 text-primary" />,
    title: 'Performance Tracking',
    description: 'Track metrics like speaking time and rebuttals to monitor your progress.',
  },
  {
    icon: <Sparkles className="h-8 w-8 text-primary" />,
    title: 'Feedback & Tips',
    description:
      'Receive AI-driven feedback and personalized tips to boost your confidence.',
  },
];

export default function Features() {
  return (
    <section id="features" className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Everything You Need to Become a Master Debater
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Our platform provides a comprehensive suite of tools designed to
            elevate your debating skills, from practice to performance analysis.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="transform transition-transform duration-300 hover:scale-105 hover:shadow-xl"
            >
              <CardHeader>
                <div className="mb-4">{feature.icon}</div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
