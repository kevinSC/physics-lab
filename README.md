# Physics Lab

Explore projectile motion by changing the launch speed and angle. The
trajectory, height and vertical velocity plots share a single playhead.

## Run locally

Use Node.js 22.13+ (22.x) and npm 10 on Linux x64 with glibc.
Add `--offline` to `npm ci` only if the packages are cached.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run preview
```

Open http://127.0.0.1:5176/. Stop the preview with Ctrl+C.

## Check the experiment

1. At 25 m/s and 45°, expect a range of **63.71 m**, a peak height of
   **15.93 m** and a flight time of **3.60 s**. The UI uses decimal commas.
2. Launch, pause and move the time slider. At mid-flight, vertical velocity
   should be zero. Each chart scales its axes independently.
3. Compare 30° and 60° at the same speed. Both launches travel the same
   horizontal distance, but the second goes higher. A parameter change resets time.

Use Tab to move between controls, arrow keys to adjust sliders, Home and End
to reach their limits, and Space to activate a button.

## Model

`src/physics.ts` assumes constant gravity (9.81 m/s²), no air resistance
and equal launch and landing heights. The equations are
`x = v₀ cos(θ) t` and `y = v₀ sin(θ) t − gt²/2`. The tests check analytical
results, slider limits, symmetry, impact and the initial Spanish instructions.

## Deploy from GitHub

### AWS Amplify Gen 3

Connect `physics-lab` using the [GitHub deployment guide](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-your-app-app.html#_deploy_from_github).
Select `main` for production and `./` as the root. After you connect the repository,
pushes to `main` trigger a deployment. The root [amplify.jsonc](amplify.jsonc)
runs the following commands on Node.js 24 and publishes only `dist/`:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test && npm run build
```

### Original Amplify Hosting

Connect `physics-lab` to [Amplify Hosting](https://docs.aws.amazon.com/amplify/hosting/userguide/setting-up-GitHub-access.html).
Grant the GitHub App access only to the selected repository, choose `main`,
use the repository root and an Amazon Linux 2023 image with Node.js 22.13+ (22.x).
Keep automatic builds enabled and choose **Save and deploy** for the first build.

After setup, each push to `main` runs `amplify.yml`: a clean install, the test suite
and a production build. Only `dist/` is published. Check the build status and commit in Amplify.
