float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float terrainH(float2 p) { return fbm(p * 0.3) * 3.0 - 1.2; }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 1.6, time * 1.5); float3 rd = normalize(float3(uv.x, uv.y - 0.25, 1.5));
    float3 sky = lerp(float3(0.75, 0.8, 0.9), float3(0.3, 0.5, 0.85), saturate(rd.y * 2.0));
    float3 sun = normalize(float3(0.6, 0.35, 0.7));
    sky += float3(1.0, 0.8, 0.5) * pow(saturate(dot(rd, sun)), 64.0);
    float t = 0.1; float hit = 0.0;
    for (int i = 0; i < 90; i++) { float3 p = ro + rd * t; float h = p.y - terrainH(p.xz); if (h < 0.002 * t) { hit = 1.0; break; } t += h * 0.45 + 0.01 * t; if (t > 40.0) break; }
    float3 col = sky;
    if (hit > 0.5) {
        float3 p = ro + rd * t; float e = 0.02;
        float3 n = normalize(float3(terrainH(p.xz - float2(e, 0.0)) - terrainH(p.xz + float2(e, 0.0)), 2.0 * e, terrainH(p.xz - float2(0.0, e)) - terrainH(p.xz + float2(0.0, e))));
        float3 base = lerp(float3(0.45, 0.4, 0.35), float3(0.25, 0.4, 0.15), smoothstep(0.7, 0.9, n.y));
        col = base * (0.25 + 0.9 * saturate(dot(n, sun)));
        col = lerp(col, sky, 1.0 - exp(-0.004 * t * t));
    }
    return float4(gammaOut(col), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
