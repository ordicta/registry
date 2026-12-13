float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float3 tonemap(float3 c) { c = max(c, 0.0); return c / (1.0 + c); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float3 col = lerp(float3(0.01, 0.02, 0.06), float3(0.02, 0.05, 0.12), uv.y);
    float2 sp = floor(fragCoord / 2.0);
    col += step(0.997, hash21(sp)) * 0.8 * uv.y;
    for (int i = 0; i < 10; i++) {
        float fi = float(i);
        float x = uv.x * 2.0 + fi * 0.13;
        float h = 0.45 + 0.04 * fi + 0.12 * fbm(float2(x * 1.5 + time * 0.05, fi * 3.1 + time * 0.03));
        float band = exp(-abs(uv.y - h) * 30.0) * smoothstep(h + 0.2, h, uv.y + 0.15);
        float3 c = lerp(float3(0.1, 1.0, 0.5), float3(0.6, 0.2, 1.0), fi / 10.0);
        col += c * band * 0.12 * (0.6 + 0.4 * sin(x * 6.0 + time + fi));
    }
    return float4(gammaOut(tonemap(col * 1.6)), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
