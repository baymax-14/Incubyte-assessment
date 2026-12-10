const EXAMPLE_SECRET = 'change-me-to-a-long-random-string';

/** Refuses secrets anyone could guess: whoever knows JWT_SECRET can sign their own admin token. */
export function checkJwtSecret(secret: string): string {
  if (secret === EXAMPLE_SECRET) {
    throw new Error('JWT_SECRET is still the example value from .env.example; set it to a long random string');
  }
  if (secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
  return secret;
}
