# Customize the Point of View for a Static Google Street View Image

This capability demonstrates how to adjust the camera orientation, tilt, and
zoom level of a static Street View image using optional point-of-view (POV)
parameters in the Street View Static API.

## Prerequisites

Before customizing the point of view, you must know how to construct a base
Street View Static API URL (`https://maps.googleapis.com/maps/api/streetview`)
with the required parameters:

-   `location` (text string or `lat,lng` pair) or `pano` (panorama ID)
-   `size` (`{width}x{height}` in pixels)
-   `key` (your Google Maps Platform API key)

--------------------------------------------------------------------------------

## Point of View (POV) Parameters

You can control the camera's perspective by appending the following optional
parameters to your request URL, separated by ampersands (`&`):

Parameter | Default      | Valid Range   | Description
:-------- | :----------- | :------------ | :----------
`heading` | *Calculated* | `0` to `360`  | Compass heading of the camera in degrees. `0` and `360` indicate North, `90` indicates East, `180` indicates South, and `270` indicates West. If omitted, a heading is calculated that directs the camera toward the specified `location` from the point where the closest photograph was taken.
`fov`     | `90`         | `0` to `120`  | Horizontal field of view of the image expressed in degrees. With a fixed-size viewport (`size`), `fov` acts as the zoom level: **smaller numbers indicate a higher level of zoom** (e.g., `fov=20` is a close-up shot; `fov=120` is a wide-angle shot).
`pitch`   | `0`          | `-90` to `90` | Up or down angle of the camera relative to the Street View vehicle (which is typically flat horizontal). Positive values angle the camera up (`90` is straight up); negative values angle the camera down (`-90` is straight down).

--------------------------------------------------------------------------------

## Implementation Examples

### 1. Direct HTTP URL Examples

#### Wide-Angle View (Zoomed Out)

This request sets `heading=235` (Southwest), `fov=120` (maximum wide-angle), and
`pitch=-5` (slightly angled down):

```http
https://maps.googleapis.com/maps/api/streetview?size=600x400&location=32.764678,-117.227644&heading=235&fov=120&pitch=-5&key=YOUR_API_KEY&signature=YOUR_SIGNATURE&solution_id=gmp_git_agentskills_v1
```

#### Close-Up View (Zoomed In)

By reducing `fov` from `120` to `20` while keeping the same `location`,
`heading`, and `pitch`, the image zooms in on the target detail:

```http
https://maps.googleapis.com/maps/api/streetview?size=600x400&location=32.764678,-117.227644&heading=235&fov=20&pitch=-5&key=YOUR_API_KEY&signature=YOUR_SIGNATURE&solution_id=gmp_git_agentskills_v1
```

#### Custom Decimal Heading and Pitch

`heading` and `pitch` also accept decimal values for fine-grained camera
alignment:

```http
https://maps.googleapis.com/maps/api/streetview?size=600x300&location=46.414382,10.013988&heading=151.78&pitch=-0.76&key=YOUR_API_KEY&signature=YOUR_SIGNATURE&solution_id=gmp_git_agentskills_v1
```

--------------------------------------------------------------------------------

### 2. Programmatic URL Construction (JavaScript / TypeScript)

Use `URL` and `URLSearchParams` to safely construct and validate a customized
Street View URL:

```javascript
function buildStreetViewPovUrl({
  location,
  size = '600x400',
  heading,
  fov = 90,
  pitch = 0,
  apiKey,
  signature
}) {
  const url = new URL('https://maps.googleapis.com/maps/api/streetview');

  // Required parameters
  url.searchParams.append('size', size);
  url.searchParams.append('location', location);

  // Point of View (POV) parameters
  if (heading !== undefined) {
    // Clamp or validate heading between 0 and 360
    const validHeading = Math.max(0, Math.min(360, Number(heading)));
    url.searchParams.append('heading', validHeading.toString());
  }

  if (fov !== undefined) {
    // Maximum allowed value is 120; smaller values = higher zoom
    const validFov = Math.max(10, Math.min(120, Number(fov)));
    url.searchParams.append('fov', validFov.toString());
  }

  if (pitch !== undefined) {
    // Valid range is -90 (straight down) to 90 (straight up)
    const validPitch = Math.max(-90, Math.min(90, Number(pitch)));
    url.searchParams.append('pitch', validPitch.toString());
  }

  // Recommended error handling parameter
  url.searchParams.append('return_error_code', 'true');

  // Authentication and Attribution
  url.searchParams.append('key', apiKey);
  if (signature) {
    url.searchParams.append('signature', signature);
  }
  url.searchParams.append('solution_id', 'gmp_git_agentskills_v1');

  return url.toString();
}

// Example Usage:
const imageUrl = buildStreetViewPovUrl({
  location: '46.414382,10.013988',
  size: '600x300',
  heading: 151.78,
  fov: 75,
  pitch: -0.76,
  apiKey: 'YOUR_API_KEY',
  signature: 'YOUR_SIGNATURE'
});

console.log(imageUrl);
```

--------------------------------------------------------------------------------

## Best Practices & Troubleshooting

-   **Understanding Zoom (`fov`)**: If users ask to "zoom in" on a static Street
    View image, decrease the `fov` parameter (e.g., from `90` down to `30`). If
    they ask to "zoom out" or capture a wider scene, increase `fov` up to the
    maximum of `120`.
-   **Default Heading Behavior**: If you want the camera to automatically face
    the target address or coordinate from the street, omit the `heading`
    parameter. Only specify `heading` when you need a fixed compass direction or
    when using a `pano` ID directly.
-   **Avoid Generic Gray Images**: Append `&return_error_code=true` to your
    request URL so the API returns a `404 NOT FOUND` HTTP status instead of
    rendering a generic gray `"Sorry, we have no imagery here."` image when no
    panorama is found near the location.
-   **Digital Signatures**: If you are using a digital signature (`signature`),
    ensure you generate the cryptographic signature *after* appending all POV
    (`heading`, `fov`, `pitch`) and attribution (`solution_id`) parameters, as
    the signature is calculated against the exact request path and query string.
