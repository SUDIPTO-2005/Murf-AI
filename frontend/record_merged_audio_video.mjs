import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ARTIFACT_DIR = 'C:/Users/SUDIPTO BHADRA/.gemini/antigravity/brain/6e596f98-4a80-452a-a58e-6015228f3492';
const FFMPEG_PATH = 'C:\\Users\\SUDIPTO BHADRA\\AppData\\Local\\ms-playwright\\ffmpeg-1011\\ffmpeg-win64.exe';
const RECORDINGS_DIR = path.join(ARTIFACT_DIR, 'raw_recordings');

if (!fs.existsSync(RECORDINGS_DIR)) {
  fs.mkdirSync(RECORDINGS_DIR, { recursive: true });
}

async function recordAudioVideoMerged() {
  console.log('🎬 Starting Chromium to capture Video and Audio streams...');

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--autoplay-policy=no-user-gesture-required'
    ]
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    permissions: ['microphone', 'camera'],
    recordVideo: {
      dir: RECORDINGS_DIR,
      size: { width: 1280, height: 720 }
    }
  });

  // Inject audio capture script before page loads
  await context.addInitScript(() => {
    window.__audioChunks = [];
    let mediaRecorder;

    const initAudioCapture = () => {
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const dest = audioCtx.createMediaStreamDestination();

        const connectAudio = (el) => {
          try {
            if (!el.__attached) {
              const source = audioCtx.createMediaElementSource(el);
              source.connect(dest);
              source.connect(audioCtx.destination);
              el.__attached = true;
            }
          } catch(e) {}
        };

        document.querySelectorAll('audio, video').forEach(connectAudio);
        new MutationObserver(() => {
          document.querySelectorAll('audio, video').forEach(connectAudio);
        }).observe(document.documentElement, { childList: true, subtree: true });

        mediaRecorder = new MediaRecorder(dest.stream);
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) window.__audioChunks.push(e.data);
        };
        mediaRecorder.start(100);
      } catch(err) {
        console.error('Audio capture init error:', err);
      }
    };

    window.__stopAudioCapture = async () => {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        await new Promise(r => {
          mediaRecorder.onstop = r;
          mediaRecorder.stop();
        });
      }
      const blob = new Blob(window.__audioChunks, { type: 'audio/webm' });
      const buffer = await blob.arrayBuffer();
      return Array.from(new Uint8Array(buffer));
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAudioCapture);
    } else {
      initAudioCapture();
    }
  });

  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  await page.evaluate(() => {
    const el = document.getElementById('voice-panel');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });
  await page.waitForTimeout(2000);

  // Call 1
  console.log('Starting Call 1 (First-Time Caller)...');
  const startBtn = page.locator('button:has-text("Start Conversation"), button:has-text("Connect")').first();
  if (await startBtn.isVisible()) {
    await startBtn.click();
  }
  await page.waitForTimeout(9000);

  // End Call 1
  console.log('Ending Call 1...');
  const endBtn = page.locator('button:has-text("End Call"), button:has-text("Disconnect")').first();
  if (await endBtn.isVisible()) {
    await endBtn.click();
  }
  await page.waitForTimeout(3000);

  // Call 2
  console.log('Starting Call 2 (Returning Caller Recognition)...');
  if (await startBtn.isVisible()) {
    await startBtn.click();
  }
  await page.waitForTimeout(9000);

  console.log('Retrieving recorded audio stream bytes...');
  let audioBytes = [];
  try {
    audioBytes = await page.evaluate(() => window.__stopAudioCapture());
  } catch (e) {
    console.error('Failed to get audio bytes:', e);
  }

  const rawVideoPath = await page.video()?.path();
  await page.close();
  await context.close();
  await browser.close();

  const tempAudioPath = path.join(RECORDINGS_DIR, 'captured_audio.webm');
  if (audioBytes && audioBytes.length > 0) {
    fs.writeFileSync(tempAudioPath, Buffer.from(audioBytes));
    console.log(`Saved captured audio track (${audioBytes.length} bytes) to ${tempAudioPath}`);
  }

  const finalVideoPath = path.join(ARTIFACT_DIR, 'day4_with_audio.mp4');

  if (rawVideoPath && fs.existsSync(rawVideoPath) && fs.existsSync(tempAudioPath)) {
    console.log('Merging video track and audio track using FFmpeg...');
    try {
      const ffmpegCmd = `"${FFMPEG_PATH}" -y -i "${rawVideoPath}" -i "${tempAudioPath}" -c:v copy -c:a aac -strict experimental "${finalVideoPath}"`;
      execSync(ffmpegCmd, { stdio: 'inherit' });
      console.log(`🎉 SUCCESS! Video + Audio merged into:\n${finalVideoPath}`);
    } catch (err) {
      console.error('FFmpeg merge error, fallback to video file copy:', err);
      fs.copyFileSync(rawVideoPath, path.join(ARTIFACT_DIR, 'day4_video_only.webm'));
    }
  } else if (rawVideoPath && fs.existsSync(rawVideoPath)) {
    fs.copyFileSync(rawVideoPath, path.join(ARTIFACT_DIR, 'day4_video_only.webm'));
    console.log('Video saved (video only).');
  }
}

recordAudioVideoMerged().catch((err) => {
  console.error('Error running merged recording:', err);
  process.exit(1);
});
