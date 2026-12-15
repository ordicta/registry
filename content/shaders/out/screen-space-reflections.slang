static const float PI = 3.14159265;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float modf1(float x, float y) { return x - y * floor(x / y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float3 tonemap(float3 c) { c = max(c, 0.0); return c / (1.0 + c); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float viewDepth(float2 frag, float2 res, float3 ro, float t) { float3 rd = lookDir(ro, float3(0.1, 0.5, 0.0), camRay((2.0 * frag - res) / res.y, 1.8)); float d; studioColour(ro, rd, t, d); float3 fw = normalize(float3(0.1, 0.5, 0.0) - ro); return d > 1e8 ? 1e9 : d * dot(rd, fw); }
float3 ssrProject(float3 p, float3 ro, float2 res, out float depth) {
    float3 fw = normalize(float3(0.1, 0.5, 0.0) - ro); float3 rt = normalize(cross(float3(0.0, 1.0, 0.0), fw)); float3 upv = cross(fw, rt);
    float3 rel = p - ro; float3 c = float3(dot(rel, rt), dot(rel, upv), dot(rel, fw));
    depth = c.z;
    float2 uv = c.xy / c.z * 1.8;
    return float3((uv * res.y + res) * 0.5, c.z);
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 2.0, 5.2); float3 rd = lookDir(ro, float3(0.1, 0.5, 0.0), camRay(uv, 1.8));
    float d; float3 col = studioColour(ro, rd, time, d);
    Hit h = studioHit(ro, rd, time);
    if (h.id >= -0.5 && h.id < 0.5) {
        float3 n = float3(0.0, 1.0, 0.0);
        float3 rr = reflect(rd, n);
        float rough = (fbm(h.p.xz * 2.0) - 0.5) * 0.06;
        rr = normalize(rr + float3(rough, 0.0, rough * 0.7));
        float step0 = 0.08; float t = step0; float hitT = -1.0; float prev = 0.0;
        for (int i = 0; i < 60; i++) {
            float3 q = h.p + rr * t;
            float sd; float3 sp = ssrProject(q, ro, res, sd);
            float sceneD = viewDepth(sp.xy, res, ro, time);
            if (sd > sceneD && sceneD > 0.0 && sd - sceneD < 0.6) { hitT = t; break; }
            prev = t; t += step0; step0 *= 1.06;
        }
        if (hitT > 0.0) {
            float a = prev, b = hitT;
            for (int i = 0; i < 6; i++) { float mid = 0.5 * (a + b); float3 q = h.p + rr * mid; float sd; float3 sp = ssrProject(q, ro, res, sd); float sceneD = viewDepth(sp.xy, res, ro, time); if (sd > sceneD) b = mid; else a = mid; }
            float3 q = h.p + rr * b; float sd; float3 sp = ssrProject(q, ro, res, sd);
            float2 suv = sp.xy / res;
            float edge = smoothstep(0.0, 0.08, suv.x) * smoothstep(0.0, 0.08, 1.0 - suv.x) * smoothstep(0.0, 0.08, suv.y) * smoothstep(0.0, 0.08, 1.0 - suv.y);
            float dd; float3 rc = studioPixel(sp.xy, res, time, dd);
            float fres = 0.25 + 0.75 * pow(1.0 - saturate(dot(-rd, n)), 3.0);
            float refl = 0.55 + 0.45 * fres;
            col = lerp(col, rc * 0.9, 0.85 * edge * refl);
        }
    }
    return float4(gammaOut(tonemap(col * 1.2)), 1.0);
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

// Analytic studio image: ray-sphere and ray-plane hits, so any pixel can be shaded on its own (used by post effects).
struct Hit { float t; float3 p; float3 n; float id; };
float sphHit(float3 ro, float3 rd, float3 c, float r) { float3 oc = ro - c; float b = dot(oc, rd); float h = b * b - dot(oc, oc) + r * r; if (h < 0.0) return -1.0; return -b - sqrt(h); }
Hit studioHit(float3 ro, float3 rd, float t) {
    Hit h; h.t = 1e9; h.id = -1.0; h.p = float3(0.0, 0.0, 0.0); h.n = float3(0.0, 1.0, 0.0);
    if (rd.y < -1e-4) { float tp = -ro.y / rd.y; if (tp > 0.0 && tp < h.t) { h.t = tp; h.id = 0.0; h.n = float3(0.0, 1.0, 0.0); } }
    float3 c1 = float3(-1.1, 0.7, 0.2); float s1 = sphHit(ro, rd, c1, 0.7);
    if (s1 > 0.0 && s1 < h.t) { h.t = s1; h.id = 1.0; h.p = ro + rd * s1; h.n = (h.p - c1) / 0.7; }
    float3 c2 = float3(0.6 + 0.3 * sin(t * 0.6), 0.55, -0.8); float s2 = sphHit(ro, rd, c2, 0.55);
    if (s2 > 0.0 && s2 < h.t) { h.t = s2; h.id = 2.0; h.p = ro + rd * s2; h.n = (h.p - c2) / 0.55; }
    float3 c3 = float3(1.5, 0.4, 0.8); float s3 = sphHit(ro, rd, c3, 0.4);
    if (s3 > 0.0 && s3 < h.t) { h.t = s3; h.id = 3.0; h.p = ro + rd * s3; h.n = (h.p - c3) / 0.4; }
    if (h.id == 0.0) h.p = ro + rd * h.t;
    return h;
}
float sphShadow(float3 p, float3 l, float t) {
    float3 o = p + l * 0.01; float sh = 1.0;
    float3 c1 = float3(-1.1, 0.7, 0.2); if (sphHit(o, l, c1, 0.7) > 0.0) sh = 0.0;
    float3 c2 = float3(0.6 + 0.3 * sin(t * 0.6), 0.55, -0.8); if (sphHit(o, l, c2, 0.55) > 0.0) sh = 0.0;
    float3 c3 = float3(1.5, 0.4, 0.8); if (sphHit(o, l, c3, 0.4) > 0.0) sh = 0.0;
    return sh;
}
float3 studioAlbedo(float3 p, float id) {
    if (id < 0.5) return floorCheck(p);
    if (id < 1.5) return float3(0.85, 0.22, 0.16);
    if (id < 2.5) return float3(0.92, 0.75, 0.22);
    return float3(0.18, 0.55, 0.78);
}
float3 studioColour(float3 ro, float3 rd, float t, out float depth) {
    Hit h = studioHit(ro, rd, t); depth = h.t;
    if (h.id < 0.0) { depth = 1e9; return studioSky(rd) * 1.2; }
    float3 l = normalize(float3(0.5, 0.85, 0.35));
    float sh = sphShadow(h.p + h.n * 0.002, l, t);
    float3 alb = studioAlbedo(h.p, h.id);
    float3 col = alb * (0.18 + 0.82 * saturate(dot(h.n, l)) * sh);
    float3 hv = normalize(l - rd); col += pow(saturate(dot(h.n, hv)), 48.0) * sh * 0.5;
    if (h.id > 2.5) { float3 rr = reflect(rd, h.n); Hit h2 = studioHit(h.p + h.n * 0.002, rr, t); float3 rc = h2.id < 0.0 ? studioSky(rr) : studioAlbedo(h2.p, h2.id) * (0.2 + 0.8 * saturate(dot(h2.n, l))); col = lerp(col, rc, 0.55); }
    return col;
}
float3 studioPixel(float2 frag, float2 res, float t, out float depth) {
    float2 uv = (2.0 * frag - res) / res.y;
    float3 ro = float3(0.0, 2.0, 5.2); float3x3 m = lookAt(ro, float3(0.1, 0.5, 0.0));
    return studioColour(ro, mul(m, camRay(uv, 1.8)), t, depth);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
