export const APP = { name: 'AURA AI', version: '1.0.0', tagline: 'Your intelligent space for conversations.' };

// ✏️ PLACEHOLDER: replace with your own details (shown in Settings → About)
export const DEVELOPER = {
  name: 'Your Name',
  role: 'Full-Stack Developer',
  github: 'https://github.com/your-username',
  linkedin: 'https://linkedin.com/in/your-username',
};

export const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light' | 'system'
  animations: true,
  userName: 'You',
  model: '', // '' = use the server's GROQ_MODEL
  temperature: 0.7,
  maxTokens: 2048,
};

export const MAX_CONTEXT_MESSAGES = 24; // previous turns sent with each request
export const MAX_INPUT_CHARS = 4000;
