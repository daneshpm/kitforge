import { createElement, lazy } from 'react';
import type { ComponentType } from 'react';
import type { ToolDefinition } from '../../types/tool';

type Loader = () => Promise<{ default: ComponentType<{ tool: ToolDefinition; mode: never }> }>;
const wrap = (load: Loader, mode: string) =>
  lazy(async () => {
    const m = await load();
    const C = m.default as unknown as ComponentType<Record<string, unknown>>;
    return { default: (p: { tool: ToolDefinition }) => createElement(C, { ...p, mode }) };
  });

const fx = (m: string) => wrap(() => import('../../tools/media/AudioFxTool') as never, m);
const vis = (m: string) => wrap(() => import('../../tools/media/AudioVisualTool') as never, m);
const rec = (m: string) => wrap(() => import('../../tools/media/RecorderTool') as never, m);
const vt = (m: string) => wrap(() => import('../../tools/media/VideoToolsTool') as never, m);
const gen = (m: string) => wrap(() => import('../../tools/media/ToneGenTool') as never, m);

const AUDIO = { acceptsFiles: true, acceptedMimeTypes: ['audio/*'], acceptedExtensions: ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'] };
const VIDEO = { acceptsFiles: true, acceptedMimeTypes: ['video/*'], acceptedExtensions: ['.mp4', '.webm', '.mov', '.m4v'] };

const t = (
  id: string,
  name: string,
  description: string,
  iconName: string,
  tags: string[],
  component: ToolDefinition['component'],
  extra: Partial<ToolDefinition> = {}
): ToolDefinition => ({ id, name, description, category: 'media', iconName, route: `/tool/${id}`, tags, status: 'implemented', component, ...extra });

const tools: ToolDefinition[] = [
  t('waveform-viewer', 'Waveform Viewer', 'Draw the waveform of any audio file per channel and save it as a PNG.', 'Activity', ['audio', 'waveform', 'visualize'], vis('waveform'), AUDIO),
  t('audio-spectrogram', 'Audio Spectrogram', 'Generate a frequency-over-time spectrogram image of an audio file using an FFT.', 'Gauge', ['audio', 'spectrogram', 'fft', 'frequency'], vis('spectrogram'), AUDIO),
  t('audio-volume', 'Change Audio Volume', 'Boost or reduce audio volume in decibels and export a WAV.', 'Sliders', ['audio', 'volume', 'gain', 'louder', 'quieter'], fx('volume'), AUDIO),
  t('audio-fade', 'Audio Fade In/Out', 'Add a fade-in and fade-out to the start and end of an audio file.', 'Sliders', ['audio', 'fade', 'fade in', 'fade out'], fx('fade'), AUDIO),
  t('audio-speed', 'Change Audio Speed', 'Speed up or slow down audio, with or without keeping the original pitch.', 'Gauge', ['audio', 'speed', 'slow', 'faster'], fx('speed'), AUDIO),
  t('audio-reverse', 'Reverse Audio', 'Play an audio clip backwards and save it as WAV.', 'RotateCw', ['audio', 'reverse', 'backwards'], fx('reverse'), AUDIO),
  t('audio-normalize', 'Normalize Audio', 'Scale audio so its loudest peak reaches a chosen level.', 'Scale', ['audio', 'normalize', 'peak', 'loudness'], fx('normalize'), AUDIO),
  t('audio-remove-silence', 'Remove Silence from Audio', 'Cut out silent stretches from audio using a threshold and minimum length.', 'Scissors', ['audio', 'silence', 'trim', 'remove'], fx('silence'), AUDIO),
  t('audio-stereo-mono', 'Stereo to Mono Converter', 'Convert stereo audio to mono, or duplicate a mono track into stereo.', 'Columns', ['audio', 'stereo', 'mono', 'channels'], fx('mono'), AUDIO),
  t('audio-to-wav', 'Audio to WAV Converter', 'Convert MP3, OGG, M4A, FLAC and other audio to 16-bit WAV.', 'ArrowLeftRight', ['audio', 'wav', 'convert', 'mp3', 'flac'], fx('towav'), AUDIO),
  t('audio-joiner', 'Audio Joiner', 'Join several audio files into one WAV, in the order you choose.', 'Layers', ['audio', 'join', 'merge', 'concatenate'], fx('join'), AUDIO),
  t('audio-pitch-tempo', 'Audio Pitch & Tempo Changer', 'Shift pitch in semitones and change tempo (best for small changes; large shifts add artifacts).', 'Music', ['audio', 'pitch', 'tempo', 'semitone', 'key'], fx('pitch'), AUDIO),
  t('voice-recorder', 'Voice Recorder', 'Record from your microphone and save as WebM or WAV.', 'Music', ['record', 'voice', 'microphone', 'audio'], rec('voice')),
  t('webcam-recorder', 'Webcam Recorder', 'Record video from your webcam with sound and download it as WebM.', 'Film', ['record', 'webcam', 'camera', 'video'], rec('webcam')),
  t('webcam-photo', 'Webcam Photo Capture', 'Take photos with your webcam and download them as PNG.', 'Image', ['webcam', 'photo', 'camera', 'selfie'], rec('photo')),
  t('screen-recorder', 'Screen Recorder', 'Record your screen, a window or a tab (desktop browsers) and save as WebM.', 'Film', ['screen', 'record', 'capture', 'desktop'], rec('screen')),
  t('video-metadata', 'Video Metadata Viewer', 'See resolution, duration, bitrate, size and audio info of a video file.', 'FileSpreadsheet', ['video', 'metadata', 'info', 'resolution'], vt('metadata'), VIDEO),
  t('video-thumbnails', 'Video Thumbnail Grid', 'Extract evenly spaced frames from a video and export them or a contact sheet.', 'Image', ['video', 'thumbnails', 'frames', 'contact sheet'], vt('thumbnails'), VIDEO),
  t('video-to-gif', 'Video to GIF', 'Turn a section of a video into an animated GIF in your browser.', 'Film', ['video', 'gif', 'animated', 'convert'], vt('gif'), VIDEO),
  t('video-trim', 'Trim Video', 'Cut a video to a start and end time (re-encoded to WebM in real time).', 'Scissors', ['video', 'trim', 'cut', 'webm'], vt('trim'), VIDEO),
  t('video-remove-audio', 'Remove Audio from Video', 'Strip the sound from a video (re-encoded to a silent WebM).', 'EyeOff', ['video', 'mute', 'remove audio', 'silent'], vt('mute'), VIDEO),
  t('video-speed', 'Change Video Speed', 'Speed up or slow down a video from 0.25x to 4x (re-encoded to WebM).', 'Gauge', ['video', 'speed', 'slow motion', 'timelapse'], vt('speed'), VIDEO),
  t('video-rotate-flip', 'Rotate & Flip Video', 'Rotate a video by 90/180/270 degrees or flip it (re-encoded to WebM).', 'RotateCw', ['video', 'rotate', 'flip', 'mirror'], vt('rotate'), VIDEO),
  t('video-extract-audio', 'Extract Audio from Video', 'Pull the audio track out of a video and save it as WAV.', 'Music', ['video', 'audio', 'extract', 'wav'], vt('extract-audio'), VIDEO),
  t('binaural-beats', 'Binaural Beats Generator', 'Generate binaural beats for focus or relaxation and download as WAV (use headphones).', 'Activity', ['binaural', 'beats', 'focus', 'sleep', 'generator'], gen('binaural')),
  t('dtmf-generator', 'DTMF Tone Generator', 'Create touch-tone (DTMF) dialing sounds for any number sequence.', 'Calculator', ['dtmf', 'touch tone', 'phone', 'dial'], gen('dtmf')),
  t('frequency-sweep', 'Frequency Sweep Generator', 'Generate a linear or logarithmic sine sweep between two frequencies.', 'TrendingUp', ['frequency', 'sweep', 'chirp', 'test tone'], gen('sweep')),
];

export default tools;
