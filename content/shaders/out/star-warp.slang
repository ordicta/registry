float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float2 hash22(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }

float3 tonemap(float3 c) { c = max(c, 0.0); return c / (1.0 + c); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 col = float3(0.0, 0.0, 0.0);
    for (int i = 0; i < 6; i++) {
        float depth = frac(float(i) / 6.0 - time * 0.12);
        float scale = lerp(16.0, 0.6, depth);
        float fade = depth * smoothstep(1.0, 0.9, depth);
        float2 p = uv * scale + float(i) * 37.0;
        float2 ip = floor(p), fp = frac(p) - 0.5;
        float2 o = (hash22(ip) - 0.5) * 0.7;
        float d = length(fp - o);
        float star = 0.02 / (d + 0.02) * step(0.7, hash21(ip + 3.0));
        col += star * fade * lerp(float3(0.6, 0.7, 1.0), float3(1.0, 0.85, 0.7), hash21(ip));
    }
    return float4(gammaOut(tonemap(col)), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
