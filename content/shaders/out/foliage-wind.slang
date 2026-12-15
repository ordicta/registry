static const float PI = 3.14159265;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float modf1(float x, float y) { return x - y * floor(x / y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float gust(float2 p, float t) { return sin(p.x * 0.8 + p.y * 0.5 - t * 2.2) * 0.5 + (fbm(p * 0.35 - float2(t * 0.5, 0.0)) - 0.5) * 1.2; }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float3 sky = lerp(float3(0.75, 0.85, 0.7), float3(0.45, 0.7, 0.95), uv.y);
    float3 col = lerp(float3(0.12, 0.28, 0.08), sky, smoothstep(0.55, 1.0, uv.y));
    float ground = 0.62;
    for (int layer = 0; layer < 5; layer++) {
        float fl = float(layer);
        float depth = 1.0 - fl / 5.0;
        float scale = 0.045 + fl * 0.025;
        float baseY = ground - fl * 0.11;
        float cells = 1.0 / scale;
        float gx = uv.x * cells * 1.6;
        for (int k = -2; k <= 2; k++) {
            float cx = floor(gx) + float(k);
            float h1 = hash21(float2(cx, fl)); float h2 = hash21(float2(cx, fl + 10.0));
            float bx = (cx + h1) / (cells * 1.6);
            float bh = (0.12 + 0.1 * h2) * (0.6 + fl * 0.25);
            float hrel = (uv.y - baseY) / bh;
            if (hrel < 0.0 || hrel > 1.0) continue;
            float wind = gust(float2(bx * 6.0, fl), time) * 0.06 * (0.5 + fl * 0.2);
            float bend = wind * hrel * hrel;
            float lean = (h2 - 0.5) * 0.03 * hrel;
            float dx = uv.x - bx - bend - lean;
            float width = scale * 0.16 * (1.0 - hrel) + 0.0008;
            if (abs(dx) < width) {
                float shade = 0.55 + 0.45 * hrel;
                float3 gc = lerp(float3(0.15, 0.35, 0.08), float3(0.55, 0.75, 0.2), h2) * shade * (0.6 + 0.1 * fl);
                gc += float3(0.1, 0.12, 0.02) * smoothstep(width * 0.5, 0.0, abs(dx)) * hrel;
                col = gc;
            }
        }
    }
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float sx = 0.15 + fi * 0.24 + 0.03 * sin(fi * 5.0);
        float wind = gust(float2(sx * 6.0, 3.0), time + fi) * 0.05;
        float hrel = (uv.y - 0.12) / 0.45;
        if (hrel > 0.0 && hrel < 1.0 && abs(uv.x - sx - wind * hrel * hrel) < 0.004) col = float3(0.2, 0.35, 0.1);
        for (int j = 0; j < 5; j++) {
            float fj = float(j);
            float ly = 0.3 + fj * 0.06; float side = (j % 2 == 0) ? 1.0 : -1.0;
            float hr = (ly - 0.12) / 0.45;
            float2 lc = float2(sx + wind * hr * hr + side * 0.045, ly + 0.02 * sin(time * 2.0 + fj + fi));
            float2 q = rot(uv - lc, side * (0.6 + 0.3 * sin(time * 1.5 + fj)) + wind * 3.0);
            q.x *= 0.55;
            float leaf = length(q * float2(1.0, 2.2)) - 0.035;
            if (leaf < 0.0) col = lerp(float3(0.25, 0.5, 0.12), float3(0.45, 0.65, 0.18), fj / 5.0);
        }
    }
    return float4(col, 1.0);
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
