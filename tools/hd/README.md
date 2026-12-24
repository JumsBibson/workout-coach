Makes `hd/art.json`, the bodies for the 16-bit look. The app doesn't use anything in this folder. Needs numpy, Pillow and opencv-python-headless.

    gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC rm.c -o rm.so -lm
    for i in 0 1 2 3; do OMP_NUM_THREADS=1 python3 hdbake.py $i 4 & done; wait
    python3 hdpack.py

`poses_all.json` is a copy of the poses in `sprites.js`. Baked pieces go in `hb/`, and only missing ones are drawn again.
