'use client';

import { aiOpponentRolePlay } from '@/ai/flows/ai-opponent-role-play';
import {
  debateFeedbackAndTips,
  type DebateFeedbackAndTipsOutput,
} from '@/ai/flows/debate-feedback-tips';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Bot,
  Loader2,
  Mic,
  Play,
  Send,
  Square,
  Timer,
  User,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Skeleton } from '../ui/skeleton';

type Message = {
  role: 'user' | 'ai';
  content: string;
};

type DebateArenaProps = {
  topic: string;
  onEndDebate: () => void;
};

const ROUND_DURATION = 300; // 5 minutes

export default function DebateArena({ topic, onEndDebate }: DebateArenaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [isDebateOver, setIsDebateOver] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioPlaybackRef = useRef<HTMLAudioElement>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);


  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
    if (timeLeft === 0) {
      setIsTimerRunning(false);
      setIsDebateOver(true);
      toast({
        title: "Time's up!",
        description: 'The debate round has concluded.',
      });
    }
  }, [isTimerRunning, timeLeft, toast]);
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollableNode = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (scrollableNode) {
            scrollableNode.scrollTop = scrollableNode.scrollHeight;
        }
    }
  }, [messages]);

  const handleSendMessage = useCallback(async () => {
    if (!userInput.trim() || isLoading || isDebateOver) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: userInput }];
    setMessages(newMessages);
    setUserInput('');
    setIsLoading(true);

    try {
      const response = await aiOpponentRolePlay({
        topic,
        userArgument: userInput,
        opponentStance: 'against',
      });
      setMessages([...newMessages, { role: 'ai', content: response.aiResponse }]);
    } catch (error) {
      console.error('Error with AI opponent:', error);
      toast({
        title: 'Error',
        description: 'Failed to get a response from the AI opponent.',
        variant: 'destructive',
      });
      // remove the user message if AI fails
       setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  }, [userInput, isLoading, isDebateOver, messages, topic, toast]);

  const handleEndDebateClick = () => {
    setIsTimerRunning(false);
    setIsDebateOver(true);
    if(recordingStatus === 'recording') {
      stopRecording();
    }
  };

  const startRecording = async () => {
    if (recordingStatus === 'recording') return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
            setAudioChunks((prev) => [...prev, event.data]);
        };
        mediaRecorderRef.current.onstop = () => {
            stream.getTracks().forEach(track => track.stop());
        };
        mediaRecorderRef.current.start();
        setRecordingStatus('recording');
        setRecordingDuration(0);
        recordingTimerRef.current = setInterval(() => {
          setRecordingDuration(prev => prev + 1);
        }, 1000);
    } catch (err) {
        console.error("Error starting recording:", err);
        toast({
            title: "Recording Error",
            description: "Could not start recording. Please check microphone permissions.",
            variant: "destructive"
        });
    }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && recordingStatus === 'recording') {
          mediaRecorderRef.current.stop();
          if(recordingTimerRef.current) clearInterval(recordingTimerRef.current);
          setRecordingStatus('recorded');
      }
  };

  useEffect(() => {
    if (recordingStatus === 'recorded' && audioChunks.length > 0) {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setAudioChunks([]);
    }
  }, [recordingStatus, audioChunks]);

  const playRecording = () => {
    if (audioUrl && audioPlaybackRef.current) {
        audioPlaybackRef.current.play();
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  const performanceMetrics = {
    rebuttalsMade: messages.filter(m => m.role === 'user').length,
    speakingTime: recordingDuration,
  }

  return (
    <div className="container mx-auto max-w-4xl py-8">
      <Card className="h-[80vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold">Debate Topic:</h2>
            <p className="text-primary">{topic}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-lg font-semibold text-primary">
              <Timer className="h-6 w-6" />
              <span>{formatTime(timeLeft)}</span>
            </div>
            <Button variant="outline" size="sm" onClick={onEndDebate}>
              <X className="mr-2 h-4 w-4" /> Exit
            </Button>
          </div>
        </div>

        {isDebateOver ? (
          <DebateSummary 
            onGetFeedback={() => setShowFeedbackModal(true)} 
            metrics={performanceMetrics}
            />
        ) : (
          <>
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
              <div className="space-y-4">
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
                        'max-w-md rounded-lg p-3',
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      )}
                    >
                      <p className="text-sm">{message.content}</p>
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
                      <div className="flex items-center gap-2 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="p-4 border-t">
              <div className="relative">
                <Textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type your argument..."
                  className="pr-24"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={isLoading}
                />
                <Button
                  size="icon"
                  className="absolute right-12 top-1/2 -translate-y-1/2"
                  onClick={handleSendMessage}
                  disabled={!userInput.trim() || isLoading}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  {recordingStatus === 'idle' && (
                     <Button variant="ghost" size="sm" onClick={startRecording}><Mic className="mr-2 h-4 w-4"/> Start Recording</Button>
                  )}
                  {recordingStatus === 'recording' && (
                     <Button variant="destructive" size="sm" onClick={stopRecording}><Square className="mr-2 h-4 w-4"/> Stop Recording ({formatTime(recordingDuration)})</Button>
                  )}
                   {recordingStatus === 'recorded' && audioUrl && (
                     <>
                      <Button variant="ghost" size="sm" onClick={playRecording}><Play className="mr-2 h-4 w-4"/> Playback ({formatTime(recordingDuration)})</Button>
                      <audio ref={audioPlaybackRef} src={audioUrl} className="hidden" />
                     </>
                  )}
                </div>
                 <Button variant="destructive" onClick={handleEndDebateClick}>End Debate</Button>
              </div>
            </div>
          </>
        )}
      </Card>
      <FeedbackDialog
        open={showFeedbackModal}
        onOpenChange={setShowFeedbackModal}
        topic={topic}
        messages={messages}
        metrics={performanceMetrics}
      />
    </div>
  );
}

function DebateSummary({ onGetFeedback, metrics }: { onGetFeedback: () => void, metrics: { rebuttalsMade: number, speakingTime: number } }) {
    return (
        <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
            <h2 className="text-3xl font-bold text-primary mb-4">Debate Concluded!</h2>
            <p className="text-lg text-muted-foreground mb-8">Great job! Here's a summary of your performance.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 w-full max-w-md">
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-muted-foreground mb-2">Rebuttals Made</p>
                        <p className="text-4xl font-bold">{metrics.rebuttalsMade}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-muted-foreground mb-2">Speaking Time</p>
                        <p className="text-4xl font-bold">{Math.floor(metrics.speakingTime / 60)}m {metrics.speakingTime % 60}s</p>
                    </CardContent>
                </Card>
            </div>
            <Button size="lg" onClick={onGetFeedback}>
                Get AI Feedback & Tips
            </Button>
        </div>
    );
}


function FeedbackDialog({
  open,
  onOpenChange,
  topic,
  messages,
  metrics
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: string;
  messages: Message[];
  metrics: { rebuttalsMade: number, speakingTime: number };
}) {
  const [feedbackData, setFeedbackData] = useState<DebateFeedbackAndTipsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && !feedbackData) {
      const fetchFeedback = async () => {
        setIsLoading(true);
        try {
          const debateTranscript = messages
            .map((m) => `${m.role === 'user' ? 'You' : 'AI Opponent'}: ${m.content}`)
            .join('\n');
          
          const performanceMetrics = `Speaking time: ${Math.floor(metrics.speakingTime / 60)} minutes and ${metrics.speakingTime % 60} seconds. Rebuttals made: ${metrics.rebuttalsMade}.`;

          const response = await debateFeedbackAndTips({
            debateTranscript,
            performanceMetrics,
          });
          setFeedbackData(response);
        } catch (error) {
          console.error('Failed to get feedback', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchFeedback();
    }
  }, [open, feedbackData, messages, metrics]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Debate Feedback for: {topic}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto p-1">
          {isLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-20 w-full" />
            </div>
          ) : feedbackData ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-primary mb-2">Feedback on Your Performance</h3>
                <p className="text-sm text-foreground/80 whitespace-pre-wrap">{feedbackData.feedback}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-primary mb-2">Tips for Improvement</h3>
                <p className="text-sm text-foreground/80 whitespace-pre-wrap">{feedbackData.tips}</p>
              </div>
            </div>
          ) : (
            <p>Could not load feedback.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
