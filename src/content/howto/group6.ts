import type { HowTo } from '../howto';

export const GROUP6: Record<string, HowTo> = {
  'audio-inspector': {
    steps: [
      'Drop an audio file (MP3, WAV, OGG, M4A, FLAC and similar) onto the tool.',
      'Read the duration, sample rate and channel count shown beside the waveform.',
      'Set the Start and End times in seconds for the part you want to keep.',
      'Export the trimmed section and download it as a WAV file.',
    ],
    faq: [
      { q: 'Why is the trimmed file a WAV?', a: 'The tool decodes your audio to raw samples and writes them back as uncompressed WAV, so trimmed files are larger than the original MP3 or M4A.' },
      { q: 'Which formats can I open?', a: 'Anything your browser can decode with the Web Audio API. MP3, WAV and OGG work everywhere; FLAC and M4A depend on the browser.' },
      { q: 'Does my recording leave my computer?', a: 'No. Decoding, drawing and trimming all run locally, so a private voice memo stays on your device.' },
    ],
  },
  'video-inspector': {
    steps: [
      'Drop an MP4, WebM or MOV video onto the tool.',
      'Check the resolution and duration shown for the file.',
      'Play or scrub the video to the exact moment you want.',
      'Click Capture Frame (PNG) to download that frame; use the reset button to load another video.',
    ],
    faq: [
      { q: 'What size will the captured PNG be?', a: 'It uses the video native resolution, so a 1080p video gives a 1920 x 1080 image.' },
      { q: 'My video will not play. Why?', a: 'The browser can only inspect codecs it can play. If an MOV or MP4 uses an unusual codec such as HEVC, try Chrome or Edge, or convert it first.' },
      { q: 'Is the video uploaded?', a: 'No. The file is opened through a local browser URL and never sent to a server.' },
    ],
  },
  'waveform-viewer': {
    steps: [
      'Drop an audio file onto the tool.',
      'Wait a moment while it is decoded; the file name, sample rate, channel count and peak level appear.',
      'Look at the drawn waveform, which shows each channel separately.',
      'Click the save button to download the waveform as a PNG image.',
    ],
    faq: [
      { q: 'What does the peak value mean?', a: 'It is the loudest sample in the file in dBFS. Values close to 0 dBFS mean the audio is near clipping.' },
      { q: 'Why do I see two waveforms?', a: 'Stereo files have a left and right channel, and each is drawn on its own. Mono files show one.' },
      { q: 'Can long files be drawn?', a: 'Yes, but very long files take longer to decode because the whole file is loaded into memory in your browser.' },
    ],
  },
  'audio-spectrogram': {
    steps: [
      'Drop an audio file onto the tool.',
      'Pick an FFT size: 512, 1024, 2048 or 4096.',
      'Read the image, where the horizontal axis is time and the vertical axis is frequency.',
      'Save the spectrogram as a PNG.',
    ],
    faq: [
      { q: 'Which FFT size should I use?', a: 'Larger sizes (2048, 4096) separate close frequencies better but blur timing. Smaller sizes (512) show quick events like clicks more sharply.' },
      { q: 'What do the colors mean?', a: 'Brighter areas are louder at that frequency and moment. Dark areas are quiet or silent.' },
      { q: 'Is the audio sent anywhere?', a: 'No. The FFT is calculated by your browser, so nothing leaves the page.' },
    ],
  },
  'audio-volume': {
    steps: [
      'Drop an audio file onto the tool.',
      'Set the Gain slider between -30 dB and +30 dB. Positive values are louder, negative are quieter.',
      'Process the file and listen to the preview.',
      'Download the result as a WAV.',
    ],
    faq: [
      { q: 'How much is +6 dB?', a: 'Roughly twice the amplitude, which most people hear as noticeably louder but not double. Small steps of 2 to 3 dB are usually enough.' },
      { q: 'Why does a boosted file sound distorted?', a: 'If the louder samples would exceed full scale they are clipped. Lower the gain, or use the Normalize tool to set a safe peak.' },
      { q: 'Does this upload my audio?', a: 'No. The gain is applied to samples in memory inside your browser tab.' },
    ],
  },
  'audio-fade': {
    steps: [
      'Drop an audio file onto the tool.',
      'Set Fade in and Fade out lengths in seconds.',
      'Process the file; the start ramps up and the end ramps down.',
      'Download the faded audio as a WAV.',
    ],
    faq: [
      { q: 'Can I fade only one end?', a: 'Yes. Set the other fade to 0 and it is left untouched.' },
      { q: 'What is the longest fade?', a: 'The sliders are limited by the clip length, so the fades cannot be longer than the file itself.' },
      { q: 'Are my files kept on a server?', a: 'No, the fade is rendered on your device and the WAV is created in the browser.' },
    ],
  },
  'audio-speed': {
    steps: [
      'Drop an audio file onto the tool.',
      'Set Speed from 0.25x (slow) to 4x (fast).',
      'Tick Keep pitch if you want the voice or music to stay at the same pitch; leave it off for a tape-style change.',
      'Process and download the WAV.',
    ],
    faq: [
      { q: 'What does Keep pitch do?', a: 'It time-stretches the audio so only the speed changes. Without it, faster audio also sounds higher, like a sped-up tape.' },
      { q: 'Why does it sound slightly rough at extreme speeds?', a: 'Time-stretching can add small artifacts, especially at 0.25x or above 2x. Moderate changes sound cleanest.' },
      { q: 'Is my audio uploaded?', a: 'No. Stretching and resampling happen locally in your browser.' },
    ],
  },
  'audio-reverse': {
    steps: [
      'Drop an audio file onto the tool.',
      'Run the reverse action; the samples are flipped end to start.',
      'Preview the backwards clip.',
      'Download it as a WAV.',
    ],
    faq: [
      { q: 'Are there any settings?', a: 'No. It simply plays the whole clip backwards. Trim first with the Audio Waveform and WAV Trimmer if you only want part of it.' },
      { q: 'Does it work on stereo?', a: 'Yes, both channels are reversed together so the stereo image stays the same.' },
      { q: 'Does the file stay private?', a: 'Yes. Reversing happens on your machine and no copy is sent out.' },
    ],
  },
  'audio-normalize': {
    steps: [
      'Drop an audio file onto the tool.',
      'Choose a Peak target between -12 dBFS and 0 dBFS.',
      'Process the file; the whole clip is scaled so its loudest sample hits that level.',
      'Download the normalized WAV.',
    ],
    faq: [
      { q: 'What target should I pick?', a: 'A target around -1 dBFS leaves a little headroom and avoids clipping when the file is later converted to MP3 or AAC.' },
      { q: 'Is this the same as loudness normalization?', a: 'No. It is peak normalization: one gain change based on the loudest sample, not on perceived loudness like LUFS.' },
      { q: 'Can it make a quiet recording louder?', a: 'Yes, but it also raises background noise by the same amount.' },
    ],
  },
  'audio-remove-silence': {
    steps: [
      'Drop an audio file onto the tool.',
      'Set the Silence threshold in dB (from -80 to -10). Anything quieter counts as silence.',
      'Set the Minimum silence length so only gaps longer than that are cut.',
      'Process the file, compare the new duration, and download the WAV.',
    ],
    faq: [
      { q: 'Good starting values?', a: 'Try a threshold of about -40 dB and a minimum length of 0.3 to 0.5 seconds for speech recorded in a quiet room.' },
      { q: 'It cuts off word endings. How do I fix it?', a: 'Lower the threshold (for example to -50 dB) or raise the minimum silence length so short pauses are kept.' },
      { q: 'Does background noise count as silence?', a: 'Only if it is below the threshold. Noisy rooms may need a higher threshold, or the tool will find nothing to remove.' },
    ],
  },
  'audio-stereo-mono': {
    steps: [
      'Drop an audio file onto the tool.',
      'Choose a Direction: Stereo to mono (average channels), or Mono to stereo (duplicate channel).',
      'Process the file.',
      'Download the converted WAV.',
    ],
    faq: [
      { q: 'How is stereo mixed down?', a: 'The left and right channels are averaged into one. Both output channels then carry the same signal.' },
      { q: 'Does mono to stereo add a stereo effect?', a: 'No. It only copies the single channel to left and right, which is useful for players that need two channels.' },
      { q: 'Will the file get smaller?', a: 'A mono WAV is about half the size of a stereo one, though this tool outputs two matching channels in both modes.' },
    ],
  },
  'audio-to-wav': {
    steps: [
      'Drop an MP3, OGG, M4A, FLAC or other audio file onto the tool.',
      'Wait for the browser to decode it.',
      'Start the conversion.',
      'Download the 16-bit WAV.',
    ],
    faq: [
      { q: 'Why is the WAV so much bigger?', a: 'WAV is uncompressed. A 3 MB MP3 can become a 30 MB WAV; that is normal.' },
      { q: 'Does converting improve quality?', a: 'No. Lossy sources such as MP3 keep their original quality, and the WAV just stores it without further loss.' },
      { q: 'A file will not open. What now?', a: 'The browser must support the codec. Try Chrome or Edge, which handle more formats than some other browsers.' },
    ],
  },
  'audio-joiner': {
    steps: [
      'Drop two or more audio files onto the tool.',
      'Check the list and put the files in the order you want them to play.',
      'Run the join.',
      'Download the combined WAV.',
    ],
    faq: [
      { q: 'What if the files have different sample rates?', a: 'They are resampled to a common rate so they can be joined into a single file.' },
      { q: 'Is there a gap or crossfade between tracks?', a: 'No, files are placed back to back with no overlap. Add a fade to the result if you need a softer join.' },
      { q: 'Are the files uploaded?', a: 'No. All tracks are decoded and merged in your browser, so large files only use your own memory.' },
    ],
  },
  'audio-pitch-tempo': {
    steps: [
      'Drop an audio file onto the tool.',
      'Set Pitch in semitones (-12 to +12) to change the key.',
      'Set Tempo from 0.5x to 2x to change the speed independently.',
      'Process and download the WAV.',
    ],
    faq: [
      { q: 'How big is a semitone?', a: 'One step on a piano. Twelve semitones is a full octave, and +/-2 usually sounds natural for voices.' },
      { q: 'Why do large shifts sound odd?', a: 'Shifting pitch uses time-stretching and resampling, which add artifacts. Stay within a few semitones for the best result.' },
      { q: 'Does my audio leave the browser?', a: 'No, processing is done locally with no upload.' },
    ],
  },
  'voice-recorder': {
    steps: [
      'Click Enable microphone and allow access when the browser asks.',
      'Click Start recording and speak; the timer shows the length.',
      'Click Stop to finish and play back the clip.',
      'Download it as WebM, or as WAV for wider compatibility.',
    ],
    faq: [
      { q: 'WebM or WAV?', a: 'WebM is small but not supported by every editor. WAV is larger and plays almost anywhere.' },
      { q: 'The microphone is not detected. What should I check?', a: 'Make sure the site has microphone permission in the browser address bar and that no other app has locked the device. The page must be served over HTTPS.' },
      { q: 'Is my voice stored anywhere?', a: 'The recording stays in your browser memory until you download or close the tab; nothing is uploaded.' },
    ],
  },
  'webcam-recorder': {
    steps: [
      'Click Enable camera and allow camera and microphone access.',
      'Check the live preview, then click Start recording.',
      'Click Stop when done and review the clip.',
      'Download the video as WebM.',
    ],
    faq: [
      { q: 'Can I get an MP4?', a: 'Not directly. Browsers record to WebM, which plays in most modern players; convert it with a desktop tool if you need MP4.' },
      { q: 'Why is there no sound?', a: 'Check that you allowed microphone access and that the correct input is selected in your system sound settings.' },
      { q: 'Does the video get uploaded?', a: 'No. The recording is created in memory on your device and only saved when you click download.' },
    ],
  },
  'webcam-photo': {
    steps: [
      'Click Start camera and allow camera access.',
      'Frame yourself in the live preview.',
      'Click Take photo as many times as you like.',
      'Download each shot as a PNG, then click Stop camera.',
    ],
    faq: [
      { q: 'What resolution are the photos?', a: 'They match the resolution your webcam is streaming, so quality depends on the camera and lighting.' },
      { q: 'Can I take several photos in one session?', a: 'Yes. Each photo is listed and has its own Download PNG link.' },
      { q: 'Are the photos sent anywhere?', a: 'No, they exist only in your browser until you save them.' },
    ],
  },
  'screen-recorder': {
    steps: [
      'Click Choose screen and pick a whole screen, a window or a browser tab in the browser dialog.',
      'Click Start recording.',
      'Click Stop when finished, or use the browser sharing bar.',
      'Preview and download the WebM file.',
    ],
    faq: [
      { q: 'Does it work on phones?', a: 'Screen capture is only available in desktop browsers; most mobile browsers do not support it.' },
      { q: 'How do I capture sound?', a: 'Choose a tab and tick the share audio option in the browser picker. System audio is available mostly on Chrome and Edge for Windows.' },
      { q: 'Is the recording private?', a: 'Yes. The video is built locally and never uploaded, but be careful what is visible on screen while you record.' },
    ],
  },
  'video-metadata': {
    steps: [
      'Drop a video file (MP4, WebM, MOV, MKV or M4V) onto the tool.',
      'Wait for the browser to read the file.',
      'Read the table showing name, type, size, resolution, duration, bitrate and audio details.',
    ],
    faq: [
      { q: 'How is the bitrate worked out?', a: 'It is the file size divided by the duration, so it is an average including audio and container overhead.' },
      { q: 'Some fields are missing. Why?', a: 'The browser only reports what it can decode. A video with an unsupported codec may fail to load or show fewer details.' },
      { q: 'Is the video sent to a server?', a: 'No. The file is read locally by your browser and nothing is sent to a server.' },
    ],
  },
  'video-thumbnails': {
    steps: [
      'Drop a video file onto the tool.',
      'Enter the Number of frames to capture (1 to 60).',
      'Click the button to extract evenly spaced frames across the video.',
      'Click a thumbnail to download it as JPG, or download the whole contact sheet as a PNG.',
    ],
    faq: [
      { q: 'How are frames chosen?', a: 'They are spread evenly from start to end of the video, so a longer video gives frames further apart in time.' },
      { q: 'What is the contact sheet?', a: 'One PNG image that tiles all extracted frames in a grid, handy for previews or storyboards.' },
      { q: 'Do frames leave my device?', a: 'No. Frames are drawn from the video in your browser and never uploaded.' },
    ],
  },
  'video-to-gif': {
    steps: [
      'Drop a video file onto the tool.',
      'Set Start (s) and Length (s) for the section you want.',
      'Choose FPS (1 to 25) and Width in pixels (16 to 640).',
      'Click the convert button and download the GIF.',
    ],
    faq: [
      { q: 'How do I keep the GIF small?', a: 'Use a short length, lower FPS (10 to 12) and a narrower width. GIF is an inefficient format, so size grows fast.' },
      { q: 'Why is the maximum width 640?', a: 'GIFs are encoded in your browser, and larger frames are slow and produce huge files.' },
      { q: 'Does the GIF have sound?', a: 'No. GIF cannot carry audio, so only the picture is converted.' },
    ],
  },
  'video-trim': {
    steps: [
      'Drop a video file onto the tool.',
      'Enter the Start (s) and End (s) times for the part you want to keep.',
      'Click the trim button and wait; the clip is re-encoded as it plays in real time.',
      'Download the trimmed WebM.',
    ],
    faq: [
      { q: 'Why does trimming take as long as the clip?', a: 'The browser records the clip while playing it, so a 60 second cut needs about 60 seconds to process.' },
      { q: 'Why is the output WebM?', a: 'Browsers can only record to WebM, so the trimmed file is re-encoded rather than cut losslessly.' },
      { q: 'Keep the tab visible?', a: 'Yes. Some browsers slow down background tabs, which can stall the real-time encode.' },
    ],
  },
  'video-remove-audio': {
    steps: [
      'Drop a video file onto the tool.',
      'Click the remove audio button.',
      'Wait while the video is re-encoded without its sound track; progress is shown as a percentage.',
      'Download the silent WebM.',
    ],
    faq: [
      { q: 'Is the picture quality affected?', a: 'The video is re-encoded to WebM, so there may be a slight quality change compared with the original.' },
      { q: 'How long does it take?', a: 'About as long as the video itself, because the video is processed in real time.' },
      { q: 'Does the video get uploaded?', a: 'No. Everything is done in your browser, so private footage is not shared.' },
    ],
  },
  'video-speed': {
    steps: [
      'Drop a video file onto the tool.',
      'Enter a Speed between 0.25 and 4. Below 1 is slow motion; above 1 is a timelapse effect.',
      'Click the button and wait for the real-time encode.',
      'Download the WebM.',
    ],
    faq: [
      { q: 'How long will processing take?', a: 'It takes roughly the duration of the output clip. A 2x speed-up of a 60 s video finishes in about 30 s.' },
      { q: 'What about the audio?', a: 'The soundtrack is kept and plays at the same speed as the picture, so it will sound faster or slower too. Use the Remove Audio tool afterwards if you want a silent clip.' },
      { q: 'Is my video private?', a: 'Yes. Re-encoding happens on your own device and no file is sent out.' },
    ],
  },
  'video-rotate-flip': {
    steps: [
      'Drop a video file onto the tool.',
      'Choose Rotate: 0, 90, 180 or 270 degrees clockwise.',
      'Choose Flip: none, horizontal or vertical.',
      'Run the tool and download the re-encoded WebM.',
    ],
    faq: [
      { q: 'How do I fix a sideways phone video?', a: 'Try 90 or 270 degrees clockwise depending on which way it needs to turn, then check the result.' },
      { q: 'What does horizontal flip do?', a: 'It mirrors left and right, useful for selfie footage with reversed text.' },
      { q: 'Is any quality lost?', a: 'The clip is re-encoded in the browser, so expect a small change. Output is WebM, not the original format.' },
    ],
  },
  'video-extract-audio': {
    steps: [
      'Drop a video file onto the tool.',
      'Click the extract audio button.',
      'Wait while the sound track is decoded.',
      'Download the audio as a WAV file.',
    ],
    faq: [
      { q: 'Can I get an MP3?', a: 'No, the output is always uncompressed WAV, which is larger than MP3. Convert it afterwards if you need a smaller file.' },
      { q: 'It says there is no audio. Why?', a: 'The video may have no sound track, or the browser cannot decode its audio codec.' },
      { q: 'Is the audio uploaded?', a: 'No. Decoding is done in your browser and the WAV is created locally.' },
    ],
  },
  'binaural-beats': {
    steps: [
      'Set the Carrier frequency in Hz (50 to 1000).',
      'Set the Beat frequency in Hz; the tool lists ranges such as delta 1-4, theta 4-8, alpha 8-13 and beta 13-30.',
      'Set the Duration in seconds, then click Generate.',
      'Wear headphones, play the preview, and download the WAV.',
    ],
    faq: [
      { q: 'Why do I need headphones?', a: 'Each ear gets a slightly different tone and the brain perceives the difference. Speakers mix the tones together and the effect is lost.' },
      { q: 'Which beat frequency should I choose?', a: 'Common choices are alpha (8-13 Hz) for calm focus and theta (4-8 Hz) for relaxation, but results vary by person.' },
      { q: 'Is this a medical treatment?', a: 'No. Evidence for effects is limited. Stop listening if you feel uncomfortable, and avoid it while driving.' },
    ],
  },
  'dtmf-generator': {
    steps: [
      'Type the Digits you want (0-9, *, #, and A-D).',
      'Set Tone length and Gap in seconds.',
      'Click Generate.',
      'Play the preview and download the WAV.',
    ],
    faq: [
      { q: 'What is DTMF?', a: 'Dual-tone multi-frequency signalling: each key plays two tones at once, which is how touch-tone phones dialed numbers.' },
      { q: 'Will it dial a real phone?', a: 'Only if the audio is played into a phone line or handset. It is mainly for testing, demos and sound effects.' },
      { q: 'What lengths work best?', a: 'Around 0.1 to 0.2 s for a tone and a short gap is typical for older phone systems.' },
    ],
  },
  'frequency-sweep': {
    steps: [
      'Enter the Start (Hz) and End (Hz) frequencies.',
      'Choose the Curve: Logarithmic or Linear.',
      'Set the Duration in seconds (1 to 600) and click Generate.',
      'Play the preview and download the WAV.',
    ],
    faq: [
      { q: 'Logarithmic or linear?', a: 'Logarithmic spends equal time per octave, which matches hearing and is standard for speaker and room tests. Linear moves evenly in Hz.' },
      { q: 'What are sweeps used for?', a: 'Checking speakers and headphones, finding resonances in a room, and measuring frequency response.' },
      { q: 'Is it safe to play?', a: 'Start at a low volume. High and very low frequencies can be harsh or damage small speakers at high levels.' },
    ],
  },
};
