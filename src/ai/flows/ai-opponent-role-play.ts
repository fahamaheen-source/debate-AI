'use server';

/**
 * @fileOverview This file defines the AI opponent role-play flow.
 *
 * It allows users to practice debates with an AI opponent that presents arguments and rebuttals
 * based on the selected topic and user inputs. The file exports the `aiOpponentRolePlay` function,
 * the `AIOpponentRolePlayInput` type, and the `AIOpponentRolePlayOutput` type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIOpponentRolePlayInputSchema = z.object({
  topic: z.string().describe('The topic of the debate.'),
  userArgument: z.string().describe('The user’s argument or input.'),
  opponentStance: z
    .string()
    .optional()
    .describe(
      'The stance the AI opponent should take (e.g., "for", "against").'
    ),
  additionalContext: z
    .string()
    .optional()
    .describe(
      'Any additional context or information to guide the AI opponent.\n      For example, specify the education level of the user if the user is a beginner, to allow the model to generate a more basic answer.'
    ),
});
export type AIOpponentRolePlayInput = z.infer<typeof AIOpponentRolePlayInputSchema>;

const AIOpponentRolePlayOutputSchema = z.object({
  aiResponse: z.string().describe('The AI opponent’s response or rebuttal.'),
});
export type AIOpponentRolePlayOutput = z.infer<typeof AIOpponentRolePlayOutputSchema>;

export async function aiOpponentRolePlay(
  input: AIOpponentRolePlayInput
): Promise<AIOpponentRolePlayOutput> {
  return aiOpponentRolePlayFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiOpponentRolePlayPrompt',
  input: {schema: AIOpponentRolePlayInputSchema},
  output: {schema: AIOpponentRolePlayOutputSchema},
  prompt: `You are an AI role-playing as a debate opponent. The user is acting as an advocate.

  Your persona is that of a skilled, respectful, and challenging debater. You should provide well-reasoned arguments and rebuttals.

  Debate Topic: {{{topic}}}
  Advocate's Argument: {{{userArgument}}}
  Your Stance: {{opponentStance}}

  {{#if additionalContext}}Additional Context: {{{additionalContext}}}{{/if}}

  Your task is to analyze the advocate's argument and deliver a powerful, concise, and logical rebuttal. Address their points directly and advance your own position. Keep your response focused and impactful.
  
  Your Response:`,
});

const aiOpponentRolePlayFlow = ai.defineFlow(
  {
    name: 'aiOpponentRolePlayFlow',
    inputSchema: AIOpponentRolePlayInputSchema,
    outputSchema: AIOpponentRolePlayOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
