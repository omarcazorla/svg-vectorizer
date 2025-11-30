import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import ImageTracer from 'imagetracerjs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Get image metadata
    const metadata = await sharp(buffer).metadata();
    const width = metadata.width || 1000;
    const height = metadata.height || 1000;

    // STEP 1: AGGRESSIVE PRE-PROCESSING
    // Upscale 2x for better vectorization quality
    const upscaledImage = await sharp(buffer)
      .resize(width * 2, height * 2, {
        kernel: 'lanczos3',  // High-quality resampling
        fit: 'fill'
      })
      .toBuffer();

    // Apply aggressive Gaussian blur to eliminate pixelation
    const blurredImage = await sharp(upscaledImage)
      .blur(8)  // Strong blur
      .toBuffer();

    // Convert to high-quality PNG
    const processedImage = await sharp(blurredImage)
      .png({ quality: 100 })
      .toBuffer();

    // Convert buffer to base64 data URL for ImageTracer
    const base64Image = `data:image/png;base64,${processedImage.toString('base64')}`;

    // Get options from form data
    const threshold = parseInt(formData.get('threshold') as string) || 128;
    const color = formData.get('color') as string || '#000000';
    const smoothing = parseFloat(formData.get('smoothing') as string) || 12;
    const colorMode = formData.get('colorMode') as string || 'mono';
    const numColors = parseInt(formData.get('numColors') as string) || 8;

    // STEP 2: OPTIMIZED VECTORIZATION
    const isMonochrome = colorMode === 'mono';

    const svg = ImageTracer.imagedataToSVG(
      await loadImageData(base64Image),
      {
        ltres: 2, // Maximum line simplification
        qtres: smoothing, // Ultra-smooth curves
        pathomit: parseInt(formData.get('turdSize') as string) || 25,
        colorsampling: isMonochrome ? 0 : 2, // 0=disabled, 2=deterministic
        numberofcolors: isMonochrome ? 2 : numColors,
        mincolorratio: isMonochrome ? 0 : 0.02,
        colorquantcycles: isMonochrome ? 3 : 5,
        strokewidth: 1,
        linefilter: true,
        scale: 0.5, // Scale back down after processing
        roundcoords: 1,
        viewbox: false,
        desc: false,
        blurradius: 0, // Already applied in Sharp
        blurdelta: 0,
      }
    );

    // STEP 3: POST-PROCESSING - Simplify SVG paths
    let optimizedSvg = svg;

    // Replace default colors with user-selected color (only for monochrome)
    if (isMonochrome) {
      optimizedSvg = optimizedSvg.replace(/fill="rgb\(0,0,0\)"/g, `fill="${color}"`);
    }

    // Simplify path data by reducing precision
    optimizedSvg = simplifyPaths(optimizedSvg);

    return NextResponse.json({ svg: optimizedSvg });
  } catch (error) {
    console.error('Error processing image:', error);
    return NextResponse.json(
      { error: 'Failed to process image' },
      { status: 500 }
    );
  }
}

// Helper function to load image data from data URL
async function loadImageData(dataUrl: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    try {
      const base64Data = dataUrl.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');

      sharp(buffer)
        .raw()
        .toBuffer({ resolveWithObject: true })
        .then(({ data, info }) => {
          const imageData = {
            width: info.width,
            height: info.height,
            data: new Uint8ClampedArray(info.width * info.height * 4),
          };

          if (info.channels === 3) {
            for (let i = 0; i < info.width * info.height; i++) {
              imageData.data[i * 4] = data[i * 3];
              imageData.data[i * 4 + 1] = data[i * 3 + 1];
              imageData.data[i * 4 + 2] = data[i * 3 + 2];
              imageData.data[i * 4 + 3] = 255;
            }
          } else {
            imageData.data.set(data);
          }

          resolve(imageData as ImageData);
        })
        .catch(reject);
    } catch (error) {
      reject(error);
    }
  });
}

// Simplify SVG paths by reducing coordinate precision and smoothing
function simplifyPaths(svg: string): string {
  // Reduce decimal precision in path commands to 2 decimal places
  // This removes micro-variations that cause jagged edges
  return svg.replace(/d="([^"]*)"/g, (match, pathData) => {
    const simplified = pathData.replace(/(-?\d+\.\d+)/g, (num: string) => {
      return parseFloat(num).toFixed(2);
    });
    return `d="${simplified}"`;
  });
}
