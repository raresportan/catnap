# Catnap

A cosy puzzle game: turn and fit sleeping cats into a box until every space is filled, over 24 boxes.

[Play in browser](https://raresportan.github.io/catnap/)

![Catnap gameplay screenshot](preview.png)

## Install for offline play

Open [the browser game](https://raresportan.github.io/catnap/) while online. Use the install option in Chrome or Edge, or **File → Add to Dock** in Safari on Mac. Open the installed game once while online. When **Ready to play offline** appears, the game files are stored on your device and you can launch it without a connection.

Open Catnap.app on macOS. Fit every cat into the box. Yarn stays where it is. From box 13 onward, every pillow needs a cat's head.

Drag a cat into place, or drag it out to return it to the floor. Click to rotate. Space turns a cat around your pointer while you hold it. Green shows a valid drop. Red indicates a collision or a body covering a pillow.

H shows a possible next placement. Press H again to place it. Z undoes, R resets, M toggles music and sounds, Esc opens the box picker. Control-Command-F toggles full screen. All 24 boxes are available immediately. The current arrangement, sound preference and completed boxes save locally. Switching boxes starts the selected puzzle fresh.

Run `sh build.sh` to rebuild with the Mac command line tools. Run `sh icon.sh` to run the WebKit playthrough, capture preview.png and generate the icon with Pillow. The deterministic puzzle generator is generate.py.
