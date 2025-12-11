'use server';

/**
 * @fileOverview Generates AI-driven feedback and tips for users to improve their debating skills.
 *
 * - debateFeedbackAndTips - A function that generates feedback and tips based on user performance.
 * - DebateFeedbackAndTipsInput - The input type for the debateFeedbackAndTips function.
 * - DebateFeedbackAndTipsOutput - The return type for the debateFeedbackAndTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DebateFeedbackAndTipsInputSchema = z.object({
  debateTranscript: z
    .string()
    .describe('The transcript of the debate session.'),
  performanceMetrics: z
    .string()
    .describe(
      'The performance metrics of the user during the debate session, such as speaking time and rebuttals made.'
    ),
});
export type DebateFeedbackAndTipsInput = z.infer<
  typeof DebateFeedbackAndTipsInputSchema
>;

const DebateFeedbackAndTipsOutputSchema = z.object({
  feedback: z.string().describe('AI-driven feedback on the user performance.'),
  tips: z.string().describe('Personalized tips to improve debating skills.'),
});
export type DebateFeedbackAndTipsOutput = z.infer<
  typeof DebateFeedbackAndTipsOutputSchema
>;

export async function debateFeedbackAndTips(
  input: DebateFeedbackAndTipsInput
): Promise<DebateFeedbackAndTipsOutput> {
  return debateFeedbackAndTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'debateFeedbackAndTipsPrompt',
  input: {schema: DebateFeedbackAndTipsInputSchema},
  output: {schema: DebateFeedbackAndTipsOutputSchema},
  prompt: `You are an AI debate coach providing feedback and tips to users based on their debate performance.

  Here is the transcript of the debate session:
  {{debateTranscript}}

  Here are the performance metrics of the user:
  {{performanceMetrics}}

  Based on the transcript and performance metrics, provide feedback on the user\'s performance, focusing on areas like clarity, persuasiveness, and confidence.
  Also, provide personalized tips to improve the user\'s debating skills.
  `,
});

const debateFeedbackAndTipsFlow = ai.defineFlow(
  {
    name: 'debateFeedbackAndTipsFlow',
    inputSchema: DebateFeedbackAndTipsInputSchema,
    outputSchema: DebateFeedbackAndTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
