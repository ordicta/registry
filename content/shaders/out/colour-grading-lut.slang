static const float PI = 3.14159265;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float modf1(float x, float y) { return x - y * floor(x / y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float3 gradeScene(float2 p, float t) {
    float3 rd = normalize(float3(p, 1.5));
    float3 col = lerp(float3(0.75, 0.8, 0.85), float3(0.25, 0.45, 0.8), saturate(rd.y * 2.0));
    float3 sun = normalize(float3(-0.4, 0.3, 1.0));
    col += float3(1.0, 0.9, 0.7) * pow(saturate(dot(rd, sun)), 80.0) * 0.8;
    float far = 0.12 * sin(p.x * 2.0 + 1.0) + 0.05 * sin(p.x * 5.3) + 0.1;
    float near = 0.1 * sin(p.x * 1.3 + t * 0.1) - 0.25;
    if (p.y < far) col = lerp(float3(0.35, 0.45, 0.4), float3(0.5, 0.55, 0.5), fbm(float2(p.x * 3.0, p.y * 6.0)));
    if (p.y < near) col = lerp(float3(0.15, 0.35, 0.12), float3(0.4, 0.5, 0.2), fbm(float2(p.x * 4.0, p.y * 8.0)));
    float2 hc = float2(0.6, -0.05); float2 q = p - hc;
    float house = sdBox3(float3(q - float2(0.0, -0.12), 0.0), float3(0.25, 0.15, 1.0));
    float roof = abs(q.x) + (q.y - 0.03) * 1.2 - 0.25;
    if (roof < 0.0 && q.y > 0.0) col = float3(0.55, 0.15, 0.1);
    if (house < 0.0) col = float3(0.85, 0.8, 0.65);
    if (abs(q.x) < 0.05 && q.y < -0.12 && q.y > -0.27) col = float3(0.3, 0.18, 0.1);
    float2 tc = p - float2(-0.8, -0.1);
    if (abs(tc.x) < 0.03 && tc.y < 0.0 && tc.y > -0.25) col = float3(0.3, 0.2, 0.12);
    float crown = length((tc - float2(0.0, 0.08)) * float2(1.0, 0.8)) - 0.2 - 0.03 * fbm(tc * 10.0);
    if (crown < 0.0) col = float3(0.12, 0.38, 0.15);
    return col;
}
float3 warmGrade(float3 c) { float l = dot(c, float3(0.3, 0.59, 0.11)); return saturate(c * float3(1.15, 0.98, 0.78) + float3(0.06, 0.02, -0.02) * (1.0 - l)); }
float3 tealOrange(float3 c) { float l = dot(c, float3(0.3, 0.59, 0.11)); float3 sh = float3(0.0, 0.12, 0.16) * (1.0 - l); float3 hi = float3(0.16, 0.06, -0.1) * l; float3 g = c + sh + hi; float lg = dot(g, float3(0.3, 0.59, 0.11)); return saturate(lerp(float3(lg, lg, lg), g, 1.2)); }
float3 fadedFilm(float3 c) { float l = dot(c, float3(0.3, 0.59, 0.11)); float3 g = lerp(float3(l, l, l), c, 0.55); return saturate(g * 0.75 + 0.16 + float3(0.02, 0.01, 0.03)); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = (2.0 * fragCoord - res) / res.y;
    float3 c = gradeScene(p, time);
    float panel = floor(fragCoord.x / res.x * 4.0);
    float3 g = panel < 0.5 ? c : (panel < 1.5 ? warmGrade(c) : (panel < 2.5 ? tealOrange(c) : fadedFilm(c)));
    float edge = min(frac(fragCoord.x / res.x * 4.0), 1.0 - frac(fragCoord.x / res.x * 4.0)) * res.x / 4.0;
    if (edge < 1.0 && panel > 0.5) g = float3(0.02, 0.02, 0.02);
    return float4(g, 1.0);
}

// ---- shared scene helpers appended below (registry shader library) ----
float3x3 lookAt(float3 ro, float3 ta) { float3 f = normalize(ta - ro); float3 r = normalize(cross(float3(0.0, 1.0, 0.0), f)); float3 u = cross(f, r); return float3x3(r, u, f); }
float3 lookDir(float3 ro, float3 ta, float3 c) { float3 f = normalize(ta - ro); float3 r = normalize(cross(float3(0.0, 1.0, 0.0), f)); float3 u = cross(f, r); return normalize(r * c.x + u * c.y + f * c.z); }
float3 camRay(float2 uv, float fov) { return normalize(float3(uv, fov)); }

float hash31(float3 p) { p = frac(p * 0.3183099 + 0.1); p *= 17.0; return frac(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise3(float3 p) {
    float3 i = floor(p), f = frac(p); float3 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(lerp(hash31(i), hash31(i + float3(1, 0, 0)), u.x), lerp(hash31(i + float3(0, 1, 0)), hash31(i + float3(1, 1, 0)), u.x), u.y);
    float b = lerp(lerp(hash31(i + float3(0, 0, 1)), hash31(i + float3(1, 0, 1)), u.x), lerp(hash31(i + float3(0, 1, 1)), hash31(i + float3(1, 1, 1)), u.x), u.y);
    return lerp(a, b, u.z);
}
float fbm3(float3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise3(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }

// A small studio scene: floor at y = 0, a sphere, a box and a torus, all turning slowly.
float sdBox3(float3 p, float3 b) { float3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float sdTorus3(float3 p, float2 t) { float2 q = float2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
float sceneId(float3 p, float t, out float id) {
    float d = p.y; id = 0.0;
    float3 q = p - float3(-1.1, 0.7, 0.2); float s = length(q) - 0.7; if (s < d) { d = s; id = 1.0; }
    float3 b = p - float3(0.35, 0.55, -0.9); b.xz = rot(b.xz, t * 0.4); float bx = sdBox3(b, float3(0.5, 0.55, 0.5)) - 0.04; if (bx < d) { d = bx; id = 2.0; }
    float3 o = p - float3(1.35, 0.32, 0.55); o.xy = rot(o.xy, 0.9 + 0.3 * sin(t * 0.5)); float tr = sdTorus3(o, float2(0.45, 0.18)); if (tr < d) { d = tr; id = 3.0; }
    return d;
}
float sceneSdf(float3 p, float t) { float id; return sceneId(p, t, id); }
float3 sceneNormal(float3 p, float t) {
    float2 e = float2(0.0015, 0.0);
    return normalize(float3(sceneSdf(p + e.xyy, t) - sceneSdf(p - e.xyy, t), sceneSdf(p + e.yxy, t) - sceneSdf(p - e.yxy, t), sceneSdf(p + e.yyx, t) - sceneSdf(p - e.yyx, t)));
}
// Marches the studio scene. Returns the distance, or -1 on a miss.
float sceneTrace(float3 ro, float3 rd, float t) {
    float d = 0.0;
    for (int i = 0; i < 96; i++) { float h = sceneSdf(ro + rd * d, t); if (h < 0.0008 * d + 0.0004) return d; d += h; if (d > 30.0) break; }
    return -1.0;
}
float sceneShadow(float3 p, float3 l, float t, float k) {
    float res = 1.0, h = 0.02;
    for (int i = 0; i < 40; i++) { float d = sceneSdf(p + l * h, t); res = min(res, k * d / h); h += clamp(d, 0.01, 0.25); if (res < 0.002 || h > 8.0) break; }
    return saturate(res);
}
float3 studioSky(float3 rd) {
    float3 c = lerp(float3(0.55, 0.62, 0.72), float3(0.16, 0.26, 0.48), saturate(rd.y * 1.4));
    if (rd.y < 0.0) c = float3(0.30, 0.29, 0.28);
    return c;
}
float3 floorCheck(float3 p) { float c = modf1(floor(p.x) + floor(p.z), 2.0); return lerp(float3(0.62, 0.60, 0.56), float3(0.30, 0.30, 0.32), c); }
float3 sceneAlbedo(float3 p, float id) {
    if (id < 0.5) return floorCheck(p);
    if (id < 1.5) return float3(0.85, 0.25, 0.18);
    if (id < 2.5) return float3(0.90, 0.72, 0.25);
    return float3(0.20, 0.55, 0.75);
}

// GGX microfacet terms.
float ggxD(float nh, float a) { float a2 = a * a; float d = nh * nh * (a2 - 1.0) + 1.0; return a2 / max(PI * d * d, 1e-6); }
float smithG1(float nx, float a) { float a2 = a * a; return 2.0 * nx / max(nx + sqrt(a2 + (1.0 - a2) * nx * nx), 1e-6); }
float3 fresnelSchlick(float vh, float3 f0) { return f0 + (1.0 - f0) * pow(saturate(1.0 - vh), 5.0); }
float3 pbrLight(float3 n, float3 v, float3 l, float3 albedo, float rough, float metal) {
    float3 h = normalize(v + l); float nl = saturate(dot(n, l)), nv = max(dot(n, v), 1e-3);
    float nh = saturate(dot(n, h)), vh = saturate(dot(v, h)); float a = max(rough * rough, 0.002);
    float3 f0 = lerp(float3(0.04, 0.04, 0.04), albedo, metal);
    float3 F = fresnelSchlick(vh, f0); float D = ggxD(nh, a); float G = smithG1(nl, a) * smithG1(nv, a);
    float3 spec = F * D * G / max(4.0 * nl * nv, 1e-4);
    float3 kd = (1.0 - F) * (1.0 - metal);
    return (kd * albedo / PI + spec) * nl;
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
