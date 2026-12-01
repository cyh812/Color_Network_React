# Getting Started with Create React App

## Network linked views

- Click color nodes in any order to select them; click a selected node again to remove it. The Clear button in Color Attribute Distribution View clears the shared selection. Changing network datasets resets that selection.
- Node Heatmap remains visible only when the network slider is below `0.35`. Columns are selected colors and rows are colors in the current network. Cells retain nonzero direct edge weights, treated as undirected connections. Zero cells are displayed using cached random demo values from 0.01 to 1.00, identified in the tooltip; the underlying network is unchanged. Parallel edge records are summed. Artwork nodes are excluded and indirect connections through artworks are not inferred. Axis sliders allow browsing larger selections without resizing the card.
- Color Attribute Distribution View uses theme -> color -> rendering -> dynasty. `src/data/sankeyRecords.json` stores independent, RGB-indexed demo flows recovered from all eight old cumulative snapshots. Rendering/dynasty counts are adjacent-snapshot differences, so arbitrary multi-selection does not double-count shared flows. Original labels (including the legacy dynasty label in snapshot 7) are preserved. Rebuild this file with `node scripts/build-sankey-records.cjs`; the converter validates cumulative consistency and flow conservation before writing.
- For colors without a preset record, existing RGB-matched rendering counts are retained where available. Missing stages use RGB-seeded random integer allocations with identical totals: each color and each rendering node has equal incoming and outgoing flow. These values are stable across selection order and re-renders. Known zero/absent links within complete preset records are not invented. Tooltips report any simulated contribution, including mixed preset/demo links.
- Both linked views now use the actual selection and no longer read the prebuilt `1_nodes.json`–`8_nodes.json` / `1_links.json`–`8_links.json` snapshots. Those original files remain unchanged. Degree and EC keep their separate random demo behavior.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
