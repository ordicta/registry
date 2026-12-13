float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float2 hash22(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res.y;
    float3 col = lerp(float3(0.02, 0.03, 0.08), float3(0.12, 0.15, 0.25), fragCoord.y / res.y);
    for (int l = 0; l < 6; l++) {
        float fl = float(l); float scale = 4.0 + fl * 3.0;
        float2 p = uv * scale + float2(sin(time * 0.3 + fl) * 0.5, time * (1.2 - fl * 0.12));
        float2 ip = floor(p), fp = frac(p) - 0.5;
        float h = hash21(ip + fl * 13.0);
        float2 o = (hash22(ip + fl * 7.0) - 0.5) * 0.6;
        float size = 0.06 + 0.06 * (1.0 - fl / 6.0);
        col += step(0.6, h) * smoothstep(size, size * 0.3, length(fp - o)) * (1.0 - fl * 0.12);
    }
    return float4(col, 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
