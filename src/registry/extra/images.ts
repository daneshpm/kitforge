import { lazy } from 'react';
import type { CategoryId, ToolDefinition } from '../../types/tool';

type Mod = Record<string, React.ComponentType<never>>;
const mk = (loader: () => Promise<Mod>, name: string) =>
  lazy(() => loader().then((m) => ({ default: m[name] as unknown as React.ComponentType<{ tool: ToolDefinition }> })));

const basic = () => import('../../tools/images/kit/GimgBasic') as unknown as Promise<Mod>;
const icons = () => import('../../tools/images/kit/GimgIcons') as unknown as Promise<Mod>;
const color = () => import('../../tools/images/kit/GimgColor') as unknown as Promise<Mod>;
const shape = () => import('../../tools/images/kit/GimgShape') as unknown as Promise<Mod>;
const text = () => import('../../tools/images/kit/GimgText') as unknown as Promise<Mod>;
const multi = () => import('../../tools/images/kit/GimgMulti') as unknown as Promise<Mod>;
const inter = () => import('../../tools/images/kit/GimgInteractive') as unknown as Promise<Mod>;
const presets = () => import('../../tools/images/kit/GimgPresets') as unknown as Promise<Mod>;

const IMG_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.svg'];

function t(
  id: string, name: string, description: string, iconName: string, tags: string[],
  loader: () => Promise<Mod>, comp: string,
  o: { category?: CategoryId; files?: boolean; exts?: string[]; popular?: boolean } = {}
): ToolDefinition {
  const files = o.files ?? true;
  return {
    id, name, description, category: o.category ?? 'images', iconName, route: `/tool/${id}`, tags, status: 'implemented',
    popular: o.popular, acceptsFiles: files,
    ...(files ? { acceptedMimeTypes: ['image/*'], acceptedExtensions: o.exts ?? IMG_EXT } : {}),
    component: mk(loader, comp),
  };
}

const tools: ToolDefinition[] = [
  t('image-rotate-flip', 'Image Rotator & Flipper', 'Rotate by 90 degrees or any angle and flip images horizontally or vertically.', 'RotateCw', ['rotate', 'flip', 'mirror', 'orientation'], basic, 'RotateFlipTool'),
  t('image-to-base64', 'Image to Base64', 'Convert an image to a Base64 data URI, HTML tag or CSS background, and decode Base64 back to an image.', 'Binary', ['base64', 'data uri', 'encode', 'decode', 'inline'], basic, 'ImageToBase64Tool'),
  t('image-info', 'Image Dimensions & DPI Info', 'See pixel size, megapixels, aspect ratio, embedded DPI and print sizes for any image.', 'Ruler', ['dimensions', 'dpi', 'resolution', 'size', 'print', 'aspect ratio'], basic, 'ImageInfoTool'),
  t('favicon-generator', 'Favicon Generator', 'Create a full favicon pack (ICO, PNG, Apple touch, Android) from an image, letter or emoji.', 'Sparkles', ['favicon', 'icon', 'ico', 'apple touch', 'emoji', 'website'], icons, 'FaviconGeneratorTool', { files: true, popular: true }),
  t('image-to-ico', 'Image to ICO Converter', 'Convert PNG, JPG, SVG or WebP images to multi-size Windows ICO icon files.', 'FileImage', ['ico', 'icon', 'convert', 'windows', 'favicon'], icons, 'ImageToIcoTool'),
  t('color-extractor', 'Color Extractor (Palette from Image)', 'Extract the dominant colours from any image as HEX and RGB with one-click copy and CSS variables.', 'Palette', ['palette', 'colors', 'dominant', 'eyedropper', 'hex'], color, 'ColorExtractorTool', { category: 'design', popular: true }),
  t('image-filters', 'Image Filters', 'Apply grayscale, sepia, duotone, posterize, emboss, blur, vignette, grain and more with live preview.', 'Wand', ['filter', 'grayscale', 'sepia', 'duotone', 'invert', 'blur', 'effects'], color, 'ImageFiltersTool', { popular: true }),
  t('remove-solid-background', 'Remove Solid Background', 'Make a white or single-colour background transparent with tolerance and edge softness controls.', 'Wand', ['background', 'transparent', 'remove', 'white', 'chroma key', 'png'], color, 'RemoveBackgroundTool', { popular: true }),
  t('image-border-frame', 'Add Border & Frame', 'Add solid, double, polaroid or shadow borders and frames to your images.', 'Layers', ['border', 'frame', 'polaroid', 'shadow', 'padding'], shape, 'BorderFrameTool'),
  t('image-rounded-corners', 'Rounded Corners', 'Round the corners of any image with a transparent or coloured background.', 'Crop', ['rounded', 'corners', 'radius', 'round', 'transparent'], shape, 'RoundedCornersTool'),
  t('image-circle-crop', 'Circle Crop', 'Crop an image into a perfect circle for avatars and profile pictures, with zoom and optional ring.', 'Crop', ['circle', 'avatar', 'profile', 'round', 'crop'], shape, 'CircleCropTool', { category: 'social' }),
  t('screenshot-studio', 'Screenshot Studio (Mockups)', 'Place screenshots in browser, window or phone frames over gradient backgrounds with shadows.', 'Layers', ['screenshot', 'mockup', 'browser', 'phone', 'gradient', 'frame', 'device'], shape, 'ScreenshotStudioTool', { category: 'design', popular: true }),
  t('meme-generator', 'Meme Generator', 'Add classic top and bottom meme text to any image and download it.', 'Type', ['meme', 'caption', 'text', 'impact', 'funny'], text, 'MemeGeneratorTool', { category: 'social' }),
  t('add-text-to-image', 'Add Text to Image', 'Place multiple styled text layers on an image with font, colour, outline, box and rotation.', 'Type', ['text', 'caption', 'overlay', 'font', 'label'], text, 'AddTextTool'),
  t('placeholder-image', 'Placeholder Image Generator', 'Generate placeholder images of any size and colour as PNG, JPG, WebP or SVG.', 'ImagePlus', ['placeholder', 'dummy', 'mockup', 'size', 'svg'], text, 'PlaceholderImageTool', { category: 'design', files: false }),
  t('image-to-ascii', 'Image to ASCII Art', 'Turn an image into ASCII text art, copy it or save as TXT or PNG.', 'Terminal', ['ascii', 'text art', 'characters', 'convert'], text, 'ImageToAsciiTool', { category: 'design' }),
  t('image-combiner', 'Image Combiner (Stitch)', 'Join multiple images vertically or horizontally into a single image with gaps and alignment.', 'Columns', ['combine', 'stitch', 'merge', 'join', 'collage', 'side by side'], multi, 'ImageStitchTool'),
  t('image-splitter', 'Image Splitter (Grid)', 'Split an image into a grid of tiles for Instagram carousels or puzzles and download as ZIP.', 'Split', ['split', 'grid', 'tiles', 'slice', 'instagram', 'carousel'], multi, 'ImageSplitterTool'),
  t('gif-maker', 'GIF Maker', 'Create an animated GIF from several images with custom delay, size, loop and ping-pong.', 'Film', ['gif', 'animation', 'animated', 'frames', 'slideshow'], multi, 'GifMakerTool', { popular: true }),
  t('batch-image-resizer', 'Batch Image Resizer', 'Resize many images at once by width, height, bounding box or percentage and download as ZIP.', 'Maximize', ['batch', 'resize', 'bulk', 'scale', 'zip'], multi, 'BatchResizerTool'),
  t('image-compare', 'Image Compare Slider', 'Compare two images with a draggable before and after slider.', 'ArrowLeftRight', ['compare', 'before after', 'slider', 'difference'], inter, 'ImageCompareTool'),
  t('image-redact', 'Pixelate, Blur & Redact', 'Draw rectangles over an image to pixelate, blur or black out faces and sensitive information.', 'EyeOff', ['redact', 'pixelate', 'blur', 'censor', 'privacy', 'blackout'], inter, 'RedactTool', { popular: true }),
];

const q = (id: string, name: string, from: string, to: 'png' | 'jpg' | 'webp', exts: string[], comp: string): ToolDefinition =>
  t(id, name, `Convert ${from} images to ${to === 'jpg' ? 'JPG' : to.toUpperCase()} in your browser, in bulk, without uploading.`, 'ArrowLeftRight', [from.toLowerCase(), to, 'convert', 'converter'], presets, comp, { exts });

const converters: ToolDefinition[] = [
  q('jpg-to-png', 'JPG to PNG', 'JPG', 'png', ['.jpg', '.jpeg'], 'JpgToPng'),
  q('png-to-jpg', 'PNG to JPG', 'PNG', 'jpg', ['.png'], 'PngToJpg'),
  q('webp-to-jpg', 'WebP to JPG', 'WebP', 'jpg', ['.webp'], 'WebpToJpg'),
  q('webp-to-png', 'WebP to PNG', 'WebP', 'png', ['.webp'], 'WebpToPng'),
  q('avif-to-jpg', 'AVIF to JPG', 'AVIF', 'jpg', ['.avif'], 'AvifToJpg'),
  q('png-to-webp', 'PNG to WebP', 'PNG', 'webp', ['.png'], 'PngToWebp'),
  q('jpg-to-webp', 'JPG to WebP', 'JPG', 'webp', ['.jpg', '.jpeg'], 'JpgToWebp'),
  q('avif-to-png', 'AVIF to PNG', 'AVIF', 'png', ['.avif'], 'AvifToPng'),
];

export default [...tools, ...converters];
