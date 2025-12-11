'use client';

import { useState, useRef, useEffect } from 'react';
import {
  aiOpponentRolePlay,
  AIOpponentRolePlayInput,
} from '@/ai/flows/ai-opponent-role-play';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrainCircuit } from 'lucide-react';

type Message = {
  role: 'user' | 'ai';
  content: string;
};

export default function Home() {
  const [topic, setTopic] = useState('');
  const [debateStarted, setDebateStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollableNode = scrollAreaRef.current.querySelector(
        'div[data-radix-scroll-area-viewport]'
      );
      if (scrollableNode) {
        scrollableNode.scrollTop = scrollableNode.scrollHeight;
      }
    }
  }, [messages]);

  const handleStartDebate = () => {
    if (topic.trim()) {
      setDebateStarted(true);
      setMessages([
        {
          role: 'ai',
          content: `Excellent. The topic is "${topic}". As the advocate, you may present your opening statement. I shall listen and prepare my rebuttal. The floor is yours.`,
        },
      ]);
    }
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return;

    const newMessages: Message[] = [
      ...messages,
      { role: 'user', content: userInput },
    ];
    setMessages(newMessages);
    const currentUserInput = userInput;
    setUserInput('');
    setIsLoading(true);

    try {
      const input: AIOpponentRolePlayInput = {
        topic: topic,
        userArgument: currentUserInput,
        opponentStance: 'against',
        additionalContext:
          'You are an expert debater. The user is playing the role of an advocate. Your role is to challenge their arguments, act as a formidable opponent, and maintain the persona of a skilled adversary in a formal debate. Respond like a seasoned advocate yourself.',
      };
      const response = await aiOpponentRolePlay(input);
      setMessages([
        ...newMessages,
        { role: 'ai', content: response.aiResponse },
      ]);
    } catch (error) {
      console.error('Error with AI opponent:', error);
      setMessages([
        ...newMessages,
        {
          role: 'ai',
          content: 'An error occurred. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 font-body">
      {!debateStarted ? (
        <Card className="w-full max-w-lg shadow-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <BrainCircuit className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold">
              Welcome, Advocate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground mb-6">
              Enter a topic to begin your debate. You will argue your case, and I will be your opponent.
            </p>
            <div className="flex w-full items-center space-x-2">
              <Input
                type="text"
                placeholder="e.g., 'The future of renewable energy'"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStartDebate()}
                className="text-base"
              />
              <Button onClick={handleStartDebate}>Start Debate</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full max-w-2xl h-[90vh] flex flex-col shadow-2xl">
          <CardHeader className="text-center border-b">
            <CardTitle className="text-2xl font-bold text-primary">
              Debate: {topic}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={cn(
                      'flex items-start gap-3',
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {message.role === 'ai' && (
                      <Avatar>
                        <AvatarFallback>
                          <Bot />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={cn(
                        'max-w-md rounded-lg p-3 text-sm shadow',
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-foreground'
                      )}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                    {message.role === 'user' && (
                      <Avatar>
                        <AvatarFallback>
                          <User />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start gap-3 justify-start">
                    <Avatar>
                      <AvatarFallback>
                        <Bot />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg p-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Considering my position...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-4 border-t">
            <div className="flex w-full items-center space-x-2">
              <Input
                placeholder="Present your argument..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isLoading}
                className="text-base"
              />
              <Button onClick={handleSendMessage} disabled={isLoading}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
