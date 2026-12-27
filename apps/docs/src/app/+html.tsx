import { lightNeutrals } from '@jcatterall/charlie';
import { useServerDocumentContext } from 'expo-router/html';
import type { ReactNode } from 'react';

import { BASE, SITE } from '../docs-ui/links';
import { firstPaintScript, swatchCss } from '../site/swatchCss';

/** The HTML around every page. The colours and the script that picks light or dark come first, so no page is ever drawn in the wrong one. */
export default function Html({ children }: { children: ReactNode }) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={lightNeutrals.bg} />
        <style id="charlie-colours" dangerouslySetInnerHTML={{ __html: swatchCss }} />
        <script dangerouslySetInnerHTML={{ __html: firstPaintScript }} />
        <link rel="icon" type="image/svg+xml" href={`${BASE}/icon.svg`} />
        <link rel="apple-touch-icon" href={`${BASE}/icon-180.png`} />
        <meta property="og:site_name" content="Charlie" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${SITE}/social.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Charlie: soft blocks for phone apps" />
        <meta name="twitter:card" content="summary_large_image" />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
