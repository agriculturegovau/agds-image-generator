const puppeteer = require('puppeteer');
const sharp = require('sharp');

const BASE_URL = `http://localhost:3000/example-site`;
const OUTPUT_DIR = `../agds-next/docs/public/img/guides`;

(async () => {
	console.info('Starting');
	console.log(`Screen shotting ${BASE_URL}`);
	console.info(`Outputting images to ${OUTPUT_DIR}`);

	const browser = await puppeteer.launch({ headless: true });
	const guides = [{ slug: 'home', url: BASE_URL }];

	await Promise.all(
		guides.map(async ({ url, slug }, idx) => {
			try {
				console.log(`Generating ${idx + 1} of ${guides.length}`);

				const destination = OUTPUT_DIR + `/${slug}.webp`;

				console.log(`destination`, destination);

				const page = await browser.newPage();
				await page.goto(url);

				await page.setViewport({
					width: 1280,
					height: 720,
					deviceScaleFactor: 1,
				});

				await page.addStyleTag({
					content: `
           #template-banner {
             display: none !important;
           }`,
				});

				// Convert the screenshot into a webp image
				const screenshotBuffer = await page.screenshot({ fullPage: true });
				sharp(screenshotBuffer).resize(800).webp().toFile(destination);
			} catch (error) {
				console.log(`Error with "${slug}"`);
				console.error(error.message);
			}
		})
	);
	await browser.close();

	console.log('Done');
})();
