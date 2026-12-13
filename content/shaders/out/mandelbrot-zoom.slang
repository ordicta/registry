static const float TAU = 6.28318531;

float modf1(float x, float y) { return x - y * floor(x / y); }

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float zoom = exp(-modf1(time * 0.25, 9.0));
    float2 c = float2(-0.743643887, 0.131825904) + uv * zoom * 1.2;
    float2 z = float2(0.0, 0.0); float n = 0.0; float esc = 0.0;
    for (int i = 0; i < 200; i++) { z = float2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c; if (dot(z, z) > 256.0) { esc = 1.0; break; } n += 1.0; }
    float sn = n - log2(log2(dot(z, z))) + 4.0;
    float3 col = esc > 0.5 ? palette(sn * 0.02, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.1, 0.2)) : float3(0.0, 0.0, 0.0);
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
