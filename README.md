# Vue Code Sample

You can see a live demo of this code running on [Netlify](https://filterable-list-vue.netlify.app/).

This is a generic version of the production site: [EZ-EV](https://www.ez-ev.com/showroom) (no longer live). You can run this generic version by following the instalation steps below, but the functionality mirrors production.

The project is built on Hero Digital's internal frontend framework called Skeletor. 

Skeletor is a directory structure and Gulp workflow designed as an easy starting point for front end development of projects. It is designed to give you a quick and organized way to start developing web apps with best practices in mind, as well as enforce consistency in the frontend architecture used at Hero Digital. 

Skeletor uses open source tools for its workflow. If you haven't installed these requirements please do so.

-   [Python](https://www.python.org/downloads/) (v2.7 !important)
-   [Node.js](https://nodejs.org/en/) (v8.11.2 at the time of this writing) _NOTE: You MUST use v10 or lower to run this project._

**NOTE:** Most of development has occured on PCs. We have tested this on development Macs before, but Macs may have other requirements (like having Xcode) which are not documented here.

## Installing

-   Clone or Download this repository into your machine.
-   Open a terminal and install the Node.Js dependencies by running `npm install` in your project directory.

### Running this locally in 2022

This code was authored in 2018/2019 and relies on many depracated technologies. For your best chance at success, I recommend taking the following actions: 

1. Install PhantomJS and follow the stps outlined [here](https://stackoverflow.com/questions/36993962/installing-phantomjs-on-mac)
2. Install node-sass with this command: `sudo node-sass@latest -g`
3. You will need `python2` in your PATH. Install via homebrew:
	 - `brew install pyenv`
	 - `pyenv install 2.7.18`
	 - `pyenv global 2.7.18`
	 - `PATH=$(pyenv root)/shims:$PATH`
	 - `echo 'PATH=$(pyenv root)/shims:$PATH' >> ~/.zshrc`

### Configuration

_You may skip this step as the Vue Code Sample is already set up_

Before running the project, be sure to update the `skeletor.config.js` file in the root of the project directory. There, you'll be able to update things like the local url and whether or not you want to proxy that url or work entirely off the file system.

## End-to-end tests

A Playwright suite in `tests/e2e/` describes how the showroom, filters, compare and EV Explorer should behave. It is the parity check for the React port.

```sh
npx playwright install chromium   # once
npm run test:e2e                  # or: npm run test:e2e:ui
```

- It serves the committed `Static/dist` build from the repo root (needs `python3`), so run `npx gulp build` first if you've changed `Static/src`.
- The cars API is mocked with `tests/e2e/fixtures/cars.ts`; no test touches the network.
- Selectors live in one page object, `tests/e2e/support/app.ts`, so a new implementation (such as the React port) only needs to change that file.

## Gulp Tasks

 -	`gulp`: Default command will spin up a BrowserSync server and watch all your SASS and JS files for changes, compiling when necessary. It will also watch for new icons added to the sprites directory.
 -	`gulp sass`: Compiles SASS and runs PostCSS and minification on the resulting CSS.
 -	`gulp svg:sprite`: Creates an svg spritesheet using all SVGs found in `src/sprites/vectors`.
 -	`gulp svg:inline`: Adds svgs available using the `inline_svg()` SASS mixin using all SVGs found in `src/sprites/inline`.
 -	`gulp scripts:dev`: Compiles `main.js` file without minification and while retaining console logs.
 -	`gulp scripts:prod`: Compiles, minifies, and drops console logs on `main.js`.
 -	`gulp build`: Executes all compilation of CSS and JS, with minification and optimization. Also generates a print stylesheet and regenerates vector spritesheet.

## Using the Workflow

Once everything is set up and your configuration settings updated, simply run `gulp` from the command line and the rest is automated. A BrowserSync window will open to your index page which will automatically inject styles and refresh the page when SASS, JS, and other file types you specify in the config are modified. 

### Javascript

Most of our code is written to be transferrable components.  

We have attempted to account for all best practices and performance needs in this boilerplate. Inside the `src/js` folder, you'll find different places where you can store code. Each location builds the final `main.js` in a slightly different way:

 -	`common`: These are things you want to fire on your site right away (headers, analytics tagging, etc). If you are using the component structure, remember to call `init()` at the end of the file.
 -	`components`: These are dynamic, portable pieces of code which relate to specific pieces of a site (eg. siders, accordions, etc). 
 -	`vendor`: Vendor files are the first ones written to the `main.js`, and are thus available to all components. You should use this when a lot of different components on the site share the same dependency, particularly if those components all appear on the same page. Please try to keep your use of vendor js to a conservative level, as it will bloat the entire `main.js` file.
 -	`fallbacks`: Save local fallbacks for js you are calling via CDN.
 -	`skeletor.main.js` - This is the last piece brought into the `main.js`, and simply calls the `init` functions of all the components it finds on the page.

### Vectors

Anything saved into the `vectors` folder will be automatically turned into an SVG spritesheet (as long as gulp is running). This also can be done by simply running `gulp build`.

### SASS/PostCSS

Skeletor leverages SASS for some helper functions and mixins, and after you run `gulp build`, PostCSS comes in as well, adding vendor prefixes when necessary. You can change the settings for which browsers you want to target inside the `package.json` under `browserlist`. This gives you the ability to write simplified CSS code while also handling fallbacks for older browsers.

#### Panthor Design System Philosophy

Panthor is an in-development Design System we aim to use cross-departmentally. Through much hard work and exercises, we have come up with a system we think help Designers and Developer speak the same language and ensure smooth transitions from Mockup to Code. These are the core principals and assumptions of Panthor:

 1.	**Foundations** are the basic building blocks of a design. They are necessary for defining _Elements_ and _Structures_. These should all translate to SASS variables. Examples include:
	- Colors
	- Type (Fonts, Weights, Sizes, Line Heights, etc)
	- Grids & Spacing
	- Motion
2. **Elements** are simply HTML elements. They are necessary for defining _Structures_. Examples include:
	- Inputs
	  - `type="text"`
	  - `type="radio"`
	  - `type="checkbox"`
	  - `type="select"`
	- Fieldsets
	- Labels
	- Buttons (`button`, `type="submit"`, `a`, etc)
	- Links
	- Media (`img`, `video`, etc)
	- Tables
	- Copy (`h1`, `h2`, `p`, `caption`, etc)
3. **Structures** are sets of _Elements_ that serve a specific functional purpose. They are necessary for defining Flows. Examples include:
	- Header/Footer   
	- Sliders
	- Accordions
	- Cards
	- "Components"
4. **Flows** are pages which define the content presented to the end-user. Examples include:
	- Pages
	- Stepped Forms
	- Dashboards

In code, everything written in SASS should follow this same flow. **Elements** inherit their properties mainly from the Colors, Type, and Grids defined in **Foundations**. **Structures** inherit the properties of the elements contained within them, and adjust styling around those elements by utilizing the same **Foundations**. This helps us enforce the design system from a code perspective, as well as helps maintain the system with low effort.
