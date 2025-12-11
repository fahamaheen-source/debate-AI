'use client';

import Image from 'next/image';
import { Button } from '../ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Hero() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-background');

  const scrollToPractice = () => {
    const practiceSection = document.getElementById('practice');
    if (practiceSection) {
      practiceSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative bg-white dark:bg-gray-900">
        <div className="absolute inset-0">
            {heroImage && (
                <Image 
                    src={heroImage.imageUrl} 
                    alt={heroImage.description}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="opacity-10"
                    data-ai-hint={heroImage.imageHint}
                    priority
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
        </div>

      <div className="relative container mx-auto px-4 py-24 lg:py-32 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl text-balance">
            Unleash Your Inner Orator with{' '}
            <span className="text-primary">Debate Devil</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground text-balance">
            Sharpen your arguments, build confidence, and master the art of
            persuasion with our AI-powered debate practice platform. Your journey
            to becoming a formidable debater starts here.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button size="lg" onClick={scrollToPractice}>
              Start Practicing Now
            </Button>
            <Button size="lg" variant="ghost">
              Learn more <span aria-hidden="true">→</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
