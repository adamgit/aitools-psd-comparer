# PSD Comparer

A local web application for comparing two PSD files side-by-side.

## Features

- Upload and compare two PSD files
- pixel-by-pixel differences (color-coded)
- List of all different layers (modified, only in A, only in B)
- Side-by-side visual comparison of differing layers


## Developing

This is designed to run inside a devcontainer - you don't need to install anything on your local machine.

Install an IDE that supports devcontainers (e.g. VSCode), then hit F1 and select "Open Folder in Devcontainer" and select
the folder 'psd-comparer'

The Devcontainer is configured to already have 'npm' and all other utilities it needs pre-installed.

## Setup - either in devcontainer OR in your local machine

(requires npm installed already, or use the devcontainer)

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (typically `http://localhost:3000`)

## Usage

1. Click "Select File A (.psd)" and choose your first PSD file
2. Click "Select File B (.psd)" and choose your second PSD file
3. The app will automatically parse both files and display:
   - **Summary View**: File information and difference counts
   - **Layer List View**: All layers that differ between the two files
   - **Layer Comparison View**: Click any layer in the list to see side-by-side comparison


## Build

To build for production:
```bash
npm run build
```

The built files will be in the `dist` directory.

