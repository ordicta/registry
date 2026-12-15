/*---
id: shader.sheen-velvet-cloth
title: Sheen on velvet cloth
summary: Cloth folds with a soft bright rim where the fabric is seen edge-on.
techniques: [sheen, cloth, fabric, charlie-distribution]
related: [rendering.pbr-brdf]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Velvet, satin and other fabrics look bright at grazing angles because tiny fibres stick up and catch light that skims the surface. This is the opposite of smooth plastic, which is darkest in the middle and only bright at the rim from Fresnel reflection. The preview models a waving sheet of cloth and shades it with the Charlie sheen distribution, which peaks when the halfway vector is perpendicular to the normal, plus a visibility term made for cloth. A noise pattern stands in for the weave, and the rim glow changes colour as the cloth turns.
---*/
float clothH(float2 p, float t) { return 0.22 * sin(p.x * 2.2 + t * 0.7) * cos(p.y * 1.7 - t * 0.5) + 0.08 * sin(p.x * 5.0 - p.y * 3.0 + t); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 1.5, 3.0); float3 rd = lookDir(ro, float3(0.0, 0.0, -1.0), camRay(uv, 1.6));
    float3 bg = float3(0.05, 0.04, 0.06);
    float t = 0.1; float hit = 0.0;
    for (int i = 0; i < 80; i++) { float3 p = ro + rd * t; float h = p.y - clothH(p.xz, time); if (h < 0.002) { hit = 1.0; break; } t += h * 0.6; if (t > 14.0) break; }
    if (hit < 0.5) return float4(bg, 1.0);
    float3 p = ro + rd * t; float e = 0.01;
    float3 n = normalize(float3(clothH(p.xz - float2(e, 0.0), time) - clothH(p.xz + float2(e, 0.0), time), 2.0 * e, clothH(p.xz - float2(0.0, e), time) - clothH(p.xz + float2(0.0, e), time)));
    float3 v = -rd; float3 l = normalize(float3(0.3, 0.6, 0.7)); float3 h = normalize(v + l);
    float nv = max(dot(n, v), 1e-3), nl = saturate(dot(n, l)), nh = saturate(dot(n, h));
    float rough = 0.5; float invR = 1.0 / rough;
    float sin2h = max(1.0 - nh * nh, 0.0078125);
    float D = (2.0 + invR) * pow(sin2h, invR * 0.5) / TAU;
    float vis = 1.0 / max(4.0 * (nl + nv - nl * nv), 1e-3);
    float3 sheenCol = float3(0.9, 0.55, 0.75);
    float3 base = float3(0.25, 0.03, 0.08);
    float weave = 0.9 + 0.1 * sin(p.x * 160.0) * sin(p.z * 160.0);
    float3 col = base * (0.25 + 0.75 * nl) * weave;
    col += sheenCol * D * vis * nl * 3.0;
    float rim = pow(1.0 - nv, 3.0);
    col += sheenCol * rim * 0.25;
    col = lerp(col, bg, 1.0 - exp(-0.02 * t * t));
    return float4(gammaOut(tonemap(col * 1.4)), 1.0);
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
