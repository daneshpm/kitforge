import { QuickConvert } from './GimgMulti';

export const JpgToPng = () => <QuickConvert from="JPG" to="png" extensions={['.jpg', '.jpeg']} />;
export const PngToJpg = () => <QuickConvert from="PNG" to="jpg" extensions={['.png']} />;
export const WebpToJpg = () => <QuickConvert from="WebP" to="jpg" extensions={['.webp']} />;
export const WebpToPng = () => <QuickConvert from="WebP" to="png" extensions={['.webp']} />;
export const AvifToJpg = () => <QuickConvert from="AVIF" to="jpg" extensions={['.avif']} />;
export const PngToWebp = () => <QuickConvert from="PNG" to="webp" extensions={['.png']} />;
export const JpgToWebp = () => <QuickConvert from="JPG" to="webp" extensions={['.jpg', '.jpeg']} />;
export const AvifToPng = () => <QuickConvert from="AVIF" to="png" extensions={['.avif']} />;
