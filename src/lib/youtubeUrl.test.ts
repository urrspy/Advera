import { describe, expect, it } from 'vitest';
import { extractVideoId } from './youtubeUrl';
import { analyseDescription } from './disclosure';

describe('extractVideoId', () => {
  it('handles common formats', () => {
    expect(extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractVideoId('https://youtu.be/dQw4w9WgXcQ?t=10')).toBe('dQw4w9WgXcQ');
    expect(extractVideoId('youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractVideoId('https://m.youtube.com/watch?v=dQw4w9WgXcQ&list=x')).toBe('dQw4w9WgXcQ');
  });
  it('rejects invalid input', () => {
    expect(extractVideoId('https://vimeo.com/123')).toBeNull();
    expect(extractVideoId('https://youtube.com/watch?v=short')).toBeNull();
    expect(extractVideoId('not a url')).toBeNull();
  });
});

describe('analyseDescription', () => {
  it('detects disclosure terms', () => {
    const r = analyseDescription('Thanks! This video is sponsored by Acme. #ad');
    expect(r.status).toBe('detected');
    expect(r.terms).toContain('#ad');
    expect(r.terms).toContain('this video is sponsored by');
  });
  it('reports none / manual', () => {
    expect(analyseDescription('Just a normal vlog').status).toBe('none');
    expect(analyseDescription('').status).toBe('manual');
  });
});
